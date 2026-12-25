// WHY: clouds are a layer on the round world. A shaft of sun and a line of sight meet the same wet patches
// from either side. As in air.wgsl, distances here are in kilometres.

const NIGHT = vec3f(0.0026, 0.0040, 0.0076);
const BASE = 3.1;
const THICK = 2.8;
const TOP = BASE + THICK;

fn vapour(p: vec3f) -> vec4f { return textureSampleLevel(mist, repeat_, p, 0.0); }

// Width in repeats of the volume. The finest level has 128 samples per side.
fn air_wave(p: vec3f, width: f32) -> vec4f {
    return textureSampleLevel(mist, repeat_, p, log2(max(1.0, 128.0 * width)));
}

// Wind across the hills. Project the wind onto the tangent plane so it never lifts the whole layer out of the air.
fn drift(up: vec3f) -> vec3f {
    return turned(breeze_at(turned(up,F.spin),F.wind),-F.spin);
}

// Rotate the large fronts with the globe. Let individual tufts grow in
// the local field, so the view from below and the shadows agree.
fn bank(p: vec3f, footprint: f32) -> f32 {
    return tufted(p, weather_at(p), footprint);
}

// The fronts are thousands of kilometres wide. A short ray through the layer
// may ask for them at its ends and pass what lies between to `tufted`.
fn weather_at(p: vec3f) -> f32 {
    return front(turned(p,F.spin)) + (F.clouds - 0.5) * 0.62;
}

fn tufted(p: vec3f, weather: f32, footprint: f32) -> f32 {
    var wet = weather;
    if (footprint > 36.0) { return wet; }
    let curl = vapour(p / 816.0);
    let group = air_wave(p / 121.0 + 0.18 * (curl.gbr - 0.5), footprint / 95.0);
    wet += (1.0 - smoothstep(1.0, 36.0, footprint)) * mix(0.35, 0.09, smoothstep(0.28, 4.5, footprint)) * (group.g - 0.5);
    if (footprint > 3.0) { return wet; }
    let clumps = air_wave(p / 22.0, footprint / 22.0);
    return wet + (1.0 - smoothstep(0.13, 3.0, footprint)) * (0.50 * (clumps.g - 0.5) + 0.22 * (clumps.b - 0.48));
}

// A wide penumbra on the ground. Follow the sunlight up through three slices of the layer.
fn cloud_sun(world: vec3f, up: vec3f, high: f32, mu: f32) -> f32 {
    return cloud_light(world, up, high, F.sun, mu);
}
fn cloud_light(world: vec3f, up: vec3f, high: f32, source: vec3f, mu: f32) -> f32 {
    if (F.clouds <= 0.0 || high >= TOP || mu <= 0.0 || (F.flags & NO_SHADOWS) != 0u) { return 1.0; }
    let at = world - drift(up);
    let step = source / max(mu, 0.035);
    let low = max(high, BASE);
    let span = TOP - low;
    let size = length(world + F.middle * 0.001) / F.focal;
    let a = bank(at + step * (low - high + span * 0.20), size);
    let b = bank(at + step * (low - high + span * 0.44), size);
    let c = bank(at + step * (low - high + span * 0.68), size);
    let shadow = smoothstep(-0.014, 0.14, max(a, max(b, c - 0.04)));
    return 1.0 - 0.74 * shadow * smoothstep(0.0, 0.8, span) * smoothstep(0.0, 0.10, mu) * min(1.0, F.clouds * 5.0);
}
