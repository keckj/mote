// WHY: a crouching hare has its heels behind the rump and its long
// feet beneath it. The haunches open on take-off and fold on landing.
fn hind_leg(p: Pose, k: u32, hips: f32, fur: vec3f) -> Part {
    let j = k/4u;
    let back = j>=2u;
    let foot = step_of(HARE,p.gait,j);
    let toe = foot+Y*(p.floor_[j]+0.052+0.29*p.hop);
    let hip = vec3f(foot.x,hips,select(0.218,-0.216,back));
    let knee = mix(hip,toe,0.53)+Z*select(-0.045,0.161,back);
    let heel = mix(hip,toe,0.86)-Z*select(0.012,0.137,back);
    let pale = mix(WHITE,fur,0.3);
    switch (k%4u) {
        case 0u: { return link(hip+0.04*Y,knee,select(0.071,0.157,back),fur); }
        case 1u: { return link(knee,heel,select(0.051,0.081,back),fur*0.88); }
        case 2u: { return link(heel,toe,0.048,mix(fur,pale,0.53)); }
        default: { return oval(toe+0.048*Z,vec3f(0.063,0.051,select(0.099,0.149,back)),pale); }
    }
}

// Both ears lean into a jump. At rest each pivots on its own base.
// The two pads below the nose move with each breath.
fn hare_face(p: Pose, k: u32, s: f32, fur: vec3f) -> Part {
    let t = p.time;
    let cream = mix(WHITE,fur,0.13);
    let sniff = sin(17.2*t+1.24*sin(5.4*t))*0.008;
    let twitch = smoothstep(0.39,1.0,sin(2.84*t+1.64*s));
    let root = vec3f(0.078*s,0.091,-0.048);
    let axis = normalize(vec3f(s*(0.21+0.37*twitch),1.0,-0.25-0.31*twitch-1.42*p.hop));
    let tip = root + 0.477*axis;
    let eye = vec3f(s*0.138,0.022,0.092);
    switch k {
        case 24u: {
            var head = oval(vec3f(0),vec3f(0.161,0.164,0.177),fur);
            head.mark = 16u;
            return head;
        }
        case 25u: { return oval(vec3f(0,-0.034,0.124),vec3f(0.099,0.093,0.101),fur*1.17); }
        case 26u: {
            var nose = oval(vec3f(0,sniff-0.044,0.218),vec3f(0.036,0.021,0.021),vec3f(0.44,0.156,0.113));
            nose.mark = 37u;
            return nose;
        }
        case 27u: { return oval(vec3f(0,-0.113,0.115),vec3f(0.104,0.058,0.092),cream); }
        case 28u,29u,30u,31u: {
            let inside = k>=30u;
            let a = normalize(cross(axis,Z+X*s*(0.27+twitch)));
            let b = cross(a,axis);
            let ear = mix(root,tip,0.5)+b*select(0.0,0.032,inside);
            return Part(ear,mat3x3f(a,b,axis),select(vec3f(0.075,0.045,0.266),vec3f(0.047,0.023,0.219),inside),
                select(fur,vec3f(0.51,0.117,0.079),inside),select(17u,14u,inside));
        }
        case 32u,33u: {
            let blink = smoothstep(0.995,1.0,sin(1.63*t));
            var pupil = oval(eye,vec3f(0.037,0.038-0.032*blink,0.039),INK*0.56);
            pupil.mark = 35u+(k&1u);
            return pupil;
        }
        case 34u,35u: { return oval(vec3f(0.048*s,-0.082+sniff*0.44,0.169),vec3f(0.066,0.052,0.057),cream); }
        case 36u,37u: { return oval(eye-X*s*0.014-Z*0.014,vec3f(0.038,0.047,0.047),mix(fur,cream,0.53)); }
        case 38u,39u: { return oval(vec3f(0.098*s,-0.067,0.044),vec3f(0.081,0.082,0.097),mix(fur,cream,0.43)); }
        default: { return Part(); }
    }
}
