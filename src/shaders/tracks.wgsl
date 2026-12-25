//! uses field forest stones march creek channel chart sun herd climate bank
// WHY: find actual hoof prints before drawing an animal. March down to
// the stored ground at each foot. No terrain samples return to the host.
@group(0) @binding(3) var<storage,read> streams: array<Reach>;
@group(0) @binding(4) var<storage,read_write> herd: array<Pose>;
@group(0) @binding(5) var<uniform> charts : array<Chart, ON_HAND>;
@group(0) @binding(6) var depths : texture_depth_2d_array;
@group(0) @binding(7) var nearer : sampler_comparison;
@group(0) @binding(8) var tiles: texture_2d_array<f32>;
@group(0) @binding(9) var level_: sampler;
const TALLEST = 0.0;
const PATIENCE = 180u;
fn exact(leaf: Leaf, p: vec3f) -> vec4f { return coarse(leaf,p); }

// The inside four samples travel with the trunk. A paw stepping over
// the edge of a stone can miss, or land far above its neighbours.
// Neither should pull the spine along with it.
const MISS = -1000.0;
var<workgroup> feet_: array<f32,8>;
var<workgroup> habitat: f32;
@compute @workgroup_size(9)
fn main(@builtin(workgroup_id) group: vec3u, @builtin(local_invocation_index) leg: u32) {
    let i = group.x;
    let local = i < LOCAL;
    var kind = 0u;
    var key = i;
    var origin = vec3f(0);
    var up = F.bank_up;
    var east = F.bank_x;
    let family = i>=FAMILY && i<PACK;
    let wolf = local && i>=PACK;
    let member = select(0u,i-PACK,wolf);
    if (wolf) {
        kind = WOLF;
        origin = local_point(F.pack.xyz+vec3f(0,6,0));
    } else if (family) {
        kind = select(CUB,BEAR,i==FAMILY);
        origin = local_point(vec3f(F.family.x,7.0,F.family.y));
    } else if (local) {
        let homes = array(
            vec3f(-18,10,53),vec3f(-14,10,56),vec3f(-16,10,57),
            vec3f(-2,6,9),vec3f(6,7,32),vec3f(-67,10,127),
            vec3f(2,5,5),vec3f(3.7,5,7),vec3f(-20,11,50));
        kind = array(STAG,DOE,FAWN,FOX,HARE,FOX,HARE,HARE,FAWN)[i];
        origin = local_point(homes[i]);
    } else {
        // One small range in each 128 m cube. The ring of neighbours
        // changes only where their occupants have already faded away.
        let j = i-LOCAL;
        let cell = (F.eye_at >> vec3u(15u))+vec3i(i32(j%3u),i32(j/3u%3u),i32(j/9u))-1;
        key = corner_hash(cell,874u);
        let dice = unpack4x8unorm(hash(key));
        origin = from_eye(F,cell*32768)+32.0+64.0*dice.xyz;
        up = normalize(origin-F.middle);
        east = normalize(cross(up,select(vec3f(0,0,1),vec3f(1,0,0),abs(up.z)>0.88)));
        kind = select(select(FOX,HARE,dice.w<0.24),DOE,dice.w>0.63);
        let belt = climate(up);
        if (belt.z > 0.54 || belt.y > 0.7) { kind = select(HARE,FOX,dice.w<0.44); }
        else if (dice.w > 0.91) { kind = STAG; }
        else if (F.bears!=0u && dice.w>0.85 && abs(up.y)>0.42 && belt.y<0.24) { kind = BEAR; }
        origin += up*66.0;
    }
    let hare = kind == HARE;
    let fox = kind == FOX;
    let bear = kind==BEAR || kind==CUB;
    let size = array(1.0,0.86,0.57,0.54,0.31,1.34,select(0.66,0.59,i==FAMILY+2u),
        array(1.0,0.94,0.91,0.83,0.88)[member])[kind];
    let time = F.wind + select(select(34.0*unit(hash(key)),0.0,i==3u || family || wolf),32.05,i==6u);
    // Pause on every circuit. A hare moves in short bounds, resting
    // between jumps. Its feet and hindquarters come up together.
    let stride = select(0.13,0.31,fox)*time;
    let walk = stride+0.93*sin(stride);
    let tick = time*0.68;
    let jump = smoothstep(0.18,0.56,fract(tick));
    let hop = select(0.0,4.0*jump*(1.0-jump),hare);
    var phase = select(walk,0.64*(floor(tick)+jump),hare);
    if (i==3u) { phase = F.paths.x; }
    if (i==0u) { phase = F.paths.y; }
    if (i==6u) { phase = F.paths.z; }
    var radius = select(select(1.47,1.07,fox),0.89,hare);
    if (kind==BEAR) { radius = 2.4; }
    if (family) {
        // Each cub takes a different line and catches up in its own time.
        let j = i-FAMILY;
        radius = F.family.z+array(0.0,-0.69,0.37)[j];
        phase = F.family.w-array(0.0,0.59,0.94)[j]+array(0.0,0.054,-0.048)[j]*sin(0.73*time);
    }
    // Take different lines through the same clearing. A follower
    // closes up and falls back without sliding its feet on the bend.
    var travel = 0.0;
    if (wolf) {
        radius = array(5.1,6.17,4.05,5.54,4.23)[member];
        travel = F.pack.w + array(0.0,0.044,-0.048,0.025,-0.039)[member]*sin(3.0*F.pack.w);
        phase = travel-array(0.0,0.38,0.50,0.91,1.095)[member];
    }
    let north = cross(east,up);
    let along = normalize(east*cos(phase)-north*sin(phase));
    let right = cross(along,up);
    let centre = origin+radius*(east*sin(phase)+north*cos(phase));
    let range = select(90.0,20.0,local);
    let plane = centre-up*dot(centre,up);
    let near = length(plane) < 112.0 && abs(dot(centre,up)) < range+111.0;
    let home = select(length(origin-F.valley)>300.0 && F.high<3.1 && abs(up.y)<0.85,
        (!family || F.bears!=0u) && (!wolf || F.wolves>=0.0),local);
    var gait = select(select(walk*radius*6.283185/(size*0.84),jump,hare),phase*radius/(size*BEAR_STRIDE),bear);
    let orbit = radius/size;
    if (wolf) { gait = travel*wolf_strides(orbit)/6.2831853; }
    var paw = step_of(kind,select(gait,select(1.5707963,0.0,hare),leg>=4u),leg%4u)
        * size * select(1.0,0.64,leg>=4u);
    if (bear) { paw = bear_step(select(gait,0.0,leg>=4u),leg%4u,orbit).xyz * size * select(1.0,0.64,leg>=4u); }
    if (wolf && leg<4u) { paw = wolf_step(gait,leg,orbit,member).xyz*size; }
    // Judge a roaming animal's home once at its fixed centre. The
    // slope of a stone under a moving paw says nothing about the home.
    let anchor = leg==8u;
    let start = select(centre+paw.x*right+paw.z*along,origin,anchor);
    var height = MISS;
    if ((!anchor || !local) && near && home && dot(plane,F.ahead)+abs(dot(up,F.ahead))*111.0 > -3.0) {
        let trace = march(start,-up,0.0,range*1.52,1.0);
        if (trace.t>0.0 && trace.cell<0.48) {
            if (anchor) { habitat = smoothstep(0.55,0.83,dot(trace.n,up)); }
            else if (dot(trace.n,up)>0.28) { height = -trace.t; }
        }
    }
    if (!anchor) { feet_[leg] = height; }
    workgroupBarrier();
    if (leg != 0u) { return; }
    let feet = vec4f(feet_[0],feet_[1],feet_[2],feet_[3]);
    // The median of all good contacts follows the slope without
    // hopping over pebbles. Rest a missing foot at that height.
    var samples: array<f32,8>;
    var n = 0u;
    for (var j = 0u; j < 8u; j++) {
        let h = feet_[j];
        if (h == MISS) { continue; }
        var m = n;
        while (m>0u && h<samples[m-1u]) {
            samples[m] = samples[m-1u];
            m--;
        }
        samples[m] = h;
        n++;
    }
    if (n==0u) { herd[i] = Pose(); return; }
    let floor_ = 0.5*(samples[(n-1u)/2u]+samples[n/2u]);
    let root = centre+up*floor_;
    let off = clamp(select((feet-floor_)/size,vec4f(0),feet==vec4f(MISS)),vec4f(-0.31),vec4f(0.31));
    let reach = select(106.0,50.0,hare);
    var fade = 1.0-smoothstep(reach*0.65,reach,length(root));
    if (wet_root(in_bank(root),0.06,0.14)) { fade = 0.0; }
    if (!local) {
        fade *= 1.0-smoothstep(55.0,64.0,abs(floor_+66.0));
        fade *= habitat;
    }
    // The ground's shade leaves a coat over the Sun's last three degrees, as its light does
    // (`sun_tint`). Dropped at the horizon itself, a fox in a ridge's shade lit up in one frame.
    var light = 1.0;
    let low = smoothstep(0.0,0.05,dot(F.sun,up));
    if (fade > 0.0 && (F.flags & NO_SHADOWS)==0u && low > 0.0) {
        light = mix(1.0,sun_free(root+up*size*0.72,up,0.026,4u),low);
    }
    herd[i] = Pose(root,size,along,gait,up,kind,off,light,fade,hop,time,orbit,member);
}
