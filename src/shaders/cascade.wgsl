//! uses living light
// WHY: water keeps the speed, direction and colour of the part of the spring it came from.
// A drop stretches along its path, then breaks on the sloping rock into foam, spray and mist.
@group(0) @binding(2) var mist : texture_3d<f32>;
@group(0) @binding(3) var repeat_ : sampler;

// Cross sections of the stored field every 8 m down the slope. Used only to start the
// spray. A rock, even a loose stone, still cuts each drop at its actual depth.
const SLOPE = array<f32, 99>(
    -225.5, -231.9, -239.8, -247.0, -253.2, -259.8, -263.1, -265.6, -266.4,
    -220.0, -225.7, -232.6, -239.3, -246.1, -250.7, -253.9, -255.8, -257.2,
    -214.8, -220.3, -226.7, -233.5, -240.6, -245.4, -247.0, -247.4, -247.4,
    -208.6, -215.9, -222.2, -229.2, -235.2, -239.3, -241.0, -241.5, -240.8,
    -202.2, -210.7, -218.1, -223.9, -228.6, -231.3, -234.5, -235.2, -233.9,
    -195.2, -205.0, -213.7, -219.6, -223.8, -225.8, -227.1, -227.5, -226.0,
    -191.0, -199.2, -208.3, -215.4, -219.7, -222.0, -222.3, -220.9, -218.6,
    -184.2, -196.1, -202.9, -209.2, -214.3, -217.4, -217.2, -216.6, -215.3,
    -178.6, -190.7, -199.3, -203.9, -207.8, -212.2, -213.8, -214.0, -210.5,
    -175.8, -182.6, -193.9, -200.8, -205.2, -208.0, -210.1, -210.1, -205.6,
    -173.4, -178.5, -186.9, -195.9, -202.1, -205.6, -206.6, -206.2, -202.5,
);

fn impact(xz: vec2f) -> f32 {
    let v = clamp((xz - vec2f(64, -40)) / 8.0, vec2f(0), vec2f(8, 10));
    let cell = min(vec2u(v), vec2u(7, 9));
    let f = v - vec2f(cell);
    let i = cell.x + 9u * cell.y;
    return mix(mix(SLOPE[i], SLOPE[i+1u], f.x), mix(SLOPE[i+9u], SLOPE[i+10u], f.x), f.y);
}

struct Jet {
    @builtin(position) at : vec4f,
    @location(0) uv : vec2f,
    @location(1) tint : vec4f,
    @location(2) phase : vec3f,
}

fn relative(p: vec3f) -> vec3f { return p.x * F.cliff_x + p.y * F.cliff_up + p.z * F.cliff_z; }

// A splat as long as the path it sweeps out. Keep the two depths at either end.
fn streak(v: u32, at: vec3f, speed: vec3f, width: f32, interval: f32, tint: vec4f, phase: vec3f) -> Jet {
    let p = F.cliff + relative(at);
    let z = dot(p, F.ahead);
    let far = 1.0 - smoothstep(1600.0, 3200.0, length(p));
    let dead = Jet(vec4f(2, 2, 2, 1), vec2f(0), vec4f(0), phase);
    if (z <= F.near || far == 0.0 || !in_view(F, p, width + length(speed) * interval)) { return dead; }
    let travel = relative(speed) * interval;
    let step = travel * min(1.0, (z - F.near) / max(0.001, abs(dot(travel, F.ahead))));
    let q = square(v);
    let dir = normalize(pixel(p + step) - pixel(p - step) + vec2f(1e-4, 0));
    let end = p + q.y * step;
    let depth = dot(end, F.ahead);
    let size = width * shown_focal() / max(F.near, depth);
    let r = clamp(size, 0.75, F.shown.y * 0.4);
    let centre = pixel(end) + r * (q.x * vec2f(-dir.y, dir.x) + q.y * dir);
    let alpha = tint.a * min(1.0, size / r) * far * smoothstep(0.1, 0.8 + width, z);
    return Jet(screen(centre, depth), q, vec4f(tint.rgb, alpha), phase);
}

