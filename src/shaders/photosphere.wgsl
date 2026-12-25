// WHY: the chart, the sky and a visitor amongst the granules must see the
// same active regions. Measure their positions in radii, even at the limb.
fn solar_spot(p: vec3f, centre: vec3f, size: f32, filaments: f32) -> vec2f {
    let q = (p-normalize(centre))/size;
    let r = length(q) + 0.29*filaments;
    let penumbra = 1.0-smoothstep(0.55,1.3,r);
    let dark = 1.0-smoothstep(0.22,0.65,r);
    return vec2f(0.81*penumbra+0.19*dark,exp(-abs(r-1.42)*2.1));
}

fn photosphere(p: vec3f, face: f32, pixel: f32) -> vec3f {
    let time = F.wind*0.004;
    let flux = detail_at(p*0.76 + time, pixel*0.76);
    let vortices = detail_at(p*2.7 + 0.29*flux.gba - time, pixel*3.0);
    let bend = 0.017*(vortices.gba-0.5);
    let brush = detail_at((p+bend)*7.0 + time, pixel*11.0);
    let at = p + bend + 0.005*(brush.agr-0.5);
    let grain = detail_at(at*18.0 - 1.2*time,pixel*21.0);
    let cells = detail_at(at*39.0 + grain.gba*0.09+time,pixel*45.0);
    let fine = detail_at(at*115.0 + cells.agr*0.08-time,pixel*142.0);
    let spark = (cells.b-0.52)*0.78 + (fine.a-0.5)*0.38 + (grain.b-0.51)*0.71;
    let spot = solar_spot(at,vec3f(-0.49,0.31,0.84),0.066,spark)
        + solar_spot(at,vec3f(-0.38,0.27,0.9),0.028,spark)
        + solar_spot(at,vec3f(0.28,-0.21,0.95),0.047,spark)
        + solar_spot(at,vec3f(0.33,-0.17,0.94),0.022,spark)
        + solar_spot(at,vec3f(-0.47,-0.16,-0.88),0.076,spark)
        + solar_spot(at,vec3f(0.86,0.22,-0.46),0.052,spark);
    let faculae = 1.0-smoothstep(0.005,0.06,abs(flux.g+0.2*(vortices.g-0.5)-0.58));
    let heat = clamp(0.29 + spark + 0.49*(vortices.g-0.5) + 0.48*(brush.g-0.5)
        + 0.28*faculae + 0.7*spot.y,0.0,1.0);
    let orange = mix(vec3f(0.44,0.034,0.001),vec3f(2.4,0.37,0.009),heat);
    let hot = mix(orange,vec3f(6.7,2.4,0.43),heat*heat*heat);
    let limb = 0.24 + 0.76*sqrt(face);
    return hot * limb * max(0.008,1.0-spot.x);
}

