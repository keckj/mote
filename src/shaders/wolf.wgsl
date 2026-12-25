// WHY: the back of a wolf stays level as opposite paws take the weight.
// Move the ears, jaw and cheek ruffs with the skull as the pack calls.

fn wolf_leg(p: Pose, k: u32, hips: vec3f, shoulders: vec3f, fur: vec3f, buff: vec3f) -> Part {
    let j = (k-8u)/4u;
    let front = j<2u;
    let paw = wolf_step(p.gait,j,p.orbit,p.member);
    let along = cos(paw.w)*Z-sin(paw.w)*X;
    let across = cos(paw.w)*X+sin(paw.w)*Z;
    let pad = paw.xyz+Y*(p.floor_[j]+0.041);
    let joint = select(hips,shoulders,front)+vec3f(select(-0.094,0.094,j%2u!=0u),-0.037,0);
    // The foreleg turns back at the elbow. On the hind leg the stifle
    // leads and the hock folds up and back as the paw leaves the ground.
    let knee = mix(joint,pad,0.42)+Z*select(0.134+0.38*paw.y,-0.066,front);
    let hock = mix(knee,pad,select(0.57,0.72,front))-Z*select(0.134+0.33*paw.y,0.025,front);
    switch (k%4u) {
        case 0u: { return link(joint+0.061*Y,knee,select(0.102,0.073,front),fur); }
        case 1u: { return link(knee+0.034*Y,hock,select(0.057,0.043,front),mix(fur,buff,0.56)); }
        case 2u: { return link(hock+0.026*Y,pad,0.033,buff); }
        default: { return Part(pad+0.032*along,mat3x3f(across,Y,along),vec3f(0.048,0.042,0.071),buff*0.81,0u); }
    }
}

fn wolf_ear(k: u32, s: f32, fur: vec3f, t: f32) -> Part {
    let flick = smoothstep(0.6,1.0,sin(t*2.7+1.6*s));
    let root = vec3f(s*0.079,0.081,-0.046);
    let tip = vec3f(s*(0.106+0.033*flick),0.232,-0.056-0.039*flick);
    let axis = normalize(tip-root);
    let across = normalize(cross(axis,Z+X*s*(0.35+0.97*flick)));
    let out = cross(across,axis);
    let axes = mat3x3f(across,out,axis);
    switch k {
        case 28u,29u: { return Part(root+0.026*axis,axes,vec3f(0.059,0.034,0.068),fur*0.58,0u); }
        case 30u,31u: { return Part(root+0.041*axis+0.026*out,axes,vec3f(0.039,0.012,0.066),vec3f(0.16,0.093,0.073),40u); }
        case 36u,37u: { return Part(tip-0.052*axis,axes,vec3f(0.029,0.018,0.053),fur*0.41,0u); }
        default: {
            let outer = k>=52u;
            let base = root+across*s*select(-0.055,0.053,outer)+out*0.019;
            return link(base,tip-0.011*axis+0.009*out,0.013,fur*select(1.63,0.51,outer));
        }
    }
}