// The openings follow the curve of the overhang. Each has its own speed and width.
// x, height, distance across the cliff, speed at the lip.
const SPRINGS = array<vec4f, 6>(
    vec4f(30, 30, -22, 7.3), vec4f(35, 29, -14, 9.0), vec4f(38, 31, -7, 8.2),
    vec4f(39.6, 48, 2.8, 6.7), vec4f(43, 25, 10, 5.4), vec4f(45, 28, 22, 6.5));
const WIDTHS = array<f32, 6>(1.4, 3.2, 4.7, 6.4, 2.4, 2.1);
const JETS = 40960u;
// Four smaller curtains join the upper channels to the lower ones. Each slope
// is the tangent measured across the splash zone, in the same frame as SLOPE.
const LIPS = array<vec4f, 4>(
    vec4f(6.5, 28.1, -60, 5.28), vec4f(39.6, 41.1, 82, 5.34),
    vec4f(15, 18.6, 145, 5.85), vec4f(-3.5, -120.3, -201, 6.56));
const FEET = array<vec3f, 4>(
    vec3f(46, -226.2, -64), vec3f(75, -167.7, 78), vec3f(49, -141.6, 141), vec3f(32, -256.0, -205));
const GRADES = array<vec2f, 4>(vec2f(-0.96, 0.71), vec2f(-0.47, 0.3), vec2f(-0.35, 0.34), vec2f(-0.79, -0.62));
const MAIN = 48896u;
const TRIBUTARY = 15488u;

