// WHY: the branches, shadow on the soil and reflection in the lake share the very same tree.
struct Stems { vertices : u32, count : atomic<u32>, first : u32, base : u32 }
// Keep the four indirect draws first. The list behind them has room
// for every tree, so no patch depends on which workgroup finished first.
struct Wood {
    draws : array<Stems, 4>,
    count : atomic<u32>,
    nearby : array<u32>,
}

struct Pine {
    root : vec3f,
    height : f32,
    crown : vec3f,     // branch pigment up close, colour through the air for a distant crown
    seed : u32,
    light : vec3f,
    fade : f32,
}

const HOSTS = 256u;
// An ultrawide view over the tropical wood asked for 574,349 crowns.
// A short list loses a different part of the wood in every frame.
const CANOPIES = 1048576u;
const SPRAYS = 129u; // trunk and sixteen whorls of eight boughs
const SHADE_RANGE = 275.0;
fn pine_shadow(up: vec3f, height: f32) -> vec3f {
    let mu = dot(up, F.sun);
    return (up * mu - F.sun) * (height / max(0.32, mu));
}

fn trunk_lean(tree: Pine, right: vec3f, forward: vec3f) -> vec3f {
    let style = unpack4x8unorm(hash(tree.seed + 17u));
    let wind = 0.016 * sin(1.6 * F.wind + style.x * 7.0) + 0.005 * sin(F.wind * 2.81);
    return right * (wind + 0.065 * (style.w - 0.5)) + forward * (0.04 * (style.x - 0.5));
}