// A bundle of hot strands arches between two feet. Intersect its inclined
// plane along the sight line. A nearer surface can hide either foot alone.
fn prominences(side: vec3f, back: vec3f, far: f32, near: f32, pixel: f32) -> vec3f {
    if (F.eruptions <= 0.0 || pixel > 0.095) { return vec3f(0); }
    let places = array(
        vec4f(0.0,0.235,0.972,0.112), vec4f(0.93,0.35,0.073,0.156),
        vec4f(-0.86,-0.51,0.08,0.116), vec4f(-0.54,0.82,0.18,0.067),
        vec4f(0.41,-0.90,-0.10,0.085), vec4f(-0.45,0.29,0.84,0.097),
        vec4f(0.46,-0.24,-0.86,0.15), vec4f(-0.13,0.90,-0.45,0.13),
        vec4f(-0.96,0.04,-0.25,0.059), vec4f(0.67,0.15,0.73,0.084));
    var total = vec3f(0.0);
    for (var k=0u;k<10u;k++) {
        let region = places[k];
        let up = normalize(region.xyz);
        let width = region.w;
        let gap = side - (up-back*dot(up,back));
        if (dot(gap,gap) > 10.0*width*width) { continue; }
        let axis_ = select(vec3f(0,0,1),vec3f(0,1,0),k==0u || k==6u);
        let across = normalize(cross(up,axis_));
        let spin = 0.39*sin(f32(k)*13.0+1.4);
        let along = across*cos(spin)+cross(up,across)*sin(spin);
        let plane = cross(up,along);
        let slope = dot(back,plane);
        if (abs(slope)<0.035) { continue; }
        let at = -dot(side,plane)/slope;
        if (at <= far || at >= near) { continue; }
        let q = side+at*back;
        let phase = f32(k)*5.7 + F.wind*(0.43+0.13*sin(f32(k)*4.0));
        let pulse = 0.5+0.5*sin(phase);
        let span = 0.91+0.61*pulse;
        let x = dot(q,along)/width;
        let y = (dot(q,up)-1.0)/width;
        let arc = vec2f(x+0.21*y*sin(phase*0.54), (y+0.21)/span);
        if (y < -0.16 || dot(arc,arc)>3.4) { continue; }
        let angle = atan2(arc.y,arc.x);
        let thin = pixel/(width*max(0.22,abs(slope)));
        let twist = detail_at(vec3f(arc*0.64,phase*0.071),0.73*thin);
        let foam = detail_at(vec3f(arc*2.1,phase*0.17)+0.26*twist.gbr,2.0*thin);
        let r = length(arc)+0.23*(twist.g-0.5)+0.086*(foam.a-0.5);
        let u = (r-0.88)*mix(1.0,0.69,smoothstep(0.0,0.7,y));
        let ridge = 0.016 + 0.61*thin;
        let a = u+0.105*sin(4.0*angle+phase);
        let b = u-0.13+0.064*cos(7.0*angle-phase);
        let c = u+0.13+0.051*cos(8.0*angle+phase);
        let core = exp(-min(a*a,min(b*b,c*c))/(ridge*ridge))*(0.017/ridge);
        let knot = 0.5+0.5*cos(8.0*angle-3.1*phase+2.7*twist.b);
        let flow = (0.32+0.86*knot+0.7*foam.b)*(0.55+0.84*pulse);
        let flame = vec3f(1.0,0.081,0.003)*exp(-17.0*u*u)*flow*(0.14+0.41*twist.b)
            + vec3f(3.1,0.79,0.11)*core*flow;
        let foot = exp(-7.0*abs(y)-9.0*abs(u));
        total += (flame+vec3f(2.5,0.76,0.12)*foot)*smoothstep(0.035,0.25,abs(slope))
            * smoothstep(-0.16,0.0,y)*(1.0-smoothstep(0.11,0.61,thin));
    }
    return total*F.eruptions;
}

// The rays at the limb grow outwards from small patches of hot gas.
fn corona(n: vec3f, gap: f32, pixel: f32) -> vec3f {
    let x = max(0.0,gap);
    let fall = exp(-x*4.2);
    var glow = vec3f(0.12,0.019,0.001)*(fall+0.051*exp(-x*1.41));
    if (x < 0.61) {
        let flow = detail_at(n*1.37 + F.wind*0.007,pixel*1.37);
        let hair = detail_at(n*6.9 + flow.gbr*0.21 - F.wind*0.018,pixel*7.9);
        let length_ = 0.005 + 0.093*hair.g*hair.g*flow.r;
        let jet = exp(-x/length_);
        glow += vec3f(0.81,0.14,0.006)*(0.44*jet + jet*jet*hair.a)*F.eruptions;
    }
    return glow*(1.0-smoothstep(2.4,4.7,x));
}

fn fire(spin: f32, normal: vec3f, side: vec3f, back: vec3f, face: f32, edge: f32, gap: f32, limit: f32, pixel: f32) -> vec4f {
    let basis = surface_frame(spin);
    let n = basis*normal;
    var light = vec3f(0);
    if (edge > 0.0) { light = photosphere(n,face,pixel/max(0.22,face))*edge; }
    light += corona(n,gap,pixel)*(1.0-0.91*edge);
    if (gap < 0.46) { light += prominences(basis*side,basis*back,select(-2.0,face,edge>0.5),limit,pixel); }
    return vec4f(display_light(light),edge);
}
