//! uses living flock migration
// WHY: birds by day, fire and gold at night. The flight is solved in swarm.wgsl.
@group(0) @binding(2) var<storage, read> swarm : array<Mote>;

struct Wing {
    @builtin(position) at : vec4f,
    @location(0) uv : vec2f,
    @location(1) colour : vec4f,
    @location(2) @interpolate(flat) profile : vec4f, // light shape, or the wing beat in x
}

fn fly(i: u32, vertex: u32, bright: bool, mirror: bool) -> Wing {
    let dice = unpack4x8unorm(hash(i + 8051u));
    let t = F.flight_time;
    let night = dusk(F.sun, F.flight_up);
    let q = square(vertex);
    if (select(night == 1.0, night == 0.0, bright)) { return Wing(vec4f(2, 2, 2, 1), q, vec4f(0), vec4f(0)); }
    let m = swarm[i];
    // Looking down at the reflection can put the real animal entirely above the picture.
    let real = F.flight + m.place;
    let h = dot(real, F.bank_up) - F.mirror;
    let rel = select(real, real - F.bank_up * (2.0 * h), mirror);
    let z = dot(rel, F.ahead);
    if (z < F.near || !in_view(F, rel, 1.0)) { return Wing(vec4f(2, 2, 2, 1), q, vec4f(0), vec4f(0)); }
    let scale = shown_focal() / z;
    let vis = smoothstep(1.0, 6.0, z) * (1.0 - smoothstep(190.0, 430.0, length(rel)));
    let dot_size = (0.105 + 0.092 * dice.z) * scale;
    if (!bright) {
        let span = max(1.35, 1.77 * dot_size);
        let beat = 0.28 + 0.44 * sin((17.0 + dice.y * 7.0) * t + dice.z * 36.0);
        let colour = vec3f(0.056, 0.066, 0.083) + dice.z * 0.082;
        return Wing(screen(pixel(rel) + q * span, z), q, vec4f(colour, vis * (1.0 - night) * min(1.0, dot_size * 0.92)), vec4f(beat));
    }
    // With 32 times as many lights, spread a similar amount of light over finer grains.
    let grain = select(1.0, 0.235, arrayLength(&swarm) > 8192u);
    let ink = m.tint;
    let cold = mix(vec3f(0.045, 0.30, 0.96), vec3f(0.075, 0.98, 0.85), smoothstep(0.0, 0.54, ink));
    let gold = mix(vec3f(1.0, 0.47, 0.14), vec3f(1.0, 0.89, 0.53), dice.y);
    let tint = mix(cold, gold, smoothstep(0.53, 0.86, ink));
    let pulse = 0.69 + 0.31 * sin(0.15 * dot(m.place, F.flight_right) - t * 2.3 + dice.x * 7.1);
    let light = vis * night * mix(0.52, 1.0, grain) * (pulse + 0.5 * m.flare) * (0.30 + 0.77 * dice.w) * min(1.0, dot_size * 1.5);
    // A dense light can miss every pixel centre. Convolve the core and halo with the
    // pixel footprint separately. Their variances add and each keeps its total light.
    let radius = grain * clamp(4.0 * dot_size, 2.4, mix(38.0, 15.0, smoothstep(0.0, 0.6, m.flare)));
    let filter2 = F.softness * F.softness;
    let variance = radius * radius / vec2f(70.0, 9.6);
    let blurred = variance + filter2;
    let power = vec2f(1.0, 0.067) * variance / blurred;
    let extent2 = radius * radius + 16.0 * filter2;
    let profile = vec4f(0.5 * extent2 / blurred, power);
    return Wing(screen(pixel(rel) + q * sqrt(extent2), z), q, vec4f(tint * light, 1.0), profile);
}

