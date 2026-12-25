//! uses living event aerosol
// WHY: each whole animal moves along a stored path between two currents. Draw the
// translucent bell, radial canals and trailing arms in its moving frame.
@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let j = i>>11u;
    let piece = i&2047u;
    let pair = ends(j);
    let seed_ = dice(j+433u);
    let phase = S.cycle*TAU;
    let course = mix(pair[0],pair[1],.5-.5*cos(phase));
    let beat = phase*(8.+floor(5.*seed_.z))+TAU*seed_.x;
    let pulse = .5+.5*cos(beat);
    let flow = phase+3.*seed_.y;
    let centre = course*vec3f(1.37,.68,1.08)+vec3f(.061*sin(flow),.043*sin(beat-1.)+.1*cos(flow),.03*cos(flow));
    let size = .022+.056*seed_.y*seed_.y;
    let reach = .75+.27*pulse;
    let cyan = vec3f(.086,.79,1);
    let tint = mix(cyan,vec3f(.99,.33,.74),smoothstep(.59,.86,seed_.w));
    let pearl = mix(tint,vec3f(.89,1,1),.59);
    let light = .75+.16*cos(beat)+.28*sin(phase*3.+course.x*4.);
    var p: vec3f;
    var ink: vec3f;
    var width: f32;
    if (piece<1024u) {
        let rib = piece>=768u;
        let h = select(f32(piece)/768.,f32(piece&31u)/32.,rib);
        let angle = select(f32(piece)*2.39996323,TAU*f32((piece>>5u)&7u)/8.,rib);
        let bell = sqrt(max(.0,1.-h*h));
        let r = reach*bell*(1.+.037*cos(12.*angle));
        let q = turn(angle)*r;
        p = vec3f(q.x,h*(1.15-.39*pulse)+.052*cos(12.*angle)*bell,q.y);
        ink = select(tint*.063,pearl*.23,rib);
        width = select(.22,.094,rib);
    } else if (piece<1280u) {
        let angle = TAU*f32(piece-1024u)/256.;
        let q = turn(angle)*reach*(1.+.037*cos(12.*angle));
        p = vec3f(q.x,.052*cos(12.*angle),q.y);
        ink = pearl*.26;
        width = .117;
    } else {
        let arm = (piece-1280u)>>6u;
        let t = f32(piece&63u)/64.;
        let angle = TAU*f32(arm)/12.;
        let core = arm%3u==0u;
        let curl = sin(beat-6.*t+angle);
        let q = turn(angle+.42*t*curl)*mix(reach,.34,t)*select(.86,.43,core);
        let drift = t*(.5*sin(flow)+.28*sin(7.*t-beat));
        let length_ = 1.57+1.12*unit(hash(j*31u+arm));
        p = vec3f(q.x+drift,-t*length_,q.y+.22*t*curl);
        ink = mix(tint,pearl,.36+.34*sin(9.*t-beat))*(1.-t)*select(.23,.41,core);
        width = select(.068,.14,core)*(1.-.49*t);
    }
    let tilt = .32*sin(flow+1.3);
    let at = centre+size*vec3f(whirl(p.xy,tilt),p.z);
    let depth = length(there(at));
    return spark(v,at,size*width,ink*(light*.74)*exp(-depth*.069));
}
