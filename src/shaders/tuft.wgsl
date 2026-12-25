// WHY: a clump of grass and its flowers grow from one splat, and share its light and the gust above it.
struct Tuft {
    root : vec3f,
    height : f32,
    sun : vec3f,
    seed : u32,
    sky : vec3f,
    warmth : f32,
    gust : vec3f,
    flower : f32,       // in the opposite list, the species of a mushroom
    pressed : f32,
    cap_height : f32,
}

// The seed pass can read the trees. The meadow already has eight storage bindings.
struct SeedPage { index : u32, maturity : f32, wood : f32 }

const AGARIC = 0u;
const BOLETE = 1u;
const CHANTERELLE = 2u;
const PARASOL = 3u;
const MOREL = 4u;
const BUTTON = 5u;

fn mushroom_patch(region: u32) -> bool {
    return unit(hash(region + 274u)) < 0.05 * F.mushrooms;
}

// The lists share one binding. The shorter blades end before the main stems.
const CAPS = 4096u;
const EXTRA = 65536u;

// Flowers have a wider silhouette. Keep their petals, the smaller blades,
// their shadows and the lights until the last of each clump fades away.
fn full_range(seed: u32, bloom: f32) -> f32 {
    let roll = unpack4x8unorm(seed).x;
    return select(26.0 - 10.0*roll, (64.0 - 8.0*roll) * F.foliage_range, bloom != 0.0);
}
fn close_share(g: Tuft) -> f32 {
    let full = full_range(g.seed,g.flower);
    return 1.0-smoothstep(full*0.52,full,length(g.root));
}

// The stems and their visitors must agree on where a bent flower ends.
const VISITS = 384u;
fn stem_tip(g: Tuft, up: vec3f, reach: vec3f, h: f32) -> vec3f {
    return g.root + (up*(1.0-0.82*g.pressed)+reach)*h;
}
fn blossom(g: Tuft, up: vec3f, side: vec3f, forward: vec3f) -> vec3f {
    let angle = unpack4x8unorm(hash2(g.seed,6u)).x*6.283185;
    let spread = cos(angle)*side+sin(angle)*forward;
    return stem_tip(g,up,0.17*spread+g.gust,g.height*1.34);
}
