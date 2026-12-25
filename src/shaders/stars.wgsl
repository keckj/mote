// WHY: scatter stars over directions, so there is no seam at a pole and no star follows the camera. The
// night sky turns with the hour, behind the air and the clouds. A sparse bright layer sits over a dusty band.

fn stars_in(d: vec3f, scale: f32, keep: f32) -> vec3f {
    let v = d * scale;
    let c = vec3u(vec3i(floor(v)));
    let seed_ = hash2(hash2(c.x, c.y), c.z);
    if (unit(seed_) > keep) { return vec3f(0.0); }
    let h = hash(seed_);
    let centre = 0.19 + unpack4x8unorm(h).xyz * 0.62;
    let off = (fract(v) - centre) * (F.focal / scale);
    let r2 = dot(off, off);
    let bright = pow(unit(hash(h)), 6.0);
    let star = exp(-r2 / (0.7 + bright * 1.1)) + bright * 0.05 * exp(-r2 / 8.0);
    return mix(vec3f(0.58, 0.74, 1.0), vec3f(1.0, 0.80, 0.55), unit(hash(h + 1u))) * star * (0.007 + bright * 0.070);
}

fn starlight(view: vec3f, mu: f32) -> vec3f {
    let show = max(smoothstep(18.0, 100.0, F.high), 1.0 - smoothstep(-0.15, -0.02, mu));
    if (show == 0.0 || F.stars <= 0.0) { return vec3f(0.0); }
    let span = length(F.sky_axis.xz);
    let axis = select(vec2f(1,0),F.sky_axis.xz / max(span,1e-5),span>1e-5);
    let d = vec3f(dot(view.xz, axis), view.y, dot(view.xz, vec2f(-axis.y, axis.x)));
    let lane = dot(d, normalize(vec3f(-0.4, 0.85, 0.38)));
    let dust = vapour(d * 0.85).g + 0.48 * vapour(d * 3.0).g + 0.25 * vapour(d * 8.0).g - 0.7;
    let belt = exp(-15.0 * lane * lane);
    let glow = vec3f(0.0038, 0.0040, 0.0058) * belt * max(dust, 0.0);
    return F.stars * show * (glow + stars_in(d, 52.0, 0.15) + 0.35 * stars_in(d, 137.0, 0.025 + 0.085 * belt));
}
