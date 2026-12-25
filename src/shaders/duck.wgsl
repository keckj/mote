// WHY: the mother and ducklings all steer by the wake in paddle.wgsl.
// Bake a single pose for the bird, the down and the reflected bird.
// A dabbling bill just touches the water at the bottom of the nod.
const DUCK_PARTS = 30u;
fn waterfowl(i: u32, k: u32) -> Lobe {
    if (F.ducks==0u || k>=DUCK_PARTS) { return Lobe(); }
    let bird = swimmer(i);
    let base_ = F.valley+F.bank_x*bird.x+F.bank_z*bird.y+F.bank_up*WATERLINE;
    let range = length(base_);
    if (range>75.0) { return Lobe(); }
    let young = i!=0u;
    let t = F.wind;
    let cycle = t*3.6+f32(i)*2.1;
    let size = select(1.0,0.393+0.043*unit(hash(i+387u)),young);
    let forward = F.bank_x*bird.z + F.bank_z*bird.w;
    let up = F.bank_up;
    let side = cross(up,forward);
    let body = mat3x3f(side,up,forward);
    let bob = 0.008*sin(cycle)+0.004*sin(1.83*cycle);
    let turn = 0.32*sin(0.6*cycle)+0.22*sin(0.37*cycle);
    let dip = smoothstep(0.85,1.0,sin(t*0.57+f32(i)*1.3));
    let neck = normalize(forward*cos(turn)+side*sin(turn)-up*(dip*0.84));
    let cheek = normalize(cross(up,neck));
    let crown = cross(neck,cheek);
    let head = vec3f(0,0.298-0.149*dip,0.164+0.091*dip);
    let skull = mat3x3f(cheek,crown,neck);
    let s = select(-1.0,1.0,(k&1u)!=0u);
    let cream = select(vec3f(0.72,0.435,0.191),vec3f(1,0.68,0.144),young);
    let back = select(vec3f(0.216,0.091,0.035),vec3f(0.46,0.19,0.046),young);
    let dark = vec3f(0.063,0.027,0.014);
    let soot = vec3f(0.012,0.007,0.004);
    let eye = vec3f(s*0.082,0.016,0.034);
    let blink = smoothstep(0.993,1.0,sin(t*1.31+f32(i)*3.1));
    let bill = select(vec3f(0.87,0.256,0.042),vec3f(1,0.32,0.036),young);
    var axes = body;
    var at = vec3f(0);
    var radii = vec3f(0.1);
    var tint = back;
    var mark = 0u;
    var down = select(0.016,0.032,young);
    var flow = -forward-up*0.47;
    switch k {
        case 0u: { at = vec3f(0,0.066,-0.034); radii = vec3f(0.144,0.131,0.266); }
        case 1u: {
            at = vec3f(0,0.072,0.135); radii = vec3f(0.145,0.14,0.161); tint = cream;
            mark = select(3u,0u,young);
        }
        case 2u: {
            let from_ = vec3f(0,0.109,0.11);
            at = mix(from_,head,0.5);
            let throat = body*normalize(head-from_);
            axes = mat3x3f(side,throat,cross(side,throat));
            radii = vec3f(0.082,0.5*distance(from_,head)+0.064,0.086);
            tint = cream;
            mark = select(3u,0u,young);
            flow = -throat;
        }
        case 3u: {
            at = vec3f(0,0.134,-0.239); radii = vec3f(0.081,0.034,0.119); tint = dark;
            let tail = normalize(forward-(0.31+0.19*dip+0.056*sin(cycle))*up);
            axes = mat3x3f(side,cross(tail,side),tail);
        }
        case 4u,5u: {
            at = vec3f(s*0.096,0.116,-0.048);
            radii = vec3f(0.062,0.082,0.202);
            tint = select(vec3f(0.212,0.095,0.032),mix(cream,back,0.66),young);
            mark = select(2u,0u,young);
        }
        case 6u,7u: {
            at = vec3f(s*0.139,0.105,-0.103); radii = vec3f(0.021,0.035,0.089);
            tint = select(vec3f(0.019,0.069,0.298),cream,young);
            mark = select(4u,0u,young);
        }
        // The crown, eye stripe and cheeks grow on one continuous head.
        // The bridge slopes down to a broad, flatter tip.
        case 8u: { radii = vec3f(0.091,0.095,0.115); tint = cream; mark = select(29u,30u,young); }
        case 9u: {
            at = vec3f(0,-0.023,0.113); radii = vec3f(0.036,0.021,0.056); tint = bill;
        }
        case 10u: {
            at = vec3f(0,-0.032,0.146); radii = vec3f(0.047,0.017,0.067);
            tint = bill; mark = 5u;
        }
        case 11u,12u: {
            at = eye-vec3f(0.005*s,0,0.002); radii = vec3f(0.017,0.018,0.022);
            tint = mix(back, dark, 0.79);
        }
        case 13u,14u: {
            at = eye+vec3f(s*0.004,0,0.003); radii = vec3f(0.016,0.015-0.013*blink,0.017);
            tint = soot; mark = 33u+(k&1u);
        }
        case 15u,16u: {
            at = vec3f(s*0.019,-0.013,0.133); radii = vec3f(0.005,0.003,0.009); tint = dark;
        }
        case 17u: {
            at = vec3f(0,-0.046-0.009*dip,0.142); radii = vec3f(0.044,0.01,0.066); tint = vec3f(0.47,0.094,0.018);
        }
        default: {
            if (young) { return Lobe(); }
            // Stagger the buff edges of the flight feathers over the blue speculum.
            let f = f32((k-18u)/2u)/5.0;
            let tip = normalize(forward+up*(0.14-0.33*f)+side*s*(0.11+0.17*f));
            let out = normalize(cross(up,tip));
            axes = mat3x3f(out,cross(tip,out),tip);
            at = vec3f(s*(0.131-0.063*f*f),0.142+0.038*f,-0.095-0.033*f);
            radii = vec3f(0.017,0.023,0.112);
            tint = mix(back,dark,f);
            mark = 18u;
        }
    }
    var offset = body*at;
    if (k>=8u && k<=17u) {
        axes = skull;
        if (k==9u || k==15u || k==16u) {
            let slope = normalize(neck-0.34*crown);
            axes = mat3x3f(cheek,cross(slope,cheek),slope);
        }
        let scale = select(1.0,1.145,young);
        offset = body*head+skull*at*scale;
        radii *= scale;
        flow = -neck-0.51*crown;
        down = select(0.0,select(0.012,0.023,young),k==8u);
    }
    let centre = base_+(offset+up*bob)*size;
    let amount = fibres(centre,radii*2.0,size*0.5,down*size);
    return Lobe(centre,mark,axes[0],amount,axes[1],down*size,axes[2],
        radii*size,normalize(flow),vec4f(tint,1.0-smoothstep(46.0,75.0,range)));
}
