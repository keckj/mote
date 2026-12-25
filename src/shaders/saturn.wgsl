// WHY: the chart and the pilot can both cross the rings and see
// the northern jet. Keep them in the same frame at every distance.

// Cassini's division, a second fine gap and dusty strands towards the globe.
fn density(r: f32, aa: f32) -> f32 {
    let inner = smoothstep(1.21, 1.55, r) * 0.34 + 0.64 * smoothstep(1.52 - aa, 1.56 + aa, r);
    let outer = 1.0 - smoothstep(2.28 - aa, 2.31 + aa, r);
    let split = smoothstep(1.92-aa,1.94+aa,r) - 0.78*smoothstep(2.005-aa,2.019+aa,r);
    let thin = 1.0 - 0.94 * (1.0 - smoothstep(0.001,0.012+aa,abs(r-2.205))) / (1.0+aa*56.0);
    return max(0.0, inner - split) * outer * thin;
}

// Stir broad bands around six fronts. The centre turns faster, drawing
// the smaller banks into the cyclone rather than painting a polygon.
fn polar_winds(p: vec2f, width: f32, base: vec3f) -> vec3f {
    let r = length(p);
    let bend = detail_at(vec3f(p*2.7,0.34),width*2.7);
    let sector = fract(atan2(p.y,p.x)*0.95493 + 0.5) - 0.5;
    let front = r*cos(sector*1.047198);
    let hex = mix(r,front,smoothstep(0.085,0.226,r)) + 0.011*(bend.g-0.5);
    let twist = 0.29*exp(-abs(hex-0.232)*26.0) + 6.4*exp(-r*11.0);
    let a = twist + 0.27*(bend.b-0.5);
    let u = cos(a)*p + sin(a)*vec2f(-p.y,p.x);
    let eddy = detail_at(vec3f(u*3.1,hex*8.0),width*8.0);
    let wind = hex + 0.012*(eddy.b-0.5) + 0.004*(eddy.g-0.5);
    let cirrus = detail_at(vec3f(u*7.0 + 0.14*eddy.gb,wind*28.0),width*30.0);
    let banks = 0.69*(cirrus.g-0.5) + 0.62*(eddy.a-0.5) + 0.31*(bend.g-0.5);
    let flow = (0.11*cos(wind*177.0)+0.052*sin(wind*379.0))*(1.0-smoothstep(0.003,0.015,width));
    let lane = saturate(0.40 + 0.22*sin(wind*88.0) + flow + banks);
    let ice = mix(vec3f(0.029,0.075,0.12),vec3f(0.31,0.62,0.58),lane);
    let sand = mix(vec3f(0.26,0.174,0.092),vec3f(0.95,0.79,0.46),lane);
    var cloud = mix(ice,sand,smoothstep(0.239-width,0.265+width,wind));
    let rim = exp(-abs(wind-0.249)*92.0);
    cloud *= 1.0-0.73*exp(-abs(wind-0.225)*104.0);
    cloud += rim*vec3f(0.83,0.67,0.37)*max(0.0,0.85+banks);
    cloud += vec3f(0.48,0.66,0.62)*exp(-abs(wind-0.044)*132.0);
    cloud = mix(vec3f(0.012,0.017,0.026),cloud,smoothstep(0.021-width,0.044+width,wind));
    return mix(base,cloud,F.hexagon*(1.0-smoothstep(0.305,0.417,r)));
}

// A layer is one grain thick. Walk the few cells a slanting ray
// crosses, so that a boulder keeps its outline across a cell boundary.
fn ice_layer(origin: vec2f, hit: vec2f, sight: vec3f, sun: vec3f, grain: f32, seed: u32, thin: f32) -> vec4f {
    if (grain > 0.32) { return vec4f(0.0); }
    let reach = 0.46/max(0.085,abs(sight.z));
    let start = fract(hit) + reach*sight.xy;
    var cell = floor(start);
    let inverse = 1.0/max(abs(sight.xy),vec2f(0.00001));
    var side = (0.5+sign(sight.xy)*(fract(start)-0.5))*inverse;
    var closest = -10.0;
    var seed_ = vec4f(0.0);
    var face = vec3f(0.0);
    var cover = 0.0;
    for (var k = 0u; k < 8u; k++) {
        let grid = bitcast<vec2u>(vec2i(origin+floor(hit)+cell));
        let dice = unpack4x8unorm(hash2(grid.x^seed,grid.y));
        if (dice.w > thin) {
            let size = 0.092 + 0.254*dice.z*dice.z;
            let centre = cell + 0.5 + (dice.xy-0.5)*(0.94-1.6*size);
            let offset = vec3f(fract(hit)-centre,0.0);
            let d = -dot(sight,offset);
            let u = (offset + sight*d)/size;
            let aa = max(0.014,grain/size);
            if (d > closest && dot(u,u) < (1.3+aa)*(1.3+aa)) {
                let axis_ = normalize(vec3f(dice.xy-0.5,dice.w-0.51));
                let shape = u + axis_*(0.62*dot(axis_,u));
                let rough = length(shape);
                let rim = 0.89 + 0.165*sin(4.1*u.x+7.3*dice.y)*sin(3.0*u.y+5.0*dice.x)
                    + 0.076*sin(7.0*u.z+9.1*u.y+6.0*dice.z);
                let edge = (1.0-smoothstep(rim-aa,rim+aa,rough))*min(1.0,size*size/(grain*grain));
                if (edge > 0.02) {
                    face = shape + sight*sqrt(max(0.0,rim*rim-rough*rough));
                    closest = d;
                    seed_ = dice;
                    cover = edge;
                }
            }
        }
        if (min(side.x,side.y) > 2.0*reach) { break; }
        let step_ = select(vec2f(0,1),vec2f(1,0),side.x < side.y);
        cell -= step_*sign(sight.xy);
        side += step_*inverse;
    }
    if (cover <= 0.0) { return vec4f(0.0); }
    let surface = detail_at(face*0.074+seed_.xyz,grain*0.47);
    let facet = sin(floor(3.5*face)*5.31+12.0*seed_.xyz);
    let normal = normalize(face + 0.24*facet + 0.91*(surface.gab-0.5));
    let light = max(0.0,dot(normal,sun));
    let sheen = pow(saturate(dot(normal,normalize(sun+sight))),13.0);
    let rock = max(0.08,0.48+0.93*(surface.b-0.5)+0.62*(seed_.y-0.5));
    let tint = mix(vec3f(0.38,0.43,0.51),vec3f(0.98,0.81,0.61),seed_.x);
    let lit = tint*rock*(0.79*light+0.38*sheen) + vec3f(0.012,0.019,0.035)*rock;
    return vec4f(lit,1.0)*cover*(1.0-smoothstep(0.095,0.32,grain));
}