fn wolf_face(k: u32, s: f32, fur: vec3f, buff: vec3f, t: f32, open: f32) -> Part {
    let nose = vec3f(0,-0.036,0.265);
    let chin = vec3f(0,-0.094-0.074*open,0.228-0.015*open);
    let hinge = vec3f(0,-0.068,0.055);
    switch k {
        case 24u: { return Part(vec3f(0,0,-0.009),mat3x3f(X,Y,Z),vec3f(0.129,0.125,0.16),fur,39u); }
        case 25u: {
            var bridge = link(vec3f(0,0.013,0.053),nose-0.029*Z,0.059,fur);
            bridge.radii.x *= 0.75;
            bridge.mark = 41u;
            return bridge;
        }
        case 26u: { return Part(nose,mat3x3f(X,Y,Z),vec3f(0.035,0.023,0.022),INK,26u); }
        case 27u: {
            var jaw = link(hinge,chin,0.045,buff);
            jaw.radii.x *= 0.56;
            return jaw;
        }
        case 32u,33u: {
            let out = normalize(vec3f(0.57*s,0.07,0.82));
            let across = normalize(vec3f(out.z,0.16*s,-out.x-0.014*s));
            let blink = max(smoothstep(0.988,0.9998,sin(1.81*t-0.9)),0.80*open);
            return Part(vec3f(0.067*s,0.015,0.125),mat3x3f(across,cross(out,across),out),
                vec3f(0.022,0.0115*(1.0-0.89*blink),0.009),INK*0.34,select(43u,44u,s>0.0));
        }
        case 34u,35u: {
            return link(vec3f(0.048*s,-0.052,0.12),vec3f(0.118*s,-0.057,-0.056),0.051,buff);
        }
        case 38u,39u: {
            return link(vec3f(0.037*s,0.039,0.126),vec3f(0.093*s,0.054,0.065),0.016,mix(fur,buff,0.54));
        }
        case 40u,41u: {
            return link(vec3f(0.086*s,-0.012,0.073),vec3f(0.135*s,-0.034,-0.102),0.046,fur*0.92);
        }
        case 42u,43u: {
            let snout = nose+vec3f(0.017*s,-0.021,-0.027);
            return link(vec3f(0.041*s,-0.045,0.105),snout,0.035,buff);
        }
        case 44u,45u: {
            return link(vec3f(0.036*s,-0.011,0.102),nose+vec3f(0.012*s,-0.009,-0.028),0.033,fur);
        }
        case 46u: {
            var lip = link(vec3f(0,-0.077,0.095),nose-0.044*Y-0.026*Z,0.047,INK);
            lip.radii.x *= 0.094;
            return lip;
        }
        case 47u: {
            var mouth = link(hinge,chin+0.012*Y,0.041,vec3f(0.114,0.032,0.027));
            mouth.radii.x *= 0.19;
            return mouth;
        }
        case 54u,55u: {
            return link(vec3f(s*0.033,-0.066,0.067),vec3f(s*0.039,-0.078-0.041*open,0.144),0.012,INK);
        }
        default: { return wolf_ear(k,s,fur,t); }
    }
}

