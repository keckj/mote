//! uses living event aerosol
// WHY: an umbrella on Io is a cloud of ballistic paths. Dense fragments
// cool from white to red. The gas catches sunlight near the turning point.
@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let a = dice(i+619u);
    let b = dice(i+3092u);
    let plume = i<16900u;
    let ash = i>=61440u;
    let period = select(7.,14.,plume);
    let t = fract(unit(hash(i+7339u))+S.age/period);
    let birth = S.age-period*t;
    let power = 0.57+0.43*pow(saturate(0.5+0.5*cos(birth*(TAU*3./14.))),3.0);
    let angle = a.x*TAU;
    let distance_ = select(.023+.39*a.z*a.z,.42+.4*a.z,plume);
    let height = select((.16+.65*a.y*a.y)*power,.75+.083*b.x,plume)*(1.0-.54*distance_*distance_);
    let base = (b.y-.5)*.24;
    let side = turn(angle)*(distance_*t+.013*b.z);
    let h = 4.0*t*(1.0-t)*height;
    let p = vec3f(side.x+base,h-.014+.054*sin(23.0*base)*t,side.y);
    let size = .0032+.009*b.w*b.w;
    if (plume) {
        let smoke = mix(vec3f(.83,.23,.04),vec3f(.38,.47,.77),smoothstep(.2,.6,h));
        return puff(v,p,.023+.067*t,smoke,.014*smoothstep(.03,.25,t)*(1.0-smoothstep(.53,1.0,t)));
    }
    if (ash) {
        let gas = vec3f(base+.11*t+.045*sin(t*12.+a.z*4.),t*.64,side.y*.46);
        return puff(v,gas,.037+.10*t,mix(vec3f(1,.38,.04),vec3f(.20,.096,.083),min(1.0,t*2.)),.006*(1.-t)*(1.-t));
    }
    let heat = mix(vec3f(1.,.19,.019),vec3f(1.,.96,.47),pow(1.-t,4.0)*.82+.18*b.w);
    let speed = vec3f(distance_*cos(angle),4.*height*(1.-2.*t),distance_*sin(angle));
    if (i%7u==0u) { return spark(v,p,size*4.3,heat*.083*(1.-t)); }
    return streak(v,p,speed*.012,size*.87,vec4f(heat*(1.55-.86*t),.77));
}
