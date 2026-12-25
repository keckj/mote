//! uses fronts
// WHY: average the weather after bending it into fronts. Each face
// follows the cube sampler's axes so the polar caps join the equator.
@group(0) @binding(0) var mist : texture_3d<f32>;
@group(0) @binding(1) var repeat_ : sampler;
@group(0) @binding(2) var result : texture_storage_2d_array<rgba8unorm,write>;

fn vapour(p: vec3f) -> vec4f { return textureSampleLevel(mist,repeat_,p,0.0); }

fn direction(uv: vec2f, face: u32) -> vec3f {
    let x = uv.x;
    let y = uv.y;
    switch face {
        case 0u: { return vec3f(1,-y,-x); }
        case 1u: { return vec3f(-1,-y,x); }
        case 2u: { return vec3f(x,1,y); }
        case 3u: { return vec3f(x,-1,-y); }
        case 4u: { return vec3f(x,-y,1); }
        default: { return vec3f(-x,-y,-1); }
    }
}

@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let texel = 2.0 / vec2f(textureDimensions(result));
    let uv = (vec2f(id.xy) + 0.5) * texel - 1.0;
    var layers = vec4f(0.0);
    // Keep four levels of humidity. Averaging the coverage at each
    // level preserves broken cloud when a whole valley fits in a pixel.
    for (var k = 0u; k < 4u; k++) {
        let q = uv + (vec2f(vec2u(k&1u,k>>1u)) - 0.5) * 0.5 * texel;
        let at = 6375.4 * normalize(direction(q,id.z));
        let curl = vapour(at / 816.0);
        let group = vapour(at / 121.0 + 0.18 * (curl.gbr - 0.5));
        let wet = front(at) + 0.085 * (group.g - 0.5);
        let density = vec4f(wet) + (vec4f(0.28,0.43,0.58,0.73)-0.5)*0.62;
        layers += 0.25 * smoothstep(vec4f(-0.036),vec4f(0.112),density);
    }
    textureStore(result,id.xy,i32(id.z),layers);
}
