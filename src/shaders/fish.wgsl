//! uses living tone animal caustics
// WHY: an individual owns its markings, length and tail beat for life.
// Its two places are stored, including which side it swims past.
struct FishPath {
    whole: vec3f,
    apart: vec3f,
}
@group(0) @binding(2) var<storage,read> routes: array<FishPath>;
const FISH_PARTS = 12u;

fn lake_axis(p: vec3f) -> vec3f {
    return p.x*F.bank_x+p.y*F.bank_up+p.z*F.bank_z;
}

@vertex
fn swim(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Animal {
    let path = routes[i];
    let seed = unpack4x8unorm(hash(i+34005u));
    let k = v/6u;
    let t = F.wind;
    let phase = seed.x*31.0+t*(1.17+0.38*seed.y);
    let wave = vec3f(cos(phase),sin(phase),sin(phase*0.87));
    let wobble = vec3f(0.048,0.058,0.045)*wave;
    let travel = path.apart-path.whole;
    let slot = path.whole+travel*F.school.w+select(wobble,vec3f(0),i==0u);
    var p = F.school.xyz+lake_axis(slot);
    let range = length(p);
    if (range>16.0 || !in_view(F,p,0.71)) { return hidden_animal(); }
    // A diver approaching from the side can still come up against
    // either flank. Give the eye a small pocket of its own.
    let away = normalize(p+F.bank_up*0.0001);
    let flee = 1.0-smoothstep(0.05,0.91,range);
    p += away*(0.43*flee);
    let separation = travel*F.current.w;
    let steer = vec3f(-0.094*wave.y,0.087*wave.x,0.077*cos(phase*0.87));
    let velocity = F.current.xyz+separation+steer;
    let beat = (9.3+2.6*seed.z)*t+seed.y*45.0;
    let strike = sin(beat);
    // Keep a small turn into the flow as the two velocities cancel.
    let turn = 1.0-smoothstep(0.01,0.12,length(velocity.xz));
    let course = lake_axis(velocity)+away*flee*0.7+0.125*turn*F.bank_z;
    let forward = normalize(course+0.019*strike*F.bank_x+0.01*F.bank_z);
    let side = normalize(cross(F.bank_up,forward));
    let up = cross(forward,side);
    let body = mat3x3f(side,up,forward);
    let gold = i==0u;
    let length_ = select(0.144+0.107*seed.z,0.347,gold);
    let s = select(-1.0,1.0,k%2u!=0u);
    let tail = strike*(0.21+0.21*min(1.0,length(velocity)));
    let back = normalize(forward+tail*side);
    let stock = mat3x3f(cross(up,back),up,back);
    var basis = body;
    var at = vec3f(0);
    let depth = select(0.124+0.032*seed.y,0.146,gold);
    var r = vec3f(0.086,depth,0.381);
    switch k {
        case 0u: {}
        case 1u: {
            basis = stock;
            at = vec3f(-0.073*tail,0,-0.296);
            r = vec3f(0.044,0.48*depth,0.185);
        }
        case 2u,3u: {
            // Both lobes turn on the same narrow stock. The membrane
            // follows the stroke a fraction of a beat later.
            let bend = tail + 0.29*sin(beat-0.86);
            let axis = normalize(forward+bend*side);
            basis = mat3x3f(cross(up,axis),up,axis);
            at = vec3f(-0.22*tail,0.074*s,-0.44)-0.098*normalize(vec3f(bend,0,1));
            r = vec3f(0.009,0.124,0.161);
        }
        case 4u,5u: {
            let dorsal = s>0.0;
            at = vec3f(0,depth*s,select(-0.167,-0.075,dorsal));
            r = vec3f(0.009,select(0.074,0.110,dorsal),select(0.115,0.177,dorsal));
        }
        case 6u,7u: {
            let axis = normalize(forward+0.33*up-s*side*(0.47+0.28*strike));
            let out = normalize(cross(up,axis));
            basis = mat3x3f(out,cross(axis,out),axis);
            at = vec3f(s*(0.1+0.022*strike),-0.051,0.041);
            r = vec3f(0.010,0.045,0.099);
        }
        case 8u,9u: {
            let gaze = normalize(0.41*forward+s*side);
            basis = mat3x3f(gaze,up,cross(gaze,up));
            at = vec3f(s*0.057,0.035,0.249);
            r = vec3f(0.017,0.031,0.032);
        }
        default: {
            at = vec3f(0,-0.017+0.011*s,0.373+0.003*s);
            r = vec3f(0.034,0.010,0.018);
        }
    }
    let blue = mix(vec3f(0.16,0.34,0.67),vec3f(0.088,0.73,0.62),seed.w);
    let tint = select(mix(blue,vec3f(0.46,0.62,0.41),0.66*seed.x*seed.x),vec3f(1,0.56,0.064),gold);
    let fade = (1.0-smoothstep(10.0,16.0,range))*smoothstep(0.04,0.21,range);
    return animal(v,p+body*at*length_,basis,r*length_,vec4f(tint,fade),i*16u+k,false);
}

@fragment
fn scales(a: Animal) -> Coat {
    let skin = skin_at(a);
    let i = a.marking/16u;
    let k = a.marking%16u;
    let gold = i==0u;
    let p = skin.p;
    let outward = skin.normal;
    let face = normalize(-skin.ray);
    let point = skin.ray*(F.near/skin.near);
    let d = length(point);
    let plane = point-F.valley;
    let water = vec2f(dot(plane,F.bank_x),dot(plane,F.bank_z));
    let day = smoothstep(-0.16,0.32,dot(F.sun,F.bank_up));
    let flash = max(0.0,dot(outward,normalize(face+0.82*F.sun)));
    let seed = unpack4x8unorm(hash(i+34005u));
    var tint = a.ink.rgb;
    var coverage = skin.alpha;
    let detail = F.fish_detail;
    let fine = detail*(1.0-smoothstep(0.012,0.072,skin.footprint));
    let pearl = select(vec3f(0.82,0.96,1),vec3f(1,0.87,0.48),gold);
    if (k<=1u) {
        // The narrow tail stock has its own moving axes. Carry the
        // lateral line and the silver belly across the joint.
        let z = select(-0.777+0.486*p.z,p.z,k==0u);
        let y = select(0.48*p.y,p.y,k==0u);
        let flank = y-0.058*sin(3.2*z)-0.055*z;
        let cheek = smoothstep(0.31,0.54,z+0.22*y*y);
        let bars = (14.6+3.4*seed.x)*z+1.23*y+0.62*sin(6.7*y+seed.w*4.4);
        let dark = smoothstep(0.33,0.94,cos(bars))*smoothstep(-0.29,0.42,flank);
        let belly = 1.0-smoothstep(-0.86,0.04,y);
        tint = mix(tint,pearl,belly*0.88);
        tint *= 1.0-0.46*smoothstep(0.16,0.94,p.y);
        tint *= 1.0-(1.0-cheek)*dark*select(0.17+0.32*seed.w,0.69,gold);
        let line = 1.0-smoothstep(0.036,0.146,abs(flank));
        tint *= 1.0-line*select(0.46,0.12,gold)*(1.0-cheek);
        let lateral = 1.0-smoothstep(0.015,0.078,abs(flank-0.114));
        let sheen = 1.0-clamp(dot(outward,face),0.0,1.0);
        let edge = (0.32+0.59*sheen)*lateral*(1.0-cheek);
        tint += detail*edge*select(vec3f(0.44,0.89,1),vec3f(1,0.64,0.21),gold);
        // Stagger the curved trailing edges by half a scale. Follow
        // the girth rather than projecting rows through the back.
        let row = 8.3*asin(clamp(p.y,-1.0,1.0))+0.55*sin(3.2*z);
        let band = fract(row)-0.5;
        let column = 18.0*z+0.5*floor(row)-1.48*band*band;
        let tile = unpack4x8unorm(hash2(u32(floor(column)+32.0),u32(floor(row)+20.0)+i*48u));
        let crescent = (1.0-smoothstep(0.03,0.19,abs(fract(column)-0.26)))*(1.0-2.0*abs(band));
        let sparkle = (0.5+0.5*sin(6.283*column+0.5))*tile.y;
        let scaleLight = fine*(1.0-cheek)*(1.0-smoothstep(0.69,0.94,abs(p.y)));
        tint *= 1.0+scaleLight*(0.14*(tile.x-0.5)-0.24*crescent);
        tint += pearl*scaleLight*(0.24+0.51*sheen)*sparkle;
        if (k==0u) {
            let gill = z-0.38+0.28*y*y+0.06*y;
            let plate = (1.0-smoothstep(0.31,0.74,abs(y)))*F.faces;
            tint *= 1.0-0.61*plate*(1.0-smoothstep(0.01,0.047,abs(gill)));
            tint += pearl*plate*0.32*(1.0-smoothstep(0.006,0.055,abs(gill-0.058)));
            let jaw = abs(y+0.13+0.46*(z-0.94));
            let nostril = length(vec2f(1.7*(z-0.887),y-0.107));
            tint *= 1.0-F.faces*(0.71*smoothstep(0.77,0.94,z)*(1.0-smoothstep(0.008,0.045,jaw))+
                0.79*(1.0-smoothstep(0.022,0.062,nostril)));
        }
        tint += pow(clamp(flash,0.0,1.0),26.0)*(0.35+0.17*scaleLight);
    } else if (k==8u || k==9u) {
        let r = length(p.yz);
        let ring = smoothstep(0.46,0.56,r)*(1.0-smoothstep(0.72,0.91,r));
        let rays = sin(27.0*atan2(p.y,p.z+0.00001)+r*2.7);
        let iris = select(vec3f(0.97,0.76,0.37),vec3f(1,0.58,0.11),gold);
        let catchlight = dot(reflect(-face,outward),normalize(F.bank_up+0.77*face+0.28*F.sun));
        tint = vec3f(0.015,0.024,0.043) + iris*ring*(0.61-0.18*p.y+0.14*rays*skin.fine*F.faces);
        tint += F.faces*(vec3f(1.8)*smoothstep(0.90,0.994,catchlight)+pearl*0.11*max(0.0,p.y));
    } else if (k>=10u) {
        let lower = k==10u;
        tint = mix(tint,pearl,select(0.12,0.46,lower));
        tint *= 1.0-0.85*F.faces*smoothstep(0.04,0.87,select(-p.y,p.y,lower));
    } else {
        // Cut the web of each fin from its rounded splat. Fan the
        // rays from the root, leaving a notch between the tail tips.
        let s = select(-1.0,1.0,k%2u!=0u);
        let edge = clamp(skin.footprint*0.37,0.022,0.24);
        var reach = 0.5-0.5*p.z;
        var across = p.y;
        var border = 1.0-dot(p.yz,p.yz);
        if (k<4u) {
            reach = 0.34-0.5*p.z;
            across = 0.597+s*p.y;
            let fork = -0.08+1.61*smoothstep(0.36,0.91,reach);
            let tip = 0.21+1.87*reach+0.12*sin(5.1*reach);
            border = min(across-fork,tip-across);
        } else if (k<6u) {
            reach = 0.29+0.72*s*p.y;
            across = p.z+0.36*reach;
            border = min(0.9-abs(across),1.0-reach-0.38*abs(across+0.29));
        } else {
            border = 0.22+reach-abs(across);
        }
        let spoke = atan2(across,0.24+reach)*select(31.0,51.0,k<4u);
        let ray = pow(clamp(0.5+0.5*cos(spoke),0.0,1.0),3.0);
        border += fine*0.028*ray;
        coverage *= smoothstep(-edge,edge,border);
        if (coverage<0.012) { discard; }
        let trim = max(smoothstep(0.74,0.99,length(p.yz)),1.0-smoothstep(0.025,0.17,border));
        let copper = vec3f(1,0.42+0.25*seed.x,0.14);
        tint = mix(tint,copper,select(0.17+0.51*seed.y,0.94,gold));
        tint *= 0.77+0.19*reach+0.37*ray*skin.fine*detail;
        tint += pearl*0.28*trim*detail;
        coverage *= 0.82+0.15*trim+0.03*ray*fine;
    }
    let caustics = caustic(water,F.waterline-dot(point,F.bank_up),dot(F.sun,F.bank_up));
    let sun = 0.66+0.29*dot(outward,F.bank_up)+0.26*max(0.0,dot(outward,F.sun));
    let lit = tint*(sun+0.35*caustics)*select(1.09,1.32,gold)*mix(0.22,1.0,day);
    let haze = vec3f(0.035,0.31,0.36)*mix(0.25,1.0,day);
    let rgb = mix(haze,lit,exp(-0.064*d/F.clarity));
    var near = skin.near;
    let transmission = mix(0.68*smoothstep(0.22,0.94,dot(face,F.bank_up)),1.0,
        smoothstep(-0.2,0.29,F.waterline));
    let alpha = transmission*coverage;
    // From the bank, put the transmitted light just inside the sheet,
    // preserving the order of the fish. The terrain test still uses
    // the true depth. Grazing angles see only the reflection.
    if (F.waterline < -F.near && F.immersion < 1.0) {
        let slope = dot(skin.ray,F.bank_up);
        let surface_ = F.waterline/min(-0.0001,slope);
        near = F.near/max(F.near,surface_*(0.998+0.00005*d));
        if (alpha<0.01) { discard; }
    }
    return Coat(vec4f(rgb,alpha),near);
}

// A few drifting grains in open water give the eye a measure of speed.
// Keep their positions in the water when the school swims away.
struct Speck {
    @builtin(position) at: vec4f,
    @location(0) uv: vec2f,
    @location(1) glow: f32,
}

@vertex
fn suspended(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Speck {
    let seed = unpack4x8unorm(hash(i+67853u));
    let q = square(v);
    let t = F.wind*0.26+seed.x*29.0;
    let centre = vec3f(135,-30.6,-198);
    let at = centre+(seed.yzw-0.5)*vec3f(15,3.54,17)+vec3f(0.19*sin(t),0.17*cos(t),0.11*sin(t*1.5));
    let p = F.valley+lake_axis(at);
    let z = dot(p,F.ahead);
    if (z<0.13 || !in_view(F,p,0.023)) { return Speck(vec4f(2,2,2,1),q,0); }
    let size = shown_focal()*0.0016/z;
    let radius = sqrt(0.4+size*size);
    let light = 0.16+0.29*seed.x+0.12*cos(3.2*t);
    let gain = F.immersion*smoothstep(0.13,0.65,z)*light*size*size/(radius*radius);
    return Speck(screen(pixel(p)+3.0*q*radius,z),q,gain);
}

@fragment
fn glimmer(s: Speck) -> @location(0) vec4f {
    if (behind_ground(s.at)) { discard; }
    return vec4f(vec3f(0.61,0.91,0.97)*s.glow*exp(-4.5*dot(s.uv,s.uv)),1);
}
