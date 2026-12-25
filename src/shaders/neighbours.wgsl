// WHY: the discs a pilot sees are the same ones the navigator approaches.
// Work in angular sizes. The local world alone needs a store of bricks.
struct Neighbour {
    direction: vec3f, radius: f32,
    sun: vec3f, order: u32,
    spin: f32,
}
@group(0) @binding(28) var<uniform> neighbours: array<Neighbour,31>;

fn display_light(value: vec3f) -> vec3f { return value; }

fn saturn_ring(eye: vec3f, view: vec3f, sun: vec3f, limit: f32, under: vec3f) -> vec3f {
    let north = axis(6u,sun);
    let slope = dot(view,north);
    if (abs(slope) < 0.0001) { return under; }
    let distance_ = -dot(eye,north)/slope;
    if (distance_ <= 0.0 || distance_ >= limit) { return under; }
    let at = eye + view*distance_;
    let colour = rings(at,sun,0.68*distance_/F.focal,-view,north);
    return under*(1.0-colour.a) + colour.rgb;
}

fn neighbours_in(view: vec3f, beyond: vec3f) -> vec3f {
    var light = beyond;
    for (var k = 0u; k < 31u; k++) {
        let w = neighbours[k];
        if (w.radius <= 0.0) { break; }
        let id = w.order;
        if (F.terrain == 9u && id == 3u) { continue; }
        let lunar = F.terrain == 0u && id == 9u;
        if (lunar && (F.high <= 100.0 || F.moonlight == 0.0)) { continue; }
        let ahead = dot(view,w.direction);
        if (ahead <= 0.0) { continue; }
        let off = view*ahead-w.direction;
        let size = w.radius;
        let radius = length(off)/size;
        let aa = 0.68/(size*F.focal);
        let edge = 1.0-smoothstep(1.0-aa,1.0+aa,radius);
        if (radius > select(1.24,3.03,id==6u)+aa && id!=0u) { continue; }
        let face = sqrt(max(0.0,1.0-radius*radius));
        let n = normalize(off/size-view*face);
        if (id == 0u) {
            if (radius < 5.2) {
                let glow = fire(w.spin,n,off/size,-view,face,edge,radius-1.0,ahead/size,aa);
                let fade = select(1.0,smoothstep(850.0,1200.0,F.high),F.terrain < 5u || F.terrain == 9u);
                light += (glow.rgb - light*glow.a)*fade;
            }
            continue;
        }
        let mu = dot(n,w.sun);
        if (edge > 0.0) {
            let colour = world(id,n,w.sun,axis(id,w.sun),mu,face,w.spin,-view,aa,0.0);
            if (lunar) {
                light = mix(light,colour*F.moonlight,edge*smoothstep(100.0,1800.0,F.high));
            } else { light = mix(light,colour,edge); }
        }
        light += limb(id,mu,radius-1.0,aa);
        if (id == 6u) {
            light = saturn_ring(-w.direction/size,view,w.sun,select(1e9,ahead/size-face,radius<1.0),light);
        }
    }
    return light;
}

fn foreground(view: vec3f, distance_: f32, colour: vec3f) -> vec3f {
    if (F.terrain == 31u) {
        let eye = -F.middle/F.body_radius;
        let depth = -dot(eye,view);
        let basis = surface_frame(F.spin);
        let side = basis*(eye+view*depth);
        let end = depth-distance_/F.body_radius;
        let gap = length(side)-1.0;
        var light = colour;
        if (distance_ > 1e10 && depth > 0.0) {
            light += corona(normalize(side),gap,depth/F.focal)*smoothstep(0.0,0.2,depth);
        }
        if (gap < 0.46 && distance_ > 6000.0) {
            light += prominences(side,basis*(-view),end,depth,max(0.09,depth)/F.focal);
        }
        return light;
    }
    if (F.terrain != 6u) { return colour; }
    return saturn_ring(-F.middle/F.body_radius,view,F.sun,distance_/F.body_radius,colour);
}

