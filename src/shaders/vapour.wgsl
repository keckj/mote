// WHY: make one repeating piece of damp air on the card. Wide waves decide where clouds gather. Small round
// cells cut into their edges. Both the view through them and their shade on the ground read this same volume.

@group(0) @binding(0) var out : texture_storage_3d<rgba8unorm, write>;

fn seed(c: vec3i, side: i32) -> u32 {
    let v = vec3u(c & vec3i(side - 1));
    return hash(v.x + v.y * 257u + v.z * 65537u + u32(side) * 3137u);
}

fn wave(p: vec3f, side: i32) -> f32 {
    let q = p * f32(side);
    let low = vec3i(floor(q));
    let f = smoothstep(vec3f(0.0), vec3f(1.0), fract(q));
    var sum = 0.0;
    for (var i = 0; i < 8; i++) {
        let c = vec3i(i, i >> 1u, i >> 2u) & vec3i(1);
        let w = select(1.0 - f, f, c == vec3i(1));
        sum += w.x * w.y * w.z * unit(seed(low + c, side));
    }
    return sum;
}

fn billows(p: vec3f, side: i32) -> f32 {
    let q = p * f32(side);
    let low = vec3i(floor(q));
    var r = 1.0;
    for (var i = 0; i < 27; i++) {
        let c = vec3i(i % 3, (i / 3) % 3, i / 9) - 1;
        let h = seed(low + c, side);
        let d = vec3f(c) + unpack4x8unorm(h).xyz - fract(q);
        r = min(r, dot(d, d));
    }
    return 1.0 - sqrt(r);
}

@compute @workgroup_size(4, 4, 4)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let p = (vec3f(id) + 0.5) / vec3f(textureDimensions(out));
    let low = wave(p, 4);
    let lump = wave(p, 8);
    let high = wave(p, 16);
    let grain = wave(p, 32);
    let cells = billows(p, 12) * 0.63 + billows(p, 26) * 0.37;
    textureStore(out, id, vec4f(low, lump * 0.58 + high * 0.27 + grain * 0.15, cells, high * 0.65 + grain * 0.35));
}
