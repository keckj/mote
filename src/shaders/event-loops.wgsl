//! uses living event aerosol
// WHY: follow matched magnetic footpoints on the sphere. The arcade
// swells, twists, then rains back into the opposite patch of the Sun.
fn strand(pair: mat2x3f,t: f32,phase: f32) -> vec3f {
    let a = pair[0]*vec3f(1,.62,.83)-vec3f(.36,0,0);
    let b = pair[1]+vec3f(.36,0,0);
    let bend = sin(t*3.14159265);
    let wave = phase-3.*a.z;
    let braid = floor(a.z*13.+.5)/13.;
    let rise = (.32+.19*(1.-cos(wave)))*(.84+.51*braid+.17*(b.x-a.x));
    let q = mix(a,b,.5-.5*cos(t*3.14159265));
    let twist = turn(t*10.+phase*2.+braid*15.)*bend*(.061+.15*a.z);
    let p = vec3f(q.x+.12*bend*sin(wave)+twist.x,q.y+bend*rise,q.z+twist.y);
    return p-vec3f(0,.205*dot(p.xz,p.xz),0);
}
@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let pair = ends(i>>5u);
    let a = dice((i>>5u)+1131u);
    let b = dice(i+7182u);
    let phase = S.cycle*TAU;
    let t = fract((f32(i&31u)+b.x)/32.+S.cycle*select(2.,-2.,a.w>.69)+a.x);
    let p = strand(pair,t,phase);
    let d = strand(pair,t+.008,phase)-p;
    let heat = .5+.5*cos(t*8.+pair[0].z*31.+phase*3.);
    let flare = (.37+.64*heat)*(.27+.66*a.y)*F.eruptions;
    let light = mix(vec3f(1,.144,.012),vec3f(1.,.79,.24),pow(heat,4.));
    if (i%7u==0u) { return spark(v,p,.032+.036*a.w,light*(.0028*flare)); }
    return streak(v,p,d*1.43,.0016+.0021*b.y,vec4f(light*(.124*flare),0));
}
