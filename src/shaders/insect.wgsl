//! uses living tone animal legs lantern carapace enamel herb pollen
// WHY: keep four meadow plants in the ordinary depth pass. All views
// see the same insects, including their moving shadows on the leaves.
const SHOOTS = 4u;
const PIECES = 156u; // body and feelers, then six legs of LEG_PARTS each
const VISITORS = 7u;
const BRISTLES = 512u;

// A bristle always grows from the same point on its segment. The
// antennae carry short sensory hairs even when they sweep out wide.
fn bristle(kind: u32, j: u32, t: f32, angle: f32, radius: f32) -> Segment {
    let seed = hash2(j,kind+991u);
    let dice = unpack4x8unorm(seed);
    var a: Segment;
    var u = 2.0*dice.x-1.0;
    var axis = -EZ;
    if (j<140u) {
        a = feeler(kind,2u+j%22u,t);
        axis = a.axes[2];
        u *= 0.71;
    } else if (j<260u) {
        a = leg(kind,(j%6u)*LEG_PARTS+select(3u,12u,(j/6u)%2u==0u),angle,radius);
        axis = a.axes[2];
    } else {
        let part = select(3u,array(6u,6u,4u,0u)[j%4u],kind==ANT);
        a = head_and_body(kind,part,t);
    }
    let phi = 6.283185*unit(hash(seed));
    let circle = sqrt(max(0.0,1.0-u*u));
    let p = vec3f(circle*cos(phi),circle*sin(phi),u);
    let n = normalize(a.axes*(p/a.r));
    let root = a.p + a.axes*(p*a.r);
    if (j>=260u) {
        let eye = head_and_body(kind,select(5u,9u,kind==ANT),t);
        let d = (root*vec3f(sign(root.x),1,1)-eye.p)/eye.r;
        if (dot(d,d)<1.76) { return absent(); }
    }
    let dir = normalize(n+axis*(0.62+0.62*dice.y));
    let span = (0.004+0.009*dice.z)*select(1.0,0.54,j<140u);
    let tint = mix(vec3f(0.038,0.016,0.005),vec3f(0.38,0.21,0.073),dice.w*dice.w);
    var hair = joint(root-0.0007*dir,root+span*dir,select(0.00048,0.00033,j<140u),tint);
    hair.material = SETA;
    return hair;
}

fn kind_of(i: u32) -> u32 { return select(ANT,i,i<SHOOTS); }

fn visitor(i: u32, k: u32) -> Segment {
    let kind = kind_of(i);
    let leaf = leaf_at(kind);
    let angle = leaf.w + 1.57079633*f32(max(i,SHOOTS-1u)-(SHOOTS-1u));
    let right = F.bank_x*cos(angle)-F.bank_z*sin(angle);
    let forward = F.bank_z*cos(angle)+F.bank_x*sin(angle);
    let size = F.body_mm[kind]*0.001;
    let radius = F.trail_mm[kind]*0.001;
    let base = leaf.xyz-right*radius;
    let axes = mat3x3f(right,F.bank_up,forward);
    if (!in_view(F,base,size) || length(base)>5.0) { return absent(); }
    let t = F.wind+1.73*f32(i);
    var a: Segment;
    if (k<24u) { a = head_and_body(kind,k,t); }
    else if (k<48u) { a = feeler(kind,k-24u,t); }
    else if (k<PIECES) { a = leg(kind,k-48u,angle,radius/size); }
    else {
        if (shown_focal()*size < 120.0*length(base) || F.fur==0.0) { return absent(); }
        a = bristle(kind,k-PIECES,t,angle,radius/size);
    }
    a.material += kind*16u+k*64u;
    a.axes = axes*a.axes;
    a.p = base+axes*(size*a.p);
    a.r *= size;
    return a;
}

