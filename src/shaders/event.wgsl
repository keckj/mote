// WHY: these splats have their own motion. Keep their size in metres
// until projection and reduce the energy of grains smaller than a pixel.
struct Stage {
    origin: vec3f, age: f32, x: vec3f, scale: f32,
    y: vec3f, cycle: f32, z: vec3f, strength: f32,
    grid: vec2f,
}
struct PackedPath { x: u32, y: u32, z: u32 }
@group(0) @binding(2) var<uniform> S: Stage;
@group(0) @binding(3) var<storage,read> routes: array<PackedPath>;

fn ends(i: u32) -> mat2x3f {
    let v = routes[i];
    return transpose(mat3x2f(unpack2x16snorm(v.x),unpack2x16snorm(v.y),unpack2x16snorm(v.z)));
}

const TAU = 6.283185307;
fn dice(i: u32) -> vec4f { return unpack4x8unorm(hash(i)); }
fn turn(a: f32) -> vec2f { return vec2f(cos(a),sin(a)); }
fn whirl(p: vec2f, a: f32) -> vec2f { return p*cos(a)+vec2f(-p.y,p.x)*sin(a); }
fn local(p: vec3f) -> vec3f { return S.x*p.x+S.y*p.y+S.z*p.z; }
fn there(p: vec3f) -> vec3f { return S.origin+S.scale*local(p); }

struct Flake {
    @builtin(position) at: vec4f,
    @location(0) uv: vec2f,
    @location(1) ink: vec4f,
    @location(2) kind: vec2f,
}

fn empty() -> Flake { return Flake(vec4f(2,2,2,1),vec2f(0),vec4f(0),vec2f(0)); }

// How many of its own radii in front of the eye a puff starts to show, and shows in full.
const CLOSE = vec2f(0.5,2.5);

// Ink is premultiplied. Zero alpha adds light without screening the sky.
fn ellipse(v: u32, pos: vec3f, radii: vec2f, axis: vec2f, ink: vec4f, kind: vec2f) -> Flake {
    let p = there(pos);
    let z = dot(p,F.ahead);
    if (z <= F.near) { return empty(); }
    let size = radii*(S.scale*shown_focal()/z);
    let footprint = clamp(size,vec2f(1.48),vec2f(F.shown.y*1.6));
    let energy = min(size,footprint)/footprint;
    let q = square(v);
    let offset = q*footprint;
    let xy = pixel(p)+axis*offset.x+vec2f(-axis.y,axis.x)*offset.y;
    // A puff round the eye was drawn as wide as the screen at full strength. From inside a
    // storm or a plume the picture was one colour. Let it thin out as the eye enters it.
    let close = smoothstep(CLOSE.x,CLOSE.y,z/(max(radii.x,radii.y)*S.scale));
    return Flake(screen(xy,z),q,ink*(energy.x*energy.y*S.strength*close),kind);
}

fn puff(v: u32, p: vec3f, size: f32, rgb: vec3f, alpha: f32) -> Flake {
    return ellipse(v,p,vec2f(size),vec2f(1,0),vec4f(rgb*alpha,alpha),vec2f(0));
}
fn spark(v: u32, p: vec3f, size: f32, rgb: vec3f) -> Flake {
    return ellipse(v,p,vec2f(size),vec2f(1,0),vec4f(rgb,0),vec2f(0));
}

fn streak(v: u32, p: vec3f, step: vec3f, size: f32, colour: vec4f) -> Flake {
    let d = local(step);
    let uv = vec2f(dot(d,F.right),-dot(d,F.up));
    let r = length(uv);
    let axis = select(vec2f(1,0),uv/max(1e-10,r),r>1e-10);
    return ellipse(v,p,vec2f(size+r,size),axis,colour,vec2f(0));
}

fn glow(s: Flake) -> vec4f {
    let r = dot(s.uv,s.uv);
    return s.ink*max(0.0,exp(-5.6*r)-0.0037);
}
