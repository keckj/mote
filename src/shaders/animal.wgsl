// WHY: a rounded splat keeps its outline as the animal turns. Project
// its three axes and carry depth across the footprint, so a wing can
// fold over the body and a floating breast can meet the water.
struct Animal {
    @builtin(position) at: vec4f,
    @location(0) @interpolate(flat) centre: vec3f,
    @location(1) @interpolate(flat) x: vec3f,
    @location(2) @interpolate(flat) y: vec3f,
    @location(3) @interpolate(flat) z: vec3f,
    @location(4) @interpolate(flat) ink: vec4f,
    @location(5) @interpolate(flat) marking: u32,
    @location(6) @interpolate(flat) mirror: u32,
}

fn hidden_animal() -> Animal {
    return Animal(vec4f(2,2,2,1),vec3f(0),vec3f(0),vec3f(0),vec3f(0),vec4f(0),0u,0u);
}

fn animal(v: u32, p: vec3f, axes: mat3x3f, radii: vec3f, ink: vec4f, marking: u32, mirror: bool) -> Animal {
    let z = dot(p,F.ahead);
    let extent = max(radii.x,max(radii.y,radii.z));
    if (z <= F.near || ink.w < 0.001 || !in_view(F,p,extent)) { return hidden_animal(); }
    let size = shown_focal()*extent/max(F.near,z-extent);
    let corner = pixel(p) + square(v)*(size*sqrt(dot(p,p))/z + 1.0);
    return Animal(screen(corner,z),p,axes[0]/radii.x,axes[1]/radii.y,axes[2]/radii.z,ink,marking,u32(mirror));
}

struct Coat {
    @location(0) colour: vec4f,
    @builtin(frag_depth) depth: f32,
}

// On a turning duck the dark line runs through the eye and narrows
// towards the bill. Carry it out along the down, too.
fn duck_mask(p: vec3f, young: bool) -> vec3f {
    let brow = p.y - 0.12 * p.z + 0.048 * sin(4.0 * p.z);
    let line = abs(brow - 0.17);
    let crown = smoothstep(0.39, 0.61, brow + 0.21 * p.z * p.z);
    let stripe = (1.0 - smoothstep(0.062, 0.18, line + 0.07 * p.z)) * (1.0 - smoothstep(0.54, 0.94, p.z));
    let cheek = 1.0 - smoothstep(0.026, 0.084, abs(brow + 0.14 - 0.09 * p.z));
    let buff = vec3f(1.37,1.52,1.62);
    var tint = mix(vec3f(1), buff, 1.0 - smoothstep(0.08, 0.28, abs(brow - 0.35)));
    tint *= 1.0 - cheek * smoothstep(0.08, 0.61, -p.z) * 0.67;
    tint = mix(tint, vec3f(0.073,0.053,0.042), stripe);
    tint = mix(tint, select(vec3f(0.14,0.092,0.068), vec3f(0.19,0.092,0.083), young), crown);
    return mix(vec3f(1), tint, F.faces);
}

