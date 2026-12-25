//! uses living tone animal flock migration goose
// WHY: a red kite banks in a thermal and steers with a forked tail.
// The wrist leads the outer feathers by part of a beat, then rests.
const PARTS = 66u;
@vertex
fn soar(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Animal {
    let k = v/6u;
    let s = select(-1.0,1.0,(k&1u)!=0u);
    let t = F.wind + 7.5*f32(i);
    let a = F.paths.w + 0.37*7.5*f32(i);
    let radial = F.bank_x*sin(a)+F.bank_z*cos(a);
    let rise = 24.0+2.6*f32(i)+1.4*sin(0.82*t);
    let base = F.valley-12.0*F.bank_x+20.0*F.bank_z+19.0*radial+rise*F.bank_up;
    let range = length(base);
    if (range > 236.0 || !in_view(F,base,1.12)) { return hidden_animal(); }
    let fade = (1.0-smoothstep(136.0,236.0,range))*smoothstep(0.04,0.22,range);
    let forward = normalize(F.bank_x*cos(a)-F.bank_z*sin(a)+0.163*cos(0.82*t)*F.bank_up);
    let roll = 0.29+0.12*sin(1.42*t);
    let right = normalize(cross(forward,F.bank_up-radial*roll));
    let up = cross(right,forward);
    let body = mat3x3f(right,up,forward);
    let umber = vec3f(0.16,0.061,0.024);
    let ink = vec3f(0.019,0.011,0.009);
    let russet = vec3f(0.58,0.155,0.035);
    var axes = body;
    var at = vec3f(0);
    var radii = vec3f(0.076,0.083,0.209);
    var tint = russet;
    var marking = 0u;
    switch k {
        case 0u: { marking = 3u; }
        case 1u: { at = vec3f(0,0.033,-0.05); radii = vec3f(0.083,0.066,0.196); tint = umber; }
        case 2u: { at = vec3f(0,0.025,0.191); radii = vec3f(0.061,0.066,0.097); tint = vec3f(0.51,0.469,0.401); marking = 19u; }
        case 3u: { at = vec3f(0,0.014,0.276); radii = vec3f(0.027,0.023,0.045); tint = vec3f(0.89,0.48,0.035); }
        case 4u,5u: { at = vec3f(s*0.049,0.039,0.236); radii = vec3f(0.014); tint = ink; marking = 8u; }
        case 6u: { at = vec3f(0,0.003,0.314); radii = vec3f(0.018,0.024,0.016); tint = ink; }
        case 7u: { at = vec3f(0,-0.036,-0.16); radii = vec3f(0.038,0.019,0.089); tint = ink; }
        case 62u,63u: { at = vec3f(s*0.045,0.04,0.222); radii = vec3f(0.016,0.015,0.035); tint = vec3f(0.68,0.35,0.049); }
        case 64u,65u: { at = vec3f(s*0.045,0.055,0.223); radii = vec3f(0.015,0.008,0.034); tint = umber; }
        default: {
            if (k < 16u) {
                let f = f32((k-8u)/2u)/3.0;
                let axis = normalize(-forward+right*(s*f*0.41+0.12*sin(t*2.7))-up*0.093);
                let edge = normalize(cross(up,axis));
                axes = mat3x3f(edge,cross(axis,edge),axis);
                at = vec3f(0,0,-0.101);
                radii = vec3f(0.043,0.012,0.132+0.071*f*f);
                at += transpose(body)*axis*radii.z;
                tint = russet*(0.6+0.38*f);
                marking = 20u;
            } else {
                let beat = 13.2*t;
                let flap = 0.57*smoothstep(0.59,0.95,sin(t*1.03));
                let lift = 0.143+flap*sin(beat);
                let arm = s*right*cos(lift)+up*sin(lift);
                let bend = -0.07+1.24*flap*sin(beat-0.71);
                let hand = s*right*cos(bend)+up*sin(bend);
                let wrist = arm*0.443+forward*0.074;
                if (k < 18u) {
                    axes = mat3x3f(arm,s*cross(arm,forward),forward);
                    at = transpose(body)*(arm*0.235);
                    radii = vec3f(0.298,0.047,0.153);
                    tint = umber;
                    marking = 2u;
                } else if (k>=42u) {
                    // The secondaries overlap the inner wing and bridge
                    // the wrist even at the bottom of the downstroke.
                    let f = f32((k-42u)/2u)/9.0;
                    let normal = s*cross(arm,forward);
                    let axis = normalize(-forward+arm*(0.18+0.22*f));
                    axes = mat3x3f(axis,normal,cross(axis,normal));
                    at = transpose(body)*(arm*(0.083+f*0.35)-forward*(0.11-0.042*f)-normal*0.006);
                    radii = vec3f(0.156+0.014*sin(f*3.141593),0.018,0.041);
                    tint = mix(umber,russet,0.51-0.29*f);
                    marking = 20u;
                } else {
                    let f = f32((k-18u)/2u)/11.0;
                    let tip = hand*(0.105+0.434*sin(1.87*f))-forward*(0.302-0.417*f*f);
                    let axis = normalize(tip);
                    let normal = s*cross(hand,forward);
                    axes = mat3x3f(axis,normal,cross(axis,normal));
                    at = transpose(body)*(wrist+0.44*tip-arm*(0.25*(1.0-f)));
                    radii = vec3f(0.57*length(tip),0.015,0.045-0.024*f);
                    tint = mix(umber,ink,smoothstep(0.26,0.59,f));
                    marking = 9u;
                }
            }
        }
    }
    var offset = body*at;
    if ((k>=2u && k<=6u) || k>=62u) {
        let gaze = 0.39*sin(1.64*t);
        let dip = 0.154+0.214*sin(0.91*t);
        let across = right*cos(gaze)-forward*sin(gaze);
        let view = forward*cos(gaze)+right*sin(gaze);
        axes = mat3x3f(across,up*cos(dip)+view*sin(dip),view*cos(dip)-up*sin(dip));
        let pivot = vec3f(0,0.018,0.145);
        offset = body*pivot+axes*(at-pivot);
    }
    return animal(v,base+offset,axes,radii,vec4f(tint,fade),marking,false);
}
