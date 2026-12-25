// WHY: the upper layer of a giant catches light even where a bank shades
// the layer below. Set the direction of the winds in the local sky, so that
// turning the camera never drags a storm across it.
fn upper_banks(up: vec3f, view: vec3f) -> vec3f {
    let high = max(0.0,dot(up,view));
    let west = normalize(cross(up,vec3f(0.0,1.0,0.0)+0.00001*F.sun));
    let north = cross(west,up);
    let d = vec3f(dot(west,view),high,dot(north,view));
    let t = F.wind*0.007;
    let q = d/(0.18+high);
    var flow = q;
    var eye = 0.0;
    var top = vec3f(0.16,0.042,0.016);
    var cloud = vec3f(0.98,0.72,0.43);
    var horizon = vec3f(0.51,0.24,0.11);
    if (F.terrain == 5u) {
        // Look up into the tilted wall of the vortex, with a warm eye.
        let ray = d-vec3f(-0.23,0.29,0.92);
        let r = length(ray*vec3f(1.0,2.4,1.0));
        eye = exp(-2.7*r*r);
        let a = 3.2*eye + 0.15*sin(t*3.0);
        flow = vec3f(ray.x*cos(a)-ray.y*sin(a),ray.y*cos(a)+ray.x*sin(a),r*0.35)*1.9;
        top = mix(top,vec3f(0.74,0.068,0.008),eye);
    } else if (F.terrain == 6u) {
        // Thin high cirrus leave the rings in clear view.
        flow *= vec3f(0.26,1.84,1.62);
        let polar = F.hexagon*smoothstep(0.951,0.98,dot(up,axis(6u,F.sun)));
        top = mix(vec3f(0.101,0.082,0.067),vec3f(0.017,0.046,0.068),polar);
        cloud = mix(vec3f(0.85,0.64,0.32),vec3f(0.35,0.71,0.68),polar);
        horizon = mix(vec3f(0.92,0.57,0.24),vec3f(0.14,0.39,0.46),polar);
    } else if (F.terrain == 7u) {
        flow = q*vec3f(0.73,0.43,0.71);
        top = vec3f(0.007,0.061,0.098);
        cloud = vec3f(0.24,0.75,0.76);
        horizon = vec3f(0.21,0.82,0.91);
    } else {
        flow = q*vec3f(0.19,1.12,1.54);
        top = vec3f(0.006,0.013,0.108);
        cloud = vec3f(0.64,0.77,1.0);
        horizon = vec3f(0.034,0.146,0.61);
    }
    let air = flow+vec3f(t,0.07*t,0.0);
    let arc = vapour(air*0.31);
    let sheet = vapour(air*1.04+(arc.gbr-0.5)*0.33);
    let filament = vapour(air*3.1+(sheet.bgr-0.5)*0.24);
    let spray = vapour(air*8.6+0.33*filament.bga);
    let rain = arc.g+0.57*(sheet.a-0.5)+0.33*(filament.g-0.5)+0.23*(spray.a-0.5);
    let veil = select(0.28,0.57,F.terrain==8u);
    let wet = smoothstep(veil,0.91,rain-0.14*eye);
    var sky = mix(top,cloud,wet);
    if (F.terrain == 5u) {
        let bank = vapour(d*3.7+0.21*sheet.gbr+vec3f(t,0.0,0.0));
        sky *= 0.53+0.77*bank.g+0.34*(spray.a-0.5);
        sky += vec3f(0.37,0.16,0.06)*smoothstep(0.36,0.79,bank.b+0.67*(rain-0.5));
    }
    if (F.terrain == 6u) { sky *= 0.12+0.39*wet; }
    if (F.terrain == 7u) {
        // Fold a ribbon around the magnetic pole. The streaks run upwards.
        let meridian = d.xz/max(0.025,length(d.xz));
        let ink = vapour(vec3f(meridian*0.62,t*1.5));
        let beams = vapour(vec3f(meridian*4.6,t*1.8));
        let band = 0.24 + 0.37*(ink.g-0.47) + 0.072*sin(meridian.x*11.0+5.0*t);
        let above = high-band;
        let curtain = smoothstep(-0.04,0.0,above)*exp(-9.0*max(0.0,above))*(0.14+beams.a*beams.a);
        sky = mix(top,sky,0.32)+curtain*mix(vec3f(0.08,1.1,0.73),vec3f(0.32,0.23,0.86),smoothstep(0.0,0.17,above));
    }
    if (F.terrain == 8u) {
        let flash = smoothstep(0.934,1.0,sin(F.wind*1.43+3.0*arc.r));
        sky += vec3f(0.23,0.33,0.61)*flash*wet*wet;
    }
    return jet(F.terrain,dot(up,axis(F.terrain,F.sun)),mix(sky,horizon,exp(-8.0*high)));
}

