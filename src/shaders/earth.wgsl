// WHY: from the moon the home planet takes the place of the moon in the sky.
fn home_sky(view: vec3f) -> vec3f {
    let sunlight = length(view - F.disc_sun);
    let sun = (1.0-smoothstep(850.0,1200.0,F.high))*SUN_POWER * (1.0 - smoothstep(0.004, 0.005, sunlight) + 0.12 * exp(-sunlight * 76.0));
    let stars = 2.7 * starlight(view, -1.0);
    let half_ = sin(F.moon_radius);
    let proj = dot(view, F.moon);
    let xy = (view - F.moon * proj) / half_;
    let r = length(xy);
    if (proj <= 0.0 || r > 1.15 || F.earthlight == 0.0) { return stars + sun; }
    let facing = sqrt(max(0.0, 1.0 - r*r));
    let n = normalize(xy * proj - F.moon * (r*r * half_) - view * facing);
    let mu = dot(n, F.other_sun);
    let aa = 0.68 / (F.focal * half_);
    let edge = limb(3u,mu,r-1.0,aa);
    if (r > 1.0 + aa) { return stars + sun + edge * F.earthlight; }
    let planet = world(3u,n,F.other_sun,axis(3u,F.other_sun),mu,facing,F.other_spin,-view,aa,0.0);
    return mix(planet * F.earthlight, stars + sun, smoothstep(1.0 - aa, 1.0 + aa, r)) + edge * F.earthlight;
}
