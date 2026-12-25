// WHY: stags, does and fawns share a skull, but only the stag carries
// antlers. Ears turn behind the antlers as the head drops to graze.
fn crown(k: u32, s: f32) -> Part {
    let root = vec3f(0.061*s,0.092,-0.061);
    let a = vec3f(0.158*s,0.315,-0.147);
    let b = vec3f(0.314*s,0.492,-0.19);
    let c = vec3f(0.338*s,0.647,-0.11);
    let bone = vec3f(0.43,0.253,0.102);
    switch k {
        case 0u: { return link(root,a,0.034,bone*0.69); }
        case 1u: { return link(a,b,0.027,bone); }
        case 2u: { return link(b,c,0.019,bone*1.27); }
        case 3u: { return link(mix(root,a,0.59),vec3f(0.121*s,0.36,0.088),0.016,bone); }
        case 4u: { return link(mix(a,b,0.52),vec3f(0.22*s,0.594,0.051),0.015,bone*1.3); }
        case 5u: { return link(b,vec3f(0.425*s,0.689,-0.247),0.014,bone*1.4); }
        // The top tine is worn pale, but still bone: in plain white it read as a feather stuck on the beam.
        default: { return link(c,vec3f(0.271*s,0.78,-0.032),0.012,mix(bone*1.4,WHITE,0.45)); }
    }
}

fn deer_face(p: Pose, k: u32, s: f32, fur: vec3f) -> Part {
    let young = p.kind==FAWN;
    let eye = vec3f(0.116*s,0.019,0.088);
    let cream = mix(WHITE,fur,0.21);
    let tip = vec3f(0,-0.112,select(0.33,0.251,young));
    let t = p.time;
    switch k {
        case 24u: { return oval(vec3f(0,0,-0.016),vec3f(0.148,0.162,0.181),fur); }
        case 25u: { return link(vec3f(0,0.009,0.049),tip-0.051*Z,0.087,mix(fur,WHITE,0.14)); }
        case 26u: {
            var nose = oval(tip+Z*0.007,vec3f(0.062,0.046,0.042),INK);
            nose.mark = 13u;
            return nose;
        }
        case 27u: { return link(vec3f(0,-0.088,0.014),tip-0.038*Y-0.048*Z,0.079,cream); }
        case 28u,29u,30u,31u: {
            let swivel = sin(t*2.15+s*0.912);
            let root = vec3f(0.091*s,0.082,-0.079);
            let axis = normalize(vec3f(s*0.93,0.58+0.21*swivel,-0.31+0.23*swivel));
            let x = normalize(cross(axis,Z-0.22*s*X));
            let y = cross(x,axis);
            let inner = k>=30u;
            let at = root+0.113*axis+select(0.0,0.03,inner)*y;
            return Part(at,mat3x3f(x,y,axis),select(vec3f(0.073,0.037,0.146),vec3f(0.046,0.016,0.114),inner),
                select(fur*0.63,mix(fur,WHITE,0.16)*vec3f(1,0.63,0.49),inner),select(0u,14u,inner));
        }
        case 32u,33u: {
            let blink = smoothstep(0.992,1.0,sin(t*1.73));
            var pupil = oval(eye,vec3f(0.035,0.029-0.026*blink,0.038),INK*0.45);
            pupil.mark = 35u+(k&1u);
            return pupil;
        }
        case 34u,35u: {
            return link(eye+vec3f(-0.02*s,0.013,-0.067),eye+vec3f(-0.018*s,0.024,0.022),0.031,mix(fur,cream,0.49));
        }
        default: { return crown((k-36u)/2u,s); }
    }
}
