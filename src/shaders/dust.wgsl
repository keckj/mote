// WHY: the bare worlds have no terrestrial air charts. Mars has a thin veil
// of pink dust and a cool sunset. On Venus the light comes through deep cloud.
fn dust_light(up: vec3f, view: vec3f) -> vec3f {
    let gold = (F.terrain == 2u || F.terrain == 21u);
    let height = max(0.0,dot(up,view));
    let horizon = select(vec3f(0.46,0.22,0.149),vec3f(0.67,0.38,0.092),gold);
    let above = select(vec3f(0.079,0.044,0.045),vec3f(0.27,0.093,0.015),gold);
    var gas = mix(above,horizon,exp(-height * select(4.0,2.4,gold)));
    if (gold && height > 0.0) {
        let q = view / (0.32 + height) + up*0.004*F.wind;
        let cloud = vapour(q*0.46);
        let streak = vapour(q*1.6 + 0.22*cloud.gba);
        gas *= 1.0 + smoothstep(0.0,0.42,height) * (cloud.g + 0.54*streak.g - 0.77);
    }
    if (F.terrain == 4u && F.terra.x > 0.0) {
        let air = martian_air();
        let cloud = vapour(view/(0.41+height)+up*0.002*F.wind);
        let cirrus = vapour(view*2.7+0.24*cloud.bgr);
        let cover = smoothstep(0.81,1.12,cloud.g+cirrus.g*0.38)*smoothstep(0.0,0.32,height);
        let blue = mix(vec3f(0.024,0.099,0.236),vec3f(0.20,0.31,0.41),exp(-4.5*height));
        gas = mix(gas,mix(blue,vec3f(0.91,0.94,1.0),cover*min(1.0,2.1*F.cloud_cover)),air);
    }
    let light = smoothstep(-0.25,0.6,dot(F.sun,up));
    let ring = length(view-F.sun);
    let glare = select(vec3f(0.32,0.48,0.75),vec3f(0.91,0.54,0.23),gold);
    return gas * (0.009 + 0.94*light) + glare * exp(-ring * select(9.0,2.4,gold)) * light;
}

fn bare_sky(view: vec3f, stars: vec3f) -> vec3f {
    let gap = length(view-F.disc_sun);

    let scale = select(0.004,0.012,F.terrain == 1u);
    let disc = select(vec3f(0),SUN_POWER * (1.0 - smoothstep(scale*0.9,scale*1.1,gap) + 0.065 * exp(-gap*42.0)),F.terrain < 5u)
        * (1.0-smoothstep(850.0,1200.0,F.high));
    if (F.terrain == 31u) {
        let rise = max(0.0,dot(normalize(-F.middle),view));
        let near = exp(-F.high*0.011);
        let plume = vapour(view*2.7 + F.wind*0.012);
        let glow = exp(-rise*(7.8-3.1*plume.g));
        return stars*(1.0-0.95*near) + vec3f(0.69,0.058,0.002)*near*(glow+0.016);
    }
    if (F.terrain >= 5u && F.terrain <= 8u) {
        let up = normalize(-F.middle);
        let day = smoothstep(-0.19,0.56,dot(up,F.sun));
        let cover = exp(-F.high * 0.023);
        let sky = upper_banks(up,view)*(0.012+day*0.72);
        return mix(stars,sky,cover) + exp(-gap*13.0)*vec3f(0.9,0.66,0.41)*cover;
    }
    if (F.terrain != 2u && F.terrain != 4u && F.terrain != 21u) { return stars+disc; }
    let air = exp(-F.high * select(0.11,0.023,(F.terrain == 2u || F.terrain == 21u)));
    let veil = select(0.0,0.98,(F.terrain == 2u || F.terrain == 21u));
    return mix(stars,dust_light(normalize(-F.middle),view),air) + disc * (1.0-air*veil);
}

fn in_dust(rel: vec3f, colour: vec3f, n: vec3f, rough: f32, view: vec3f, open: f32) -> vec3f {
    let gold = (F.terrain == 2u || F.terrain == 21u);
    let up = normalize(rel-F.middle);
    let day = smoothstep(-0.18,0.22,dot(up,F.sun));
    let haze = dust_light(up,view);
    var bounce = select(vec3f(0.205,0.133,0.115),vec3f(0.68,0.37,0.13),gold);
    if (F.terrain == 4u) { bounce = mix(bounce,vec3f(0.16,0.235,0.33),martian_air()); }
    let light = lit_by(colour, n, rough, view, SUN_POWER * open * select(0.86,0.38,gold),
        bounce * (0.016 + day * (0.58+0.42*max(dot(up,n),0.0))), vec3f(0));
    let path = min(length(rel),32000.0) * exp(-F.high * select(0.12,0.04,gold));
    let clear = select(1.0,1.0-0.62*martian_air(),F.terrain==4u);
    let thick = path*clear*select(.00024,.00092,gold);
    // Keep a foreground of real terrain under the cloud deck. Integrate
    // the lower haze over a shorter scale height, with less on steep
    // rays. The rest of the extinction is in the resolved banks.
    let slope = max(.13,abs(dot(up,view)));
    let distance_ = length(rel)*.001;
    let column = (1.-exp(-distance_*slope*.22))/slope;
    let thin = column*clear*select(.28,.61,gold)*exp(-F.high*select(.077,.037,gold));
    let optical = mix(thick,thin,F.atmosphere);
    let tint = mix(haze,haze*select(vec3f(.58,.65,.71),vec3f(.36,.34,.45),gold),F.atmosphere);
    return mix(light,tint,1.-exp(-F.haze*optical));
}
