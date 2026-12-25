// WHY: coastlines belong to the sphere. Sample a fixed volume on its surface so
// the poles and the far side join up, and let the clouds alone follow the wind.
fn blue_planet(n: vec3f, view: vec3f, mu: f32, facing: f32, normal: vec3f, sun: vec3f, aa: f32) -> vec3f {
    let north = normalize(vec3f(0.52, 0.74, -0.44));
    let lat = clamp(dot(n, north), -1.0, 1.0);
    let mass = vapour(n * 0.61 + 0.37);
    let grain = vapour(n * 3.2);
    // Bend broad continents into peninsulas, then cut bays and chains of islands.
    let bent = n + 0.31 * (mass.gbr - 0.5) + 0.062 * (grain.bga - 0.5);
    let plate = vapour(0.54 * bent + vec3f(0.833, 0.746, 0.503));
    let ridge = vapour(1.42 * bent + 0.18 * (plate.gbr - 0.5));
    let shore = dot(plate.rga, vec3f(0.68, 0.16, 0.06)) + 0.10 * ridge.g
        + 0.042 * (grain.a - 0.5) - F.ocean;
    let land = smoothstep(-0.009, 0.009, shore);
    let shallow = smoothstep(-0.066, 0.005, shore);
    let climate = abs(lat) + 0.22 * (mass.r - 0.5) + 0.04 * (grain.g - 0.5);
    let dry = smoothstep(0.16, 0.36, climate) * (1.0 - smoothstep(0.45, 0.70, climate));
    let rock = mix(vec3f(0.036, 0.105, 0.041), vec3f(0.45, 0.259, 0.103), dry) * (0.53 + 0.81 * grain.g);
    let glint = pow(clamp(dot(reflect(view, normal), sun), 0.0, 1.0), 70.0);
    let ocean = mix(vec3f(0.004, 0.046, 0.205), vec3f(0.018, 0.236, 0.352), shallow)
        * (0.74 + 0.48 * mass.g) + glint * vec3f(0.26, 0.31, 0.34);
    let ice = smoothstep(0.84, 0.99, climate + 0.08 * land);
    let ground = mix(mix(ocean, soil_tint(n,rock), land), vec3f(0.74, 0.84, 0.94), ice);

    let at = 6375.4*n-breeze_at(n,weather_time());
    let clouds = 0.96*overcast(at,6375.4*aa/max(0.18,facing),F.cloud_cover);
    let cover = mix(ground, vec3f(0.85, 0.92, 0.99), clouds);
    let day = max(0.0, mu);
    let twilight = smoothstep(-0.19, 0.22, mu);
    let sky = vec3f(0.048, 0.21, 0.52) * pow(clamp(1.0 - facing, 0.0, 1.0), 2.3);
    return cover * (0.003 + day + 0.075 * twilight) + sky * (0.09 + twilight);
}
