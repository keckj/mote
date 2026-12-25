// WHY: a moving splat is drawn at the size shown, after the ground's history. Its own motion never goes into
// that history. Undo the shift for the screen but put it back to ask the ground whether a rock is in front.

@group(0) @binding(0) var<uniform> F : Frame;
@group(0) @binding(1) var land : texture_2d<f32>;

fn shown_focal() -> f32 { return F.focal * (F.shown.y / F.height); }

fn pixel(at: vec3f) -> vec2f {
    let drawn = axis_of(F) - F.shift + vec2f(dot(at, F.right), -dot(at, F.up)) * F.focal / max(F.near, dot(at, F.ahead));
    return drawn * (F.shown / vec2f(F.width, F.height));
}

fn screen(p: vec2f, z: f32) -> vec4f {
    let xy = p / F.shown * 2.0 - 1.0;
    return vec4f(xy.x, -xy.y, F.near / max(z, F.near), 1.0);
}

fn ground_near(at: vec2f) -> f32 {
    let q = clamp(vec2i(at), vec2i(0), vec2i(textureDimensions(land)) - 1);
    return textureLoad(land, q, 0).w;
}

fn behind_ground(p: vec4f) -> bool {
    let at = p.xy / F.shown * vec2f(F.width, F.height) + F.shift;
    return ground_near(at) * F.near > p.z * F.deep;
}

fn square(i: u32) -> vec2f {
    let j = array<u32, 6>(0u, 1u, 2u, 2u, 1u, 3u)[i % 6u];
    return 2.0 * vec2f(f32(j & 1u), f32(j >> 1u)) - 1.0;
}
