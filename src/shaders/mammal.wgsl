//! uses herd climate pelt hare bear fox wolf deer paddle duck
// WHY: build the stride from the four contacts on uneven ground. A muzzle,
// ears and antlers all turn about one neck, even while the animal grazes.
@group(0) @binding(0) var<uniform> F: Frame;
@group(0) @binding(1) var<storage,read> herd: array<Pose>;
@group(0) @binding(2) var<storage,read_write> lobes: array<Lobe>;
@group(0) @binding(3) var<storage,read_write> order: Combs;

struct Part {
    at: vec3f,
    axes: mat3x3f,
    radii: vec3f,
    colour: vec3f,
    mark: u32,
}
const X = vec3f(1,0,0);
const Y = vec3f(0,1,0);
const Z = vec3f(0,0,1);
const WHITE = vec3f(0.94,0.82,0.65);
const INK = vec3f(0.014,0.008,0.006);

fn oval(at: vec3f, radii: vec3f, colour: vec3f) -> Part {
    return Part(at,mat3x3f(X,Y,Z),radii,colour,0u);
}
fn link(a: vec3f, b: vec3f, width: f32, ink: vec3f) -> Part {
    let dir = normalize(b-a);
    let side = normalize(cross(dir,select(X,Z,abs(dir.x)>0.88)));
    return Part((a+b)*0.5,mat3x3f(side,cross(dir,side),dir),vec3f(width,width,length(b-a)*0.55+0.38*width),ink,0u);
}

fn leg_of(p: Pose, k: u32, hips: f32, coat_: vec3f) -> Part {
    if (p.kind==HARE) { return hind_leg(p,k,hips,coat_); }
    let j = k/4u;
    let back = j>=2u;
    let foot = step_of(p.kind,p.gait,j);
    let fox = p.kind==FOX;
    let pad = foot + Y*(p.floor_[j]+0.048);
    let hip = vec3f(foot.x,hips-0.034,select(0.355,-0.355,back));
    let knee = mix(hip,pad,0.44) + Z*select(select(-0.066,-0.025,fox),0.132,back);
    let hock = mix(hip,pad,0.71) + Z*select(-0.026,-0.088,back);
    let dark = select(coat_*0.47,vec3f(0.054,0.023,0.015),fox);
    let thin = select(0.036,0.045,fox);
    switch (k%4u) {
        case 0u: { return link(hip,knee,select(0.079,0.121,back),coat_); }
        case 1u: { return link(knee,hock,thin*1.41,dark); }
        case 2u: { return link(hock,pad,thin,dark); }
        default: {
            if (fox) { return oval(pad+Z*0.039,vec3f(0.054,0.047,0.086),INK*1.5); }
            return oval(pad+Z*0.032,vec3f(0.052,0.055,0.079),INK);
        }
    }
}

