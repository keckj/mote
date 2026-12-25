//! uses living
// WHY: windblown snow and mist are splats stretched along their velocity.
// Snow follows the local vertical anywhere.
struct Flake {
    @builtin(position) at : vec4f,
    @location(0) uv : vec2f,
    @location(1) tint : vec4f,
    @location(2) reach : f32,    // metres over which a bank of haze thins towards the ground: none for a flake
}

fn empty_flake() -> Flake { return Flake(vec4f(2, 2, 2, 1), vec2f(0), vec4f(0), 0.0); }

fn drop(p: vec3f, velocity: vec3f, radius: f32, colour: vec4f, vertex: u32) -> Flake {
    let z = dot(p, F.ahead);
    if (z <= F.near || colour.a < 0.001 || !in_view(F, p, radius * 2.0 + 1.0)) { return empty_flake(); }
    let size = shown_focal() / z;
    let width = clamp(size * radius, 0.84, 0.47 * F.shown.y);
    let at = pixel(p);
    let line = pixel(p + velocity * 0.018) - at;
    let dir = normalize(line + vec2f(0.001, 0.0));
    let q = square(vertex);
    let centre = at + vec2f(-dir.y, dir.x) * (width * q.x) + dir * (q.y * (width + min(6.0 * width, length(line))));
    let alpha = colour.a * min(1.0, size * radius / width) * smoothstep(0.05, 0.7, z);
    return Flake(screen(centre, z), q, vec4f(colour.rgb, alpha), select(0.0, 0.6 * radius, radius > 1.0));
}

@fragment
fn misty(w: Flake) -> @location(0) vec4f {
    if (behind_ground(w.at)) { discard; }
    let r2 = dot(w.uv, w.uv);
    if (r2 > 1.0) { discard; }
    // A bank of haze is tens of metres deep but drawn flat. Cut where the rock crosses that
    // plane, it left pale sheets with hard edges stacked along every cliff.
    var thin = 1.0;
    if (w.reach > 0.0) {
        let near = ground_near(w.at.xy / F.shown * vec2f(F.width, F.height) + F.shift);
        if (near > 0.00001) { thin = smoothstep(0.0, w.reach, F.deep / near - F.near / w.at.z); }
    }
    return vec4f(w.tint.rgb, w.tint.a * thin * exp(-4.2 * r2));
}

// A repeating cube of air, counted in whole steps so snow stays put when the eye moves.
// A slow front carries flurries in and out, even with the sun held fixed.
@vertex
fn flurry(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Flake {
    let seed_ = hash(i + 13121u);
    let a = unpack4x8unorm(seed_);
    let b = unpack4x8unorm(hash(seed_));
    let up = normalize(-F.middle);
    let wind = normalize(cross(up, select(vec3f(1, 0, 0), vec3f(0, 0, 1), abs(up.x) > 0.88)));
    let t = F.wind;
    let front = 0.5 + 0.5 * sin(t * 0.28 - 0.16 * sin(t * 0.77) + 0.26);
    let power = F.alpine * F.snow * (0.32 + 0.68 * front);
    let strength = smoothstep(0.0, 0.25, power - a.w * 0.86);
    if (strength == 0.0) { return empty_flake(); }
    let haze = i < 300u;
    let period = select(32.0, 256.0, haze);
    let mask = select(8191, 65535, haze);
    let origin = vec3f(F.eye_at & vec3i(mask)) * F.unit + F.eye_rest;
    let drift = (4.8 + 5.8 * b.y) * wind - (1.7 + 4.3 * b.z) * up;
    let wave = t * 1.9 + 12.0 * b.x;
    let travel = drift * t + wind * (2.4 * sin(t * 0.95) + 0.37 * sin(wave)) + 0.43 * up * cos(wave);
    let at = (fract(a.xyz + (travel - origin) / period) - 0.5) * period;
    let fade = 1.0 - smoothstep(0.34, 0.49, length(at) / period);
    let size = select(0.005 + 0.012 * b.x, 23.0 + 37.0 * b.x, haze);
    let opacity = select(0.69 + 0.31 * b.w, 0.34, haze) * strength * fade;
    let sun = smoothstep(-0.20, 0.17, dot(up, F.sun));
    let colour = mix(vec3f(0.18, 0.26, 0.39), vec3f(0.90, 0.95, 1.0), sun);
    return drop(at, drift, size, vec4f(colour, opacity), v);
}
