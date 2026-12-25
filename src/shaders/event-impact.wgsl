//! uses living event aerosol
// WHY: synchronise the flash with the cut in the lunar field. Ejecta
// fans follow parabolas and fall in groups around the new rim.
@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let a = dice(i+2714u);
    let b = dice(i+410u);
    let dt = S.age-4.;
    if (dt<0.) {
        if (i>=12288u) { return empty(); }
        let age = unit(hash(i+8351u));
        let tail = age*age;
        let p = vec3f(-.70,.47,.13)*(tail*1.73-dt)+(.064+tail*.155)*(b.xyz-.5);
        let tint = mix(vec3f(.57,.84,1),vec3f(1,.31,.05),sqrt(tail));
        return spark(v,p,.023+.062*a.w,tint*(.015+.025*a.z)*(1.-tail));
    }
    if (i<128u) {
        // The small white core dies away first. A dimmer reflection
        // spreads over the nearby rock as fragments leave the vent.
        let core = i<58u;
        let t = min(1.,dt);
        let p = vec3f(0,.12,0)+(.13+.64*t)*(a.xyz-.5);
        let flash = select(.0085*(1.-smoothstep(.04,1.2,dt)),.051*exp(-7.2*dt),core);
        let width = select(1.43+.19*b.w,.56+.52*t,core);
        let tint = select(vec3f(1.,.51,.19),vec3f(1.,.89,.71),core);
        return ellipse(v,p,vec2f(width,width*(.77+.43*b.z)),turn(TAU*a.x),vec4f(tint*flash,0),vec2f(1));
    }
    let seed_ = dice(i%157u+4358u);
    let angle = TAU*seed_.x+.091*a.w;
    let span = 1.6+5.4*seed_.y+.91*a.w;
    let t = (dt-.12*b.z)/span;
    if (t<=0. || t>=1.) { return empty(); }
    let distance_ = .22+(.36+1.79*seed_.z+.34*a.z)*t;
    let h = .078*span*span*t*(1.-t)*(.67+.34*b.x);
    let q = distance_*turn(angle)+.056*(b.xy-.5);
    let p = vec3f(q.x,h,q.y);
    let life = smoothstep(.0,.046,t)*(1.-smoothstep(.78,1.,t));
    let heat = exp(-1.3*dt);
    let tint = mix(vec3f(.39,.38,.42)*(.39+.97*b.w),vec3f(1.,.53,.14),heat);
    if (i%9u==0u) {
        return puff(v,p,.035+.13*t,tint,.089*life);
    }
    let step = vec3f(.012*cos(angle),.019*(1.-2.*t),.012*sin(angle));
    return streak(v,p,step,.004+.009*a.y,vec4f(tint+vec3f(1,.6,.23)*heat,.86)*life);
}
