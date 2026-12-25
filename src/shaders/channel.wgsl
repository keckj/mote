// WHY: the water is a string of splats between surveyed banks. A lake is a flat disc. In the brook
// each end has its own level and width. A tree can ask the same records if its root is under water.
fn on_ridge(p: vec3f) -> vec3f {
    return F.cliff + F.cliff_x * p.x + F.cliff_up * p.y + F.cliff_z * p.z;
}

fn local_point(p: vec3f) -> vec3f {
    return F.valley + F.bank_x * p.x + F.bank_up * p.y + F.bank_z * p.z;
}

// Both ends of a reach extend past their station so neighbouring splats overlap.
fn overlap(radius: f32, span: f32) -> f32 { return min(0.35, 0.6 * radius / span); }

// Test the permanent root, even if the water is hidden or the eye is below the surface.
// A shallow strip of bare bank keeps leaning stems and the fireflies they host off the water.
fn wet_root(p: vec3f, lift: f32, margin: f32) -> bool {
    if (length(F.cliff) < 1200.0) {
        let v = local_point(p) - F.cliff;
        let here = vec3f(dot(v, F.cliff_x), dot(v, F.cliff_up), dot(v, F.cliff_z));
        let pool = streams[F.lakes].head;
        if (here.y < pool.y + lift && distance(here.xz, pool.xz) < pool.w + margin) { return true; }
        for (var k = F.lakes + 1u; k < arrayLength(&streams); k++) {
            let path = streams[k];
            let line = path.tail.xz - path.head.xz;
            let t = clamp(dot(here.xz - path.head.xz, line) / dot(line, line), 0.0, 1.0);
            let at = mix(path.head, path.tail, t);
            if (here.y < at.y + lift && distance(here.xz, at.xz) < at.w + margin) { return true; }
        }
        return false;
    }
    if (any(abs(p) > vec3f(5000.0))) { return false; }
    for (var k = 0u; k < F.lakes; k++) {
        let lake = streams[k].head;
        if (p.y < lake.y + lift && distance(p.xz, lake.xz) < lake.w + margin) { return true; }
    }
    if (p.x < 0.0 || p.x > 130.0 || p.z < -168.0 || p.z > 76.0) { return false; }
    for (var k = 1u; k < STATIONS; k++) {
        let a = BROOK[k - 1u];
        let b = BROOK[k];
        let line = b.xz - a.xz;
        let span = length(line);
        let extension = overlap(max(a.w, b.w), span);
        let t = dot(p.xz - a.xz, line) / (span * span);
        if (t < -extension - margin / span || t > 1.0 + extension + margin / span) { continue; }
        let width = mix(a.w, b.w, clamp((t + extension) / (1.0 + 2.0 * extension), 0.0, 1.0));
        let at = mix(a.xyz, b.xyz, t);
        if (p.y < at.y + lift && distance(p.xz, at.xz) < width + margin) { return true; }
    }
    return false;
}
