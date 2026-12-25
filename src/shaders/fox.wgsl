// WHY: carry the eyes, brow, tapered bridge and whisker pads on one
// skull. The rims of each ear converge as it swivels to listen.
fn ear_of(k: u32, s: f32, fur: vec3f, t: f32, dry: f32) -> Part {
    let twitch = smoothstep(0.55,0.98,sin(t*2.7+1.6*s));
    let root = vec3f(0.092*s,0.082,-0.05);
    let tip = vec3f((0.145+0.035*twitch)*s,0.296+0.058*dry,-0.079-0.041*twitch);
    let axis = normalize(tip-root);
    let across = normalize(cross(axis,Z+X*s*(0.39+twitch)));
    let facing = cross(across,axis);
    let axes = mat3x3f(across,facing,axis);
    let black = vec3f(0.033,0.018,0.014);
    switch k {
        case 28u,29u: {
            return Part(mix(root,tip,0.244),axes,vec3f(0.086,0.048,0.112),black,0u);
        }
        case 30u,31u: {
            return Part(mix(root,tip,0.29)+facing*0.042,axes,
                vec3f(0.061,0.017,0.095),vec3f(0.361,0.132,0.063),14u);
        }
        case 36u,37u: {
            return Part(mix(root,tip,0.59),axes,vec3f(0.052,0.032,0.078),black,0u);
        }
        case 50u,51u,52u,53u: {
            let outer = k>=52u;
            let base = root+across*s*select(-0.081,0.078,outer)+facing*0.026;
            let end = tip-0.032*axis+facing*0.009-across*s*select(0.013,-0.012,outer);
            return link(base,end,0.018,select(mix(fur,WHITE,0.16),fur*0.39,outer));
        }
        default: {
            return Part(mix(root,tip,0.826),axes,vec3f(0.028,0.02,0.051),black,0u);
        }
    }
}

fn mask(k: u32, s: f32, fur: vec3f, t: f32, dry: f32) -> Part {
    let cream = mix(WHITE,fur,0.065);
    switch k {
        case 24u: {
            var face = oval(vec3f(0,0.005,-0.009),vec3f(0.156,0.145,0.202),fur);
            face.mark = 15u;
            return face;
        }
        case 25u: {
            var bridge = link(vec3f(0,0.028,0.061),vec3f(0,-0.067,0.281),0.06,fur);
            bridge.radii.x *= 0.7;
            bridge.mark = 22u;
            return bridge;
        }
        case 26u: {
            var nose = oval(vec3f(0,-0.077,0.313),vec3f(0.034,0.024,0.023),INK);
            nose.mark = 13u;
            return nose;
        }
        case 27u: {
            var chin = link(vec3f(0,-0.098,0.071),vec3f(0,-0.121,0.272),0.054,cream);
            chin.radii.x *= 0.59;
            return chin;
        }
        case 32u,33u: {
            // The slim lid lies along the tangent of the skull, with
            // its outside corner a little higher than the inside one.
            let out = vec3f(0.623*s,0,0.782);
            let across = normalize(vec3f(0.782,0.169*s,-0.623*s));
            let lid = cross(out,across);
            let blink = smoothstep(0.993,0.9997,sin(t*1.73));
            return Part(vec3f(0.084*s,0.021,0.162),mat3x3f(across,lid,out),
                vec3f(0.031,0.015-0.013*blink,0.01),INK*0.39,select(11u,12u,s>0.0));
        }
        case 34u,35u: {
            let from_ = vec3f(0.054*s,-0.069,0.155);
            var cheek = link(from_,vec3f(0.139*s,-0.046,-0.051),0.057,cream);
            cheek.mark = 21u;
            return cheek;
        }
        case 38u,39u: {
            return link(vec3f(0.05*s,0.044,0.163),vec3f(0.123*s,0.065,0.071),0.02,fur*1.28);
        }
        case 40u,41u: {
            return link(vec3f(0.092*s,-0.016,0.121),vec3f(0.155*s,-0.032,-0.087),0.041,fur*0.95);
        }
        case 42u,43u: {
            let snout = vec3f(0.016*s,-0.087,0.291);
            var pad = link(vec3f(0.061*s,-0.065,0.133),snout,0.033,cream);
            pad.radii.x *= 0.88;
            return pad;
        }
        case 44u,45u: {
            return link(vec3f(0.042*s,-0.007,0.116),vec3f(0.013*s,-0.074,0.28),0.036,fur*1.01);
        }
        case 46u: {
            // A single curved lip meets both whisker pads, even head-on.
            let slope = normalize(Z-0.177*Y);
            return Part(vec3f(0,-0.104,0.207),mat3x3f(X,cross(slope,X),slope),
                vec3f(0.05,0.004,0.084),vec3f(0.131,0.054,0.027),0u);
        }
        case 47u: {
            return link(vec3f(0,-0.094,0.30),vec3f(0,-0.119,0.289),0.0019,INK*3.2);
        }
        default: { return ear_of(k,s,fur,t,dry); }
    }
}
