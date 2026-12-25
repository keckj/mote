// WHY: deposits have thickness. Cut into the stored field where the
// walker and shadows can find them too. Stretch the sand along the
// wind. Keep the whole metres separate before bending each crest.
fn sand_ridge(p: Spot, drift: f32) -> f32 {
    let m = p.at >> vec3u(8u);
    let offset = vec3f(p.at & vec3i(255))*STEP + p.rest;
    let across = vec3i(9,3,-7);
    let cells = vec3i(dot(m,across),m.z,m.y);
    let part = vec3f(dot(offset,vec3f(across)),offset.z,offset.y);
    let q = (vec3f(cells & vec3i(1023))+part)/1024.0
        + vec3f(0.52*noise_in(p,15u,975u)-drift,0.73,0.31);
    let low = floor(q);
    let ridge = noise((cells >> vec3u(10u)) + vec3i(low),q-low,792u);
    return 0.68 - 1.41*smoothstep(0.0,0.46,abs(ridge));
}

// The last four scales that can turn a boot. A groove must survive
// subdivision on both sides of a brick, even below one whole step.
fn grit_at(id: u32, p: Spot, level: u32) -> f32 {
    let bits = 29u-level;
    let grain = noise_in(p,bits,1537u+id*57u+level);
    let ground_ = noise_in(p,bits+3u,922u+id);
    if (id==4u || id==21u) {
        let m = (1 << bits)-1;
        let at = (vec3f(p.at & vec3i(m))*STEP+p.rest)/(STEP*f32(m+1));
        let line = dot(at,vec3f(1,0,-1))+.63*ground_+.085*grain;
        return .18*sin(6.2831853*line)+.32*grain;
    }
    if (id==2u || id==12u) {
        return .51*smoothstep(-.03,.13,grain+.38*ground_)-.26;
    }
    if (id<=11u || id==15u || id==25u || id==28u) {
        return .32-.69*smoothstep(-.24,.15,grain)*(.74+.55*ground_);
    }
    let cut = abs(grain+.36*ground_);
    return .57*(1.-smoothstep(.012,.14,cut))-.14-.11*ground_;
}

fn relief_of(id: u32, at: vec3i, i: vec3i, level: u32, rock: f32) -> f32 {
    if (level>=23u && level<=26u && F.grit>0.) {
        let p = Spot(corner_of(at,level),vec3f(i)*cell_size(level));
        return clamp(rock+F.grit*grit_at(id,p,level),-DETAIL_REACH,DETAIL_REACH);
    }
    if (level < 7u || level > 19u) { return rock; }
    let p = Spot(corner_of(at,level),vec3f(i)*cell_size(level));
    let up = surface_frame(F.spin)*normalize(metres(p));
    let r = region_at(id,up);
    let desert = id == 4u || id == 21u;
    let volcanic = id == 2u || id == 12u;
    let ice = id == 13u || id == 17u || id == 24u || id == 29u;
    let wind = r.basin*(1.0-r.frost);
    var value = rock;
    if (desert) {
        value *= 1.0 - 0.79*wind;
        if (level >= 14u && level <= 16u) {
            // The moving dune field belongs to the dry valley around
            // the storm. Leave the surveyed shore and polar cap alone.
            let distance_ = length(up-vec3f(-.116995,-.337685,.933960));
            let drift = F.dune_shift*(1.-smoothstep(.006,.021,distance_));
            value -= 0.47*wind*sand_ridge(p,drift);
        }
    } else if (volcanic) {
        value *= 1.0-0.64*r.basin;
        if (level >= 11u && level <= 15u) {
            let lava = noise_in(p,18u,654u)+0.25*noise_in(p,16u,662u);
            let lip = smoothstep(0.06,0.19,lava-0.02*f32(level-11u));
            value -= (0.32+0.58*r.fault)*lip;
        }
    } else if (ice) {
        value *= 1.0-0.48*r.basin;
        if (level >= 13u && level <= 17u) {
            let seam = abs(noise_in(p,17u,861u)+0.12*noise_in(p,14u,312u));
            value += (0.46+0.86*r.fault)*(1.0-smoothstep(0.015,0.081,seam));
            value -= 0.40*(1.0-smoothstep(0.0,0.041,abs(seam-0.093)));
        }
    } else {
        value *= 1.0-0.61*r.basin;
    }
    // A chain of scarps and ravines follows the wider plate boundary.
    if (level >= 9u && level <= 14u && r.fault > 0.0) {
        let line = abs(noise_in(p,20u,743u)+0.17*noise_in(p,18u,140u));
        value += r.fault*(1.0-smoothstep(0.016,0.19-0.016*f32(level-9u),line));
    }
    return clamp(value,-DETAIL_REACH,DETAIL_REACH);
}
