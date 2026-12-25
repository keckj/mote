// WHY: the feet of one tripod hold still on the leaf while the other
// three swing forwards. The legs, antennae and palps use the same joints.
// Distances here are in body lengths, with the head towards positive z.
const EX = vec3f(1,0,0);
const EY = vec3f(0,1,0);
const EZ = vec3f(0,0,1);
const LOCAL_AXES = mat3x3f(EX,EY,EZ);
const ANT = 0u;
const CHAFER = 1u;
const LADY = 2u;
const BLACK = vec3f(0.012,0.008,0.009);
const RUST = vec3f(0.21,0.041,0.009);
const BRONZE = vec3f(0.058,0.049,0.016);
const GREEN = vec3f(0.026,0.218,0.087);

struct Segment {
    p: vec3f,
    axes: mat3x3f,
    r: vec3f,
    colour: vec3f,
    material: u32,
}

fn bulb(p: vec3f, r: vec3f, tint: vec3f, material: u32) -> Segment {
    return Segment(p,LOCAL_AXES,r,tint,material);
}
fn absent() -> Segment { return bulb(vec3f(0),vec3f(0),BLACK,0u); }

fn joint(a: vec3f, b: vec3f, radius: f32, tint: vec3f) -> Segment {
    let dir = normalize(b-a);
    // Transport the transverse axis from a downward leg. Switching the
    // reference axis mid-stride turned the little cuffs by a quarter turn.
    let tangent = normalize(select(EX-(dir-EY)*(dir.x/max(1e-5,1.0-dir.y)),cross(dir,EZ),dir.y>0.99999));
    let axes = mat3x3f(tangent,cross(dir,tangent),dir);
    return Segment(0.5*(a+b),axes,vec3f(radius,radius,length(b-a)*0.504+radius*0.64),tint,LIMB);
}

// Two unequal scales close over the dark membrane at a flexing joint.
fn cuff(a: vec3f, b: vec3f, radius: f32, tint: vec3f) -> Segment {
    var scale = joint(a,b,radius,tint);
    scale.r.x *= 0.84;
    scale.material = HINGE;
    return scale;
}

const LEG_PARTS = 18u;