// A giant ends at a luminous cloud deck. Give each billow the light of
// the local field and retain the planet's bands across the descent.
fn cloud_top(rel: vec3f, colour: vec3f, normal: vec3f, view: vec3f, open: f32, cell: f32) -> vec3f {
    let up = normalize(rel-F.middle);
    let at = vec3f(F.eye_at & vec3i(262143))*F.unit + F.eye_rest + rel;
    let wide = detail_at(at/1024.0,cell/1024.0);
    let fine = detail_at(at/32.0,cell/32.0);
    let soft = 1.0 - smoothstep(0.4,24.0,cell);
    let billow = 0.75*(wide.a-0.5) + soft*(fine.b-0.5)*0.68;
    // Continue through the last metres without tying the fine features to
    // the eye. All these wavelengths divide the 1024 m wrapping interval.
    let breeze = 0.014*F.wind;
    let rolls = detail_at(at/4.0+0.14*fine.rgb + breeze,cell/3.5);
    let wisps = detail_at(at+0.19*rolls.gba - breeze,cell*1.25);
    let foam = detail_at(at*4.0+0.24*wisps.gbr + 1.6*breeze,cell*5.0);
    let fluff = 0.52*(rolls.b-0.52)+0.31*(wisps.g-0.5)+0.24*(foam.b-0.52);
    if (F.terrain == 31u) {
        let footprint = length(rel)/F.focal;
        let orbit = smoothstep(21.0,370.0,footprint);
        var disc = vec3f(0);
        if (orbit > 0.0) {
            disc = photosphere(surface_frame(F.spin)*up,max(0.0,-dot(view,up)),footprint/F.body_radius);
            if (orbit >= 1.0) { return disc; }
        }
        // Kilometre cells break into smaller plumes. Keep their outlines
        // while the disc is already too large and the metre cells too small.
        let field = vec3f(F.eye_at & vec3i(16777215))*F.unit + F.eye_rest + rel;
        let field_ = detail_at(field/65536.0+breeze*0.16,cell/65536.0);
        let clump = detail_at(field/8192.0+0.21*field_.gbr-breeze*0.32,cell/7168.0);
        let flow = detail_at(field/1024.0+0.16*clump.brg+breeze*0.5,cell/942.0);
        let tufts = detail_at(field/128.0+0.12*flow.gbr-breeze*0.58,cell/114.0);
        let crest = 0.47*(field_.a-0.5) + 0.59*(clump.b-0.49)
            + 0.49*(flow.g-0.5) + 0.42*(tufts.b-0.5);
        let boiling = detail_at(at*16.0+0.23*foam.bga-breeze,cell*19.0);
        let heat = 0.42 + .53*convection(rel,cell,up,view) + mix(0.17,0.96,smoothstep(0.02,1.9,footprint))*crest + 0.88*fluff + 0.21*(boiling.b-0.5) + 0.37*billow + 0.22*(dot(normal,up)-0.84);
        let granule = smoothstep(0.17,0.67,heat);
        let local = mix(vec3f(0.18,0.009,0.0007),vec3f(3.9,0.75,0.026),granule*granule);
        let molten = local+vec3f(1.7,1.35,0.32)*smoothstep(0.53,0.87,heat);
        return mix(molten,disc,orbit);
    }
    let face = max(0.0,-dot(view,up));
    let sun = dot(up,F.sun);
    let angle = max(0.0,dot(normal,F.sun));
    let bands = world(F.terrain,up,F.sun,axis(F.terrain,F.sun),sun,face,F.spin,-view,
        max(0.00001,length(rel)/(F.focal*F.body_radius)),0.0);
    let swirl = detail_at(at/256.0+0.26*(wide.gbr-0.5),cell/156.0);
    let pockets = detail_at(at/64.0+0.17*(swirl.bgr-0.5)+F.wind*0.001,cell/40.0);
    let top = smoothstep(0.24,0.82,swirl.g+0.55*(pockets.b-0.54)+billow);
    let eddies = convection(rel,cell,up,view);
    let light = 0.12 + 1.15*eddies + angle*open*0.74 + 1.75*billow + 1.8*(colour.g-0.1)+0.49*top+1.53*fluff;
    let clouds = giant_light(bands,up,at,cell,top,light,fluff+.49*eddies);
    let sky = 0.95*halo(F.terrain)*vec3f(3.1,3.5,4.1);
    let air = exp(-0.032*F.high)*(1.0-exp(-length(rel)*0.00032))*(1.-.39*F.surface_detail);
    let local = mix(clouds,bands,smoothstep(65.0,570.0,cell));
    return mix(local,mix(bands,sky*(0.01+max(sun,0.0)),0.65),air);
}