// Keep the fawn's spots and the fox's dark saddle on both the skin
// and the roots of the long hairs. The same light reaches both.
fn tinted_coat(mark: u32) -> bool {
    return mark==6u || mark==7u || mark==10u || mark==14u || mark==15u || mark==17u ||
        (mark>=21u && mark<=25u) || mark==29u || mark==30u || (mark>=38u && mark<=41u);
}
fn coat_tint(mark: u32, p: vec3f) -> vec3f {
    if (mark==38u) {
        let ridge = p.y+0.12*sin(5.2*p.z+1.6*p.x)+0.04*sin(17.0*p.z-5.0*p.x);
        let buff = mix(vec3f(1.84,1.72,1.51),vec3f(1.14,1.05,0.94),smoothstep(-0.88,0.14,ridge));
        return mix(buff,vec3f(0.18,0.19,0.23),smoothstep(0.11,0.84,ridge));
    }
    if (mark==39u) {
        // Dark mantle between the eyes, with a pale rim above each lid.
        let q = vec2f(abs(p.x)-0.52,p.y-0.12);
        let lid = 1.0-smoothstep(0.11,0.32,length(vec2f(q.x,1.48*q.y-0.51*q.x)));
        let blaze = smoothstep(0.05,0.61,p.y-0.72*abs(p.x)+0.26);
        let mask = (1.0-0.88*lid*smoothstep(0.32,0.69,p.z))*mix(vec3f(1.44,1.38,1.27),vec3f(0.29,0.31,0.36),blaze);
        return mix(vec3f(1),mask,F.faces);
    }
    if (mark==40u) { return mix(vec3f(1),vec3f(2.8,3.8,4.2),F.faces*smoothstep(0.44,0.91,abs(p.x)-p.z*0.37)); }
    if (mark==41u) { return vec3f(1.0+F.faces*(0.37*p.z-0.26*p.x)); }
    if (mark==29u || mark==30u) { return duck_mask(p, mark==30u); }
    if (mark==25u) {
        // The brown forehead runs part way down the buff bridge.
        let ridge = -0.65*p.x+0.12*sin(7.0*p.y);
        return mix(vec3f(0.39,0.28,0.26),vec3f(1.0),smoothstep(-0.49,0.32,p.z+ridge));
    }
    if (mark==23u) {
        let gold = smoothstep(-0.74,0.86,p.y+0.08*sin(7.0*p.z+2.6*p.x));
        return mix(vec3f(0.41,0.42,0.49),vec3f(1.32,1.56,1.84),gold);
    }
    if (mark==24u) {
        let mask = length(vec2f(abs(p.x)-0.46,p.y-0.09));
        let brow = smoothstep(0.39,0.86,p.y);
        return vec3f(1.0+0.24*brow-0.61*smoothstep(0.44,0.85,p.z)*(1.0-smoothstep(0.14,0.43,mask)));
    }
    if (mark==21u) {
        let russet = 1.0-smoothstep(-0.88,-0.13,p.x+0.12*p.z);
        return mix(vec3f(1.0),vec3f(1,0.34,0.16),russet);
    }
    if (mark==22u) {
        return mix(vec3f(0.79,0.61,0.52),vec3f(1.0,0.94,0.81),smoothstep(-0.01,0.77,p.z));
    }
    if (mark==15u) {
        let v = vec2f(abs(p.x)-0.514,p.y-0.102);
        let lid = 1.0-smoothstep(0.115,0.27,length(vec2f(v.x,1.23*v.y-0.42*v.x)));
        let blaze = smoothstep(0.29,0.81,p.y);
        return (1.0-0.74*lid*smoothstep(0.33,0.77,p.z))*mix(vec3f(1.1),vec3f(0.79,0.73,0.72),blaze);
    }
    if (mark==17u) {
        return mix(vec3f(1.45,1.39,1.26),vec3f(0.085,0.074,0.062),smoothstep(0.53,0.9,p.z));
    }
    if (mark==14u) {
        let rim = smoothstep(0.12,0.87,abs(p.y)-p.z*0.58);
        return mix(vec3f(0.35,0.38,0.51),vec3f(2.0,3.8,4.2),rim);
    }
    if (mark==10u) {
        let back = smoothstep(0.39,1.0,p.y);
        return mix(vec3f(1.19,1.13,0.93),vec3f(0.41,0.47,0.62),back);
    }
    var tint = vec3f(0.96-0.30*p.y);
    if (mark==7u) {
        let dots = vec2f(4.4*p.z+0.39*sin(9.0*p.y),2.6*p.y+0.25*p.z);
        let jitter = unpack4x8unorm(hash2(u32(floor(dots.x+8.0)),u32(floor(dots.y+6.0))));
        let d = length(fract(dots)-0.5+0.31*(jitter.xy-0.5))*(0.78+0.44*jitter.z);
        tint = mix(tint,vec3f(1.33,2.7,7.3),0.9*(1.0-smoothstep(0.09,0.18,d))*smoothstep(-0.15,0.26,p.y));
    }
    return tint;
}

// A coat with a slower dusk of its own stayed as light as at noon while the grass went dark:
// at sunset a hare was 33 times lighter than the grass, at noon 3 (`daylight` in tone.wgsl).
// The same low sun and blue sky reach the beetle and its leaf.
fn sun_tint(sine: f32) -> vec3f {
    let low = 1.0/(max(sine,0.0)+0.06)-0.943;
    return exp(-vec3f(0.0,0.078,0.146)*low)*smoothstep(-0.03,0.05,sine);
}
fn sky_tint(sine: f32) -> vec3f {
    return mix(vec3f(0.7,0.92,1.38),vec3f(1.0),smoothstep(-0.02,0.22,sine));
}
fn coat_light(up: vec3f, n: vec3f) -> vec3f {
    let sine = dot(F.sun,up);
    let sun = sun_tint(sine);
    let sky = sky_tint(sine);
    return ((0.25+0.12*dot(up,n))*sky+0.83*max(0.0,dot(n,F.sun))*sun)*daylight(sine,F.dark);
}

