//! uses living event aerosol
// WHY: an oval moves around the magnetic pole. Rays spread with height.
// Electrical branches follow the clouds below, in separate storm cells.
fn bolt(t: f32, seed_: u32) -> vec2f {
    var p = vec2f(0);
    var size = 1.;
    for(var k=0u;k<6u;k++) {
        let q = t*2./size;
        let j = seed_+u32(q)+k*197u;
        p += size*(mix(dice(j).xy,dice(j+1u).xy,fract(q))-.5);
        size *= .5;
    }
    return p;
}

@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let a = dice(i+637u);
    let b = dice(i+7119u);
    let phase = S.cycle*TAU;
    if (i>=114688u) {
        let cell = (i-114688u)/1024u;
        let clock = S.cycle*6.+f32(cell)*.21;
        let index = 537u*cell+389u*(u32(clock)%6u);
        let storm = dice(index+1607u);
        let age = fract(clock);
        let charge = exp(-age*18.)+.31*exp(-abs(age-.20)*41.);
        if (charge<.006) { return empty(); }
        let branch = (i%1024u)>>7u;
        let root = dice(index+branch*73u);
        let start = select(.22+.46*root.x,0.,branch==0u);
        let t = f32(i%128u)/128.;
        let q = start+t*(1.-start);
        let offset = bolt(q,index)*.036 + (storm.xy-.5)*vec2f(1.37,.42);
        let side = select((root.xy-.5)*t*.065,vec2f(0),branch==0u);
        let at = offset+vec2f((q-.5)*.069,-.62)+side;
        let p = normalize(vec3f(at.x,.86,at.y))*(1.008+.015*q);
        let haze = i%3u==0u;
        let gain = select(.69,.015,haze)*select(.23,1.,branch==0u);
        return spark(v,p,select(.004,.113,haze),vec3f(.64,.83,1)*gain*charge);
    }
    let h = a.z*a.z;
    let u = TAU*unit(hash(i+5192u));
    let drift = u+.08*sin(phase);
    let fold = sin(17.*drift-2.*phase+1.6*sin(7.*u+phase));
    let ray = .43+.08*sin(u*3.-phase)+.013*fold+.012*sin(33.*u+fold+phase);
    let side = turn(u)*(ray+.035*h+.011*(b.w-.5));
    let speed = .5+.5*sin(u*6.+phase*2.+fold);
    let alt = .009+(.063+.052*speed+.038*b.w)*h;
    let radial = normalize(vec3f(side.x+.067,.898,side.y+.035));
    let p = radial*(1.+alt);
    let dir = there(p);
    if (dot(dir,local(radial))>0. && length(cross(normalize(dir),F.middle))<F.body_radius) { return empty(); }
    let hue = mix(vec3f(.028,.84,.71),vec3f(.45,.12,1),smoothstep(.015,.66,h));
    let shimmer = .62+.34*sin(206.*u+11.*fold+phase*4.);
    let light = hue*(.009+.046*speed)*shimmer*(1.-h);
    return streak(v,p,(.012+.019*h)*radial,.0028+b.z*.0037,vec4f(light,0));
}