fn shape(p: Pose, k: u32) -> Part {
    if (p.kind==WOLF) { return wolf_shape(p,k); }
    if (p.kind==BEAR || p.kind==CUB) { return bear_shape(p,k); }
    if ((k>=50u && p.kind!=FOX) || (k>=36u && (p.kind==DOE || p.kind==FAWN))) { return Part(); }
    let fox = p.kind == FOX;
    let hare = p.kind == HARE;
    let small = fox || hare;
    let t = p.time;
    let alert = 1.0-smoothstep(1.7,6.8,length(p.root));
    let side = cross(p.ahead,p.up);
    let body = mat3x3f(side,p.up,p.ahead);
    let climate_ = climate(p.up);
    var fur = array(vec3f(0.338,0.119,0.042),vec3f(0.54,0.219,0.072),vec3f(0.75,0.303,0.074),
                    vec3f(0.83,0.176,0.028),vec3f(0.37,0.201,0.092))[p.kind];
    if (small) {
        fur = mix(fur,vec3f(0.86,0.481,0.19),climate_.y);
        fur = mix(fur,vec3f(0.89,0.87,0.81),climate_.z);
    }
    let s = select(-1.0,1.0,(k&1u)!=0u);
    let rest = select(0.91,select(0.655,0.36,hare),small);
    let hips = rest + select(0.012*sin(p.gait*2.0),0.009*sin(t*4.3)+p.hop*0.414,hare);
    let core = Y*hips;
    let lean = select(1.0,0.71,hare);
    let stag = p.kind==STAG;
    let broad = select(select(0.202,0.232,stag),0.168,fox);
    let graze = smoothstep(-0.44,0.7,sin(t*0.78))*(1.0-alert);
    let chest = core+Z*(0.332*lean);
    let neck = select(select(0.613,0.51,p.kind==FAWN),select(0.376,0.35,hare),small);
    let dip = select(1.43,0.83,small)*graze;
    let tilt = select(select(1.02,0.614,fox)-dip,1.12-0.58*p.hop-0.89*graze,hare);
    let lift = chest+neck*vec3f(0,sin(tilt),cos(tilt));
    let look = transpose(body)*(-p.root);
    let yaw = 0.36*sin(1.52*t)+0.21*sin(0.48*t)+alert*clamp(look.x/max(0.39,0.8*abs(look.z)),-1.0,1.0);
    let pitch = select(0.065,0.041,fox)*sin(t*2.1)-0.58*dip+select(0.11,0.052,fox)*alert;
    let turn = yaw*select(1.0,0.698,fox);
    let across = X*cos(turn)-Z*sin(turn);
    let front = Z*cos(turn)+X*sin(turn);
    let head = mat3x3f(across,Y*cos(pitch)-front*sin(pitch),front*cos(pitch)+Y*sin(pitch));
    var part = oval(core,vec3f(broad,0.25,0.584*lean),fur);
    if (hare && k<8u) {
        let rump = core-0.201*Z;
        let cream = mix(WHITE,fur,0.1);
        switch k {
            case 0u: { part = link(rump,core+0.192*Z+0.062*Y,0.242,fur); }
            case 1u: { part = oval(rump,vec3f(0.251,0.28,0.263),fur*0.92); }
            case 2u: { part = oval(core-0.125*Y,vec3f(0.183,0.143,0.298),cream); }
            case 3u: { part = link(core+0.041*Z,lift,0.193,fur); }
            case 4u: { part = link(chest-0.087*Y,lift+head[2]*0.045,0.153,cream); }
            case 5u: { part = oval(rump-0.242*Z+Y*(0.063+0.076*p.hop),vec3f(0.12,0.117,0.108),WHITE); }
            default: { return Part(); }
        }
    } else if (fox && (k<=7u || k==48u || k==49u)) {
        // The throat goes all the way to the jaw in head space. A
        // second, deeper ruff fills the turn down to the shoulders.
        let jaw = lift+head*vec3f(0,-0.104,0.037);
        let nape = lift-head[2]*0.103;
        let root = core-0.438*Z+Y*0.067;
        let mid = root+vec3f(0.162*sin(2.27*t),-0.178+0.04*sin(t*3.1),-0.423);
        let tip = mid+vec3f(0.274*sin(2.27*t-0.72),-0.076+0.124*sin(t*2.37),-0.451);
        let brush = normalize(tip-mid);
        switch k {
            case 0u: {
                part = oval(core,vec3f(broad,0.206,0.553),fur);
                part.mark = 10u;
            }
            case 1u: { part = oval(core-0.312*Z,vec3f(0.175,0.207,0.246),fur*0.94); }
            case 2u: { part = oval(core-0.135*Y+0.072*Z,vec3f(0.133,0.092,0.374),mix(fur,WHITE,0.68)); }
            case 3u: { part = link(chest-0.119*Z,nape+0.036*Y,0.172,fur); }
            case 4u: { part = link(chest+0.077*Z-0.103*Y,jaw,0.122,mix(fur,WHITE,0.94)); }
            case 5u: { part = link(root,mid+brush*0.18,0.142,fur*0.8); }
            case 6u: { part = link(mid-0.26*brush,tip,0.153,fur*0.64); }
            case 7u: { part = link(tip-0.223*brush,tip+0.176*brush,0.116,WHITE); }
            case 48u: { part = oval(chest-0.012*Y,vec3f(0.186,0.244,0.221),fur); }
            default: { part = link(chest-0.04*Y,nape+head[2]*0.038,0.163,fur); }
        }
    } else if (k==0u || k==1u) {
        if (k==1u) { part = oval(core-0.335*lean*Z,vec3f(broad,0.255,0.265),fur); }
        part.mark = select(6u,7u,p.kind==FAWN);
    } else if (k==2u) {
        part = oval(core-0.149*Y,vec3f(broad*0.79,0.126,0.43*lean),mix(fur,WHITE,0.67));
    } else if (k==3u) {
        part = link(chest-0.07*Z-0.061*Y,lift-0.052*Y-0.062*Z,select(0.142,0.176,stag),fur*select(1.0,0.51,stag));
    } else if (k==4u) {
        let bib = select(mix(fur,WHITE,0.39),fur*0.49,stag);
        part = link(chest+0.112*Z-0.109*Y,lift+head*vec3f(0,-0.072,0.052),select(0.102,0.152,stag),bib);
    } else if (k>=5u && k<=7u) {
        let root = core-0.47*lean*Z+Y*0.078;
        if (k==5u) {
            part = link(root,root+vec3f(0.042*sin(3.2*t),-0.135+0.067*sin(1.92*t),-0.171),0.084,WHITE);
        } else {
            part = oval(chest-0.02*Y,vec3f(broad,0.266,0.264),fur);
            if (k==7u) { part = oval(core-0.493*Z,vec3f(0.14,0.18,0.117),mix(fur,WHITE,0.86)); }
            else { part.mark = select(6u,7u,p.kind==FAWN); }
        }
    } else if (k<24u && k>=8u) {
        part = leg_of(p,k-8u,hips,fur);
    } else if (k>=24u) {
        if (fox) { part = mask(k,s,fur,t,climate_.y); }
        else if (hare) { part = hare_face(p,k,s,fur); }
        else { part = deer_face(p,k,s,fur); }
        let magnify = select(select(1.0,1.14,p.kind==FAWN),select(1.13,1.21,hare),small);
        part.at = lift+head*part.at*magnify;
        part.radii *= magnify;
        part.axes = head*part.axes;
    }
    part.at = p.root+body*part.at*p.size;
    part.axes = body*part.axes;
    part.colour *= 0.32+0.68*p.light;
    return part;
}

