// WHY: the three windows of the firefly light its legs, the veins
// below and a thin veil of air. All three follow the same pulse.
const FLASH = 3u;
const WINDOW = 10u;
const CASES = 11u;
const SHIELD = 12u;
const EMBER = vec3f(0.52,0.058,0.013);
const SLATE = vec3f(0.012,0.015,0.023);
const BEACON = vec3f(0,0.119,-0.372);

fn fire_body(k: u32, s: f32) -> Segment {
    switch k {
        case 0u: { return bulb(vec3f(0,0.119,-0.048),vec3f(0.177,0.082,0.277),SLATE,0u); }
        case 1u: { return bulb(vec3f(0,0.187,-0.073),vec3f(0.185,0.122,0.265),SLATE,CASES); }
        case 2u: { return bulb(vec3f(0,0.191,0.229),vec3f(0.154,0.117,0.146),EMBER,SHIELD); }
        case 3u: { return bulb(vec3f(0,0.149,0.358),vec3f(0.126,0.096,0.105),SLATE,0u); }
        case 4u,5u: { return bulb(vec3f(0.105*s,0.14,0.387),vec3f(0.054,0.066,0.068),BLACK,FACETS); }
        case 6u,7u: { return joint(vec3f(s*0.058,0.109,0.409),vec3f(s*0.025,0.088,0.481),0.019,BLACK); }
        case 8u,9u,10u: {
            let j = f32(k)-9.0;
            return bulb(BEACON-0.084*j*EZ,vec3f(0.127-0.021*j,0.092-0.012*j,0.065),
                vec3f(0.58,0.45,0.132),WINDOW);
        }
        case 11u,12u: {
            let j = f32(k)-11.5;
            return bulb(BEACON-0.084*j*EZ,vec3f(0.108-0.017*j,0.078-0.011*j,0.020),SLATE,0u);
        }
        default: { return absent(); }
    }
}

fn lantern_at() -> vec3f {
    let a = F.firefly.w;
    let x = F.bank_x*cos(a)-F.bank_z*sin(a);
    let z = F.bank_z*cos(a)+F.bank_x*sin(a);
    return F.firefly.xyz-0.001*F.trail_mm.w*x+0.001*F.body_mm.w*(BEACON.y*F.bank_up+BEACON.z*z);
}

fn spill(delta: vec3f, n: vec3f) -> vec3f {
    let d = delta*(1000.0/F.body_mm.w);
    let r2 = dot(d,d);
    let front = max(0.0,dot(n,d)*inverseSqrt(0.002+r2));
    return F.signal*vec3f(0.67,1.34,0.061)*(0.07+front)*0.020/(0.019+r2);
}

struct Halo {
    @builtin(position) at: vec4f,
    @location(0) uv: vec2f,
    @location(1) amount: f32,
}
@vertex
fn lantern(@builtin(vertex_index) v: u32) -> Halo {
    let centre = lantern_at();
    let z = dot(centre,F.ahead);
    if (z<F.near || F.signal<=0.0 || length(centre)>=5.0) { return Halo(vec4f(2,2,2,1),vec2f(0),0.0); }
    let q = square(v);
    let width = F.body_mm.w*0.00055*shown_focal()/z;
    let at = pixel(centre)+q*width;
    let fade = 1.0-smoothstep(2.7,5.0,length(centre));
    return Halo(screen(at,z),q,F.signal*fade);
}
@fragment
fn shine(h: Halo) -> @location(0) vec4f {
    if (behind_ground(h.at)) { discard; }
    // The part of the halo touching the leaf has no air left to
    // scatter light. Fade before the depth test cuts the disc in two.
    let vertical = dot(h.uv.x*F.right-h.uv.y*F.up,F.bank_up);
    let above = BEACON.y+0.55*vertical;
    let air = smoothstep(0.0,0.135,above);
    let r2 = dot(h.uv,h.uv);
    let energy = 0.21*exp(-5.1*r2)+0.48*exp(-21.0*r2);
    return vec4f(vec3f(0.58,1.0,0.071)*air*energy*h.amount,1);
}
