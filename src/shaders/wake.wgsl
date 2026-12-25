// WHY: a stem lies down along the line of passage and rises slowly after the eye has gone.
// Check a capsule below the eye, so walking beside a cliff never pushes plants on top of it.
fn brushed(p: vec3f, up: vec3f, width: f32) -> vec4f {
    if (F.wake <= 0.0 || length(p) > 12.0) { return vec4f(0); }
    let track = array<vec4f, 7>(F.foot0, F.foot1, F.foot2, F.foot3, F.foot4, F.foot5, F.foot6);
    var a = vec4f(0.0);
    var best = vec4f(0);
    for (var k = 0u; k < 7u; k++) {
        let b = track[k];
        let dv = b.xyz - a.xyz;
        let side = dv - up * dot(up, dv);
        let t = clamp(dot(p - a.xyz, side) / max(dot(side, side), 0.00001), 0.0, 1.0);
        let at = mix(a, b, t);
        let delta = p - at.xyz;
        let h = dot(delta, up);
        let away = delta - up * h;
        let d = length(away);
        let push = (1.0 - smoothstep(0.08, width, d)) * (1.0 - smoothstep(1.82, 2.45, abs(h + 0.15)))
            * (1.0 - smoothstep(0.02, 1.2, at.w)) * F.wake;
        if (push > best.w) {
            let dir = away - 0.19 * side / max(0.01, length(side));
            best = vec4f(dir / max(0.02, length(dir)), min(push, 1.0));
        }
        a = b;
    }
    return best;
}
