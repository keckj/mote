// WHY: the transition is a flight of the same grains, including
// the finest veins. Each prefix samples both ends of a stored path.
struct Grain {
    flower: vec2u,
    insect: vec2u,
}
@group(0) @binding(2) var<storage, read> pollen_paths: array<Grain>;
struct Spark {
    @builtin(position) at: vec4f,
    @location(0) uv: vec2f,
    @location(1) @interpolate(flat) colour: vec3f,
    @location(2) @interpolate(flat) glow: vec4f,
}

fn pose(point: vec2u) -> vec3f {
    return vec3f(unpack2x16unorm(point.x),unpack2x16unorm(point.y).x)*2.0-1.0;
}

fn calyx(k: u32, p: vec3f) -> vec3f {
    let edge = smoothstep(0.13,0.84,length(p.xy)+0.138*f32(k));
    let violet = mix(vec3f(0.19,0.051,0.97),vec3f(0.88,0.29,0.66),0.5+0.5*sin(5.3*p.y-2.1*p.x));
    let petal = mix(violet,vec3f(0.15,0.94,1.0),edge*edge);
    return select(petal,mix(vec3f(1,0.21,0.029),vec3f(1,0.88,0.29),smoothstep(0.023,0.19,p.z)),k>=3u);
}

fn enamel_dust(k: u32, p: vec3f) -> vec3f {
    let gold = vec3f(1.0,0.46,0.068);
    if (k<8u) {
        let v = abs(p.x);
        let glass = mix(vec3f(0.16,0.071,0.97),vec3f(0.008,0.86,0.89),smoothstep(0.08,0.75,v));
        let rim = mix(vec3f(0.28,0.54,0.91),vec3f(0.26,0.89,0.92),v);
        let tint = select(glass,rim,k%4u==2u);
        return select(tint,gold,k%4u==3u);
    }
    if (k==9u || k==12u) { return gold; }
    if (k==11u) { return vec3f(0.32,1,0.19); }
    return mix(vec3f(0.02,0.34,0.94),vec3f(0.006,0.96,0.63),0.5+0.5*sin(9.0*p.y));
}

@vertex
fn pollen(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Spark {
    var out: Spark;
    out.at = vec4f(2,2,2,1);
    let dice = unpack4x8unorm(hash(i+23573u));
    let route = pollen_paths[i];
    let a = pose(route.flower);
    let b = pose(route.insect);
    let k = (route.insect.y>>16u)&255u;
    let t = F.pollen_time;
    // The stamens lift first. Follow a twisting arch tied to each
    // pair so dragging backwards retraces the same path.
    let phase = clamp((F.morph-0.18*length(a.xy)-0.07*dice.x)/0.75,0.0,1.0);
    let u = phase*phase*(3.0-2.0*phase);
    let flying = 4.0*u*(1.0-u);
    var open = a;
    let r = length(a.xy);
    open.z += 0.073*r*r*sin(1.89*t+2.3*a.x+a.y);
    var hover = b;
    if (k<8u) {
        let beat = 0.46*sin(13.0*t+select(0.0,1.54,k>=4u)-0.72*abs(b.x));
        hover.x = sign(b.x)*(0.036+(abs(b.x)-0.036)*cos(beat));
        hover.z += (abs(b.x)-0.036)*sin(beat);
    } else if (k==8u || k==9u) {
        hover.x += max(0.0,-b.y)*0.084*sin(2.42*t+4.0*b.y);
    }
    hover += vec3f(0.04*sin(1.4*t),0.031*sin(2.12*t),0.132+0.056*cos(2.12*t));
    let p = mix(open,hover,u);
    let angle = flying*(0.68+0.36*p.y+0.23*dice.z);
    let spin = p.xy*cos(angle)+vec2f(-p.y,p.x)*sin(angle);
    let arc = vec3f(spin,p.z+flying*(0.075+0.34*dice.y));
    let twist = vec3f(cos(13.0*u+dice.z*46.0),sin(13.0*u+dice.z*46.0),sin(8.0*u+dice.w*31.0));
    let h = arc+twist*(0.051*flying);
    let rel = F.pollen.xyz+0.036*(h.x*F.bank_x+h.y*F.bank_z+h.z*F.bank_up);
    let z = dot(rel,F.ahead);
    if (z<F.near || !in_view(F,rel,0.002)) { return out; }

    let whorl = (route.flower.y>>16u)&255u;
    let colour = mix(calyx(whorl,a),enamel_dust(k,b),u);
    // Spare the brightest, tightly packed edges. Overlapping rims
    // otherwise burn white and swallow the intervening cross veins.
    let petal = select(1.71,0.64,whorl>=3u);
    let wing = select(0.94,0.36,k%4u==2u);
    let body = select(0.54,1.36,k==9u || k==12u);
    let light = mix(petal,select(wing,body,k>=8u),u)*(1.0-0.31*flying);
    let energy = mix(f32(route.flower.y>>24u),f32(route.insect.y>>24u),u)/255.0;
    let total = f32(arrayLength(&pollen_paths));
    let old = exp2(floor(log2(F.grains)));
    let portion = select(F.grains/old-1.0,1.0,f32(i)<old);
    let gain = portion*total/F.grains;
    let pulse = 0.72+0.18*cos(t*2.7-11.0*r+3.1*dice.z)+0.1*sin(t*4.7+36.0*dice.x);
    let fade = (1.0-smoothstep(1.05,2.0,length(F.pollen.xyz)))*smoothstep(0.02,0.044,z);
    let flux = F.pollen.w*fade*gain*energy*light*pulse*(0.58+0.68*dice.w);
    // Blur two circular Gaussians by a screen pixel. Preserve their
    // energy when the core becomes smaller than one pixel.
    let size = min(18.0,0.000096*shown_focal()/z)*(0.63+0.69*dice.x);
    let variance = size*size*vec2f(1,13);
    let blur = variance+max(0.13,F.softness*F.softness);
    let extent = 3.1*sqrt(blur.y);
    let q = square(v);
    out.at = screen(pixel(rel)+q*extent,z);
    out.uv = q;
    out.colour = colour*flux;
    out.glow = vec4f(0.5*extent*extent/blur,vec2f(0.96,0.034)*variance/blur);
    return out;
}

@fragment
fn spark(s: Spark) -> @location(0) vec4f {
    if (behind_ground(s.at)) { discard; }
    let glow = dot(s.glow.zw,exp(-dot(s.uv,s.uv)*s.glow.xy));
    return vec4f(s.colour*glow,1);
}
