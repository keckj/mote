// WHY: the bodies share one volume of noise. Read it on the rotating surface
// for stone, along parallels for gas, and out along the radii of Saturn's rings.

fn halo(id: u32) -> vec3f {
    switch id {
        case 2u: { return vec3f(0.44,0.23,0.068); }
        case 3u: { return vec3f(0.032,0.19,0.49); }
        case 4u: { return mix(vec3f(0.11,0.048,0.029),vec3f(0.045,0.125,0.254),martian_air()); }
        case 5u,6u: { return vec3f(0.046,0.034,0.018); }
        case 21u: { return vec3f(0.28,0.13,0.029); }
        case 7u,8u: { return vec3f(0.015,0.087,0.22); }
        default: { return vec3f(0.0); }
    }
}

// The same thin atmosphere belongs to the limb seen on the map,
// through another world's sky and from the planet's own orbit.
fn limb(id: u32, mu: f32, gap: f32, aa: f32) -> vec3f {
    return halo(id) * (0.04 + 0.96 * smoothstep(-0.23,0.54,mu))
        * exp(-abs(gap)*min(82.0,1.9/aa));
}

fn axis(id: u32, sun: vec3f) -> vec3f {
    let tilt = array(0.0, 0.02, 0.05, 0.41, 0.44, -0.07, 0.47, 1.70, 0.49, 0.1);
    let a = tilt[min(id, 9u)];
    let side = vec3f(sun.z, 0.0, -sun.x);
    return normalize(vec3f(0,cos(a),0) + (0.925 * side + 0.38 * sun) * sin(a));
}

fn storm(q: vec3f, id: u32, width: f32) -> vec3f {
    let drift = unpack4x8unorm(hash(id)).xyz;
    let vortex = detail_at(q*1.23+drift,width*1.23);
    let swirls = detail_at(q*3.2 + 0.18*vortex.gba,width*3.6);
    let centre = vec3f(0.0, -0.308, 0.952);
    let oval = length((q - centre) * vec3f(4.6,9.3,4.0));
    let arc = 1.0 - smoothstep(0.8, 2.13, oval);
    // Bend the currents around the storm. Stretch the finest cloud
    // eastwards and let its curls break up the edges of the belts.
    let bend = select(0.0,0.60*arc*(q.y-centre.y),id == 5u || id == 8u);
    let y = q.y - bend + 0.081*(vortex.g-0.5) + 0.029*(swirls.g-0.5);
    let v = detail_at(vec3f(q.x*0.66,y*4.6,q.z*0.66) + drift + 0.057*swirls.gba,width*3.0);
    let fine = detail_at(vec3f(q.x,y*15.0,q.z) + 0.09*v.gba,width*8.0);
    let jets = 0.53*current_at(id,y,7.8)+0.30*current_at(id,y,19.1)
        + 0.16*current_at(id,y,46.6)*(1.0-smoothstep(0.005,0.026,width));
    var stripe = 0.53 + jets + 0.82*(v.g-0.5)+0.48*(fine.g-0.5);
    if (id == 5u) {
        let belt = abs(y-select(-0.215,0.174,y>0.0));
        stripe += 0.16 - 0.39*(1.0-smoothstep(0.045,0.129,belt));
        let rust = mix(vec3f(0.18,0.049,0.015), vec3f(0.57,0.29,0.13),smoothstep(0.0,0.48,stripe));
        var col = mix(rust, vec3f(0.94,0.85,0.70), smoothstep(0.36,0.74,stripe));
        col = mix(col, vec3f(0.15,0.16,0.18), smoothstep(0.71,0.995,abs(y))*0.84);
        let radius = oval + 0.23*(swirls.g - 0.5);
        let turn = 4.1*arc/(0.31+oval*oval);
        let point = (q.xy-centre.xy)*vec2f(4.6,9.3);
        let curl = point*cos(turn)+vec2f(-point.y,point.x)*sin(turn);
        let spiral = detail_at(vec3f(curl*0.47,radius)+0.09*swirls.bgr,width*14.0);
        let spot = mix(vec3f(0.45,0.068,0.014),vec3f(0.95,0.37,0.16),0.13+0.73*spiral.g+0.23*swirls.b);
        col = mix(col, vec3f(1,0.81,0.53), 0.68 * (1.0 - smoothstep(0.96,1.24,radius)));
        return mix(col,spot,1.0-smoothstep(0.78,1.01,radius)) * (0.62+0.49*fine.g);
    }
    stripe = saturate(stripe);
    if (id == 6u) {
        let gold = mix(vec3f(0.47,0.27,0.11),vec3f(0.96,0.78,0.48),clamp(0.5+0.54*stripe-0.60*abs(y),0.0,1.0));
        let cap = mix(gold,vec3f(0.21,0.25,0.23),smoothstep(0.63,1.0,abs(y))*0.72);
        let bands = cap*(0.78+0.29*stripe);
        if (q.y < 0.85) { return bands; }
        return polar_winds(q.xz,width,bands);
    }
    if (id == 7u) {
        return mix(vec3f(0.075,0.43,0.54),vec3f(0.50,0.86,0.82),0.21*stripe+0.72*smoothstep(0.12,1.0,abs(y)));
    }
    let winds = smoothstep(0.72,0.93,v.g+0.37*(fine.a-0.5)) * smoothstep(0.0,0.42,abs(y));
    let blue = mix(vec3f(0.012,0.054,0.31),vec3f(0.074,0.28,0.78),0.65*stripe+0.23*abs(y));
    let front = exp(-abs(oval+0.19*swirls.g-1.23)*12.0)*smoothstep(-0.34,-0.23,y);
    return mix(blue*(1.0-0.71*arc),vec3f(0.68,0.87,1.0),max(winds,front));
}

