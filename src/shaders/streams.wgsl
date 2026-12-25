//! uses living
// WHY: carry melt and pollen along the two stored paths. A front
// is a translucent streak in the air just above its rotating ground.
struct Stream { pole: u32, water: u32, soil: u32, dates: u32 }
@group(0) @binding(2) var<storage, read> paths: array<Stream>;

struct Streak {
    @builtin(position) at: vec4f,
    @location(0) uv: vec2f,
    @location(1) tint: vec4f,
}

fn sphere(p: u32) -> vec3f {
    let a = (unpack2x16unorm(p)-0.5)*vec2f(6.2831853,3.14159265);
    return surface_frame(-F.spin)*vec3f(cos(a.x)*cos(a.y),sin(a.y),sin(a.x)*cos(a.y));
}

fn drift_to(a: vec3f, b: vec3f, age: f32, seed: bool) -> vec3f {
    let t = mix(age,smoothstep(0.0,1.0,age),0.38);
    let at = mix(a,b,t);
    // The trade winds bow neighbouring paths together. Taper the
    // displacement at both ends so each one reaches its own bank.
    let wind = cross(vec3f(0,1,0),at)*(0.42-abs(at.y));
    return normalize(at+wind*(4.0*t*(1.0-t))*select(0.35,0.18,seed));
}

@vertex
fn place(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Streak {
    let path = paths[i>>1u];
    let seed = (i&1u)!=0u;
    let dates = unpack2x16unorm(path.dates);
    let age = 1.0+(F.terra.x-select(dates.x,dates.y,seed))/select(0.185,0.158,seed);
    let out = Streak(vec4f(2,2,2,1),vec2f(0),vec4f(0));
    if (age <= 0.0 || age >= 1.0) { return out; }
    let a = sphere(select(path.pole,path.water,seed));
    let b = sphere(select(path.water,path.soil,seed));
    let dice = unpack4x8unorm(hash(i));
    let n = drift_to(a,b,age,seed);
    let rise = (0.0014+0.004*dice.x)*select(1.0,0.53,seed);
    let radius = F.body_radius*(1.0+rise);
    let at = F.middle+n*radius;
    let z = dot(F.ahead,at);
    let face = -dot(n,normalize(at));
    let day = smoothstep(-0.02,0.48,dot(n,F.sun));
    if (z <= F.near || face <= 0.08 || day <= 0.0) { return out; }
    let px = pixel(at);
    let delta = px-pixel(F.middle+radius*drift_to(a,b,max(0.0,age-0.055),seed));
    let d = length(delta);
    let along = select(vec2f(1,0),delta/max(0.001,d),d>0.001);
    let size = shown_focal()*F.body_radius/length(F.middle);
    let width = clamp(size*0.017,2.1,8.0)*(0.78+0.44*dice.y);
    let tail = min(width*4.0,d);
    let q = square(v);
    let xy = px + along * (q.x*width + (q.x-1.0)*tail*0.5) + vec2f(-along.y,along.x)*q.y*width;
    let tint = select(vec3f(0.69,0.87,0.98),mix(vec3f(0.96,0.79,0.46),vec3f(0.65,0.85,0.54),dice.z),seed);
    let fade = smoothstep(0.0,0.23,min(age,1.0-age))*smoothstep(120.0,570.0,F.high)*smoothstep(35.0,165.0,size);
    let opacity = (0.11+0.18*dice.w)*fade*day*smoothstep(0.08,0.46,face)*F.terra.z;
    return Streak(screen(xy,z),q,vec4f(tint,opacity));
}

@fragment
fn shine(s: Streak) -> @location(0) vec4f {
    if (behind_ground(s.at)) { discard; }
    let q = s.uv;
    return vec4f(s.tint.rgb,saturate(s.tint.a*exp(-5.0*dot(q,q))));
}