// Direction of growth and length, in body lengths. Keep the nose,
// eyes, hooves and antlers bare. Follow the moving brush and cheeks.
fn groom(p: Pose, part: Part, k: u32) -> vec4f {
    if (p.kind==WOLF) { return wolf_fur(p,part,k); }
    if (p.kind==BEAR || p.kind==CUB) { return bear_fur(p,part,k); }
    let fox = p.kind==FOX;
    if (k>=36u && !fox && p.kind!=HARE) { return vec4f(0); }
    var flow = -p.ahead-0.44*p.up;
    var fibre = select(0.047,0.072,fox);
    if (k==3u || k==4u || k==49u) {
        flow = -p.up-0.54*p.ahead;
        fibre = select(select(0.056,0.095,p.kind==STAG),0.093,fox);
    } else if (k>=5u && k<=7u) {
        flow = select(-p.ahead-0.56*p.up,part.axes[2],fox);
        fibre = select(0.051,0.126,fox);
    } else if (k>=8u && k<24u) {
        flow = -p.up;
        fibre = array(0.042,0.025,0.019,select(0.0,0.015,fox))[k%4u];
    } else if (k>=24u && k<48u) {
        fibre = 0.0;
        if (k==24u) { flow = -part.axes[2]; fibre = 0.033; }
        if (k==25u) { flow = -part.axes[2]; fibre = 0.018; }
        if (k==27u) { flow = -part.axes[2]-p.up; fibre = 0.027; }
        if (k==30u || k==31u) { flow = part.axes[2]; fibre = select(0.021,0.036,fox); }
        if (fox && k>=36u && k<40u) { flow = part.axes[2]; fibre = 0.021; }
        if (fox && k>=42u && k<=45u) { flow = -part.axes[2]; fibre = 0.018; }
        if (k==28u || k==29u) { flow = part.axes[2]; fibre = 0.024; }
        if (k==34u || k==35u || (fox && (k==40u || k==41u))) {
            flow = select(-part.axes[2],part.axes[2],fox)-0.25*p.up;
            fibre = select(0.037,0.071,fox);
        }
    }
    if (fox && k>=50u) { flow = part.axes[2]; fibre = 0.019; }
    if (p.kind==HARE) {
        if (k==28u || k==29u) { fibre = 0.032; }
        if (k==34u || k==35u || k==38u || k==39u) { flow = -part.axes[2]-0.64*p.up; fibre = 0.042; }
        if (k<8u || (k>=8u && k<24u && k%4u==0u)) { fibre *= 1.53; }
    }
    return vec4f(normalize(flow),fibre*p.size);
}

// Grow a stable prefix and fade the newest hairs in.
fn fibres(at: vec3f, r: vec3f, size: f32, fibre: f32) -> f32 {
    let extent = max(r.x,max(r.y,r.z))*size + fibre;
    if (fibre<=0.0 || F.fur==0.0 || !in_view(F,at,extent)) { return 0.0; }
    let pixels = F.focal*(F.shown.y/F.height)*size/max(F.near,dot(at,F.ahead));
    let density = 41400.0*smoothstep(24.0,196.0,pixels);
    return min(f32(LOCKS*BATCHES),dot(r,r.yzx)*density);
}

fn mammal(p: Pose, k: u32) -> Lobe {
    if (p.fade<0.001 || !in_view(F,p.root,2.4*p.size)) { return Lobe(); }
    let part = shape(p,k);
    if (part.radii.x<=0.0) { return Lobe(); }
    let hair = groom(p,part,k);
    let hairs = fibres(part.at,part.radii,p.size,hair.w);
    return Lobe(part.at,part.mark,part.axes[0],hairs,part.axes[1],hair.w,part.axes[2],
        part.radii*p.size,hair.xyz,vec4f(part.colour,p.fade));
}

var<workgroup> batches: array<u32,64>;

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) group: vec3u, @builtin(local_invocation_index) k: u32) {
    // Swimming is independent of the herd switch. Put the brood first
    // in the dispatch and after the mammals in the draw list.
    let bird = group.x<BROOD;
    let i = select(group.x-BROOD,arrayLength(&herd)+group.x,bird);
    let index = i*PARTS+k;
    var lobe = Lobe();
    if (k<PARTS) {
        if (bird) { lobe = waterfowl(group.x,k); }
        else { lobe = mammal(herd[i],k); }
        lobes[index] = lobe;
    }

    batches[k] = batches_for(lobe.hairs);
    workgroupBarrier();
    if (k==0u) {
        var count = 0u;
        for (var j=0u; j<PARTS; j++) { count += batches[j]; }
        order.counts[i] = count;
    }
}
