// WHY: the leaf is a single thin splat. Its tangents carry both
// the veins and the feet, so the two stay together at any scale.
struct Blade {
    @builtin(position) at: vec4f,
    @location(0) uv: vec2f,
    @location(1) @interpolate(flat) fade: f32,
}
fn leaf_at(i: u32) -> vec4f {
    return array(F.ant,F.beetle,F.ladybird,F.firefly)[i];
}
fn blade_at(p: vec3f, uv: vec2f, fade: f32) -> Blade {
    let xy = vec2f(dot(p,F.right),dot(p,F.up))*shown_focal()*2.0/F.shown;
    return Blade(vec4f(xy,F.near,dot(p,F.ahead)),uv,fade);
}
@vertex
fn shoot(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Blade {
    let seat = leaf_at(i%SHOOTS).xyz;
    let q = square(v);
    let span = F.leaf_profile.xy;
    var at = seat+q.x*span.x*F.bank_x+q.y*span.y*F.bank_z;
    if (i>=SHOOTS) {
        let j = f32(i/SHOOTS);
        let turn = j*2.39+f32(i%SHOOTS);
        let dir = F.bank_x*sin(turn)+F.bank_z*cos(turn);
        let root = seat-F.bank_z*0.071-j*0.089*(F.bank_up+0.068*F.bank_z);
        at = root+(q.y+0.95)*span.y*(dir+F.bank_up*0.3)+q.x*span.x*cross(F.bank_up,dir);
    }
    return blade_at(at,q,1.0-smoothstep(7.5,11.0,length(seat)));
}
fn outline(uv: vec2f) -> f32 {
    let edge = 0.019*abs(fract(uv.y*19.0)-0.58);
    return 1.0-length(uv*vec2f(F.leaf_profile.z+F.leaf_profile.w*uv.y,1))-edge;
}
// The shell reflects the light around it, which falls on the leaf too.
fn leaf_light(mu: f32) -> vec3f {
    return 0.25*sky_tint(mu)+0.73*max(0.0,mu)*sun_tint(mu);
}
@fragment
fn blade(f: Blade) -> @location(0) vec4f {
    let d = outline(f.uv);
    let aa = max(fwidth(d),0.0004);
    let alpha = smoothstep(-aa,aa,d)*f.fade;
    let p = f.uv*F.leaf_profile.xy*1000.0;
    let u = abs(p.x);
    let v = p.y-0.44*u-0.011*u*u+1.6*sign(p.x)+0.47*sin(0.69*p.y-0.41*u)+0.043*sin(1.37*p.x+2.03*p.y);
    let w = max(length(fwidth(p)),0.003);
    let detail = 1.0-smoothstep(0.09,0.35,w);
    if (alpha<0.015 || behind_ground(f.at)) { discard; }
    let rib = 1.0-smoothstep(0.06,0.52+w,u);
    let branch = abs(fract(0.106*v+0.5)-0.5);
    let veins = (1.0-smoothstep(0.002,0.016+w*0.1,branch))*smoothstep(0.0,0.1,d);
    let ribs = abs(fract(0.53*u+3.1*branch+0.13*sin(2.7*p.y+u)+0.072*sin(5.4*p.y))-0.5);
    let mesh = 1.0-smoothstep(0.002,0.035+w*0.4,ribs);
    let noise = sin(p.x*3.1+sin(p.y*1.73))*sin(p.y*2.7+sin(p.x*0.5));
    let fine = cell(vec2f(6.7*u,9.1*v)+noise*0.21+0.064*vec2f(sin(17.0*p.y),cos(19.0*p.x)));
    let patches = sin(0.88*u+0.73*sin(0.63*v))*cos(1.14*v+0.87*cos(u));
    let threads = length(cell(vec2f(0.95*p.x,1.3*v)+0.21*noise+0.33*patches));
    let pore = smoothstep(0.06,0.29,dot(fine,fine));
    let vein = max(veins*0.6,rib);
    let base = mix(vec3f(0.012,0.062,0.011),vec3f(0.124,0.212,0.021),0.4+0.19*sin(v*0.667)+0.19*patches+0.051*sin(1.43*u+0.3*v));
    var green = mix(base,vec3f(0.37,0.52,0.089),vein*0.43+0.19*(1.0-smoothstep(0.0,0.009,d)));
    green *= 1.0+0.092*noise+detail*(0.09*mesh+0.04-0.24*pore+0.145*smoothstep(0.43,0.56,threads));
    let mu = dot(F.bank_up,F.sun);
    var rgb = green*leaf_light(mu)*daylight(mu,F.dark);
    if (F.signal>0.0) {
        let q = (f.at.xy-F.shown*0.5)/shown_focal();
        let pos = (F.ahead+F.right*q.x-F.up*q.y)*(F.near/f.at.z);
        rgb += green*spill(lantern_at()-pos,F.bank_up);
    }
    return vec4f(shown(rgb),alpha);
}
