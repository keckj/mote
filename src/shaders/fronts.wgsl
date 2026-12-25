// WHY: the big curls of weather belong to places on the globe. Filtering
// the displacement with distance made the very same front move sideways.
fn front(p: vec3f) -> f32 {
    let low = vapour(p / 8300.0);
    let angle = 0.35 + 0.21 * sin(p.y * 0.002 + low.r * 3.2) + 0.38 * (low.g - 0.5);
    let x = cos(angle);
    let y = sin(angle);
    let global = vec3f(p.x * x - p.z * y, p.y, p.z * x + p.x * y);
    let current = vapour(global / 4200.0);
    let flow = global + (current.brg - 0.5) * 950.0;
    let region = vapour(flow / 4500.0);
    let storm = vapour(flow / 2100.0 + region.gbr * 0.15);
    return 0.28 * (region.r - 0.5) + 0.30 * (storm.g - 0.5);
}

fn turned(p: vec3f, spin: f32) -> vec3f {
    let pole = normalize(vec3f(0.52,0.74,-0.44));
    return p*cos(spin)+cross(pole,p)*sin(spin)+pole*dot(pole,p)*(1.0-cos(spin));
}

fn breeze_at(up: vec3f, time: f32) -> vec3f {
    let wind = vec3f(-0.006, 0.014, 0.008);
    return (wind - dot(wind, up) * up) * time;
}
