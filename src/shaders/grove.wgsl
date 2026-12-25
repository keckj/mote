//! uses field forest channel creek chart sun air sky fronts weather pine roots climate bank woodland cloud-view veil tone
// WHY: root both the close pines and the distant canopy in the stored surface.
// The timber line follows the snow line, the shore follows the same pools as water.wgsl.

@group(0) @binding(0) var<uniform> F : Frame;
@group(0) @binding(1) var<storage, read> nodes : array<Node>;
@group(0) @binding(2) var<storage, read> pages : array<Page>;
@group(0) @binding(3) var<storage, read> table : array<u32>;
@group(0) @binding(4) var<storage, read> places : array<u32>;
@group(0) @binding(5) var<storage, read> looks : array<vec2u>;
@group(0) @binding(6) var<storage, read> streams : array<Reach>;
@group(0) @binding(7) var<storage, read_write> wood : array<Pine>;
@group(0) @binding(8) var<storage, read_write> orders : Wood;
@group(0) @binding(9) var<uniform> charts : array<Chart, ON_HAND>;
@group(0) @binding(10) var depths : texture_depth_2d_array;
@group(0) @binding(11) var tiles : texture_2d_array<f32>;
@group(0) @binding(12) var level_ : sampler;
@group(0) @binding(13) var nearer : sampler_comparison;
@group(0) @binding(14) var through : texture_2d<f32>;
@group(0) @binding(15) var many : texture_2d<f32>;
@group(0) @binding(16) var mist : texture_3d<f32>;
@group(0) @binding(17) var repeat_ : sampler;
@group(0) @binding(18) var added : texture_3d<f32>;
@group(0) @binding(19) var left_ : texture_3d<f32>;
@group(0) @binding(20) var banks : texture_2d_array<f32>;
@group(0) @binding(21) var distance_ : texture_2d<f32>;

// One colour per crown. Take the air and clouds from the same ray as
// the hillside, before tone mapping, even with the lens shifted.
fn through_air(root: vec3f, mu: f32, sun: vec3f, crown: vec3f) -> vec4f {
    let sky = 0.0013 + 0.313 * daylight(mu, F.dark);
    let light = crown * (sky * vec3f(0.73, 0.85, 1.08) + sun * 0.12) * 0.72;
    let at = axis_of(F) + vec2f(dot(root,F.right),-dot(root,F.up)) * (F.focal / max(F.near,dot(root,F.ahead)));
    let km = length(root) * 0.001;
    let aerial = hazy(light, at / vec2f(F.width,F.height), km);
    // The ground pixel already carries the bank. Only its clear
    // fraction may receive the trunk and the outline of the crown.
    return vec4f(shown(aerial), 1.0 - veil(at, km).a);
}

// Looking down at the lake can put every real crown above the frame.
fn in_wood(p: vec3f, reach: f32) -> bool {
    if (in_view(F, p, reach)) { return true; }
    if (F.reflection <= 0.0) { return false; }
    let image = p - 2.0 * F.bank_up * (dot(p, F.bank_up) - F.mirror);
    return in_view(F, image, reach);
}

// Low sun can put the shade in the picture long before the crown.
// Include every shorter shadow too, as the sun goes behind a hill.
fn casts_into_view(root: vec3f, up: vec3f, height: f32, margin: f32) -> bool {
    if ((F.flags & NO_SHADOWS) != 0u || length(root) > SHADE_RANGE + margin) { return false; }
    let half_ = 0.5 * pine_shadow(up, height);
    return in_view(F, root + half_, length(half_) + 0.32 * height + margin);
}

// Few pages in a group carry trees. Gather them at the two ends of
// one list so neighbours can test their roots together.
var<workgroup> patches : array<u32, 64>;
var<workgroup> close_count : atomic<u32>;
var<workgroup> distant_count : atomic<u32>;

