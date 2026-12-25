// WHY: one footprint on the cloud layer for the orbital view and the
// last ray through the air. Near a cube corner the same arc spans more texels.
fn overcast(p: vec3f, width: f32, cover: f32) -> f32 {
    let n = abs(normalize(p));
    let span = max(n.x,max(n.y,n.z));
    let texels = width*f32(textureDimensions(fronts).x)/(2.0*6375.4*span*span);
    let layers = textureSampleLevel(fronts,repeat_,p,log2(max(1.0,texels)));
    let d = (cover-0.28)/0.15;
    let w = clamp(vec4f(d)-vec4f(-1,0,1,2),vec4f(0),vec4f(1));
    return dot(layers,w-vec4f(w.yzw,0)) + (1.0-layers.w)*smoothstep(0.73,0.98,cover);
}
