// WHY: close to Mars the water has to meet the actual splats. Subtract
// the eye's height first, even for a wave only centimetres above the lens.
fn lake_height(rel: vec3f, up: vec3f) -> f32 {
    let r = F.body_radius+F.terra.y;
    return F.terra.y+(2.0*r*dot(rel,up)+dot(rel,rel))/(r+length(rel-F.middle));
}

fn mars_shore(rel: vec3f, up: vec3f, normal: vec3f, cell: f32, stone: vec3f, rough: f32) -> vec3f {
    let p = catchment(surface_frame(F.spin)*up);
    let at = tile_at(rel);
    let drift = weathered(at/512.0,cell/512.0);
    let moss = grain_band(at/64.0,cell/64.0);
    let tuft = grain_band(at/2.0+moss.bgr*0.24,cell/2.0);
    let leaf = grain_band(at*4.0+tuft.bgr*0.31,cell*4.0);
    let grain = saturate(dot(vec4f(drift.r,moss.g,tuft.g,leaf.g)-0.5,vec4f(0.46,0.64,0.47,0.33))+0.5);
    let h = lake_height(rel,normalize(-F.middle));
    let patches = bank_soil(rough)*smoothstep(0.14,0.48,grain)*smoothstep(0.56,0.98,dot(up,normal));
    let soil = living_soil(up,vec4f(h,p.yzw),stone,grain,patches);
    let wet = liquid(up,p)*(1.0-smoothstep(0.0,1.3,h-lake_level(p)));
    return soil*(1.0-wet*0.43);
}

// Correct the mirror ray twice against the splats already on screen.
// The shaded picture is still being written, so take the opposite
// bank's material and normal directly from the winning splat.
fn opposite_bank(point: vec3f, ray: vec3f, up: vec3f, sky_: vec3f) -> vec3f {
    let along = dot(ray,F.ahead);
    let weight = F.reflection*smoothstep(0.03,0.26,along)*(1.0-smoothstep(0.45,0.75,dot(up,ray)))
        *(1.0-smoothstep(1200.0,5600.0,length(point)));
    if (weight<=0.0) { return sky_; }
    let extent = vec2f(F.width,F.height);
    var at = point+ray*6400.0;
    var edge = 0.0;
    var hit = vec2u(0);
    for (var k=0u; k<3u; k++) {
        let px = axis_of(F)+vec2f(dot(at,F.right),-dot(at,F.up))*F.focal/max(F.near,dot(at,F.ahead));
        let uv = px/extent;
        // Continue a cliff to the side of the picture. Let it give
        // way to the sky once the mirror ray leaves the screen.
        let past = max(max(-uv.x,uv.x-1.0),uv.y-1.0);
        edge = smoothstep(0.0,0.04,uv.y)*(1.0-smoothstep(0.0,0.06,past));
        if (edge<=0.0) { return sky_; }
        let q = vec2u(clamp(px,vec2f(0),extent-1.0));
        hit = seen[q.y*u32(F.width)+q.x];
        if (hit.y==0u) { return sky_; }
        let d = (1.0/bitcast<f32>(hit.y)-dot(point,F.ahead))/along;
        if (d<0.0) { return sky_; }
        at = point+ray*d;
    }
    let words = look[hit.x];
    let normal = unpack_normal(words.x);
    let dry = unpack_colour(words.y);
    let n = normalize(at-F.middle);
    let basin = catchment(surface_frame(F.spin)*n);
    let h = lake_height(at,up);
    let bank = living_soil(n,vec4f(h,basin.yzw),dry,0.5,bank_soil(unpack_rough(words.x,1.0)));
    let day = smoothstep(-0.15,0.35,dot(n,F.sun));
    let light = bank*(0.01+day*(0.14+0.82*max(dot(normal,F.sun),0.0)));
    let clear = exp(-0.00015*length(at)*F.haze);
    return mix(sky_,light,weight*edge*clear*smoothstep(-1.0,0.0,h-lake_level(basin)));
}

fn lake_view(view: vec3f, distance_: f32, ground: vec3f) -> vec4f {
    let up = normalize(-F.middle);
    let reach = min(distance_,300000.0);
    let basis = surface_frame(F.spin);
    let here = catchment(basis*up);
    let h = F.terra.y-lake_level(here);
    let submerged = h < 0.0 && liquid(up,here) > 0.0;
    let day = smoothstep(-0.15,0.84,dot(up,F.sun));
    let dry = vec4f(ground,0);
    let r = F.body_radius+F.terra.y;
    let b = dot(view,up)*r;
    if (submerged) {
        let c = h*(2.0*r-h);
        let path = min(distance_,-b+sqrt(b*b-c));
        let water = mix(vec3f(0.002,0.035,0.076),vec3f(0.008,0.24,0.245),
            exp(0.025*h))*(0.055+day)*(0.65+0.35*dot(view,up));
        return vec4f(mix(ground,water,(1.0-exp(-0.094*path/F.clarity))*liquid(up,here)),0);
    }
    if (b >= 0.0) { return dry; }
    // A lake's level varies across the globe. Project to its surface,
    // then correct the estimate at the crossing for long slant rays.
    var p = catchment(basis*normalize(view*min(reach,h/max(0.004,-b/r))-F.middle));
    var t = 0.0;
    var n = up;
    for (var k = 0u; k<2u; k++) {
        let height = F.terra.y-lake_level(p);
        let c = height*(2.0*r-height);
        if (b*b < c || height < 0.0) { return dry; }
        t = c/max(0.001,-b+sqrt(b*b-c));
        n = normalize(view*t-F.middle);
        p = catchment(basis*n);
    }
    let depth = distance_-t;
    let cover = liquid(n,p)*smoothstep(0.0,0.11+0.45*t/F.focal,depth);
    if (cover <= 0.0 || t <= F.near) { return dry; }
    let at = tile_at(view*t);
    let span = t/(F.focal*max(0.18,-dot(view,n)));
    let a = grain_band(at/256.0+vec3f(0.002,0.001,0.0)*F.wind,span/256.0);
    let wave = grain_band(at/32.0+0.14*a.gbr-vec3f(0.006,0.0,0.009)*F.wind,span/32.0);
    let ripple = normalize(n+0.078*(wave.gbr-0.5)+0.064*(a.bgr-0.5));
    let reflected = reflect(view,ripple);
    let shine = pow(clamp(dot(reflected,F.sun),0.0,1.0),460.0);
    let fresnel = 0.03+0.89*pow(clamp(1.0+dot(view,ripple),0.0,1.0),4.6);
    let mirror = opposite_bank(view*t,reflected,up,dust_light(n,reflected));
    // Fine red sediment settles as the shallows clear. Attenuate red
    // light from the bed faster than blue as the ray gets longer.
    let path = depth/F.clarity;
    let silt = 1.0-smoothstep(-0.024,0.25,F.terra.x-p.z);
    let shore = mix(vec3f(0.009,0.075,0.086),vec3f(0.073,0.067,0.046),silt);
    let body = mix(shore,vec3f(0.003,0.027,0.055),smoothstep(1.0,43.0,path));
    let through_ = exp(-path*vec3f(0.41,0.22,0.19));
    let below = mix(body*(0.045+day),ground,through_);
    let water = mix(below,mirror,fresnel)+vec3f(1.8,1.45,1.1)*shine*day;
    let mist = 1.0-exp(-F.haze*min(t,45000.0)*0.000087*exp(-0.085*F.high));
    let lit_ = mix(water,dust_light(n,view),mist);
    return vec4f(mix(ground,lit_,cover),t);
}
