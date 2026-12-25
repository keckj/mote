// WHY: a thick splat can hide the stalk behind its cap and meet a tree on its far
// side. Stretch the ray into a sphere, then put the front depth back on the actual ray.
struct Part {
    @builtin(position) at : vec4f,
    @location(0) centre : vec3f,
    @location(1) axis : vec3f,
    @location(2) size : vec2f,
    @location(3) @interpolate(flat) index : u32,
    @location(4) @interpolate(flat) kind : u32,
}

fn part(v: u32, centre: vec3f, axis: vec3f, size: vec2f, index: u32, kind: u32) -> Part {
    let z = dot(centre, F.ahead);
    let r = max(size.x, size.y);
    if (r <= 0.0 || !in_view(F, centre, r)) {
        return Part(vec4f(2, 2, 2, 1), centre, axis, size, index, kind);
    }
    // A parasol stem can be ten times taller than it is wide. Bound its two
    // projected spans separately. For slope t the screen offset is proportional
    // to dx - t * dz, divided by at least the depth of the nearest tip.
    let radial = size.x * size.x;
    let extra = size.y * size.y - radial;
    let az = dot(axis, F.ahead);
    let reach = sqrt(max(0.0, radial + extra * az * az));
    if (z + reach <= F.near) {
        return Part(vec4f(2, 2, 2, 1), centre, axis, size, index, kind);
    }
    let q = square(v);
    var at = (q * 0.5 + 0.5) * F.shown;
    if (z > reach + F.near) {
        let slope = vec2f(dot(centre, F.right), -dot(centre, F.up)) / z;
        let tilt = vec2f(dot(axis, F.right), -dot(axis, F.up)) - slope * az;
        let span = sqrt(max(vec2f(0), radial * (1.0 + slope * slope) + extra * tilt * tilt));
        at = pixel(centre) + q * (span * shown_focal() / (z - reach) + 0.5);
    }
    return Part(screen(at, max(z, F.near)), centre, axis, size, index, kind);
}

struct Surface { @location(0) colour : vec4f, @builtin(frag_depth) depth : f32 }

struct Hit {
    ray : vec3f, d : vec3f, c : vec3f, stretch : f32, z : f32, back : f32,
}

fn meet(p: Part) -> Hit {
    let off = (p.at.xy - F.shown * 0.5) / shown_focal();
    let ray = F.ahead + F.right * off.x - F.up * off.y;
    let axis = p.axis;
    let size = p.size;
    let stretch = size.x / size.y - 1.0;
    let d = ray + axis * (stretch * dot(ray, axis));
    let c = p.centre + axis * (stretch * dot(p.centre, axis));
    let along = dot(c, d) / dot(d, d);
    let miss = c - along * d;
    let span = size.x * size.x - dot(miss, miss);
    if (span <= 0.0) { discard; }
    let step = sqrt(span / dot(d, d));
    return Hit(ray, d, c, stretch, along - step, along + step);
}

fn facing_part(q: vec3f, axis: vec3f, stretch: f32) -> vec3f {
    return normalize(q + axis * (stretch * dot(q, axis)));
}

// Grow the grain in the surface of each fruit. At a distance each
// octave returns its mean before a pixel can skip a whole cell.
fn grain_at(p: vec2f, seed_: u32, footprint: f32) -> f32 {
    if (footprint >= 1.0) { return 0.0; }
    let cell = vec2u(vec2i(floor(p)));
    let t = smoothstep(vec2f(0), vec2f(1), fract(p));
    let row = cell.x + 65537u * cell.y + seed_;
    let a = mix(unit(hash(row)), unit(hash(row + 1u)), t.x);
    let b = mix(unit(hash(row + 65537u)), unit(hash(row + 65538u)), t.x);
    return (mix(a, b, t.y) - 0.5) * (1.0 - smoothstep(0.35, 1.0, footprint));
}
