// WHY: the moon belongs behind the air and the cloud layer, as do the stars it covers.
// The sun lights a sphere. Dark plains and crater rims turn with its face.
fn moon_at(view: vec3f, stars: vec3f, sun_height: f32) -> vec3f {
    if (F.moonlight == 0.0) { return stars; }
    let moon = F.moon;
    let radius = F.moon_radius;
    let off = length(view - moon) / radius;
    if (off > 9.0) { return stars; }
    let dusk_ = (1.0 - smoothstep(-0.2, 0.08, sun_height)) * (1.0-smoothstep(25.0,1800.0,F.high));
    let halo = vec3f(0.76, 0.86, 1.0) * dusk_ * F.moonlight *
        (0.0026 * exp(-1.7 * abs(off - 1.0)) + 0.0024 * exp(-0.089 * off * off));
    let aa = 0.55 / (radius * F.focal);
    if (off > 1.0 + aa) { return stars + halo; }
    // The same ray meets the orbital globe in neighbours_in. A
    // screen-facing disc would drag the maria along as the eye moves.
    let side = (view*dot(view,moon)-moon)/sin(radius);
    let facing = sqrt(max(0.0,1.0-dot(side,side)));
    let n = normalize(side-view*facing);
    let basis = surface_frame(F.other_spin);
    let surface = basis*n;
    let plain = vapour(surface * 0.34 + 0.38).r;
    let hills = vapour(surface * 0.53 + 0.15).g;
    let dust = vapour(surface * 1.85).a;
    let pits = vapour(surface * 4.1 + 0.26).b;
    let dark = smoothstep(0.45, 0.66, plain + 0.62 * (hills - 0.5) + 0.30 * (dust - 0.5));
    var albedo = (1.0 - 0.68 * dark) * (0.28 + 0.42 * hills + 0.55 * dust + 0.5 * pits);
    let sunlight = basis*F.other_sun;
    albedo *= basin_colour(9u,surface,sunlight,aa/max(0.10,facing));
    let cosine = dot(n, F.other_sun) + 0.07 * (hills + dust - 1.0);
    let direct = smoothstep(-0.03, 0.1, cosine) * (0.47 + 0.53 * max(0.0, cosine));
    let space = smoothstep(25.0, 1800.0, F.high);
    let ground = vec3f(0.0022, 0.0030, 0.0045) + vec3f(1.0, 0.935, 0.84) * direct * albedo * 0.031;
    let above = vec3f(0.003, 0.004, 0.006) + vec3f(0.33, 0.31, 0.29) * max(0.0, cosine) * mix(0.62, 1.0, albedo);
    let light = mix(ground, above, space);
    return mix(light * F.moonlight, stars, smoothstep(1.0 - aa, 1.0 + aa, off)) + halo;
}