fn rings(q: vec3f, sun: vec3f, aa: f32, back: vec3f, pole: vec3f) -> vec4f {
    let r = length(q);
    if (r < 1.21 || r > 3.0) { return vec4f(0.0); }
    // Escaping ice spreads behind Enceladus. Use the same orbit and
    // longitude as companions(), including when the chart runs backwards.
    if (r > 2.34) {
        let east = normalize(cross(vec3f(0,1,0),sun));
        let x = normalize(.925*east+.38*sun);
        let y = cross(x,pole);
        let n = normalize(q);
        let source = x*cos(F.ice_phase)+y*sin(F.ice_phase);
        let dist = length(n-source);
        let gap = abs(r-2.66);
        let spread = .047+.105*smoothstep(0.,1.4,dist);
        let ring = exp(-gap*gap/(spread*spread))*(1.-smoothstep(.20,.31,gap));
        let at = vec3f(dot(q,source),dot(q,pole),dot(q,cross(source,pole)));
        let sheen = .53+.47*detail_at(at*1.7,aa*1.7).g;
        let opacity = F.ice*ring*(.116+.49*exp(-5.*dist))*sheen;
        return vec4f(display_light(vec3f(.28,.65,.95)),1)*opacity;
    }
    let slope = dot(back,pole);
    let opening = abs(slope);
    let footprint = min(0.06,aa*length(vec2f(1.0,dot(back,q)/(r*slope))));
    let mass = density(r,footprint);
    if (mass <= 0.0) { return vec4f(0.0); }
    let band = detail_at(vec3f(r*0.71,0.3,0.7),footprint*0.71);
    var strands = 0.76 + 0.17*sin(55.0*r) + 0.13*sin(146.0*r) + 0.66*(band.g-0.5);
    if (footprint < 0.01) {
        let fine = detail_at(vec3f(r*6.4,0.47,0.79),footprint*6.4);
        let grooves = detail_at(vec3f(r*65.3,0.73,0.6),footprint*65.3);
        strands += (1.0-smoothstep(0.003,0.01,footprint))*(0.63*(fine.g-0.5)+0.48*(grooves.b-0.5));
    }
    let tint = mix(vec3f(0.32,0.235,0.15),vec3f(0.81,0.73,0.60),smoothstep(1.46,1.88,r));
    var opacity = mass*clamp(0.54 + 0.59*strands,0.05,1.0);
    var light = tint*max(0.12,strands)*0.68;
    if (footprint < 0.00037) {
        let x = normalize(cross(pole,sun));
        let z = cross(x,pole);
        let pos = vec2f(dot(q,x),dot(q,z));
        let streaks = detail_at(vec3f(pos*46.0,r*480.0),footprint*480.0);
        let wakes = detail_at(vec3f(pos*293.0,r*3820.0),footprint*3820.0);
        let dust = 0.67*(streaks.g-0.5)+0.72*(wakes.g-0.5);
        let ratio = 1.0-smoothstep(0.00012,0.00037,footprint);
        opacity *= clamp(1.0+ratio*(dust-0.1),0.18,1.0);
        light *= max(0.14,1.0+ratio*dust);
        let grain = aa;
        if (grain < 0.000021 && F.ice > 0.0) {
            let sight = vec3f(dot(back,x),dot(back,z),slope);
            let shine = vec3f(0.0,dot(sun,z),dot(sun,pole));
            let step_ = sight.xy/slope;
            let thin = clamp(0.59-0.51*dust,0.15,0.99);
            let close = F.ice*(1.0-smoothstep(0.000001,0.000016,grain));
            let haze = opacity*mix(1.0,0.058,close);
            var col = vec4f(light,1.0)*haze;
            // Multiples of 256 keep the whole part of every cell exact.
            let scales = array(229376.0,104960.0,51200.0,24832.0);
            for (var i = 0u; i < 4u; i++) {
                let s = scales[i];
                let depth = F.ring_height - sign(slope)*(f32(i)-1.5)*0.000018;
                if (depth*slope <= 0.0) { continue; }
                let hit = (F.ring_eye.zw - step_*depth)*s;
                let rock = ice_layer(F.ring_eye.xy*s,hit,sight,shine,grain*s,7951u*i,thin+0.045*f32(i));
                let cover = rock * min(1.0,1.37*mass)*F.ice;
                col = cover + col*(1.0-cover.a);
            }
            light = col.rgb/max(col.a,0.0001);
            opacity = col.a;
        }
    }
    let shadow = smoothstep(0.95,1.04,length(q-sun*min(0.0,dot(q,sun))));
    return vec4f(display_light(light*(0.048+0.952*shadow)),1.0)*opacity*smoothstep(0.001,0.026,opening);
}
