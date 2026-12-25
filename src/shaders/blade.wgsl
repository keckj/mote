//! uses tone living tuft
// WHY: long narrow splats for stems, round ones for petals. They turn about the root and bend further towards
// the tip. Soil and stones still win at their own depth, even in a bank viewed from below.

@group(0) @binding(2) var<storage, read> grass : array<Tuft>;

struct Blade {
    @builtin(position) at : vec4f,
    @location(0) uv : vec2f,
    @location(1) colour : vec4f,
    @location(2) shape : vec2f,
}

fn stem(vertex: u32, index: u32) -> Blade {
    let g = grass[index];
    let up = normalize(g.root - F.middle);
    let side = normalize(cross(up, select(vec3f(0, 0, 1), vec3f(1, 0, 0), abs(up.z) > 0.8)));
    let forward = cross(side, up);
    let k = vertex / 6u;
    let fern = g.flower < 0.0;
    let flower = g.flower > 0.0 && k >= 6u;
    let petal = flower && k > 6u;
    let seed_ = unpack4x8unorm(hash(g.seed));
    let dice = unpack4x8unorm(hash2(g.seed, select(k, 6u, flower)));
    let angle = dice.x * 6.283185;
    let spread = cos(angle) * side + sin(angle) * forward;
    let h = g.height * select(0.54 + 0.63 * dice.z, 1.34, flower);
    var reach = spread * select(0.17 + dice.w * 0.57, 0.17, flower) + g.gust;
    if (fern) { reach = spread * (0.38 + 1.28 * dice.w) + g.gust * 0.81; }
    var bend = h * 0.23 * reach;
    if (fern) { bend -= up * (0.38 * h); }
    let root = g.root + spread * h * (0.03 + 0.11 * dice.y) - up * (0.026 + 0.07 * h);
    let tip = stem_tip(g,up,reach,h);
    let green = mix(vec3f(0.06, 0.16, 0.022), vec3f(0.36, 0.205, 0.039), g.warmth);
    let back = max(0.0, dot(F.sun, normalize(g.root)));
    let direct = (0.40 + 0.40 * max(dot(up, F.sun), 0.0) + 0.38 * back) / 3.14159;
    var colour = green * (0.65 + 0.8 * dice.y);
    var a = root;
    var b = tip;
    var radius = h * select(0.031, 0.009, flower);
    if (fern) {
        b -= up * (0.59 * h * dice.w);
        radius = h * 0.151;
        colour = mix(vec3f(0.014, 0.102, 0.019), vec3f(0.147, 0.39, 0.04), dice.y);
    }
    if (petal) {
        let turn = seed_.x * 6.283185 + f32(k - 7u) * 1.256637;
        let towards = normalize(up - 0.48 * spread);
        let x = normalize(cross(forward, towards));
        let out = x * cos(turn) + cross(towards, x) * sin(turn);
        a = tip;
        b = tip + h * (0.125 * out + 0.04 * towards);
        radius = h * 0.047;
        colour = mix(vec3f(0.97, 0.112, 0.01), vec3f(1.0, 0.77, 0.26), seed_.z);
        if (g.flower > 1.39) { colour = mix(vec3f(0.19, 0.057, 0.7), vec3f(0.54, 0.31, 0.96), seed_.y); }
        if (seed_.w < 0.22) { colour = vec3f(1.0, 0.94, 0.8); }
        if (k == 12u) {
            a = tip + h * (0.023 * towards - 0.031 * x);
            b = tip + h * (0.023 * towards + 0.031 * x);
            radius = h * 0.031;
            colour = vec3f(0.28, 0.09, 0.006);
        }
    }
    let za = dot(a, F.ahead);
    let zb = dot(b, F.ahead);
    if (min(za, zb) < F.near) { return Blade(vec4f(2, 2, 2, 1), vec2f(0), vec4f(0), vec2f(0)); }
    let start = pixel(a);
    let end = pixel(b);
    let along = end - start;
    let normal = normalize(vec2f(-along.y, along.x) + 1e-5);
    let z = 0.5 * (za + zb);
    let scale = shown_focal() / z;
    let half_ = min(radius * scale, 80.0);
    let width = max(half_, 0.65);
    let bend_px = pixel((a + b) * 0.5 - bend) - (start + end) * 0.5;
    let flex = select(clamp(dot(bend_px, normal), -6.0 * width, 6.0 * width), 0.0, petal);
    let q = square(vertex);
    let t = q.y * 0.5 + 0.5;
    let across = q.x * (width + abs(flex) * 0.5) + flex * 0.5;
    let p = start + t * along + normal * across;
    let far = select(1.0,close_share(g),k >= 3u);
    let fade = min(1.0, half_ / width) * smoothstep(0.025, 0.2, z) * far;
    let tint = select(mix(0.095, 1.22, t * (0.25 + 0.75 * t)), 0.94, petal);
    let light = colour * tint * (g.sky * 0.77 + g.sun * direct);
    return Blade(screen(p, mix(za, zb, t)), vec2f(across / width, t), vec4f(shown(light), fade),
        vec2f(flex / width, select(select(0.0, 1.0, petal), -1.0, fern)));
}

@vertex
fn corner(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Blade {
    return stem(v, i);
}

@vertex
fn cluster(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Blade {
    return stem(v + 18u, arrayLength(&grass) - CAPS - EXTRA + i);
}

@fragment
fn show(b: Blade) -> @location(0) vec4f {
    let t = b.uv.y;
    let curve = 4.0 * t * (1.0 - t);
    let signed_x = b.uv.x - b.shape.x * curve;
    let x = abs(signed_x);
    var width = select((1.0 - t * t) * (0.7 + 0.3 * curve), sqrt(max(curve, 0.0)), b.shape.y > 0.0);
    if (b.shape.y < 0.0) {
        let rib = 0.5 + 0.5 * cos(82.0 * t - 3.4 * x);
        width = 0.062 + (0.97 - 0.55 * t) * curve * smoothstep(0.02, 0.46, rib);
    }
    let span = fwidth(b.uv.x);
    let aa = clamp(span * 0.6, 0.045, 0.9);
    let alpha = (1.0 - smoothstep(width - aa, width + aa, x)) * b.colour.a;
    if (alpha < 0.035 || behind_ground(b.at)) { discard; }
    // Resolve the fold, central vein and fine fibres only when the blade
    // covers enough pixels. A flower has a warm throat and lighter tips.
    var pigment = b.colour.rgb;
    let detail = 1.0-smoothstep(0.12,0.86,span);
    if (detail > 0.0) {
        let vein = 1.0-smoothstep(0.018,0.082+span,x);
        let edge = smoothstep(0.55,0.98,x/max(0.01,width));
        let grooves = cos(24.0*x + 1.3*sin(6.0*t)) * (1.0-smoothstep(0.025,0.18,span));
        let fold = 0.91 + 0.14*smoothstep(-0.15,0.15,signed_x) + 0.17*vein + 0.11*edge + 0.05*grooves;
        if (b.shape.y > 0.0) {
            let throat = 1.0-smoothstep(0.05,0.67,t);
            pigment *= mix(vec3f(1.0),vec3f(1.12,0.69,0.39),throat*detail);
        }
        pigment *= mix(1.0,fold,detail);
    }
    return vec4f(pigment, alpha);
}
