//! uses field forest channel creek chart sun air sky fronts weather tuft wake roots climate rain bank
// WHY: pick seeds from the moss on one fixed level of the stored ground. A page at that level still holds its
// splats when its children open, so a change of detail neither replants the grass nor shifts it underfoot.

struct Draw { vertices : u32, count : atomic<u32>, first : u32, base : u32 }

@group(0) @binding(0) var<uniform> F : Frame;
@group(0) @binding(1) var<storage, read> streams : array<Reach>;
@group(0) @binding(2) var<storage, read> pages : array<Page>;
@group(0) @binding(3) var<storage, read> table : array<u32>;
@group(0) @binding(4) var<storage, read> places : array<u32>;
@group(0) @binding(5) var<storage, read> looks : array<vec2u>;
@group(0) @binding(6) var<storage, read_write> grass : array<Tuft>;
@group(0) @binding(7) var<storage, read_write> order : array<Draw>;
@group(0) @binding(8) var<uniform> charts : array<Chart, ON_HAND>;
@group(0) @binding(9) var depths : texture_depth_2d_array;
@group(0) @binding(10) var tiles : texture_2d_array<f32>;
@group(0) @binding(11) var level_ : sampler;
@group(0) @binding(12) var nearer : sampler_comparison;
@group(0) @binding(13) var through : texture_2d<f32>;
@group(0) @binding(14) var whole : texture_2d_array<f32>;
@group(0) @binding(15) var mist : texture_3d<f32>;
@group(0) @binding(16) var repeat_ : sampler;
@group(0) @binding(17) var many : texture_2d<f32>;

@group(0) @binding(18) var<storage, read> picked : array<SeedPage>;