fn leg(kind: u32, k: u32, angle: f32, radius: f32) -> Segment {
    let index = k/LEG_PARTS;
    let s = select(-1.0,1.0,(index&1u)!=0u);
    let pair = 1.0-f32(index/2u);
    let ant = kind==ANT;
    let spotted = kind==LADY;
    let stride = select(0.236,0.37,ant);
    let turns = round(6.283185*radius/stride);
    let phase = fract(angle*turns/6.283185+select(0.0,0.5,(pair==0.0)!=(s>0.0)));
    let t = clamp((phase-0.54)/0.46,0.0,1.0);
    let lift = 4.0*t*(1.0-t);
    // Rotate back through the angle walked since the middle of stance.
    let a = (0.27-phase+t*t*(3.0-2.0*t))*6.283185/turns;
    let foot = vec3f(s*(select(0.46,0.374,ant)-select(0.067,0.092,ant)*abs(pair)),0,pair*select(0.37,0.46,ant)-0.018);
    let tip = vec3f(radius+(foot.x-radius)*cos(a)+foot.z*sin(a),0.006+0.078*lift,
        foot.z*cos(a)-(foot.x-radius)*sin(a));
    let hip = vec3f(s*select(0.109,0.053,ant),select(0.117,0.147,ant),pair*0.105+select(0.05,0.086,ant));
    let base = hip+vec3f(0.061*s,-0.041,pair*0.047);
    let spread = select(0.99,0.87,ant);
    let knee = vec3f(tip.x*spread,select(0.147,0.222,ant)+lift*0.027,0.58*tip.z+0.38*hip.z);
    let out = normalize(vec3f(0.62*s,0.0,pair-0.31));
    let ankle = tip+vec3f(-0.02*s,0.024,0.044);
    let toe = tip+out*0.056;
    let tint = select(select(BRONZE,BLACK,spotted),RUST*0.62,ant);
    let w = select(0.023,0.013,ant);
    let j = k%LEG_PARTS;
    let upper = normalize(knee-base);
    let lower = normalize(ankle-knee);
    let bend = mix(knee,ankle,0.55)+w*(0.62*out-0.18*EY);
    switch j {
        case 0u: { return joint(hip,base,w,tint); }
        case 1u: { return joint(base,knee,w,tint); }
        case 2u: { return cuff(knee-0.64*w*upper,knee+0.28*w*lower,0.79*w,tint*0.37); }
        case 3u: { return joint(knee,bend+lower*w,w*0.69,tint); }
        case 4u: { return joint(ankle,tip,w*0.55,tint*1.6); }
        case 5u,6u,7u: {
            let start = mix(tip,toe,f32(j-5u)/3.0);
            return joint(start,start+(toe-tip)/3.0,w*(0.49-0.045*f32(j-5u)),tint);
        }
        case 8u,9u: {
            let hook = select(1.0,-1.0,j==9u)*vec3f(-out.z,0,out.x);
            return joint(toe,toe+0.015*out+0.007*hook-0.005*EY,w*0.23,BLACK);
        }
        case 10u,11u: {
            let spur = mix(ankle,bend,select(0.13,0.52,j==11u));
            return joint(spur,spur+0.016*out-0.019*EY,w*0.24,tint*0.55);
        }
        case 12u: { return joint(bend-1.6*w*lower,ankle,0.63*w,tint*0.86); }
        case 13u: { return cuff(knee-2.8*w*upper,knee+0.25*w*EY,0.83*w,tint*1.25); }
        case 14u: { return cuff(knee+0.16*w*out,knee+1.86*w*lower,0.62*w,tint*0.81); }
        case 15u: { return cuff(ankle-1.15*w*lower,ankle+0.24*w*lower,0.69*w,tint*0.74); }
        case 16u: { return cuff(base-0.24*w*upper,base+1.76*w*upper,w*0.87,tint*0.71); }
        default: { return joint(mix(base,knee,0.24)+0.29*w*EY,mix(base,knee,0.79),0.97*w,tint*1.08); }
    }
}

fn feeler(kind: u32, k: u32, t: f32) -> Segment {
    let s = select(-1.0,1.0,(k&1u)!=0u);
    let j = k/2u;
    let wave = sin(4.3*t+1.9*s)+0.4*sin(t*8.4+s);
    let sweep = sin(2.7*t-1.25*s);
    let ant = kind==ANT;
    let club = kind==CHAFER;
    let sweeping = kind==FLASH;
    let tint = select(select(BRONZE,BLACK,!club),RUST,ant);
    let root = vec3f(0.058*s,select(0.154,0.213,ant),select(0.443,0.406,ant));
    let bend = root+vec3f(s*(0.154+0.056*sweep),0.061+wave*0.042,0.152+0.036*wave)*select(0.39,1.0,ant || sweeping);
    if (j==0u) { return cuff(root-0.009*EZ,root+0.016*EZ,0.019,tint*0.51); }
    if (j==1u) { return joint(root,bend,select(0.012,0.008,ant),tint); }
    if (j==2u) { return cuff(mix(bend,root,0.085),bend+0.005*EZ,0.011,tint*0.68); }
    let dir = vec3f(s*(0.04+0.111*wave),-0.124+0.077*sweep,0.215+0.044*sweep)*select(0.54,1.0,ant || sweeping);
    if (club && j>=9u) {
        let start = bend+dir*0.67+EY*0.012;
        let fan = (f32(j)-10.0)*(0.013+0.007*wave);
        return joint(start,start+vec3f(0.056*s,0.036+fan,0.017-fan),0.009,vec3f(0.204,0.088,0.018));
    }
    let u = f32(j-3u)/9.0;
    let v = u+1.0/9.0;
    let curve = EY*select(0.047,0.091,ant);
    let width = select(0.008,0.0065,ant)*(1.08-0.21*u+0.069*sin(f32(j)*3.9+s))
        *select(1.0,1.96,kind==LADY && j>=9u);
    return joint(bend+u*(dir+curve*(1.0-u)),bend+v*(dir+curve*(1.0-v)),width,tint*(1.15-u*0.7));
}
