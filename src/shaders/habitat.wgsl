//! uses living tuft wake
// WHY: a soft dark splat puts the stems in contact with the soil. At dusk a few of the plants also
// have a firefly above them. Both stay with their clump, however far the eye moves.
@group(0) @binding(2) var<storage, read> grass : array<Tuft>;

struct Foot {
    @builtin(position) at : vec4f,
    @location(0) root : vec3f,
    @location(1) lean : vec3f,
    @location(2) width : f32,
    @location(3) sun : f32,
    @location(4) fade : f32,
}

@vertex
fn base(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Foot {
    let g = grass[arrayLength(&grass) - CAPS - EXTRA + i];
    let up = normalize(g.root - F.middle);
    let mu = dot(up, F.sun);
    let light = select(0.0, min(1.0, g.sun.x * 0.4), (F.flags & NO_SHADOWS) == 0u) * smoothstep(0.0, 0.25, mu);
    let h = max(g.height, g.cap_height * 1.65);
    let lean = h * 0.46 * (select(g.gust, vec3f(0.0), g.cap_height > 0.0) - (F.sun - up * mu) / max(mu, 0.42)) * light;
    let width = h * 0.39;
    // A tall stem may be visible with its foot behind the eye. Projecting
    // the foot at the near plane would then shade most of the picture.
    if (!in_view(F, g.root + lean * 0.5, 1.6 * width + 0.5 * length(lean))) {
        return Foot(vec4f(2, 2, 2, 1), g.root, lean, width, light, close_share(g));
    }
    let a = pixel(g.root);
    let b = pixel(g.root + lean);
    let z = max(F.near, dot(g.root, F.ahead));
    let r = 1.6 * width * shown_focal() / z;
    let p = (a + b) * 0.5 + square(v) * (r + 0.5 * abs(b - a));
    return Foot(screen(p, z), g.root, lean, width, light, close_share(g));
}

@fragment
fn shade(f: Foot) -> @location(0) vec4f {
    let at = f.at.xy * vec2f(F.width, F.height) / F.shown + F.shift;
    let near = ground_near(at);
    if (near <= 0.0) { discard; }
    let off = (at - axis_of(F)) / F.focal;
    let diff = (F.ahead + off.x * F.right - off.y * F.up) * (F.deep / near) - f.root;
    let along = clamp(dot(diff, f.lean) / max(1e-6, dot(f.lean, f.lean)), 0.0, 1.0);
    let d = (diff - along * f.lean) / f.width;
    let opacity = exp(-1.9 * dot(d, d)) * (0.119 + f.sun * 0.064) * (1.0 - 0.54 * along);
    return vec4f(0.015, 0.019, 0.024, opacity*f.fade);
}

struct Glow {
    @builtin(position) at : vec4f,
    @location(0) uv : vec2f,
    @location(1) colour : vec3f,
}

@vertex
fn firefly(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Glow {
    let g = grass[arrayLength(&grass) - CAPS - EXTRA + i];
    let up = normalize(g.root - F.middle);
    let night = 1.0 - smoothstep(-0.15, 0.06, dot(F.sun, up));
    let dice = unpack4x8unorm(hash(g.seed + 251u));
    let skip = Glow(vec4f(2, 2, 2, 1), vec2f(0), vec3f(0));
    if (night == 0.0 || dice.x >= F.flies * 0.044 || g.height < 0.08) { return skip; }
    let t = F.wind + dice.y * 70.0;
    let pulse = smoothstep(-0.4, 0.94, sin(2.4 * t + sin(t * 0.7)));
    let height = g.height * (1.6 + dice.w * 4.0);
    let brush = brushed(g.root, up, 3.8);
    let leap = (brush.xyz * 2.2 + up * (0.8 + dice.x)) * brush.w;
    let p = g.root + leap + up * height + min(height, 0.26) * vec3f(sin(t * 1.7), cos(t * 2.2), sin(t * 1.62));
    let z = dot(p, F.ahead);
    if (z < F.near) { return skip; }
    let radius = clamp(shown_focal() * 0.084 / z, 2.4, 35.0);
    let bright = smoothstep(0.20, 1.2, z) * smoothstep(0.08, 0.15, g.height);
    let colour = mix(vec3f(1, 0.46, 0.07), vec3f(0.81, 1, 0.28), dice.z);
    let q = square(v);
    return Glow(screen(pixel(p) + q * radius, z), q, colour * (0.03 + pulse) * night * bright * close_share(g));
}

@fragment
fn flash(g: Glow) -> @location(0) vec4f {
    if (behind_ground(g.at)) { discard; }
    let r2 = dot(g.uv, g.uv);
    let light = exp(-150.0 * r2) + 0.27 * exp(-23.0 * r2) + 0.07 * exp(-3.6 * r2);
    return vec4f(g.colour * light, 1.0);
}
