//! uses living event
// WHY: each bird follows a stored path between one bank and two.
// A turn travels along the flock. Nearby silhouettes beat both wings.
@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let path = ends(i);
    let a = dice(i+1082u);
    let phase = S.cycle*TAU;
    let wave = phase-.57*path[0].x;
    let t = smoothstep(-.86,.86,-cos(wave));
    let p = mix(path[0],path[1],t);
    let j = sin(6.*p.x+phase*2.+3.*p.z);
    let q = whirl(p.yz,.36*sin(phase+p.x*2.)+.5*j);
    var at = vec3f(p.x+.16*sin(phase)+.113*q.y,q.x+.053*j+.071*sin(phase*3.+3.*p.x+p.z*3.),q.y);
    // A forward sweep of the same flock comes close enough for the
    // motion of the individual primaries to separate from the cloud.
    if ((i&511u)==0u) {
        let gap = .041+.16*a.w*a.w;
        let x = .28*sin(phase-1.82)+.16*p.x+.047*(a.y-.5);
        let y = .37*gap+.071*q.x+.017*j;
        at = vec3f(x,y-.72,gap-1.51);
    }
    let turn_ = 0.59*cos(6.*p.x+phase*2.+3.*p.z);
    let beat = sin(phase*(124.+floor(26.*a.w))+TAU*a.y);
    let size = .00135+.00052*a.z;
    let colour = vec3f(.036,.028,.05)+.045*a.y;
    return ellipse(v,at,size*vec2f(1,.63),turn(turn_+.33*a.x),vec4f(colour,1),vec2f(beat,shown_focal()*size*S.scale/max(.01,dot(there(at),F.ahead))));
}

@fragment
fn shine(s: Flake) -> @location(0) vec4f {
    if (behind_ground(s.at)) { discard; }
    let q = vec2f(abs(s.uv.x),s.uv.y);
    let wing = q.y-(.14-.73*q.x)*s.kind.x-.21*sin(q.x*4.8);
    let feather = 1.-smoothstep(.0,.32-.30*q.x,abs(wing));
    let body = exp(-24.*q.x*q.x-4.*q.y*q.y);
    let mass = mix(exp(-2.2*dot(q,q)),max(body,feather),smoothstep(1.,4.,s.kind.y));
    return s.ink*mass;
}
