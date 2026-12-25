// WHY: in low flight a single weather front can cover the screen. Resolve
// smaller clouds inside it as they come into view. Their shadows fall away
// from the sun in the same rotating coordinates as the clouds themselves.
fn detail_at(q: vec3f, width: f32) -> vec4f {
    return textureSampleLevel(mist,repeat_,q,log2(max(1.0,128.0*width)));
}

fn low_flight(id: u32, q: vec3f, light: vec3f, width: f32, base: vec3f) -> vec3f {
    // On bare rock these billows made a second set of dark patches,
    // unrelated to the relief seen through the handover from space.
    if (bare_rock(id)) { return base; }
    let share = 1.0-smoothstep(0.00034,0.00185,width);
    if (share <= 0.0) { return base; }
    let gas = (id >= 5u && id <= 8u) || id == 2u || id == 21u;
    let twist = detail_at(q*9.3,width*9.3);
    let at = q + 0.0062*(twist.gbr-0.5);
    let swirl = detail_at(at*38.0,width*44.0);
    let bend = at + 0.0014*(swirl.bgr-0.5);
    let bank = detail_at(bend*115.0,width*152.0);
    let cloud = detail_at(bend*398.0,width*535.0);
    let comb = detail_at(bend*1240.0,width*1490.0);
    let close = 1.0-smoothstep(0.00005,0.00038,width);
    let texture_ = 0.63*(bank.g-0.5)+0.48*(cloud.a-0.5)+0.46*close*(comb.g-0.5);
    var result = base;
    if (gas) {
        let mass = 0.72*swirl.g+0.38*twist.g+texture_;
        let top = smoothstep(0.43,0.74,mass);
        let direction = light-q*dot(light,q);
        let shadow = detail_at((bend+0.00033*direction)*115.0,width*152.0);
        let bump = clamp(1.48*(bank.g-shadow.g) + 0.53*(cloud.b-0.54),-0.4,0.4);
        let high = max(0.0, dot(light,q));
        let polar = select(0.0, smoothstep(0.82,0.955,q.y), id == 6u);
        let shade = mix(mix(0.42,1.31,top) + bump, 0.95 + 0.35*texture_ + 0.37*bump, polar);
        let sun = mix(vec3f(1,0.83,0.64),vec3f(0.68,0.84,1), select(0.0,1.0,id==7u||id==8u));
        result = base*max(0.21,shade) + sun * high * top*top * (0.33-0.29*polar);
    } else {
        let slope = clamp(1.8*texture_+0.54*(swirl.b-0.5),-0.61,0.72);
        let lines = abs(bank.r-0.5+0.12*(cloud.g-0.5));
        let seam = 1.0-smoothstep(0.003,0.031,lines);
        result = base*(1.0+slope);
        if (id == 13u || id == 17u) { result *= 1.0 - vec3f(0.33,0.67,0.78)*seam; }
    }
    return mix(base,result,share);
}
