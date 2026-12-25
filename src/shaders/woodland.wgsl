// WHY: the wood seen from the next hill must grow in the same places
// as the individual trees. Average the small clearings as they recede.
fn below_treeline(up: vec3f, high: f32) -> f32 {
    return 1.0 - smoothstep(0.60, 0.87, snow_on(up, high));
}

fn shelter_at(spot: Spot, width: f32) -> f32 {
    let stand = noise_in(spot, 15u, 419u) * (1.0 - smoothstep(28.0, 76.0, width));
    let gap = noise_in(spot, 12u, 532u) * (1.0 - smoothstep(3.0, 10.0, width));
    return smoothstep(-0.25, 0.26, stand + 0.48 * gap - 0.5 * arid_at(spot));
}

fn tree_density(here: vec3f, biome: vec3f, temperate: f32, shelter: f32) -> f32 {
    let clearing = woodland_share(here);
    let glade = 1.0 - smoothstep(15.0, 65.0, length(here.xz - vec2f(-84, 138)));
    return (1.0-0.91*biome.y)*(1.0+0.44*biome.x)*clearing * temperate * max(glade * 0.91, 0.035 + 0.93 * shelter) * F.woods;
}
