// WHY: at a distance a stand still hides the hillside even when its
// separate crowns are too small to draw. Carry that share of the wood
// in the material of the visible ground, under the same light and air.
fn distant_wood(rel: vec3f, up: vec3f, n: vec3f, view: vec3f, rough: f32, cell: f32, soil: vec3f) -> vec3f {
    let distance_ = length(rel);
    let range = canopy_range();
    let share = F.far_wood * F.canopy * smoothstep(0.18*range, 0.86*range, distance_)
              * (1.0 - smoothstep(18000.0, 45000.0, distance_));
    if (share <= 0.0 || F.woods <= 0.0) { return soil; }
    let spot = Spot(F.eye_at, F.eye_rest + rel);
    let level = smoothstep(0.70, 0.84, dot(n, up)) * smoothstep(0.80, 0.89, rough);
    let temperate = below_treeline(up, altitude(spot)) * level;
    if (temperate <= 0.0) { return soil; }

    let across = abs(dot(n,view));
    let width = max(0.58*cell, distance_ / (F.focal * max(0.30, across)));
    let biome = climate(up);
    let density = tree_density(in_bank(rel), biome, temperate, shelter_at(spot, width));
    // The tips and the shadowed gaps between them stay fixed to the
    // hillside. Filter the last few metres on the same scale as the soil.
    let p = vec3f(F.eye_at & vec3i(262143)) * F.unit + spot.rest;
    let clumps = detail_at(p / 256.0, width / 256.0);
    let tips = detail_at(p / 64.0 + 0.12*clumps.agr, width / 64.0);
    let texture_ = 1.0 + 1.15*(clumps.a-0.5) + 1.62*(tips.b-0.5);
    let cover = clamp(density * texture_ * mix(0.85, 0.47, across), 0.0, 0.92);
    let needles = mix(vec3f(0.021,0.051,0.031), vec3f(0.038,0.094,0.042), biome.x);
    return mix(soil, needles, share * cover);
}