// In the dark a coat loses most of its colour, as the ground does under the night sky: a fox
// stayed orange on blue grass, seven times redder than the ground and the first thing seen.
fn lit_coat(colour: vec3f, up: vec3f, n: vec3f) -> vec3f {
    let night = 1.0-smoothstep(-0.12,0.02,dot(F.sun,up));
    let grey = vec3f(dot(colour,vec3f(0.2126,0.7152,0.0722)));
    return mix(colour,grey,F.pale*night)*coat_light(up,n);
}

// The same depth and soft boundary for a fox's muzzle and a
// millimetre of shell. Measure from the centre to keep tiny radii.
struct Skin {
    p: vec3f,
    normal: vec3f,
    alpha: f32,
    near: f32,
    fine: f32,
    footprint: f32,
    ray: vec3f,
}
fn skin_at(a: Animal) -> Skin {
    let reflected_ = a.mirror == 1u;
    let size = select(F.shown,vec2f(F.width,F.height),reflected_);
    let screen_ = (a.at.xy/size-0.5)*F.shown/shown_focal();
    let ray = F.ahead+F.right*screen_.x-F.up*screen_.y;
    let basis = mat3x3f(a.x,a.y,a.z);
    let axis = ray*basis;
    let centre = dot(a.centre,F.ahead);
    let q = (ray*centre-a.centre)*basis;
    let along = -dot(q,axis)/dot(axis,axis);
    let off = q+axis*along;
    let r2 = dot(off,off);
    let feather = clamp(0.55*fwidth(r2),0.035,0.95);
    let alpha = a.ink.a*(1.0-smoothstep(1.0-feather,1.0+feather,r2));
    let depth = centre+along-sqrt(max(0.0,1.0-r2)/dot(axis,axis));
    let near = F.near/max(F.near,depth);
    let p = off+axis*(depth-centre-along);
    let footprint = length(fwidth(p));
    let fine = 1.0-smoothstep(0.026,0.12,footprint);
    if (alpha < 0.012 || depth < F.near || behind_ground(vec4f(a.at.xy*F.shown/size,near,1.0))) { discard; }
    let normal = normalize(basis*p);
    return Skin(p,normal,alpha,near,fine,footprint,ray);
}

// Each pair has a left and a right pupil. The iris turns with the head,
// while the sky catches the curved surface in the direction of the eye.
fn wet_eye(mark: u32, p: vec3f, n: vec3f, view: vec3f, up: vec3f, fine: f32) -> vec3f {
    let side = select(-1.0, 1.0, mark%2u==0u);
    let mammal = mark>=35u;
    let gaze = select(vec2f(0.84,0.543), vec2f(0.654,0.757), mammal);
    let q = vec2f(p.z*gaze.x-side*p.x*gaze.y,p.y);
    let r = length(q);
    let pupil = length(q * select(vec2f(1),vec2f(0.83,1.22),mammal));
    let iris = smoothstep(0.47,0.57,pupil)*(1.0-smoothstep(0.79,0.95,r));
    let rays = sin(27.0*atan2(q.y,q.x+1e-6)+3.0*r);
    let amber = select(vec3f(0.51,0.186,0.046),vec3f(0.38,0.117,0.027),mammal);
    let sky = reflect(-view,n);
    let glaze = smoothstep(-0.2,0.82,dot(sky,up));
    let spot = dot(sky,normalize(up+0.61*view+0.31*F.sun));
    let gleam = smoothstep(0.83+0.104*fine,0.984,spot);
    return amber * iris * (0.42-0.28*q.y+0.086*rays*fine) +
        vec3f(0.043,0.072,0.116)*glaze + vec3f(3.1)*gleam;
}