fn gather_patch(i: u32) {
    if (i >= F.pages) { return; }
    let outer = nodes[i].level == OUTER_LEVEL && F.far_wood > 0.0;
    let distant = (nodes[i].level == CANOPY_LEVEL || outer) && F.canopy > 0.0;
    if ((!distant && nodes[i].level != TREE_LEVEL) || (nodes[i].state & BUILT) == 0u) { return; }
    let page = pages[i];
    let origin = from_eye(F, page.origin);
    let centre = origin + page.centre;
    let close = wood_range();
    let limit = select(close, select(canopy_range(), outer_range(), outer), distant);
    if (page.count < 8u || length(centre) > limit + page.reach) { return; }
    if (distant && length(centre) + page.reach < 0.52 * select(close, canopy_range(), outer)) { return; }
    let up = normalize(centre - F.middle);
    if (!in_wood(centre, TREE_REACH + page.reach) && (distant || !casts_into_view(centre, up, TREE_REACH, page.reach))) { return; }
    if (distant) { patches[atomicAdd(&distant_count, 1u)] = i; }
    else { patches[63u - atomicAdd(&close_count, 1u)] = i; }
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(local_invocation_index) lane: u32) {
    gather_patch(id.x);
    workgroupBarrier();
    let crowns = atomicLoad(&distant_count) * 32u;
    let seeds = crowns + atomicLoad(&close_count) * 3u;
    let first_crown = arrayLength(&wood) - HOSTS - CANOPIES;
    let close = wood_range();
    // Each coarser page covers sixteen times the area. Keep the
    // number of samples bounded and leave the rest to distant_wood.
    for (var k = lane; k < seeds; k += 64u) {
        let distant = k < crowns;
        let i = patches[select(63u - (k - crowns) / 3u, k / 32u, distant)];
        let j = select((k - crowns) % 3u, k % 32u, distant);
        let page = pages[i];
        let count = min(64u, page.count);
        if (j >= count) { continue; }
        let origin = from_eye(F, page.origin);
        let up = normalize(origin + page.centre - F.middle);
        let base_ = table[chunks_from(F) + i * 8u] * CHUNK;
        let outer = nodes[i].level == OUTER_LEVEL;
        let key = corner_hash(page.origin, select(7731u, select(4073u, 6151u, outer), distant));
        let age = F.time - nodes[i].born;
        let seed_ = hash2(key, j + 907u);
        let point = base_ + select(seed_ % count, (key % count + j) % count, distant);
        let packed = looks[point];
        let normal = unpack_normal(packed.x);
        if (dot(normal, up) < 0.74 || unpack_rough(packed.x, 1.0) < 0.84) { continue; }
        let offset = page.size * unpack_place(places[point]);
        let root = origin + offset;
        let here = in_bank(root);
        let spot = Spot(page.origin, offset);
        let high = altitude(spot);
        let temperate = below_treeline(up, high);
        if (temperate == 0.0) { continue; }
        let dice = unpack4x8unorm(hash(seed_));
        let shelter = shelter_at(spot, 0.0);
        let biome = climate(up);
        let density = tree_density(here, biome, temperate, shelter);
        if (dice.r >= density || wet_root(here, 0.75, 2.0)) { continue; }
        // A tree has one height. Distance and the arrival of its ground
        // change its contrast against the hillside, even in the mirror.
        let tall = select(dice.g, 0.62 + 0.38*dice.g, outer);
        let height = (1.0+0.30*biome.x-0.34*biome.z)*(5.0 + 12.5 * tall) * (0.8 + shelter * 0.42) * (0.52 + temperate * 0.48);
        let far = close * (1.0 - (92.0 / WOOD_RANGE) * (1.0 - dice.g));
        let away = length(root);
        var contrast = 1.0 - smoothstep(0.60 * far, far, away);
        let inner = select(close, canopy_range(), outer);
        if (distant) { contrast = smoothstep(0.52 * inner, 0.89 * inner, away); }
        // From the side the nearest silhouette hides much of the next
        // one. Keep more of each through the overlap or a pale band
        // follows the eye. From above the crowns scarcely overlap.
        let overlap = 1.0 - smoothstep(0.0, 0.88, abs(dot(root, up)) / max(away, 0.01));
        contrast += F.canopy * overlap * contrast * (1.0 - contrast);
        let range = select(close, select(canopy_range(), outer_range(), outer), distant);
        if (distant) {
            let end = range * (0.84 + 0.16 * dice.g);
            contrast *= F.canopy * (1.0 - smoothstep((0.55 + 0.10 * F.tree_lead) * end, end, away));
            if (outer) { contrast *= F.far_wood; }
        }
        // Bring the outline up earlier without moving the two ends of
        // the overlap. Braking must never make a tree transparent again.
        if (!distant) { contrast += F.tree_lead * 0.65 * contrast * (1.0 - contrast); }
        let advance = nodes[i].birth_speed * 0.3 / max(1.0, 0.16 * range);
        let rate = 1.0 + F.tree_lead * min(4.0, advance);
        var fade = smoothstep(0.0, 0.24 + 0.12*dice.a, age * rate) * contrast;
        if (fade < 0.002 || (!in_wood(root, height + 12.0) && (distant || !casts_into_view(root, up, height, 0.0)))) { continue; }
        let gold = smoothstep(0.76, 0.96, dice.b + 0.25 * noise_in(spot, 14u, 98u));
        let spruce = mix(vec3f(0.008, 0.046, 0.028), vec3f(0.08, 0.154, 0.029), dice.a);
        var crown = mix(spruce, vec3f(0.35, 0.18 + 0.12 * dice.g, 0.022), gold * 0.86);
        crown = mix(crown,vec3f(0.021,0.12,0.044)*(0.65+0.97*dice.b),biome.x);
        crown = mix(crown,vec3f(0.27,0.33,0.32),biome.z*0.68);
        let mu = dot(F.sun, up);
        var sun = SUN_POWER * sun_through(high * 0.001, mu);
        sun *= cloud_sun((root - F.middle) * 0.001, up, high * 0.001, mu);
        if ((F.flags & NO_SHADOWS) == 0u && sun.x > 0.0) { sun *= sun_free(root + up * (0.56 * height), up, 0.1, 4u); }
        if (distant) {
            let colour = through_air(root + up*(0.5*height), mu, sun, crown);
            crown = colour.rgb;
            fade *= colour.a;
            if (fade < 0.002) { continue; }
        }
        let tree = Pine(root, height, crown, seed_, sun, fade);
        if (distant) {
            let slot = atomicAdd(&orders.draws[3].count, 1u);
            if (slot < CANOPIES) { wood[first_crown + slot] = tree; }
            else { atomicMin(&orders.draws[3].count, CANOPIES); }
            continue;
        }
        let slot = atomicAdd(&orders.draws[0].count, 1u);
        if (slot < first_crown) {
            atomicMax(&orders.draws[1].count, slot + 1u);
            wood[slot] = tree;
            // Allow ten metres of neighbours and the width of the metre
            // patch between the stem and the centre of its colony.
            if (F.mushrooms > 0.0 && away < CAP_RANGE * F.foliage_range + 12.0) {
                let near_ = atomicAdd(&orders.count, 1u);
                orders.nearby[near_] = slot;
            }
            // Only a few mature trees host fungi. The same seed sets the bare trunk in branch.wgsl.
            if (height > 6.0 && away < SHELF_RANGE * F.foliage_range && unit(hash(seed_ + 871u)) < 0.54 &&
                unit(hash(seed_ + 931u)) < 0.08 * F.mushrooms) {
                let host = atomicAdd(&orders.draws[2].count, 1u);
                if (host < HOSTS) { wood[arrayLength(&wood) - 1u - host] = tree; }
                else { atomicMin(&orders.draws[2].count, HOSTS); }
            }
        } else { atomicMin(&orders.draws[0].count, first_crown); }
    }
}