@vertex
fn birds(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Wing { return fly(i, v, false, false); }

@vertex
fn lights(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Wing { return fly(i, v, true, false); }

@fragment
fn bird(w: Wing) -> @location(0) vec4f {
    if (behind_ground(w.at)) { discard; }
    let x = abs(w.uv.x);
    let y = w.uv.y + w.profile.x * x - 0.48 * x * x;
    let alpha = exp(-12.0 * y * y - 1.8 * x * x);
    return vec4f(w.colour.rgb, w.colour.a * alpha);
}

@fragment
fn glow(w: Wing) -> @location(0) vec4f {
    if (behind_ground(w.at)) { discard; }
    let r2 = dot(w.uv, w.uv);
    let profile = dot(w.profile.zw, exp(-w.profile.xy * r2));
    return vec4f(w.colour.rgb * profile, 1.0);
}

// The same animal, turned over in the lake. Broken-up vertical streaks follow the moving water.
@vertex
fn reflected(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Wing {
    var w = fly(i, v, true, true);
    if (w.colour.a == 0.0) { return w; }
    let p = F.flight + swarm[i].place;
    let h = dot(p, F.bank_up) - F.mirror;
    let reflected_point = p - F.bank_up * (2.0 * h);
    let z = dot(reflected_point, F.ahead);
    let q = square(v);
    if (z < F.near || h < 0.0 || F.mirror >= -0.02) { return Wing(vec4f(2, 2, 2, 1), q, vec4f(0), vec4f(0)); }
    let wave_size = clamp(shown_focal() * 0.54 / z, 2.4, 25.0);
    let width = wave_size * select(1.0, 0.235, arrayLength(&swarm) > 8192u);
    let size = sqrt(width * width + 36.0 * F.softness * F.softness);
    let power = width * width / (size * size);
    let dice = unpack4x8unorm(hash(i + 661u));
    let wave = sin(F.wind * 2.3 + 0.67 * p.x + 0.41 * p.y + dice.x * 32.0);
    let centre = pixel(reflected_point) + wave_size * vec2f(0.27 * wave, wave * (0.32 + dice.y * 1.8));
    w.at = screen(centre + q * size * vec2f(1.0, 1.8), z);
    w.colour = w.colour * vec4f(0.19, 0.255, 0.325, 1) * (power * F.reflection);
    return w;
}

@fragment
fn streak(w: Wing) -> @location(0) vec4f {
    let v = (w.at.xy - F.shown * 0.5) / shown_focal();
    let ray = F.ahead + F.right * v.x - F.up * v.y;
    let d = dot(ray, F.bank_up);
    if (d >= -0.0001) { discard; }
    let p = ray * (F.mirror / d);
    let flicker = sin(dot(p, F.bank_z) * 13.0 + F.wind * 3.7) + cos(dot(p, F.bank_x) * 5.0 + F.wind * 2.5);
    return vec4f(w.colour.rgb * (0.74 + 0.28 * flicker) * exp(-18.0 * dot(w.uv, w.uv)), 1.0);
}

// Project the body, neck and both halves of each wing. Even seen
// end on, each stroke covers a fraction of a pixel as the bird turns.
@vertex
fn passage(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Wing {
    let q = square(v);
    let g = migrating(i);
    let d = dot(g.at,F.ahead);
    if (d<F.near || g.close==1.0 || !in_view(F,g.at,1.3)) {
        return Wing(vec4f(2,2,2,1),q,vec4f(0),vec4f(0));
    }
    let k = v/6u;
    let body = goose_body(g);
    var at = g.at-0.04*g.forward;
    var span = 0.36*g.forward;
    var width = 0.116;
    if (k==1u) {
        at += 0.46*g.forward+0.03*body[1];
        span = 0.24*g.forward;
        width = 0.052;
    } else if (k>=2u) {
        let wing = goose_wing(g,body,select(-1.0,1.0,(k&1u)!=0u));
        let arm = k<4u;
        at = g.at+select(wing.arm*0.48+wing.hand*0.29-0.064*g.forward,wing.arm*0.293,arm);
        span = select(wing.hand*0.34+0.095*g.forward,wing.arm*0.328,arm);
        let face = abs(dot(cross(normalize(span),g.forward),normalize(g.at)));
        width = mix(select(0.038,0.052,arm),0.18,face);
    }
    let line = 0.5*(pixel(at+span)-pixel(at-span));
    let axis = select(vec2f(1,0),line/max(0.001,length(line)),dot(line,line)>1e-6);
    let scale = shown_focal()/d;
    let radius = max(0.12,width*scale);
    let size = vec2f(max(radius,length(line)),radius);
    let soft = sqrt(size*size+0.56);
    let offset = mat2x2f(axis,vec2f(-axis.y,axis.x))*(q*soft*1.6);
    // Alpha blending already takes away the area covered by a
    // feather. Let the stroke behind it taper a little later.
    let fade = g.visible*(1.0-g.close*g.close)*size.x*size.y/(soft.x*soft.y);
    let tint = select(vec3f(0.31,0.25,0.21),vec3f(0.12,0.135,0.15),k==1u || k>=4u);
    return Wing(screen(pixel(at)+offset,d),q,vec4f(tint,fade),vec4f(0));
}

@fragment
fn silhouette(w: Wing) -> @location(0) vec4f {
    if (behind_ground(w.at)) { discard; }
    return vec4f(w.colour.rgb,w.colour.a*exp(-3.0*dot(w.uv,w.uv)));
}