fn crust(q: vec3f, id: u32) -> vec3f {
    let broad = vapour(q * 0.69);
    let rock = vapour(q * 2.37 + 0.18 * broad.gba);
    let grain = vapour(q * 8.6);
    let m = 0.58*broad.r + 0.36*rock.g + 0.15*grain.a - 0.04;
    if (id == 2u) {
        let twist = q + vec3f(q.z,0,-q.x) * (0.73*(broad.r-0.5)+0.47*(rock.g-0.5));
        let cloud = vapour(0.86*twist + 0.06*rock.rgb);
        return mix(vec3f(0.47,0.17,0.024), vec3f(1,0.83,0.46),smoothstep(0.19,0.91,cloud.g+0.37*(grain.g-0.5)+0.12*broad.r));
    }
    if (id == 4u) {
        let sand = mix(vec3f(0.125,0.033,0.016),vec3f(0.77,0.215,0.063),smoothstep(0.29,0.71,m));
        return sand * (0.68 + 0.56 * grain.b);
    }
    // Match the mean sunlit regolith, including the light lost to grit.
    let soil = select(vec3f(0.205,0.165,0.13),vec3f(0.246,0.24,0.228),id==9u);
    return soil * max(0.08,0.19 + m + 0.37*(grain.g-0.5));
}

// The gas giants take their north from the ring plane. Their bands
// and storms share the same rotating longitudes.
fn gas_frame(pole: vec3f, sun: vec3f, spin: f32) -> mat3x3f {
    let east = cross(pole,sun);
    let x = normalize(select(east,vec3f(1,0,0),dot(east,east)<1e-12));
    let z = cross(x,pole);
    let a = spin + 0.79;
    return transpose(mat3x3f(x*cos(a)-z*sin(a),pole,x*sin(a)+z*cos(a)));
}

fn world(id: u32, n: vec3f, sun: vec3f, pole: vec3f, mu: f32, face: f32, spin: f32, back: vec3f, aa: f32, lines: f32) -> vec3f {
    let width = aa/max(0.10,face);
    if (id == 3u) {
        return blue_planet(turned(n,spin),-back,mu,face,n,sun,aa);
    }
    let gas = id >= 5u && id <= 8u;
    var basis: mat3x3f;
    if (gas) { basis = gas_frame(pole,sun,spin); }
    else { basis = surface_frame(spin); }
    let q = basis * n;
    let light = basis * sun;
    var col: vec3f;
    if (id >= 10u) { col = satellite(id,q,aa); }
    else if (gas) { col = storm(q,id,width); }
    else { col = crust(q,id); }
    col = low_flight(id,q,light,width,col);
    if (gas) { col = jet(id,q.y,col); }
    else { col = deposit(id,q,col) * basin_colour(id,q,light,width); }
    if (id == 4u && F.terra.x < 0.63) {
        // Broad dust lifted over the same plain as the low dust devils.
        // Advect both levels in the local wind, including on the map.
        let base = vec3f(-.116995,-.337685,.933960);
        let eastward = normalize(cross(vec3f(0,1,0),base));
        let drift = weather_time()*.021;
        let front = normalize(base+eastward*(.48*sin(drift)+.23));
        let air = detail_at(q*1.52-eastward*drift,width*1.52);
        let curls = detail_at(q*6.8+air.gbr*.24-eastward*(drift*4.3),width*7.2);
        let edge = (q-front)*vec3f(.7,1.7,.76) + (air.gbr-.5)*.49;
        let wall = 1.-smoothstep(.20,.58,length(edge)+.24*(curls.r-.5));
        let dust = smoothstep(.16,.71,.64*air.a+.47*curls.b);
        col = mix(col,vec3f(.86,.43,.167)*(.64+.54*curls.g),
            .80*dust*wall*(1.-smoothstep(.04,.63,F.terra.x))*F.biomes);
    }
    if (id == 4u && F.terra.x > 0.0) { col = new_mars(q,col,light,basis*back,width); }
    var day = max(0.0,mu);
    if (id == 6u) {
        // Diffuse light in the high haze reaches the far edge of the vortex.
        day += 0.19*smoothstep(0.81,0.98,q.y)*(1.0-day);
        let along = -dot(n,pole) / dot(sun,pole);
        if (along > 0.0) { day *= 1.0 - 0.84 * density(length(n + sun*along),0.018); }
    }
    let dusk = smoothstep(-0.15,0.32,mu);
    let air = halo(id) * 1.8 * pow(clamp(1.0-face,0.0,1.0),2.6);
    return col * (0.009 + lines * 0.022 + day*0.87 + dusk*0.05) + air * (dusk + 0.03);
}