fn giant_light(bands: vec3f, up: vec3f, at: vec3f, cell: f32, top: f32, light: f32, fluff: f32) -> vec3f {
    let roll = detail_at(at*4.0,cell*4.0);
    let curl = detail_at(at*16.0 + 0.27*roll.gba+F.wind*0.016,cell*18.0);
    let curl_ = 0.9*fluff + 0.24*(curl.b-0.51);
    // Fresher, higher clouds are cooler than the banks beneath them.
    let frost = smoothstep(0.12,0.97,top*0.48+0.31+1.23*curl_);
    let day = smoothstep(-0.16,0.48,dot(up,F.sun));
    var deep = vec3f(0.151,0.032,0.009);
    var high = vec3f(0.88,0.53,0.31);
    var mass = 0.3;
    if (F.terrain == 6u) {
        let polar = F.hexagon*smoothstep(0.951,0.98,dot(up,axis(6u,F.sun)));
        deep = mix(vec3f(0.31,0.145,0.04),vec3f(0.012,0.044,0.077),polar);
        high = mix(vec3f(0.94,0.815,0.48),vec3f(0.33,0.68,0.66),polar);
        mass = 0.20;
    } else if (F.terrain == 7u) {
        deep = vec3f(0.022,0.27,0.35);
        high = vec3f(0.43,0.81,0.84);
    } else if (F.terrain == 8u) {
        deep = vec3f(0.006,0.042,0.23);
        high = vec3f(0.42,0.67,1.0);
        mass = 0.56;
    }
    let diffuse = 0.21+0.42*max(0.0,light+1.7*curl_)+0.12*frost;
    let pearl = mix(deep,high,smoothstep(mass*0.5,1.0,frost));
    return (0.012+day)*jet(F.terrain,dot(up,axis(F.terrain,F.sun)),pearl)*diffuse + bands*(0.11+0.23*frost);
}

// Long streaks split into thin curls and bright crests on the giants.
// On the Sun the same cascade cuts dark lanes between hot granules.
fn convection(rel: vec3f, cell: f32, up: vec3f, view: vec3f) -> f32 {
    let size = max(cell*.55,length(rel)/(F.focal*max(.24,abs(dot(up,view)))));
    let share = F.surface_detail*(1.-smoothstep(42.,320.,size));
    if (share<=0.) { return 0.; }
    let star = F.terrain==31u;
    let belt = select(vec3f(1,3,1),vec3f(1),star);
    let wind = vec3f(.007,-.001,.003)*F.wind;
    let wide = vec3f(F.eye_at & vec3i(33554431))*F.unit+F.eye_rest+rel;
    let at = vec3f(F.eye_at & vec3i(262143))*F.unit+F.eye_rest+rel;
    let fine = vec3f(F.eye_at & vec3i(16383))*F.unit+F.eye_rest+rel;
    let drift = grain_band(wide*belt/65536.+wind*.1,size/31000.);
    let eddy = grain_band(wide*belt/4096.+.42*drift.gba+wind*.3,size/2100.);
    let roll = grain_band(at/256.+.29*eddy.bgr-wind*.57,size/162.);
    let curl = grain_band(at/16.+.26*roll.gba+wind,size/10.);
    let thread = detail_at(fine+.27*curl.agr-wind*1.1,size*1.47);
    let tuft = detail_at(fine*16.+.23*thread.rgb+wind*1.7,size*23.);
    let billow = .66*(drift.g-.5)+.75*(eddy.a-.5)+.63*(roll.g-.5)
        +.57*(curl.g-.5)+.54*(thread.g-.5)+.39*(tuft.g-.5);
    let lane = abs(thread.r-.5+.28*(curl.g-.5)+.21*(tuft.g-.5));
    let edge = (1.-smoothstep(.001,.043,lane))*(1.-smoothstep(.005,.04,size));
    return share*(billow+select(.22,-.28,star)*edge);
}
