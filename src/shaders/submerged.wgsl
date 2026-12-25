// WHY: the same surface has a different view from below. Follow
// a ray to the nearer of the bed and the underside of the lake.
@vertex
fn basin(@builtin(vertex_index) v: u32) -> @builtin(position) vec4f {
    return vec4f(square(v),1,1);
}

@fragment
fn submerged(@builtin(position) at: vec4f) -> @location(0) vec4f {
    let xy = (at.xy-0.5*F.shown)/shown_focal();
    let ray = F.ahead+F.right*xy.x-F.up*xy.y;
    let view = normalize(ray);
    let mountain = F.basin == F.lakes;
    let up = select(F.bank_up,F.cliff_up,mountain);
    let right = select(F.bank_x,F.cliff_x,mountain);
    let ahead = select(F.bank_z,F.cliff_z,mountain);
    let rise = dot(view,up);
    let floor_ = F.deep*length(ray)/max(1e-7,ground_near(at.xy*vec2f(F.width,F.height)/F.shown+F.shift));
    // On the way in, the near plane can already be in the water.
    // Downward rays always end on the bed, including at the waterline.
    let roof = select(1e6,max(0.0,F.waterline)/max(1e-6,rise),rise>0.0);
    let entry = max(0.0,-F.waterline)/max(1e-6,-rise);
    let depth = max(0.0,min(floor_,roof)-entry);
    let p = min(96.0,min(floor_,roof))*view-select(F.valley,F.cliff,mountain);
    let q = vec2f(dot(p,right),dot(p,ahead));
    let day = smoothstep(-0.16,0.32,dot(F.sun,up));
    let t = F.wind;
    let clear = exp(-0.245*depth/F.clarity);
    // Sun shafts converge towards the refracted sun. Their bearing
    // stays in the lake frame while the diver turns round.
    let sky = -refract(-F.sun,up,0.75);
    let across = cross(view,sky);
    let u = dot(across,right);
    let v = dot(across,ahead);
    let beam = 0.43*sin(35.0*u+31.0*v+0.34*t)+0.35*sin(16.0*v-9.0*u+0.41*t)
        +0.22*sin(59.0*u+9.0*v-0.26*t);
    var colour = mix(vec3f(0.012,0.112,0.177),vec3f(0.035,0.46,0.51),smoothstep(-0.71,0.57,rise));
    colour += vec3f(0.054,0.128,0.11)*smoothstep(-0.32,1.0,beam)*smoothstep(-0.58,0.52,rise);
    let sunlit = mix(0.15,1.0,day);
    colour *= sunlit;
    var alpha = 1.0-0.58*clear;
    if (floor_<roof) {
        let light = caustic(q,F.waterline-floor_*rise,dot(F.sun,up));
        colour += vec3f(0.08,0.27,0.19)*light*clear*(1.0-smoothstep(8.0,21.0,depth));
        // A stone in front of the surface is still in air.
        alpha *= smoothstep(0.0,0.08,depth);
    } else {
        // Outside Snell's window the surface reflects the lake back
        // at the eye. Fade across the critical angle as ripples pass.
        let tilt = vec2f(sin(dot(q,vec2f(2.2,3.8))+1.3*t),cos(dot(q,vec2f(4.7,-1.7))-1.6*t))
                 + 0.35*sin(9.0*q.yx+1.9*t);
        let normal = normalize(up+0.036*(right*tilt.x+ahead*tilt.y));
        let cosine = clamp(dot(view,normal),0.0,1.0);
        let window = smoothstep(0.662,0.716,cosine);
        // The underside reflects soft water colour. It is not a bed
        // on which the same ripples can focus another bright pattern.
        var surface_light = sunlit*vec3f(0.025,0.32,0.36);
        if (window>0.0) {
            // The whole sky fits inside the window. Trace it on both
            // sides of the screen edge or clouds break along a rectangle.
            let out = refract(view,-normal,1.33333);
            let hit = view*roof;
            var above = shown(overhead(hit,out,up));
            let sun = pow(clamp(dot(F.sun,out),0.0,1.0),220.0);
            if (sun>0.001) {
                let left = cloud_light((hit-F.middle)*0.001,up,F.high+F.waterline*0.001,F.sun,dot(F.sun,up));
                above += sun*day*left*vec3f(1.0,0.92,0.67);
            }
            surface_light = mix(surface_light,above,window);
        }
        colour = mix(colour,surface_light,clear);
        alpha = smoothstep(-0.025,0.105,F.waterline);
    }
    return vec4f(colour,F.immersion*alpha);
}
