//! uses living event
// WHY: grit spirals at the foot of a narrow rotating column. The slow
// air above it carries a much wider veil, torn away downwind.
@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let a = dice(i+7182u);
    let b = dice(i+44812u);
    let t = S.cycle*TAU;
    let sand = mix(vec3f(.43,.178,.081),vec3f(1,.79,.51),a.w);
    if (i<20480u) {
        let q = fract(a.x+S.cycle*2.);
        let y = b.z*b.z*.35-.065+.086*sin(17.*q+2.1*b.x+t)+.052*sin(31.*q-t+b.w);
        let edge = sin(6.283185*q+1.3*sin(t)+2.*b.x);
        let pos = vec3f(6.*q-3.,y,1.3+.68*a.z+.21*edge);
        return puff(v,pos,.044+.14*a.y,sand,.104*(1.-b.z)*(.8+.36*edge));
    }
    let id = (i>>13u)%7u;
    let far = id>3u;
    let d = dice(91u+select(0u,id,far));
    let drift = .58*sin(t+.7);
    let offset = select(vec3f(-.25+drift,0,.0),vec3f(.94*sin(t+d.y*6.),0,.40+.65*d.z),far);
    let rise = fract(unit(hash(i+274u))+S.cycle*select(4.,2.,far));
    let h = rise*rise;
    let spin = a.y*TAU+t*5.-19.*rise+.35*sin(t*2.+10.*rise);
    // A widening skirt reaches between the dunes as the column moves.
    let skirt = 1.-smoothstep(.072,.43,h);
    let radius = (.015+.113*h*h+.165*skirt*b.y*b.y)*(.5+.7*b.z+.17*sin(4.*spin+23.*rise+t));
    let q = radius*turn(spin)+.015*(b.xy-.5);
    let centre = (.38*d.x-.12)*h*h+.057*sin(h*10.+t+d.z*4.)+.019*sin(h*21.+3.*t+d.z*6.)
        +.053*h*sin(h*7.1+2.*t+11.*d.w);
    let size = select(1.,.42+.32*d.x,far);
    let p = offset+size*vec3f(q.x+centre+.24*h*h*h,h-.17,q.y+.075*sin(h*4.+t));
    let edge = smoothstep(.042,.25,rise)*(1.-smoothstep(.72,1.,rise));
    let light = .61+.38*(.5+.5*cos(spin+1.3))+.12*cos(16.*rise+t*2.);
    if (a.x<.075) {
        return streak(v,p,.007*vec3f(-sin(spin),.42,cos(spin)),.0016,vec4f(sand*light,1)*edge);
    }
    let grit = mix(sand*light,vec3f(.91,.59,.35),.47*skirt);
    return puff(v,p,(.008+.015*h+.012*skirt)*(.75+b.w)*size,grit,.068*edge);
}

@fragment
fn shine(s: Flake) -> @location(0) vec4f {
    let uv = s.at.xy / F.shown * vec2f(F.width,F.height) + F.shift;
    let floor_ = ground_near(uv);
    let gap = F.deep / max(1e-10,floor_) - F.near / s.at.z;
    return glow(s)*smoothstep(0.,.052*S.scale,gap);
}
