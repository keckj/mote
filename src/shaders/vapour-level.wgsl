// WHY: average each group of eight voxels before sampling a wide footprint.
// A trilinear tap between the eight centres gives their mean in one fetch.
@group(0) @binding(0) var source: texture_3d<f32>;
@group(0) @binding(1) var linear_: sampler;
@group(0) @binding(2) var result: texture_storage_3d<rgba8unorm, write>;

@compute @workgroup_size(4,4,4)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let size = textureDimensions(result);
    if (any(id >= size)) { return; }
    let at = (vec3f(id) + 0.5) / vec3f(size);
    textureStore(result, id, textureSampleLevel(source, linear_, at, 0.0));
}