@group(0) @binding(19) var basins: texture_2d<f32>;

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) group: vec3u, @builtin(local_invocation_index) k: u32) {
    let chosen = picked[group.x];
    let i = chosen.index;
    let page = pages[i];
    if (k >= page.count) { return; }
    let origin = from_eye(F, page.origin);
    let region = corner_hash(page.origin, 129u);
    let first = table[chunks_from(F) + i * 8u] * CHUNK;
    let packed = looks[first + k];
    let colour = unpack_colour(packed.y);
    // Only green ground. Bare stone, sand, snow and the sides of walls carry no stems.
    let mars = F.terrain == 4u;
    if (dot(unpack_normal(packed.x), normalize(-F.middle)) < 0.74) { return; }
    if (!mars && (unpack_rough(packed.x, 1.0) < 0.9 || colour.g < 0.86 * colour.r || colour.g < 1.44 * colour.b)) { return; }
    let offset = page.size * unpack_place(places[first + k]);
    let root = origin + offset;
    let distance_ = length(root);
    let seed_ = hash2(region, k);
    let dice = unpack4x8unorm(seed_);
    let colony_page = !mars && distance_ < CAP_RANGE * F.foliage_range && mushroom_patch(region);
    let thin = 1.0 - smoothstep(11.0, MEADOW_RANGE * F.foliage_range, distance_);
    let fade = chosen.maturity * smoothstep(0.0, 0.35, thin - dice.x * 0.65);
    if (thin <= 0.0 || !in_view(F, root, stem_reach())) { return; }
    // Outside the grass skip the soil samples for seeds with no chance
    // of carrying a flower, a fern or a mushroom.
    let fern = dice.w > 0.81 && dice.x < 0.3 * F.woods;
    if (fade == 0.0 && !colony_page && !fern && dice.w >= F.flowers * 0.73) { return; }
    var growth_ = 1.0;
    if (mars) {
        let n = normalize(root-F.middle);
        let basin = catchment(surface_frame(F.spin)*n);
        let h = F.terra.y+dot(root,normalize(-F.middle));
        let above = h-lake_level(basin);
        let moisture = textureSampleLevel(mist,repeat_,(vec3f(page.origin & vec3i(262143))*F.unit+offset)/64.0,0.0).g;
        let start = sprout(n,vec4f(h,basin.yzw),mix(moisture,dice.z,0.45));
        growth_ = start*F.terra.w*smoothstep(0.26,3.8,above)*(1.0-smoothstep(18.0,320.0,above));
        growth_ *= bank_soil(unpack_rough(packed.x,1.0));
        if (growth_ < 0.02 || liquid(n,basin)<0.6) { return; }
    } else if (wet_root(in_bank(root), 0.12, 0.18)) { return; }
    let spot = Spot(page.origin, offset);
    let soil = noise_in(spot, 10u, 432u) + 0.54 * noise_in(spot, 8u, 771u);
    let grow = smoothstep(-0.49, 0.38, soil + 0.2 * dice.y);
    if (dice.y > 0.36 + grow) { return; }
    let spread = noise_in(spot, 9u, 622u);
    // A wide drift of flowers in open meadows, and arching fronds in the damper hollows.
    let drift_ = smoothstep(-0.02, 0.29, noise_in(spot, 12u, 84u));
    let wet = noise_in(spot, 12u, 532u) + 0.35 * noise_in(spot, 10u, 371u);
    let flowers = (0.25 + 0.48 * drift_) * smoothstep(0.03, 0.4, spread + 0.10 * drift_) * grow;
    var bloom = select(0.0, 1.0 + spread, dice.w < F.flowers * flowers);
    if (fern && wet > 0.16 && grow > 0.56) { bloom = -1.0; }
    // Petals and fronds are visible long after the narrow blades beside
    // them have disappeared. Keep the whole stem underneath each one.
    let far = full_range(seed_, bloom);
    let visible = select(fade, chosen.maturity * (1.0 - smoothstep(0.47 * far, far, distance_)), bloom != 0.0);
    let up = normalize(root - F.middle);
    let biome = climate(up);
    // Keep the grass cropped on the narrow run round the burrow.
    let run = abs(length(in_bank(root).xz-vec2f(2,5))-0.89);
    let cropped = 0.39+0.61*smoothstep(0.14,0.43,run);
    let height = growth_*cropped*(1.0+0.54*biome.y-0.45*biome.z) * (0.07 + 0.23 * grow) * (0.6 + 0.64 * dice.z) * visible * F.grass;
    if (height < 0.015 && !colony_page) { return; }
    let wind = normalize(cross(up, select(vec3f(0, 0, 1), vec3f(1, 0, 0), abs(up.z) > 0.8)));
    let sun_mu = dot(F.sun, up);
    var sunlight = SUN_POWER * sun_through(F.high, sun_mu) * cloud_sun((root - F.middle) * 0.001, up, F.high + dot(up, root) * 0.001, sun_mu);
    let at = inset(vec2f((sun_mu + 0.3) / 1.3, sqrt(clamp(F.high / AIR, 0.0, 1.0))), vec2f(128.0, 16.0));
    let sky = textureSampleLevel(whole, level_, at, 0, 0.0).rgb + textureSampleLevel(whole, level_, at, 1, 0.0).rgb * 0.6;
    var ambient = max(vec3f(0.0), sky) + NIGHT;
    if (mars) {
        sunlight = SUN_POWER*0.86;
        ambient = vec3f(0.16,0.235,0.33)*(0.016+smoothstep(-0.18,0.22,sun_mu));
    }
    let local = vec3f(page.origin & vec3i(16383)) * F.unit + offset;
    let p = local * (2.0 * PI / 64.0);
    let wave = sin(dot(p, vec3f(12, -6, -8)) - 2.4 * F.wind + 0.75 * sin(dot(p, vec3f(5, 6, 9)) + F.wind));
    var gust = wind * (0.18 + 0.23 * wave) + cross(up, wind) * (0.11 * sin(dot(p, vec3f(20, 3, 11)) - 3.2 * F.wind));
    let brush = brushed(root, up, 0.68);
    gust += brush.xyz * brush.w * 1.1;
    var sun = sunlight;
    if ((F.flags & NO_SHADOWS) == 0u && sun.x > 0.0) { sun *= sun_free(root + up * height * 0.6, up, 0.007, 4u); }
    let warmth = clamp(0.37 + 0.71*biome.y - 0.4*biome.x + 0.21*biome.z + 0.60 * noise_in(spot, 10u, 646u) + 0.4 * (dice.x - 0.5), 0.0, 1.0);
    // Choose a few metre patches first. A whole workgroup shares this draw, so most
    // pages skip the search for damp roots. Keep all 24 random bits for sparse settings.
    var cap_height = 0.0;
    if (colony_page) {
        let bits = hash(seed_ + 827u);
        let luck = unpack4x8unorm(bits);
        let patch_ = noise_in(spot, 9u, 889u) + 0.37 * wet;
        let flush = smoothstep(0.12, 0.46, patch_);
        let odds = 0.003 + 0.095 * flush * flush;
        if (luck.x < odds && !wet_root(in_bank(root), 0.18, 0.34)) {
            let colony = noise_in(spot, 10u, 183u) + 0.19 * (luck.w - 0.5);
            // Choose a permanent species before checking which trees have grown.
            // In the open meadow the same patches carry parasols, morels and buttons.
            let kind = u32(clamp(3.0 + 5.6 * colony, 0.0, 5.0));
            let meadow_kind = array<u32, 3>(BUTTON, PARASOL, MOREL)[kind % 3u];
            let species = select(kind, meadow_kind, kind < PARASOL && woodland_share(in_bank(root)) == 0.0);
            let growth = array<f32, 6>(1.0, 0.86, 0.74, 1.37, 0.80, 0.47)[species];
            let symbiotic = species == AGARIC || species == BOLETE || species == CHANTERELLE;
            let habitat = select(1.0, chosen.wood, symbiotic);
            let span = (CAP_RANGE - 8.0 * (1.0 - luck.z)) * F.foliage_range;
            let size = (0.09 + 0.16 * luck.z) * chosen.maturity * habitat * growth * (1.0 - smoothstep(0.5 * span, span, distance_));
            if (size > 0.005) {
                let cap = atomicAdd(&order[2].count, 1u);
                if (cap < CAPS) {
                    cap_height = size;
                    let lean = ((luck.y - 0.5) * wind + (luck.w - 0.5) * cross(up, wind)) * 0.44;
                    grass[arrayLength(&grass) - cap - 1u] = Tuft(root, size, sun, bits, ambient, luck.y, lean, f32(species), 0.0, size);
                } else { atomicMin(&order[2].count, CAPS); }
            }
        }
    }
    if (height < 0.015) { return; }
    // Keep three blades out to the edge of the meadow. The others fall
    // away between clumps, leaving the same roots, light and silhouette.
    let tuft = Tuft(root, height, sun, seed_, ambient, warmth, gust, bloom, brush.w, cap_height);
    let room = arrayLength(&grass) - CAPS - EXTRA - VISITS;
    let slot = atomicAdd(&order[0].count, 1u);
    if (slot < room) { grass[slot] = tuft; }
    else { atomicMin(&order[0].count, room); }
    if (!mars && bloom > 0.0 && height > 0.12 && distance_ < 15.0 && sun_mu > 0.01 && unit(hash(seed_+413u)) < F.butterflies*0.018) {
        let j = atomicAdd(&order[4].count,1u);
        if (j < VISITS) { grass[room+j] = tuft; }
        else { atomicMin(&order[4].count,VISITS); }
    }
    if (distance_ < far) {
        let j = atomicAdd(&order[1].count, 1u);
        if (j < EXTRA) {
            grass[room + VISITS + j] = tuft;
            atomicMax(&order[3].count, j + 1u);
        }
        else { atomicMin(&order[1].count, EXTRA); }
    }
}
