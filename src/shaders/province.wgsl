// WHY: bright ejecta, old basalt, iron and fresh ice collect in different
// parts of a world. Keep the same colour ratios on the map and on foot.
fn deposit(id: u32, n: vec3f, colour: vec3f) -> vec3f {
    let r = region_at(id,n);
    var plain = vec3f(0.58,0.53,0.51);
    var upland = vec3f(1.21,1.15,1.05);
    var seam = vec3f(0.72,0.85,1.03);
    var cap = vec3f(1.25,1.31,1.46);
    if (id == 1u) {
        plain = vec3f(0.36,0.38,0.46);
        upland = vec3f(1.39,1.13,0.91);
        seam = vec3f(1.32,1.55,1.84);
    } else if (id == 2u || id == 12u) {
        plain = vec3f(0.24,0.115,0.095);
        upland = vec3f(1.14,1.07,0.74);
        seam = vec3f(1.38,0.24,0.08);
        cap = vec3f(1.18,1.41,0.97);
    } else if (id == 4u) {
        plain = vec3f(1.39,1.33,1.14);
        upland = vec3f(0.38,0.47,0.81);
        seam = vec3f(1.14,0.65,0.32);
        cap = vec3f(0.85,1.03,1.22);
    } else if (id == 21u) {
        plain = vec3f(0.16,0.25,0.38);
        upland = vec3f(1.30,1.06,0.62);
        seam = vec3f(0.35,0.51,0.68);
        cap = vec3f(0.31,0.58,0.98);
    } else if (id >= 13u && id != 15u && id != 22u) {
        plain = vec3f(0.21,0.54,0.82);
        upland = vec3f(1.12,1.04,0.94);
        seam = select(vec3f(0.12,0.37,0.61),vec3f(0.73,0.24,0.09),id == 13u);
        cap = vec3f(1.14,1.21,1.28);
    }
    var mineral = mix(upland,plain,r.basin);
    mineral = mix(mineral,seam,0.79*r.fault);
    mineral = mix(mineral,cap,r.frost);
    var bed = colour*mineral;
    if (id == 4u) {
        // Dust streaks show through the high ice, even on steep faces.
        let ice = vec3f(0.53,0.66,0.78)*(0.62+min(colour.r,0.61));
        // The exposed edge retreats first. Keep the same sheltered
        // tongues of ice as the cap shrinks towards the pole.
        let thaw = smoothstep(0.025,0.54,F.terra.x);
        let core = smoothstep(0.87,1.0,abs(n.y)+0.038*(r.basin-0.5));
        let cap_ = r.frost*mix(1.0,core,smoothstep(0.0,0.63+0.37*r.frost,thaw));
        bed = mix(bed,ice,0.94*cap_);
    }
    return mix(colour,bed,F.biomes);
}

// Give each giant its own latitudes of fast and slow air. The two
// scales can meet in a long quiet belt or a run of thin, sharp jets.
fn current_at(id: u32, lat: f32, scale: f32) -> f32 {
    let v = (lat+1.0)*scale;
    let i = u32(floor(v+4.0)) + id*719u + u32(scale*31.0);
    return mix(unit(hash(i)),unit(hash(i+1u)),smoothstep(0.0,1.0,fract(v)))-0.5;
}

fn jet(id: u32, latitude: f32, colour: vec3f) -> vec3f {
    let lat = abs(latitude);
    let belt = smoothstep(-0.32,0.32,current_at(id,latitude,9.3)+0.42*current_at(id,latitude,23.7));
    var low = vec3f(1.09,0.59,0.35);
    var high = vec3f(1.12,1.22,1.27);
    var pole = vec3f(0.39,0.62,0.93);
    if (id == 6u) {
        low = vec3f(1.07,0.80,0.62);
        high = vec3f(1.08,1.10,1.18);
        // The rim of Saturn's northern jet already has a precise blue
        // and gold boundary. Keep the cooler tint on the southern cap.
        pole = mix(vec3f(0.49,0.91,1.05),vec3f(1.0),smoothstep(0.73,0.90,latitude)*F.hexagon);
    } else if (id == 7u) {
        low = vec3f(0.57,0.93,0.98);
        high = vec3f(0.82,1.03,0.98);
        pole = vec3f(1.92,1.27,1.08);
    } else if (id == 8u) {
        low = vec3f(0.45,0.56,0.84);
        high = vec3f(0.94,1.26,1.28);
        pole = vec3f(0.51,0.38,0.73);
    }
    let tint = mix(mix(low,high,belt),pole,smoothstep(0.67,0.96,lat));
    return colour * mix(vec3f(1),tint,F.biomes);
}
