// WHY: water and rock lie under the same clouds. The air up to the clouds has already been counted on both rays. Only the part behind them gives way.
fn veil(at: vec2f, away: f32) -> vec4f {
    if (F.clouds <= 0.0 || (F.terrain==0u && away < BASE - F.high)) { return vec4f(0); }
    let uv = (at - F.shift) / vec2f(F.width, F.height);
    let cloud = textureSampleLevel(banks, level_, uv, 0, 0.0);
    if (away >= 1e8) { return cloud; }
    if (cloud.a <= 0.0001) { return vec4f(0); }
    // A ground splat can span tens of kilometres in orbit. Its centre
    // may be nearer than the cloud over the pixel, even on a level plain.
    // Once a footprint spans the bank, blend to the outer shell in front.
    let width = max(F.high - TOP,0.0) * F.height / (F.focal * f32(textureDimensions(banks).y));
    let outer = select(0.,smoothstep(0.35, THICK, width),F.terrain==0u);
    if (outer == 1.0) { return cloud; }
    if (F.terrain == 0u) {
        let cut = on_rock(uv,away,banks,distance_);
        if (cut.depth >= 0.0) { return mix(cut.light,cloud,outer); }
    }
    // A ray filled by gap closing can lack a ground sample. Use the
    // same test as for a distant sheet or another world's atmosphere.
    let depth = textureSampleLevel(distance_, level_, uv, 0.0).r / cloud.a;
    let edge = min(0.5 * depth, 0.35);
    let before = mix(smoothstep(depth - edge, depth + edge, away), 1.0, outer);
    return cloud * before;
}

fn cloudy(light: vec3f, at: vec2f, away: f32) -> vec3f {
    let cloud = veil(at,away);
    return light * (1.0 - cloud.a) + cloud.rgb;
}

fn hazy(light: vec3f, uv: vec2f, away: f32) -> vec3f {
    let s = sqrt(clamp((away - F.haze_near) / (F.haze_far - F.haze_near), 0.0, 1.0)) * 32.0;
    let w = vec3f(uv, (max(s, 1.0) - 0.5) / 32.0);
    let first = min(s, 1.0);
    return light * mix(vec3f(1.0), textureSampleLevel(left_, level_, w, 0.0).rgb, first) + textureSampleLevel(added, level_, w, 0.0).rgb * first;
}