fn plant(i: u32, k: u32) -> Segment {
    let seat = leaf_at(i).xyz;
    if (k>=28u || length(seat)>11.0) { return absent(); }
    let base = seat-F.bank_z*0.071;
    if (k==0u) {
        var stem = joint(base,base-0.81*F.bank_up-0.055*F.bank_z,0.0028,vec3f(0.12,0.21,0.023));
        stem.r.z = length(stem.p-base)+0.0007;
        stem.material = STALK;
        return stem;
    }
    let dice = unpack4x8unorm(hash2(i+67u,k));
    let uv = (dice.xy-0.5)*1.76;
    let pos = uv*F.leaf_profile.xy;
    let r = 0.00022+0.00175*dice.z*dice.z*dice.z;
    if (outline(uv)<0.065 || abs(length(pos)-0.001*F.trail_mm[i])<0.59*F.body_mm[i]*0.001+r) {
        return absent();
    }
    return Segment(seat+F.bank_x*pos.x+F.bank_z*pos.y+F.bank_up*r*0.05,mat3x3f(F.bank_x,F.bank_up,F.bank_z),
        vec3f(r,0.73*r,r),vec3f(0.11,0.24,0.049),DEW);
}

@vertex
fn crawl(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Animal {
    var a: Segment;
    var fade = 1.0;
    if (i<SHOOTS) {
        a = plant(i,v/6u);
        fade = 1.0-smoothstep(7.5,11.0,length(leaf_at(i).xyz));
    } else {
        a = visitor(i-SHOOTS,v/6u);
        fade = 1.0-smoothstep(2.7,5.0,length(a.p));
    }
    if (a.r.x<=0.0) { return hidden_animal(); }
    // Bound a thin diagonal by its projected axes. A square based on
    // the longest radius would redraw the screen for every nearby hair.
    let z = dot(a.p,F.ahead);
    let extent = max(a.r.z,max(a.r.x,a.r.y));
    if (z<F.near || !in_view(F,a.p,extent)) { return hidden_animal(); }
    let m = a.axes;
    let rel = vec2f(dot(a.p,F.right),dot(a.p,F.up))/z;
    let dx = length(((F.right-F.ahead*rel.x)*m)*a.r);
    let dy = length(((F.up-F.ahead*rel.y)*m)*a.r);
    let depth = z-length((F.ahead*m)*a.r);
    let half_ = vec2f(dx,dy)*shown_focal()/max(F.near,depth)+1.0;
    let corner = pixel(a.p)+square(v)*half_;
    if (v>=6u*PIECES) {
        fade *= F.fur*smoothstep(120.0,390.0,shown_focal()*F.body_mm[kind_of(i-SHOOTS)]*0.001/z);
    }
    if (fade<0.001) { return hidden_animal(); }
    return Animal(screen(corner,z),a.p,m[0]/a.r.x,m[1]/a.r.y,m[2]/a.r.z,vec4f(a.colour,fade),a.material,0u);
}

// Flatten the same joint along the sun onto the plane of the leaf.
// Broaden the shadow as the joint rises and keep the toe prints sharp.
@vertex
fn footprint(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Blade {
    let a = visitor(i,v/6u);
    let empty = Blade(vec4f(2,2,2,1),vec2f(0),0.0);
    if (a.r.x<=0 || length(a.p)>1.65) { return empty; }
    let leaf = leaf_at(kind_of(i)).xyz;
    let mu = dot(F.sun,F.bank_up);
    let light = F.sun/max(0.37,mu);
    let up = F.bank_up;
    let height = dot(a.p-leaf,up);
    let slope = up+light-up*dot(light,up);
    let centre = a.p-height*slope;
    let axis = a.axes[2];
    let span = axis-dot(axis,up)*slope;
    let along = normalize(span+0.000001*F.bank_z);
    let across = cross(up,along);
    let width = a.r.x+height*0.22;
    let reach = max(width,length(span)*a.r.z+height*0.19);
    let q = square(v)*1.33;
    let p = centre+0.000003*up+along*q.y*reach+across*q.x*width;
    let ink = smoothstep(0.08,0.39,mu)*(1.0-smoothstep(0.8,1.65,length(a.p)))*a.r.x/width;
    return blade_at(p,q,ink);
}
@fragment
fn shade_leaf(f: Blade) -> @location(0) vec4f {
    if (behind_ground(f.at)) { discard; }
    return vec4f(0.016,0.025,0.005,0.63*f.fade*exp(-dot(f.uv,f.uv)*1.49));
}
