//! uses living tone animal herd pelt
// WHY: draw the solid animal first. The same moving ellipsoids then
// carry the roots of the fine coat, including on the turning head.
@group(0) @binding(2) var<storage,read> herd: array<Pose>;
@group(0) @binding(3) var<storage,read> lobes: array<Lobe>;
@group(0) @binding(4) var<storage,read> locks: array<Locks>;

@vertex
fn roam(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Animal {
    let a = lobes[i*PARTS+v/6u];
    if (a.ink.a < 0.001) { return hidden_animal(); }
    return animal(v,a.at,mat3x3f(a.x,a.y,a.z),a.radii,a.ink,a.mark,false);
}

// Reflect the final pose, including the tilted bill. A second turn
// with an inverted up axis would swap left and right on the water.
@vertex
fn below(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Animal {
    let a = lobes[i*PARTS+v/6u];
    if (a.ink.a < 0.001) { return hidden_animal(); }
    let up = F.bank_up;
    let p = a.at - 2.0*up*(dot(a.at,up)-F.mirror);
    let axes = mat3x3f(reflect(a.x,up),reflect(a.y,up),reflect(a.z,up));
    return animal(v,p,axes,a.radii,a.ink,a.mark,true);
}

struct Contact {
    @builtin(position) at: vec4f,
    @location(0) centre: vec3f,
    @location(1) width: f32,
    @location(2) lean: vec3f,
    @location(3) strength: f32,
}
@vertex
fn near_feet(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Contact {
    let p = herd[i];
    let hide = Contact(vec4f(2,2,2,1),vec3f(0),0.0,vec3f(0),0.0);
    if (p.fade<0.001) { return hide; }
    if (v>=6u) {
        let wolf = p.kind==WOLF;
        if ((!wolf && p.kind!=BEAR && p.kind!=CUB) || length(p.root)>24.0) { return hide; }
        let leg = v/6u-1u;
        var paw = bear_step(p.gait,leg,p.orbit);
        if (wolf) { paw = wolf_step(p.gait,leg,p.orbit,p.member); }
        let sole = p.root+p.size*(cross(p.ahead,p.up)*paw.x+p.up*p.floor_[leg]+p.ahead*paw.z);
        let z = dot(sole,F.ahead);
        if (z<F.near) { return hide; }
        let wide = select(0.172,0.113,wolf)*p.size;
        let reach = 2.4*wide*length(sole)/z;
        let at = pixel(sole)+square(v)*shown_focal()*reach/max(z-reach,max(0.2*z,F.near));
        return Contact(screen(at,z),sole,wide,vec3f(0),p.fade*(0.68-5.0*paw.y));
    }
    let height = max(0.28,dot(p.up,F.sun));
    let lean = -(F.sun-p.up*height)*0.63*p.size/height;
    let centre = p.root+0.5*lean;
    let z = dot(centre,F.ahead);
    if (z<F.near) { return hide; }
    let radius = p.size+0.56*length(lean);
    let at = pixel(centre)+square(v)*shown_focal()*radius/max(z-radius,max(0.2*z,F.near));
    return Contact(screen(at,z),p.root,p.size*0.52,lean,p.fade*(0.39+0.17*p.light));
}
@fragment
fn underfoot(f: Contact) -> @location(0) vec4f {
    let at = f.at.xy * vec2f(F.width,F.height)/F.shown + F.shift;
    let near = ground_near(at);
    if (near==0.0) { discard; }
    let p = (at-axis_of(F))/F.focal;
    let d = (F.ahead+p.x*F.right-p.y*F.up)*(F.deep/near)-f.centre;
    let u = clamp(dot(d,f.lean)/max(1e-6,dot(f.lean,f.lean)),0.0,1.0);
    let q = (d-u*f.lean)/f.width;
    return vec4f(0.009,0.011,0.013,exp(-dot(q,q))*f.strength*(1.0-0.44*u));
}

struct Hair {
    @builtin(position) at: vec4f,
    @location(0) q: vec2f,
    @location(1) @interpolate(flat) ink: vec4f,
}

@vertex
fn strand(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Hair {
    let batch = locks[i];
    let a = lobes[batch.lobe];
    let j = batch.first+v/6u;
    let hide = Hair(vec4f(2,2,2,1),vec2f(0),vec4f(0));
    if (f32(j)>=a.hairs) { return hide; }
    // A strand keeps the same point on the moving ellipsoid at every
    // distance. Use a fresh seed for every lobe, never the frame number.
    let seed = hash2(batch.lobe%PARTS,j);
    let dice = unpack4x8unorm(hash(seed));
    let z = 2.0*unit(seed)-1.0;
    let angle = 6.283185*unit(hash(seed+71u));
    let r = sqrt(max(0.0,1.0-z*z));
    let p = vec3f(r*cos(angle),r*sin(angle),z);
    let basis = mat3x3f(a.x,a.y,a.z);
    var root = a.at+basis*(a.radii*p);
    let n = normalize(basis*(p/a.radii));
    let whisker = (a.mark==15u || a.mark==16u || a.mark==39u) && j<10u;
    if (!whisker && dot(root,n)>0.42*length(root)) { return hide; }

    let along = a.comb-n*dot(a.comb,n);
    let side = cross(a.comb,n);
    let length_ = a.fibre*(0.62+0.65*dice.x);
    var end = root+length_*(along+side*(dice.y-0.5)*0.46+n*(0.23+0.31*dice.z));
    if (whisker) {
        let s = select(-1.0,1.0,j%2u==1u);
        let row = f32(j/2u)-2.0;
        root = a.at+basis*(a.radii*vec3f(s*0.29,select(-0.586,-0.418,a.mark==16u)+0.026*row,select(1.208,1.08,a.mark==16u)+0.11*dice.z));
        end = root+basis*(a.radii*vec3f(s*(0.96+0.4*dice.w),0.153*row-0.085,-0.54+0.27*dice.x));
        if (a.mark==39u) {
            root = a.at+basis*(a.radii*vec3f(s*0.38,-0.48+0.043*row,1.25+0.15*dice.z));
            end = root+basis*(a.radii*vec3f(s*(0.54+0.24*dice.w),0.092*row-0.063,-0.37+0.18*dice.x));
        }
    }
    let depth = dot(root,F.ahead);
    if (depth<=F.near || dot(end,F.ahead)<=F.near) { return hide; }
    let span = pixel(end)-pixel(root);
    let pixels = length(span);
    if (pixels<0.24) { return hide; }
    let dir = span/pixels;
    let width = shown_focal()*a.fibre*select(mix(0.068,0.118,dice.x),select(0.066,0.027,a.mark==39u),whisker)/depth;
    let filtered = sqrt(width*width+1.12);
    let q = square(v);
    let t = q.x*0.65+0.44;
    let at = pixel(root)+span*t+vec2f(-dir.y,dir.x)*(q.y*filtered);
    let clip = screen(at,mix(depth,dot(end,F.ahead),t));

    var colour = a.ink.rgb;
    if (tinted_coat(a.mark)) { colour *= coat_tint(a.mark,p); }
    if (whisker) { colour = select(vec3f(0.045),vec3f(1.7),dice.y>0.36); }
    let up = normalize(root-F.middle);
    let tint = mix(0.48,2.1,dice.w*dice.w);
    let opacity = smoothstep(0.0,0.27,1.0-f32(j)/a.hairs)*width/filtered;
    return Hair(clip,q,vec4f(shown(lit_coat(colour*tint,up,select(n,a.z,whisker))),opacity*F.fur*a.ink.a));
}

@fragment
fn fibre(h: Hair) -> @location(0) vec4f {
    if (behind_ground(h.at)) { discard; }
    // An anisotropic Gaussian, narrower towards the tip.
    let q = vec2f(h.q.x,h.q.y*(1.0+0.38*h.q.x));
    let alpha = exp(-dot(q*q,vec2f(2.64,4.0)));
    return vec4f(h.ink.rgb*(1.0+0.12*h.q.x),h.ink.a*alpha);
}
