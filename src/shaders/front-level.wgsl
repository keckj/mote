// WHY: a linear sample at the meeting of four weather texels averages
// their cover, including any gaps between the clouds.
@group(0) @binding(0) var source: texture_2d_array<f32>;
@group(0) @binding(1) var linear_: sampler;
@group(0) @binding(2) var result: texture_storage_2d_array<rgba8unorm,write>;
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let size = textureDimensions(result);
    if (any(id.xy >= size)) { return; }
    let at = (vec2f(id.xy)+0.5)/vec2f(size);
    textureStore(result,id.xy,i32(id.z),textureSampleLevel(source,linear_,at,i32(id.z),0.0));
}