@fragment
fn coat(a: Animal) -> Coat {
    let skin = skin_at(a);
    let p = skin.p;
    let near = skin.near;
    let fine = skin.fine;
    let alpha = skin.alpha;
    let normal = skin.normal;
    let reflected_ = a.mirror == 1u;
    let up = normalize(a.centre-F.middle);
    let n = select(normal,reflect(normal,up),reflected_);
    var colour = a.ink.rgb;
    if (a.marking == 1u) {
        // The wing markings follow the lobe even when the wings close.
        let ink = vec3f(0.012,0.007,0.014);
        let rim = smoothstep(0.63,0.84,dot(p.xz,p.xz));
        let veins = abs(sin(11.0*atan2(p.z,p.x+1.3)));
        colour = mix(colour,ink,0.58*fine*(1.0-smoothstep(0.045,0.17,veins)));
        colour = mix(colour,ink,rim);
        let d = length(p.xz-vec2f(0.49,0.18));
        colour = mix(colour,ink,1.0-smoothstep(0.17,0.21,d));
        colour = mix(colour,vec3f(1,0.88,0.67),1.0-smoothstep(0.065,0.10,d));
        colour += vec3f(0.74,0.61,0.48)*smoothstep(0.91,1.0,veins)*smoothstep(0.71,0.78,p.x)*rim*fine;
    }
    if (a.marking == 2u || a.marking == 3u) {
        // Stagger the buff edges of overlapping feathers. The breast
        // has smaller dark freckles and no pale tips.
        let breast = a.marking == 3u;
        let row = select(3.1,5.6,breast)*(p.y-0.18*p.z);
        let offset = fract(row)-0.5;
        let tip = fract(3.8*p.z+0.5*floor(row)-1.5*offset*offset);
        let middle = 1.0-smoothstep(0.12,0.49,abs(offset));
        let spot = 1.0-smoothstep(0.06,0.33,abs(tip-0.48));
        let trim = 1.0-smoothstep(0.01,0.13,abs(tip-0.14));
        colour *= 1.0 + fine*middle*(select(1.6*trim,0.0,breast)-0.54*spot);
        colour *= 0.85+0.18*p.y;
    }
    if (a.marking == 4u) {
        colour = mix(colour,vec3f(0.89,0.78,0.61),smoothstep(0.61,0.78,abs(p.z)));
    }
    if (a.marking == 5u || a.marking == 32u) {
        let goose = a.marking == 32u;
        let seam = 1.0-smoothstep(0.032,0.17,abs(p.y+0.23-0.11*p.z));
        let keel = 1.0-smoothstep(0.05,0.41,abs(p.x));
        let nail = smoothstep(0.68,0.86,p.z-0.23*abs(p.x));
        colour = mix(colour,vec3f(0.058,0.024,0.017),nail*select(1.0,0.0,goose));
        let gloss = smoothstep(0.51,0.98,p.y+0.12*p.z);
        colour += F.faces*gloss*(0.041+0.11*keel)*vec3f(0.82,0.88,1.0);
        if (goose) {
            let pore = length((vec2f(abs(p.x),p.z)-vec2f(0.69,0.08))*vec2f(1.0,0.63));
            colour *= 1.0-F.faces*(1.0-smoothstep(0.057,0.124,pore))*smoothstep(0.2,0.6,p.y);
        }
        colour *= 1.0-0.87*F.faces*seam;
    }
    if (tinted_coat(a.marking)) {
        colour *= coat_tint(a.marking,p);
    }
    if (a.marking == 8u) {
        colour += vec3f(1.7)*smoothstep(0.91,0.98,dot(p,normalize(vec3f(sign(p.x),0.71,0.61))));
    }
    if (a.marking >= 29u && a.marking <= 31u) {
        let row = p.y-0.16*p.z+0.11*p.x*p.x;
        let seed_ = hash2(u32((row+2.0)*87.0),u32((p.z+1.1)*29.0));
        let tufts = unit(seed_)-0.5;
        let barb = cos(154.0*row + 2.1*sin(8.7*p.z) + 1.8*tufts);
        if (a.marking==31u) {
            // The white chinstrap wraps under the jaw.
            let white = smoothstep(0.00,0.15,-p.y-0.51*abs(p.z+0.16)+0.21+0.068*tufts*fine);
            colour = mix(colour, vec3f(0.91,0.826,0.653), white*F.faces);
        }
        let close = 1.0-smoothstep(0.009,0.041,skin.footprint);
        colour *= 1.0+F.faces*close*(0.51*tufts+0.137*barb);
    }
    if (a.marking==43u || a.marking==44u) {
        let side = select(-1.0,1.0,a.marking==44u);
        let q = vec2f(1.86*p.x+0.32*side*p.z,p.y);
        let r = length(q);
        let iris = smoothstep(0.32,0.46,r)*(1.0-smoothstep(0.72,0.94,r));
        let glint = 1.0-smoothstep(0.09,0.28,length(q-vec2f(-0.25,0.31)));
        let ray = sin(29.0*atan2(q.y,q.x+1e-6)+3.0*r);
        colour += F.faces*(vec3f(1.0,0.48,0.077)*iris*(0.61-0.37*q.y+0.11*fine*ray)+vec3f(3.1)*glint);
    }
    if (a.marking>=33u && a.marking<=36u) {
        let ray = select(skin.ray,reflect(skin.ray,up),reflected_);
        colour += F.faces*wet_eye(a.marking,p,n,-normalize(ray),up,fine);
    }
    if (a.marking==37u) {
        let nostril = length(vec2f(abs(p.x)-0.49,p.y-0.61*abs(p.x)+0.24)*vec2f(0.79,1));
        let groove = (1.0-smoothstep(0.012,0.076,abs(p.x)))*(1.0-smoothstep(-0.1,0.4,p.y));
        colour *= 1.0-F.faces*(0.67*groove+0.86*(1.0-smoothstep(0.069,0.174,nostril)));
        colour += F.faces*vec3f(0.26,0.164,0.147)*smoothstep(0.08,0.93,p.y);
    }
    if (a.marking==11u || a.marking==12u || a.marking==27u || a.marking==28u) {
        let side = select(-1.0,1.0,a.marking%2u==0u);
        let q = vec2f(p.x*side+0.193*p.z,p.y);
        let iris = (1.0-smoothstep(0.73,0.96,length(q*vec2f(1.57,1.0)))) *
            smoothstep(0.44,0.61,length(q*vec2f(2.19,0.87)));
        let amber = select(vec3f(0.91,0.289,0.048),vec3f(0.29,0.113,0.032),a.marking>=27u);
        colour += amber*iris*(0.4-0.37*q.y);
        colour += vec3f(2.95)*(1.0-smoothstep(0.094,0.28,length((q-vec2f(-0.156*side,0.328))*vec2f(1.76,1))));
    }
    if (a.marking==26u) {
        // A damp nose with two nostrils, a raised rim and a central groove.
        let q = vec2f(abs(p.x)-0.483,p.y-0.018);
        let hole = length(vec2f(0.79*q.x,q.y-0.34*q.x));
        let rim = 1.0-smoothstep(0.0,0.134,abs(hole-0.225));
        let pore = unit(hash2(u32((1.0+p.x)*62.0),u32((1.0+p.y)*41.0)));
        let groove = (1.0-smoothstep(0.0,0.064,abs(p.x)))*(1.0-smoothstep(-0.56,0.2,p.y));
        let sheen = smoothstep(0.22,0.93,p.y-0.11*p.x+0.17*fine*pore);
        colour += vec3f(0.143,0.122,0.111)*(0.074+sheen+0.29*rim);
        colour *= (1.0-0.72*groove)*mix(1.0,0.082+0.918*smoothstep(0.11,0.23,hole),smoothstep(0.2,0.61,p.z));
    }
    if (a.marking==13u) {
        let pore = length((vec2f(abs(p.x),p.y)-vec2f(0.48,0.12))*vec2f(0.72,1.0));
        colour += vec3f(0.148,0.115,0.109)*smoothstep(0.09,0.83,p.y);
        let glint = max(0.0,dot(normalize(vec3f(-0.28,0.68,0.67)),p));
        colour += vec3f(0.23)*smoothstep(0.92,1.0,glint);
        colour *= 0.15+0.85*smoothstep(0.087,0.19,pore);
    }
    if (a.marking==19u) {
        let line = p.y*31.0+1.6*sin(p.z*4.3)+0.87*sin(8.7*p.x);
        colour *= 0.82-0.28*p.y-0.41*fine*smoothstep(0.65,0.96,cos(line));
    }
    if (a.marking==20u) {
        let shaft = 1.0-smoothstep(0.0,0.13,abs(p.z));
        let band = smoothstep(0.42,0.57,p.x)*(1.0-smoothstep(0.71,0.82,p.x));
        colour *= 1.0+0.44*shaft*fine-0.61*band+0.27*smoothstep(0.65,0.91,abs(p.z));
    }
    if (a.marking==18u) {
        let rim = smoothstep(0.54,0.93,abs(p.y)-p.z*0.19);
        let shaft = 1.0-smoothstep(0.0,0.095,abs(p.y));
        colour *= 0.87+1.3*rim+0.74*shaft*fine;
    }
    if (a.marking == 9u) {
        let pale = 1.0-smoothstep(0.04,0.49,p.x+0.24*p.z*p.z);
        colour = mix(colour,vec3f(0.72,0.54,0.34),pale*0.76);
        let vane = cos(p.x*52.0-5.0*abs(p.z));
        colour *= 1.0+fine*(0.066*vane-0.52*(1.0-smoothstep(0.0,0.09,abs(p.z))));
    }
    let rgb = shown(lit_coat(colour,up,n));
    return Coat(vec4f(select(rgb,rgb*alpha,reflected_),alpha),near);
}
