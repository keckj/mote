// WHY: the eyes, mouthparts and paired wing cases have to survive
// a turn all the way from a side view to a portrait of the head.
const FACETS = 1u;
const GASTER = 2u;
const COPPER = 3u;
const WINGS = 4u;
const SPOTS = 5u;
const COLLAR = 6u;
const DEW = 7u;
const STALK = 8u;
const SETA = 9u;
const LIMB = 13u;
const HINGE = 14u;

fn head_and_body(kind: u32, k: u32, t: f32) -> Segment {
    let s = select(-1.0,1.0,(k&1u)!=0u);
    let opening = 0.016*sin(3.2*t)+0.01*sin(7.5*t);
    if (kind==FLASH) { return fire_body(k,s); }
    if (kind==ANT) {
        let chest = vec3f(0.27,0.049,0.012);
        let dark = vec3f(0.04,0.013,0.008);
        switch k {
            case 0u: { return bulb(vec3f(0,0.187,-0.309),vec3f(0.14,0.132,0.211),dark,GASTER); }
            case 1u: { return joint(vec3f(0,0.157,-0.19),vec3f(0,0.142,0),0.041,RUST); }
            case 2u: { return bulb(vec3f(0,0.165,-0.081),vec3f(0.051,0.062,0.042),RUST,0u); }
            case 3u: { return bulb(vec3f(0,0.163,0.022),vec3f(0.079,0.078,0.091),chest,0u); }
            case 4u: { return bulb(vec3f(0,0.178,0.121),vec3f(0.087,0.086,0.117),chest,0u); }
            case 5u: { return bulb(vec3f(0,0.16,0.216),vec3f(0.056,0.054,0.083),dark,0u); }
            case 6u: { return bulb(vec3f(0,0.175,0.325),vec3f(0.126,0.118,0.123),RUST*0.68,0u); }
            case 7u: { return bulb(vec3f(0,0.141,0.398),vec3f(0.092,0.061,0.058),chest,0u); }
            case 8u,9u: { return bulb(vec3f(s*0.105,0.205,0.328),vec3f(0.036,0.043,0.047),BLACK,FACETS); }
            case 10u,11u: { return bulb(vec3f(0.078*s,0.125,0.403),vec3f(0.041,0.044,0.045),RUST,0u); }
            case 12u,13u: { return joint(vec3f(0.079*s,0.12,0.408),vec3f((0.063+opening)*s,0.095,0.481),0.026,RUST*0.6); }
            case 14u,15u: { return joint(vec3f((0.063+opening)*s,0.095,0.481),vec3f((0.016+opening)*s,0.086,0.51),0.014,dark); }
            case 16u,17u: { return joint(vec3f(0.043*s,0.1,0.4),vec3f(0.061*s,0.053,0.454),0.007,RUST); }
            case 18u,19u: { return joint(vec3f(0.061*s,0.053,0.454),vec3f(s*(0.092+opening),0.064,0.482),0.006,RUST); }
            default: { return absent(); }
        }
    }
    let small = kind==LADY;
    let shell = select(GREEN,vec3f(0.87,0.026,0.006),small);
    let tint = select(GREEN*0.69,BLACK,small);
    let eye = select(vec3f(0.134*s,0.175,0.372),vec3f(0.124*s,0.132,0.399),small);
    switch k {
        case 0u: {
            return bulb(vec3f(0,0.123,-0.067),select(vec3f(0.268,0.089,0.39),vec3f(0.354,0.10,0.387),small),BLACK,0u);
        }
        case 1u: {
            let r = select(vec3f(0.284,0.19,0.355),vec3f(0.364,0.302,0.39),small);
            return bulb(vec3f(0,0.16,select(-0.145,-0.104,small)),r,shell,select(WINGS,SPOTS,small));
        }
        case 2u: {
            return bulb(vec3f(0,0.194,0.208),select(vec3f(0.242,0.157,0.164),vec3f(0.252,0.151,0.162),small),
                tint,select(COPPER,COLLAR,small));
        }
        case 3u: { return bulb(vec3f(0,select(0.157,0.131,small),0.369),vec3f(0.151,0.094,0.116),tint*0.64,select(COPPER,0u,small)); }
        case 4u,5u: { return bulb(eye,vec3f(0.045,0.05,0.053),BLACK,FACETS); }
        case 6u,7u: { return joint(vec3f(s*0.064,0.108,0.428),vec3f(s*(0.025+opening),0.086,0.496),0.028,BLACK); }
        case 8u,9u: { return joint(vec3f(s*0.064,0.096,0.43),vec3f(s*0.112,0.055+opening,0.493),0.009,BRONZE); }
        default: { return absent(); }
    }
}

// Staggered rows of little lenses. The surface normal changes with
// each facet. Fade out the pattern before rows become subpixel.
fn cell(q: vec2f) -> vec2f {
    let spacing = vec2f(1,1.73205);
    let a = q-spacing*round(q/spacing);
    let b = q-spacing*(round(q/spacing-0.5)+0.5);
    return select(a,b,dot(b,b)<dot(a,a));
}

fn glossy(cosine: f32, power: f32) -> f32 {
    return pow(clamp(cosine,0.0,1.0),power);
}

// The lower rim curls over the flank in shallow lobes. Use the same
// edge for the silhouette and for the strip of worn lacquer above it.
fn case_edge(p: vec3f) -> f32 {
    let z = p.z + 0.051*p.x;
    let scallop = 0.032*sin(13.0*z+0.68*sin(9.0*z))+0.011*sin(37.0*z+1.6*p.x)+0.004*sin(91.0*z);
    return p.y+0.096+0.065*p.z-scallop;
}

// Small changes of relief move the contact between overlapping plates.
// Measure along the local radius, converting back to depth along the ray.
// Fade before grazing incidence so the soft outside contour stays put.
fn plate_depth(a: Animal, skin: Skin, view: vec3f) -> f32 {
    let k = a.marking%16u;
    let id = a.marking/64u;
    if (k==FACETS || k==DEW || k==STALK || id>=24u) { return skin.near; }
    let p = skin.p;
    let fold = 6.7*p.y+0.61*sin(8.7*p.x)+f32(id)*1.71;
    let scallop = 0.54*sin(fold)+0.33*sin(11.0*p.x-1.42*p.y)+0.13*sin(3.5*fold+7.0*p.x);
    let bias = select(0.043,0.027,k==WINDOW || (a.marking/16u%4u==FLASH && id>=11u));
    let relief = bias*scallop*smoothstep(0.14,0.65,abs(p.z));
    let slope = abs(dot(skin.ray,mat3x3f(a.x,a.y,a.z)*p));
    let lift = relief*smoothstep(0.04,0.38,dot(view,skin.normal))/max(1.0,slope);
    return F.near/max(F.near,F.near/skin.near-lift);
}

@fragment
fn chitin(a: Animal) -> Coat {
    let skin = skin_at(a);
    let eye = -normalize(skin.ray);
    let p = skin.p;
    let up = F.bank_up;
    let k = a.marking%16u;
    let n = skin.normal;
    let base = a.ink.rgb;
    if (k==SETA) {
        let fade = 0.61-0.38*p.z;
        let alpha = fade*skin.alpha*exp(-dot(p.xy,p.xy)*0.63);
        return Coat(vec4f(shown(lit_coat(base,up,n)),alpha),skin.near);
    }
    if ((k==WINGS || k==SPOTS || k==CASES) && case_edge(p)<0.0) { discard; }
    return Coat(enamel(a,skin,n,eye),plate_depth(a,skin,eye));
}
