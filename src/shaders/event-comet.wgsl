//! uses living event aerosol
// WHY: ions are swept straight away from the Sun. Slower grains carry
// the earlier velocity of the nucleus and leave a broad curved fan.
@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let a = dice(i+7182u);
    let b = dice(i+189238u);
    let t = S.cycle*TAU;
    let wind = -vec3f(dot(F.disc_sun,S.x),dot(F.disc_sun,S.y),dot(F.disc_sun,S.z));
    let normal = normalize(cross(wind,vec3f(.04,0,1)));
    let across = cross(normal,wind);
    let flight = .28*sin(t-.7);
    let head = vec3f(.68+flight,.061*cos(t)-.085,.32*sin(t));
    let ion = i<81920u;
    let age = fract(unit(hash(i+901u))+S.cycle*select(2.,5.,ion));
    let u = age*(.70+.30*age);
    let cone = (.05+.95*u);
    let stream = f32(i%13u)-6.;
    let arm = stream*.004+sin(11.*u+stream*.83-t*4.)*.007;
    let flow = wind*(2.88*u)+normal*(arm+(.060*a.x-.03)+.051*sin(8.*u-t*2.))*cone;
    let curve = .47+.08*cos(t-u*2.)+.105*arm;
    let sweep = wind*(2.1*u)+normal*(curve*(u+1.48*u*u)+u*(.29*a.x-.15+.078*stream*.18));
    let pos = head+mix(sweep,flow,select(0.,1.,ion)) + (.023+.24*u)*across*(a.z-.5);
    let fade = (.13+.87*(1.-age))*(1.-smoothstep(.84,1.,age));
    if (i<182272u) {
        let light = select(mix(vec3f(1,.52,.24),vec3f(1,.95,.83),b.x),vec3f(.23,.61,1.),ion);
        let width = select(.007+.036*u,.006+.021*u,ion)*(.56+b.w);
        let fine = i%29u==0u;
        let size = select(width,.0017+.002*a.w,fine);
        let power = select(.005,.48,fine)*(.64+.6*b.z)*fade;
        return streak(v,pos,wind*size*2.,size,vec4f(light*power,0));
    }
    let dir = normalize(vec3f(turn(a.x*TAU)*sqrt(max(0.,1.-(2.*a.y-1.)*(2.*a.y-1.))),2.*a.y-1.));
    let r = .018+.013*dir.x*dir.x+.003*sin(dir.x*7.+t)*sin(dir.y*9.);
    if (i<190464u) {
        return spark(v,head+dir*(r+pow(b.w,3.)*.085),.036,vec3f(.0017,.006,.007));
    }
    let shadow = .47+.63*max(0.,-dot(dir,wind));
    if (i%4u==0u) { return spark(v,head+dir*r,.033,vec3f(.003,.008,.009)); }
    return puff(v,head+dir*r,.0037,mix(vec3f(.19,.21,.23),vec3f(.81,.95,1.),b.w)*shadow,.95);
}
