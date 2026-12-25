//! uses living pine tone fruit roots
// WHY: each shelf of a bracket fungus follows the lean, taper and sway of its trunk.
@group(0) @binding(2) var<storage, read> wood : array<Pine>;

@vertex
fn shelf(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Part {
    let index = arrayLength(&wood) - 1u - i;
    let tree = wood[index];
    let h = tree.height;
    let seed_ = hash(tree.seed + 495u);
    let dice = unpack4x8unorm(seed_);
    let k = v / 6u;
    let roll = unpack4x8unorm(hash2(seed_, k));
    let up = normalize(tree.root - F.middle);
    let right = normalize(cross(up, select(vec3f(0, 0, 1), vec3f(1, 0, 0), abs(up.z) > 0.8)));
    let forward = cross(right, up);
    let lean = trunk_lean(tree, right, forward);
    if (dice.x < 0.19 || roll.w < 0.23) { return part(v, tree.root, up, vec2f(0), index, k); }
    let angle = dice.y * 6.283185 + (roll.x - 0.5) * 1.56;
    let radial = right * cos(angle) + forward * sin(angle);
    let width = cross(radial, up);
    let lift = 0.52 + dice.z * 1.05 + 0.133 * f32(k) + 0.091 * roll.y;
    let t = (lift + 0.92) / (h + 0.92);
    let r = h * 0.014 * (1.0 - 0.81 * t);
    let root = tree.root + up * lift + lean * (t * h);
    let fade = 1.0 - smoothstep(10.0, SHELF_RANGE * F.foliage_range, length(tree.root));
    let scale = min(0.22, r * 1.4) * fade;
    let centre = root + radial * (0.91 * r);
    let size = vec2f(0.61 + 0.62 * roll.z, 0.16 + roll.y * 0.19) * scale;
    let axis = normalize(up + radial * (0.31 * roll.z - 0.11) + 0.09 * width);
    return part(v, centre, axis, size, index, k);
}

@fragment
fn rind(p: Part) -> Surface {
    let hit = meet(p);
    let z = hit.z;
    if (z <= F.near || behind_ground(vec4f(p.at.xy, F.near / z, 1))) { discard; }
    let tree = wood[p.index];
    let q = (z * hit.d - hit.c) / p.size.x;
    var n = facing_part(q, p.axis, hit.stretch);
    let up = normalize(tree.root - F.middle);
    let side = dot(q, p.axis);
    let at = q - p.axis * side;
    let rings = length(at) + 0.028 * sin(dot(at, vec3f(17, 12, 21))) + 0.026 * cos(dot(at, vec3f(7, 3, 10)));
    let stripe = 0.5 + 0.5 * sin(rings * 31.0 + f32(p.kind) + 0.78 * cos(13.0 * rings));
    let rust = mix(vec3f(0.088, 0.019, 0.007), vec3f(0.39, 0.105, 0.016), stripe * 0.54 + 0.44 * rings);
    let bands = mix(rust, vec3f(0.91, 0.74, 0.39), smoothstep(0.81, 0.97, rings));
    var colour = mix(bands, vec3f(0.58, 0.38, 0.19), smoothstep(0.1, 0.4, -side));
    // Narrow winter lines follow broad summer bands. A fresh ivory
    // lip curls over the porous underside of the shelf.
    let pixel_ = z / (shown_focal() * p.size.x);
    let detail = F.cap_detail * (1.0 - smoothstep(0.045, 0.18, pixel_));
    if (detail > 0.0) {
        let seed_ = hash2(tree.seed, p.kind);
        let axis = normalize(cross(p.axis, select(vec3f(0,0,1), vec3f(1,0,0), abs(p.axis.z) > 0.8)));
        let xy = vec2f(dot(at, axis), dot(at, cross(p.axis, axis)));
        let grain = grain_at(xy * 17.0, seed_, pixel_ * 17.0);
        let flecks = grain_at(xy * 109.0, seed_, pixel_ * 109.0);
        let radius = rings + 0.031 * grain + 0.009 * flecks;
        let layer = 46.0 * radius + 1.7 * sin(13.0 * radius + f32(p.kind)) + 5.0 * unit(seed_);
        let fine = 1.0 - smoothstep(0.012, 0.061, pixel_);
        let line = smoothstep(0.46, 0.94, cos(layer)) * fine;
        let honey = vec3f(0.62, 0.217, 0.041);
        let umber = vec3f(0.066, 0.012, 0.005);
        let edge = vec3f(0.95, 0.75, 0.45);
        var top = mix(umber, honey, 0.38 + 0.25 * sin(layer * 0.49) + 0.25 * radius);
        top = mix(top, umber, line * 0.79);
        top += edge * (0.32 * fine * smoothstep(0.61, 0.98, sin(layer + 0.41)));
        top = mix(top, edge, smoothstep(0.873, 0.938, radius));
        let pores = edge * (0.72 + 0.43 * flecks - 0.32 * smoothstep(0.13, 0.37, flecks));
        colour = mix(colour, mix(top, pores, smoothstep(0.08, 0.32, -side)) *
            (0.9 + 0.45 * grain + 0.39 * flecks + 0.15 * side), detail);
        n = normalize(n + detail * (at * fine * (0.24 * sin(layer) + 0.27 * flecks) + axis * grain * 0.16));
    }
    let sky = 0.262 * daylight(dot(up, F.sun), F.dark);
    let fill = vec3f(0.78, 0.88, 1.0) * sky * (0.59 + 0.34 * dot(n, up));
    let sun = tree.light * (0.036 + 0.24 * max(0.0, dot(n, F.sun)));
    return Surface(vec4f(shown(colour * (fill + sun)), tree.fade), F.near / z);
}
