//! uses living tone tuft wake animal
// WHY: each visitor belongs to a flowering stem. Its short flight
// starts and ends on the moving blossom, even in a gust.
@group(0) @binding(2) var<storage, read> grass: array<Tuft>;
const PARTS = 19u;

@vertex
fn flutter(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Animal {
    let g = grass[arrayLength(&grass)-CAPS-EXTRA-VISITS+i];
    let up = normalize(g.root-F.middle);
    let morning = smoothstep(0.01,0.22,dot(up,F.sun));
    let vis = morning*smoothstep(0.12,0.22,g.height)*(1.0-smoothstep(8.0,15.0,length(g.root)));
    if (vis <= 0.0) { return hidden_animal(); }
    let seed = unpack4x8unorm(hash(g.seed+764u));
    let side = normalize(cross(up,select(vec3f(0,0,1),vec3f(1,0,0),abs(up.z)>0.8)));
    let forward = cross(side,up);
    let t = F.wind + 42.0*seed.w;
    let phase = (0.82+0.38*seed.x)*t;
    let brush = brushed(g.root,up,1.22);
    let air = max(smoothstep(-0.88,0.48,sin(phase)),brush.w);
    let turn = phase*1.73 + 0.69*sin(t*3.1);
    let heading = forward*cos(turn)+side*sin(turn);
    let across = side*cos(turn)-forward*sin(turn);
    let rise = 0.34+0.106*sin(3.41*t)+0.041*sin(t*7.7);
    let loop_ = across*(0.29+0.12*sin(2.4*t)) + forward*(0.17*cos(3.4*t));
    let pos = blossom(g,up,side,forward)+0.016*up + (up*rise+loop_)*air + brush.w*(0.36*brush.xyz+0.18*up);
    let beat = t*(34.0+9.0*seed.y) + 1.8*sin(2.6*t);
    let flap = mix(0.76+0.40*sin(3.3*t),0.40+0.88*sin(beat),air);
    let k = v/6u;
    let s = select(-1.0,1.0,(k&1u)!=0u);
    let size = 0.84+0.42*seed.x;
    var ink = vec3f(0.024,0.014,0.016);
    var axes = mat3x3f(across,up,heading);
    var radii = vec3f(0.0037,0.0040,0.022);
    var centre = pos;
    var marking = 0u;
    if (k < 4u) {
        let stroke = flap-select(0.15*sin(beat)*air,0.0,k<2u);
        let span = across*(s*cos(stroke))+up*sin(stroke);
        let normal = normalize(cross(heading,span));
        let fore = k<2u;
        let yaw = select(-0.34,0.54,fore);
        let out = span*cos(yaw)+heading*sin(yaw);
        axes = mat3x3f(out,normal,heading*cos(yaw)-span*sin(yaw));
        radii = select(vec3f(0.019,0.0019,0.014),vec3f(0.028,0.002,0.016),fore);
        centre += size*(out*radii.x*0.92+heading*select(-0.004,0.003,fore));
        ink = select(vec3f(0.035,0.32,1.0),vec3f(1.0,0.29,0.016),seed.z>0.46);
        if (seed.z > 0.81) { ink = vec3f(1.0,0.84,0.31); }
        ink *= select(0.78,1.0,fore);
        marking = 1u;
    } else if (k==5u || k==6u) {
        centre += heading*0.017*size;
        radii = vec3f(0.0047);
        if (k==6u) { centre -= heading*0.012*size; radii=vec3f(0.0045,0.0058,0.009); }
    } else if (k>=13u) {
        let row = f32((k-13u)/2u)-1.0;
        let leg = normalize(across*s-up*(1.0-0.46*air)+heading*(0.88*row-air));
        let axis = normalize(cross(heading,leg));
        axes = mat3x3f(axis,cross(leg,axis),leg);
        radii = vec3f(0.00052,0.00052,0.01);
        centre += size*(heading*(0.003+0.005*row)+leg*0.009-up*0.002);
    } else if (k==11u || k==12u) {
        centre += size*(heading*0.018+across*s*0.0037+up*0.001);
        radii = vec3f(0.0022);
        marking = 8u;
    } else if (k>6u) {
        let stalk = normalize(heading+across*(s*0.52)+up*0.44);
        let flat = normalize(cross(up,stalk));
        axes = mat3x3f(flat,cross(stalk,flat),stalk);
        radii = vec3f(0.0007,0.0007,0.011);
        centre += (heading*0.018+stalk*0.009)*size;
        if (k>=9u) {
            centre += stalk*0.011*size;
            radii = vec3f(0.0011,0.0011,0.0021);
            ink = vec3f(0.71,0.286,0.054);
        }
    }
    let sun = 0.46 + 0.54*clamp(g.sun.x*0.4,0.0,1.0);
    return animal(v,centre,axes,radii*size,vec4f(ink*sun,vis),marking,false);
}
