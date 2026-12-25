// WHY: a bear carries its weight on the whole sole. Let the shoulders
// roll above the planted feet and the muzzle swing below the hump.
// The cubs have shorter faces, bigger ears and a softer, paler coat.

fn bear_leg(p: Pose, k: u32, hips: vec3f, shoulders: vec3f, coat: vec3f) -> Part {
    let j = select((k-8u)/4u,(k-44u)/3u,k>=44u);
    let front = j<2u;
    let side = select(-1.0,1.0,j%2u!=0u);
    let step = bear_step(p.gait,j,p.orbit);
    let along = cos(step.w)*Z-sin(step.w)*X;
    let across = cos(step.w)*X+sin(step.w)*Z;
    let pad = step.xyz+Y*(p.floor_[j]+0.054);
    if (k>=44u) {
        let toe = (f32((k-44u)%3u)-1.0);
        let claw = pad+along*(0.138-0.011*abs(toe))+across*(0.039*toe);
        return link(claw-0.022*along,claw+0.024*along-0.027*Y,0.009,vec3f(0.167,0.116,0.063));
    }
    let joint = select(hips,shoulders,front)+vec3f(0.135*side,-0.062,0);
    let knee = mix(joint,pad,0.51)+Z*select(0.102,-0.056,front);
    let heel = mix(knee,pad,0.72)-Z*select(0.087,0.036,front);
    let dark = coat*vec3f(0.31,0.30,0.34);
    switch (k%4u) {
        case 0u: { return link(joint+0.094*Y,knee,select(0.148,0.131,front),coat*0.79); }
        case 1u: { return link(knee+0.075*Y,heel,0.102,coat*0.56); }
        case 2u: { return link(heel+0.05*Y,pad,0.082,dark); }
        default: { return Part(pad+0.026*along,mat3x3f(across,Y,along),vec3f(0.091,0.057,0.119),dark*0.72,0u); }
    }
}

fn bear_face(k: u32, s: f32, fur: vec3f, t: f32, cub: bool) -> Part {
    let biscuit = mix(fur,vec3f(0.37,0.191,0.076),0.47);
    let muzzle = select(0.293,0.239,cub);
    let tip = vec3f(0,-0.047,muzzle);
    switch k {
        case 24u: {
            return Part(vec3f(0,0,-0.012),mat3x3f(X,Y,Z),vec3f(0.174,0.165,0.193),fur,24u);
        }
        case 25u: {
            var bridge = link(vec3f(0,0.001,0.074),tip-Z*0.019,0.073,biscuit);
            bridge.radii.y *= 0.84;
            bridge.mark = 25u;
            return bridge;
        }
        case 26u: {
            return Part(tip,mat3x3f(X,Y,Z),vec3f(0.054,0.034,0.034),INK,26u);
        }
        case 27u: { return link(vec3f(0,-0.083,0.077),tip-0.032*Z-0.067*Y,0.052,biscuit*0.61); }
        case 28u,29u,30u,31u: {
            let twitch = smoothstep(0.57,0.99,sin(2.36*t+1.78*s));
            let out = normalize(Z+X*s*(0.39+0.56*twitch)+0.23*Y);
            let across = normalize(cross(Y,out));
            let ear = vec3f(0.132*s,0.134,-0.056)-0.011*twitch*Z;
            let scale = select(1.0,1.13,cub);
            let inner = k>=30u;
            return Part(ear+select(0.0,0.027,inner)*out*scale,mat3x3f(across,cross(out,across),out),
                scale*select(vec3f(0.059,0.065,0.038),vec3f(0.039,0.043,0.016),inner),select(fur*0.86,fur*0.19,inner),0u);
        }
        case 32u,33u: {
            let out = normalize(vec3f(0.54*s,0.12,0.84));
            let across = normalize(cross(Y,out));
            let blink = smoothstep(0.993,0.9997,sin(1.43*t+0.87));
            let r = vec3f(0.019,0.012-0.011*blink,0.011)*select(1.0,1.18,cub);
            return Part(vec3f(0.079*s,0.025,0.153),mat3x3f(across,cross(out,across),out),r,INK*0.36,select(27u,28u,s>0.0));
        }
        case 34u,35u: {
            return link(vec3f(0.102*s,-0.049,0.065),vec3f(0.114*s,-0.038,-0.083),0.063,fur*0.92);
        }
        case 36u,37u: {
            return link(vec3f(0.038*s,0.052,0.151),vec3f(0.117*s,0.066,0.077),0.021,fur*1.29);
        }
        case 38u,39u: {
            return link(vec3f(0.045*s,-0.049,0.122),tip+vec3f(0.023*s,-0.034,-0.024),0.049,biscuit*0.81);
        }
        case 40u,41u: {
            return link(vec3f(0.066*s,-0.104,0.15),tip+vec3f(0.018*s,-0.063,-0.023),0.013,INK);
        }
        default: { return Part(); }
    }
}

