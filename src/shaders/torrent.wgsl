// WHY: let the mountain runs cut their own channels before the smaller stones arrive.
// Only the part close to both the surveyed level and the rock is allowed to change.
const CRAG = vec3i(314992845, 962243379, -1280142362);

fn snowmelt(at: vec3i, value: f32, cell: f32) -> f32 {
    let v = vec3f(at - CRAG) * STEP;
    if (any(abs(v) > vec3f(520.0)) || abs(value * cell) >= 6.0) { return value; }
    let here = vec3f(dot(v, F.cliff_x), dot(v, F.cliff_up), dot(v, F.cliff_z));
    if (here.x < -115.0 || here.x > 184.0 || here.z < -225.0 || here.z > 377.0) { return value; }
    var nearest = 1.65;
    var level = 0.0;
    var depth = 0.0;
    for (var k = F.lakes + 1u; k < arrayLength(&streams); k++) {
        let skip = streams[k].skip;
        if (skip > 0u) {
            let box = streams[k].bound;
            if (any(here.xz < box.xy) || any(here.xz > box.zw)) {
                k += skip - 1u;
                continue;
            }
        }
        let a = streams[k].head;
        let b = streams[k].tail;
        if (here.y > a.y + 6.0 || here.y < b.y - 6.0) { continue; }
        let line = b.xz - a.xz;
        let t = clamp(dot(here.xz - a.xz, line) / dot(line, line), 0.0, 1.0);
        let point = mix(a, b, t);
        let dist = distance(here.xz, point.xz) / point.w;
        if (dist < nearest && abs(here.y - point.y) < 6.0) {
            nearest = dist;
            level = point.y;
            depth = 0.70 + 0.104 * point.w;
        }
    }
    if (depth == 0.0) { return value; }
    let grain = noise_in(Spot(at, vec3f(0)), 10u, 483u);
    let r = nearest + 0.13 * grain;
    let bank = depth * mix(-1.0, 0.65, smoothstep(0.39, 0.98, r)) + 0.34 * grain;
    let lift = here.y - level;
    let weight = (1.0 - smoothstep(1.0, 1.58, r)) * (1.0 - smoothstep(2.5, 6.0, abs(lift)))
        * (1.0 - smoothstep(2.5, 6.0, abs(value * cell)));
    return value + weight * clamp((lift - bank) / cell - value, -1.38, 1.38);
}