@vertex
fn falls(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Jet {
    let seed_ = hash(i + 237723u);
    let a = unpack4x8unorm(seed_);
    let b = unpack4x8unorm(hash(seed_));
    let t = F.wind;
    let k = array<u32, 12>(0u, 1u, 1u, 2u, 2u, 2u, 3u, 3u, 3u, 3u, 4u, 5u)[i % 12u];
    let small = i >= MAIN;
    let branch = (max(i, MAIN) - MAIN) / TRIBUTARY;
    let id = select(i, (i - MAIN) % TRIBUTARY, small);
    let drops = select(JETS, 12800u, small);
    let spring = select(SPRINGS[k], LIPS[branch], small);
    let width_ = select(WIDTHS[k], array<f32, 4>(3.7, 5.0, 3.4, 4.5)[branch], small);
    let strand = (2.0 * a.x - 1.0) * width_;
    let across = spring.z + strand;
    let foot_ = FEET[branch];
    let fall = select(7.0, sqrt(2.0 * (spring.y - foot_.y) / 9.81), small);
    let span = fall + 0.77;
    let seconds = fract(t / span + unit(hash(i + 77u))) * span;
    let born = t - seconds;
    let pulse = sin(2.4 * born + across * 0.6) + 0.53 * sin(7.7 * born - across);
    let split = sin(across * 2.14) * 0.54 + 0.24 * sin(across * 5.1);
    let origin = spring.xyz + vec3f(0.27 * strand, split + 0.32 * a.w, strand);
    let speed = spring.w + 0.21 * pulse + 0.38 * split;
    let jet = vec3f(speed, 0.65 * split - select(0.0, 2.6, small || k == 3u), 0.25 * strand + 0.13 * pulse);
    let day = smoothstep(-0.15, 0.22, dot(F.cliff_up, F.sun));
    let blue = smoothstep(-30.0, 25.0, across + 2.0 * pulse);
    let light = mix(vec3f(0.10, 0.16, 0.25), mix(vec3f(0.74, 0.82, 0.89), vec3f(1.0, 0.97, 0.94), blue), day);
    if (id < drops) {
        let fine = id > drops * 7u / 10u;
        let spread = select(0.45, 1.75, fine);
        let plume = smoothstep(0.9, 6.9, seconds);
        let wind = vec3f(0.02, -4.905, -0.084);
        let velocity = jet + (b.xyz - 0.5) * vec3f(0.64, 0.9, 1.15) * spread;
        let place = origin + seconds * (velocity + seconds * wind);
        let size = select(0.26 + 0.35 * b.w, 0.035 + 0.12 * b.w, fine) * (1.0 + 1.15 * plume);
        let width = select(0.048, 0.012, fine) * (1.0 + 0.58 * a.y);
        let foam = clamp(0.32 * a.z + 0.14 * pulse + 0.18 * split + 0.43 * plume + 0.30, 0.0, 1.0);
        let tint = mix(vec3f(0.12, 0.33, 0.39), vec3f(1.0, 1.05, 1.09), select(foam, 0.97, fine));
        let alpha = (0.36 + 0.60 * b.w) * (0.81 + 0.22 * pulse) * (1.0 - 0.52 * plume);
        return streak(v, place, velocity + 2.0 * wind * seconds, size, width,
            vec4f(tint * light, alpha * F.cascade), vec3f(across, born, 0));
    }
    // Scatter from the actual slope beneath each stream, with a bias downhill.
    let xz = origin.xz + fall * jet.xz + vec2f(1.0, -0.084 * fall * fall) + (b.xy - 0.5) * 4.0;
    let slope = foot_.y + dot(GRADES[branch], xz - foot_.xz);
    let foot = vec3f(xz.x, select(impact(xz), slope, small) + 0.46, xz.y);
    let angle = a.z * 6.283185;
    let out = vec3f(cos(angle), 0.0, sin(angle));
    if (id < drops + select(6144u, 2048u, small)) {
        let age = fract(t * 0.43 + unit(hash(i + 88u))) / 0.43;
        let launch = out * (2.0 + 8.0 * a.w) + vec3f(3.0, 3.2 + 11.0 * a.y, -3.2);
        let gravity = vec3f(0, -9.81, 0);
        let size = 0.04 + b.z * b.z * 0.46;
        let alpha = (1.0 - smoothstep(0.22, 2.30, age)) * 0.85;
        return streak(v, foot + age * (launch + gravity * age * 0.5), launch + gravity * age, size, 0.024,
            vec4f(light * vec3f(0.89, 1.0, 1.1), alpha * F.cascade), vec3f(across, b.z, 1));
    }
    // Mist rises in rolling puffs. It drifts across the cliff, slowly losing its edges.
    let age = fract(t * 0.162 + unit(hash(i + 417u)));
    let centre = foot + (vec3f(7.0, 18.0 + a.w * 50.0, -25.0) + out * 30.0) * age;
    let size = (3.0 + b.w * 6.2) * (0.48 + 1.7 * age);
    let alpha = 0.073 * sin(age * 3.14159) * (1.0 - age) * F.cascade;
    return streak(v, centre, vec3f(0), size, 0.0,
        vec4f(light * vec3f(0.60, 0.75, 0.88), alpha), vec3f(b.xy, 2.0 + age));
}

@fragment
fn torrent(w: Jet) -> @location(0) vec4f {
    let r2 = dot(w.uv, w.uv);
    if (r2 > 1.0 || behind_ground(w.at)) { discard; }
    var alpha = w.tint.a * exp(-3.2 * r2);
    var tint = w.tint.rgb;
    if (w.phase.z == 0.0) {
        let q = vec3f(w.phase.x * 0.19 + w.uv.x * 0.06, w.phase.y * 0.52 - w.uv.y * 0.03, 0.85);
        let rib = textureSampleLevel(mist, repeat_, q, 0.0);
        let foam = smoothstep(0.22, 0.78, rib.a + 0.26 * (rib.b - 0.5));
        tint *= 0.72 + 0.40 * foam;
        alpha *= 0.46 + 0.81 * foam;
    } else if (w.phase.z >= 2.0) {
        let q = vec3f(w.phase.xy + w.uv * 0.09, w.phase.z * 0.37);
        let noise = textureSampleLevel(mist, repeat_, q, 0.0);
        alpha *= 0.25 + 1.5 * noise.g;
    }
    return vec4f(tint, min(alpha, 1.0));
}
