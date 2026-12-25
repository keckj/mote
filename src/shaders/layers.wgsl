// WHY: a flight needs something to pass through. Intersect a shell of
// the local radius, then gather colour and distance on the same rays
// as Earth's low banks. All lengths here are kilometres.
struct Layer {
    base: f32, thick: f32, scale: f32, mass: f32,
    shade: vec3f, crest: vec3f,
}

fn layer_of(id: u32) -> Layer {
    switch id {
        // Pale streamers above the ordinary banks over the valley.
        case 0u: { return Layer(9,4,43,.24,vec3f(.22,.32,.49),vec3f(.92,.97,1)); }
        case 2u: { return Layer(6,45,91,3.4,vec3f(.115,.026,.008),vec3f(1,.78,.39)); }
        case 4u: {
            let wet = smoothstep(.08,.84,F.terra.x);
            return Layer(2.6,10,57,mix(1.15,0.46,wet),mix(vec3f(.17,.048,.024),vec3f(.14,.20,.32),wet),
                mix(vec3f(.88,.49,.28),vec3f(.90,.96,1),wet));
        }
        case 5u: { return Layer(6,31,116,2.4,vec3f(.24,.048,.016),vec3f(1,.76,.53)); }
        case 6u: { return Layer(7,21,128,1.6,vec3f(.24,.14,.08),vec3f(.98,.88,.64)); }
        case 7u: { return Layer(5,18,72,1.9,vec3f(.016,.14,.24),vec3f(.51,.94,.98)); }
        case 8u: { return Layer(5,26,86,2.2,vec3f(.015,.056,.26),vec3f(.56,.78,1)); }
        case 21u: { return Layer(5,36,81,2.65,vec3f(.14,.045,.02),vec3f(.99,.62,.23)); }
        case 29u: { return Layer(3,8,56,.41,vec3f(.13,.21,.38),vec3f(.73,.88,1)); }
        // The photosphere has rising threads of luminous gas.
        default: { return Layer(8,133,164,.94,vec3f(.35,.028,.002),vec3f(3.9,.71,.036)); }
    }
}

// Shape the same air in world space from above, from inside and from
// below. Thick cloud has a dark belly and a sunlit, broken upper edge.
struct CloudSample { light: vec4f, depth: f32 }

fn high_bank(view: vec3f, pixel: f32) -> CloudSample {
    let id = F.terrain;
    let layer = layer_of(id);
    let star = id == 31u;
    let eye = -F.middle*.001;
    let radius = F.body_radius*.001;
    let high = length(eye)-radius;
    let top = layer.base+layer.thick;
    var weight = F.atmosphere*(1.-smoothstep(top*1.6,top*2.5,high));
    // Leave gaps of clear sky in the low banks over the valley.
    if (id==0u) { weight *= smoothstep(TOP,layer.base,high); }
    if (star && F.eruptions<=0.) { return CloudSample(vec4f(0),0.); }
    if (weight<=0.) { return CloudSample(vec4f(0),0.); }
    let up = normalize(eye);
    let mu = dot(view,up);
    let range = shell(mu,radius,high,layer.base,top);
    if (range.y <= range.x) { return CloudSample(vec4f(0),0.); }

    let entry = eye+range.x*view;
    let vertical = normalize(entry);
    let sun = dot(vertical,F.sun);
    let day = select(smoothstep(-.16,.41,sun),1.,star);
    let silver = pow(clamp(dot(view,F.sun),0.,1.),12.);
    let lift = select(.22+.49*day+.24*silver,1.,star);
    let belt = (id>=5u && id<=8u) || id==0u || id==29u;
    let wind = vec3f(-.025,.003,.012)*F.wind;
    let speed = select(1.,3.,belt);
    // Keep an absolute grid of distances about the eye. Only cut the
    // first and last intervals where the ray crosses a shell.
    let rate = 24.*F.cloud_detail;
    let step = layer.thick/rate;
    let limit = min(range.y,range.x+layer.thick*4.);
    var cursor = floor(range.x/step)*step;
    var sum = vec4f(0);
    var depth = 0.;
    let density_ = layer.mass/layer.thick*min(1.6,F.clouds/.43)*select(1.,F.eruptions,star);
    for (var k=0u;k<148u && cursor<limit && sum.a<.993;k++) {
        let start = max(cursor,range.x);
        cursor += step;
        let end = min(cursor,limit);
        let t = (start+end)*.5;
        let p = eye+t*view;
        let h = clamp((length(p)-radius-layer.base)/layer.thick,0.,1.);
        let width = max(pixel*t,.18*step)/layer.scale;
        var q = (p-wind*speed)/layer.scale;
        // Stretch the jets round the polar axis, and draw the solar
        // filaments outwards from their feet.
        if (belt) { q.y *= 2.4; }
        if (star) { q = (normalize(p)*(radius+layer.base)-wind)/layer.scale; }
        let front = air_wave(q*.32,width*.4);
        let curl = air_wave(q+.32*front.gbr,width*1.2);
        let drift = (front.rab-.5)*.51 + (curl.agr-.5)*.17;
        let pos = q + drift + h*vec3f(.09,.03,-.05);
        let clump = air_wave(pos*2.2,width*2.8);
        let fine = air_wave(pos*5.7+clump.gbr*.21-F.wind*.001,width*7.);
        let base = .46*front.g+.43*curl.r+.36*clump.b+.21*fine.a;
        let ridge = base-.765-.17*abs(h*2.-1.)+.26*(front.r-.5)+.20*(fine.g-.5);
        // Frayed rolls cast shadows into the lower haze. Keep the
        // direction fixed to the light as the eye passes between them.
        let cover = smoothstep(-.10,.082,ridge)*smoothstep(0.,.16,h)*(1.-smoothstep(.72,1.,h));
        if (cover<=0.) { continue; }
        // A second reading towards the Sun reveals folds within
        // the layer, even where the ground is entirely hidden.
        let ahead = air_wave(pos*2.2+F.sun*.037,width*2.8);
        let pocket = air_wave(q*.32+F.sun*.042,width*.4);
        let shade = smoothstep(.34,.7,.6*pocket.g+.4*ahead.b);
        let face = .09+.59*h+1.75*(clump.b-ahead.b)+1.2*(fine.g-.5)+.82*(curl.g-.5);
        let colour = mix(layer.shade,layer.crest,smoothstep(.04,.96,face));
        let light = colour*lift*(.017+.98*day)*(.26+.82*clump.g+.54*fine.a)*(1.-.72*shade*(1.-h));
        let a = (1.-sum.a)*(1.-exp(-density_*cover*(end-start)));
        sum += vec4f(light,1)*a;
        depth += t*a;
    }
    // A single, premultiplied depth and opacity for the upscaler.
    // The light and depth go out separately to allow linear sampling.
    return CloudSample(sum*weight,depth*weight);
}
