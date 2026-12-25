// WHY: each companion has its own surface. The same coordinates turn with
// the body from the first distant disc to the last few kilometres.
fn satellite(id: u32, q: vec3f, aa: f32) -> vec3f {
    let p = q + vec3f(0.137,0.451,0.317)*f32(id);
    let rock = vapour(p*0.52);
    let veins = vapour(p*1.36 + 0.18*rock.rgb);
    let grain = textureSampleLevel(mist,repeat_,p*6.7,log2(max(1.0,720.0*aa)));
    let signal = 0.56*rock.r + 0.26*veins.g + 0.18*grain.b;
    let stone = mix(vec3f(0.10,0.084,0.077),vec3f(0.52,0.47,0.42),signal);
    let ice = mix(vec3f(0.24,0.34,0.46),vec3f(0.92,0.97,1.00),signal);
    let cracks = abs(veins.r-0.5 + 0.08*(grain.g-0.5));
    let seams = 1.0-smoothstep(0.002,0.024+aa,cracks);
    var surface = stone;
    switch id {
        case 10u,11u: { surface *= select(vec3f(0.88,0.68,0.53),vec3f(1.44,1.10,0.82),id==11u); }
        case 12u: {
            let sulphur = mix(vec3f(0.66,0.17,0.018),vec3f(0.98,0.81,0.17),smoothstep(0.29,0.63,signal));
            return mix(sulphur, vec3f(0.15,0.029,0.008), smoothstep(0.68,0.88,veins.b));
        }
        case 13u: { return mix(ice*vec3f(1.26,1.07,0.86), vec3f(0.27,0.066,0.025),seams*0.78); }
        case 14u: { surface = mix(stone,ice,smoothstep(0.38,0.61,signal)); }
        case 15u: { surface = stone*0.38 + 0.27*smoothstep(0.5,0.77,grain.b); }
        case 17u,24u: { surface = ice*(1.0-0.42*seams); }
        case 16u,18u,19u,20u: { surface = mix(stone,ice,0.56); }
        case 21u: { return mix(vec3f(0.45,0.18,0.028),vec3f(0.97,0.60,0.17),0.66*rock.r+0.34*abs(q.y)); }
        case 22u: { surface = mix(stone*0.28,ice,smoothstep(-0.2,0.2,q.x+0.65*(rock.g-0.5))); }
        case 29u: { surface = mix(ice,vec3f(0.67,0.37,0.31),smoothstep(0.38,0.64,signal)); }
        default: { surface = mix(stone,ice,0.05 + 0.62*fract(f32(id)*0.382))*(1.0-0.3*seams); }
    }
    return surface*(0.87 + 0.52*(grain.a-0.5));
}