fn wolf_shape(p: Pose, k: u32) -> Part {
    let m = p.member;
    let t = p.time+2.17*f32(m);
    let fur = array(vec3f(0.32,0.30,0.278),vec3f(0.085,0.079,0.078),vec3f(0.64,0.57,0.46),
        vec3f(0.34,0.237,0.151),vec3f(0.217,0.215,0.228))[m];
    let buff = mix(fur,vec3f(0.91,0.82,0.68),array(0.69,0.19,0.86,0.56,0.43)[m]);
    let beat = 6.2831853*(p.gait+0.5*f32(m%2u));
    let slope = clamp(0.25*dot(p.floor_,vec4f(1,1,-1,-1)),-0.12,0.12);
    let sway = 0.014*sin(beat);
    let core = Y*(0.623+0.012*cos(2.0*beat)+0.005*sin(2.36*t));
    let hips = core+vec3f(-sway,-slope,-0.311);
    let shoulders = core+vec3f(sway,0.02+slope,0.308);
    let body = mat3x3f(cross(p.ahead,p.up),p.up,p.ahead);
    let eye = -p.root*body;
    let alert = 1.0-smoothstep(2.0,8.0,length(eye));
    // The leader lifts its muzzle first. Others answer after a pause.
    let tick = F.wolves-array(0.76,1.89,1.4,2.77,2.33)[m];
    let call = smoothstep(0.0,0.75,tick)*(1.0-smoothstep(2.03,2.91,tick));
    let sniff = smoothstep(0.47,1.0,sin(1.28*t-0.84))*(1.0-alert)*(1.0-call);
    let glance = clamp(eye.x/max(0.62,abs(eye.z)),-1.0,1.0);
    let yaw = (0.26*sin(1.29*t)+0.82*alert*glance)*(1.0-0.68*call);
    let pitch = 0.08*alert+0.036*sin(2.73*t)-0.58*sniff+0.97*call+0.021*sin(2.0*beat);
    let across = X*cos(yaw)-Z*sin(yaw);
    let forward = Z*cos(yaw)+X*sin(yaw);
    let head = mat3x3f(across,Y*cos(pitch)-forward*sin(pitch),forward*cos(pitch)+Y*sin(pitch));
    let skull = shoulders+vec3f(0.138*sin(yaw),0.136+0.054*alert-0.215*sniff+0.165*call,0.301-0.144*call);
    let nape = skull-0.051*head[2];
    let s = select(-1.0,1.0,k%2u!=0u);
    var part: Part;
    if (k<8u) {
        let start = hips-0.171*Z+0.069*Y;
        let mid = start+vec3f(0.075*sin(2.73*t)-0.056,-0.25,-0.239);
        let end = mid+vec3f(0.104*sin(2.73*t-0.84),-0.231+0.054*sin(t*1.7),-0.153);
        let axis = normalize(end-mid);
        switch k {
            case 0u: { part = oval(core,vec3f(0.159,0.191,0.528),fur); }
            case 1u: { part = oval(hips,vec3f(0.167,0.186,0.226),fur); }
            case 2u: { part = oval(shoulders-0.018*Y,vec3f(0.169,0.238,0.228),fur); }
            case 3u: { part = link(shoulders-0.089*Z+0.037*Y,nape+0.014*Y,0.162,fur); }
            case 4u: { part = link(shoulders+0.041*Z-0.123*Y,skull-0.079*head[1]+0.031*head[2],0.13,buff); }
            case 5u: { part = link(start,mid+0.069*axis,0.071,fur*0.66); }
            case 6u: { part = link(mid-0.124*axis,end,0.092,fur*0.83); }
            default: { part = link(end-0.133*axis,end+0.069*axis,0.062,fur*0.25); }
        }
        if (k<=2u) { part.mark = 38u; }
    } else if (k<24u) {
        part = wolf_leg(p,k,hips,shoulders,fur,buff);
    } else if (k==48u || k==49u) {
        part = link(nape+s*0.077*head[0],shoulders+vec3f(0.096*s,-0.012,0.043),0.093,fur*1.09);
    } else {
        let open = call*(0.83+0.17*sin(8.9*t));
        part = wolf_face(k,s,fur,buff,t,open);
        part.at = skull+head*part.at;
        part.axes = head*part.axes;
    }
    part.at = p.root+body*part.at*p.size;
    part.axes = body*part.axes;
    part.colour *= 0.32+0.68*p.light;
    return part;
}

fn wolf_fur(p: Pose, part: Part, k: u32) -> vec4f {
    var flow = -p.ahead-0.69*p.up;
    var fibre = 0.067;
    if (k==3u || k==4u || k==48u || k==49u) { flow = -p.up-0.71*p.ahead; fibre = 0.083; }
    if (k>=5u && k<8u) { flow = part.axes[2]; fibre = 0.093; }
    if (k>=8u && k<24u) {
        flow = -p.up;
        fibre = array(0.048,0.027,0.016,0.012)[k%4u];
    }
    if (k>=24u && k!=48u && k!=49u) {
        fibre = 0.0;
        if (k==24u) { flow = -part.axes[2]; fibre = 0.028; }
        if (k==25u || k==27u || (k>=42u && k<=45u)) { flow = -part.axes[2]; fibre = 0.02; }
        if ((k>=28u && k<=31u) || (k>=36u && k<=39u) || (k>=50u && k<=53u)) {
            flow = part.axes[2]; fibre = 0.017;
        }
        if (k==34u || k==35u || k==40u || k==41u) { flow = part.axes[2]-0.38*p.up; fibre = 0.058; }
    }
    return vec4f(normalize(flow),fibre*p.size);
}