fn bear_shape(p: Pose, k: u32) -> Part {
    if (k==42u || k==43u) { return Part(); }
    let cub = p.kind==CUB;
    let t = p.time+select(0.0,4.0+25.0*p.size,cub);
    let fur = select(vec3f(0.147,0.058,0.022),mix(vec3f(0.143,0.056,0.022),vec3f(0.26,0.113,0.04),smoothstep(0.59,0.66,p.size)),cub);
    let beat = 6.283185*p.gait;
    let sway = 0.029*sin(beat);
    let slope = clamp(0.25*dot(p.floor_,vec4f(1,1,-1,-1)),-0.12,0.12);
    let core = Y*(0.548-0.014*cos(2.0*beat)+0.006*sin(2.43*t));
    let hips = core+vec3f(-sway,-slope,-0.312);
    let shoulders = core+vec3f(sway,0.035+slope,0.308);
    let hump = shoulders+0.078*Y-0.057*Z;
    let body = mat3x3f(cross(p.ahead,p.up),p.up,p.ahead);
    let eye = -p.root*body;
    let alert = 1.0-smoothstep(1.65,7.88,length(eye));
    let sniff = smoothstep(0.16,0.98,sin(t*0.81-1.6))*(1.0-0.8*alert);
    let yaw = 0.29*sin(1.3*t)+0.11*sin(0.56*t)+alert*clamp(eye.x/max(0.81,abs(eye.z)),-0.91,0.91);
    let pitch = -0.084+alert*0.19-0.71*sniff+0.044*sin(2.7*t)+0.028*sin(2.0*beat);
    let across = X*cos(yaw)-Z*sin(yaw);
    let forward = Z*cos(yaw)+X*sin(yaw);
    let head = mat3x3f(across,Y*cos(pitch)-forward*sin(pitch),forward*cos(pitch)+Y*sin(pitch));
    let skull = shoulders+vec3f(0.125*sin(yaw),0.095-0.25*sniff+0.041*alert,0.324-0.08*sniff);
    let nape = skull-0.081*head[2];
    var part: Part;
    if (k<8u) {
        switch k {
            case 0u: { part = oval(core,vec3f(0.296,0.332,0.656),fur); }
            case 1u: { part = oval(hips,vec3f(0.257,0.291,0.312),fur*0.86); }
            case 2u: { part = oval(shoulders,vec3f(0.276,0.31,0.33),fur); }
            case 3u: { part = link(shoulders-0.034*Z,nape+0.04*Z,0.219,fur); }
            case 4u: { part = oval(hump,vec3f(0.251,0.268,0.32),fur*1.04); }
            case 5u: { part = link(shoulders-0.119*Y,skull-0.086*head[1],0.168,fur*0.79); }
            case 6u: { part = oval(core-0.17*Y,vec3f(0.227,0.167,0.391),fur*0.65); }
            default: { part = oval(hips-0.275*Z+0.065*Y,vec3f(0.077,0.081,0.072),fur*0.68); }
        }
        if (k<=2u || k==4u) { part.mark = 23u; }
    } else if (k<24u || k>=44u) {
        part = bear_leg(p,k,hips,shoulders,fur);
    } else {
        let scale = select(1.0,1.29,cub);
        part = bear_face(k,select(-1.0,1.0,k%2u!=0u),fur,t,cub);
        part.at = skull+head*part.at*scale;
        part.radii *= scale;
        part.axes = head*part.axes;
    }
    part.at = p.root+body*part.at*p.size;
    part.axes = body*part.axes;
    part.colour *= 0.32+0.68*p.light;
    return part;
}

fn bear_fur(p: Pose, part: Part, k: u32) -> vec4f {
    var flow = -p.ahead-0.81*p.up;
    var fibre = 0.064;
    if (k==3u || k==5u) { flow = -p.up-0.4*p.ahead; fibre = 0.087; }
    if (k>=8u && k<24u) {
        flow = -p.up;
        fibre = array(0.058,0.046,0.029,0.017)[k%4u];
    }
    if (k>=24u) {
        flow = -part.axes[2];
        fibre = 0.0;
        if (k==24u) { fibre = 0.027; }
        if (k==25u || k==27u || k==38u || k==39u) { fibre = 0.022; }
        if (k==28u || k==29u) { flow = part.axes[1]; fibre = 0.022; }
        if (k==34u || k==35u) { flow = -p.ahead-p.up; fibre = 0.048; }
        if (k==36u || k==37u) { flow = part.axes[2]; fibre = 0.015; }
    }
    return vec4f(normalize(flow),fibre*p.size*select(1.0,1.23,p.kind==CUB));
}
