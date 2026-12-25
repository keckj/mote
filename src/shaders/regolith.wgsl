// WHY: an impact leaves a floor and a raised rim in the stored field. Each size appears
// at just one level. Children inherit it, including the field the walker's feet read.
fn crater(r: f32, fresh: f32) -> f32 {
    let edge = (r - 1.0) * (4.0 + 2.5 * fresh);
    let floor_ = 1.46 * (1.0 - smoothstep(0.26, 0.99, r));
    return (floor_ - 0.64 * exp(-edge * edge)) * (0.50 + 0.50 * fresh);
}

// An impact can cross a cell face. Its centre may be anywhere inside the cell.
// Check the eight cells within half a cell's reach, using only small differences.
fn impacts(point: vec3i, level: u32, salt: u32) -> f32 {
    let grid = point + vec3i(9, -17, 15) * i32(salt);
    let low = (grid - vec3i(16)) >> vec3u(5u);
    let local = vec3f(grid - low * 32);
    let up = normalize(vec3f(point));
    let age = noise(point >> vec3u(8u), vec3f(point & vec3i(255)) / 256.0, 271u);
    let plains = noise(point >> vec3u(11u), vec3f(point & vec3i(2047)) / 2048.0, 41u);
    let density = smoothstep(-0.25, 0.29, age + 0.64 * plains);
    let broad = 1.0 - smoothstep(7.0, 13.0, f32(level));
    let chance = (0.20 + 0.20 * broad + 0.91 * density) * F.craters * select(1.0,0.32,F.terrain == 4u);
    var change = 0.0;
    for (var k = 0u; k < 8u; k++) {
        let o = vec3i(vec3u(k, k >> 1u, k >> 2u) & vec3u(1u));
        let seed_ = corner_hash(low + o, 907u + level + 311u * salt);
        let dice = unpack4x8unorm(seed_);
        let q = local - (vec3f(o) + dice.xyz) * 32.0;
        if (dot(q, q) >= 256.0) { continue; }
        let roll = unpack4x8unorm(hash(seed_));
        let height = dot(up, q);
        let fade = (1.0 - smoothstep(5.5, 10.0, abs(height))) *
            (1.0 - smoothstep(13.0, 16.0, length(q))) * smoothstep(0.0, 0.14, chance - roll.y);
        if (fade <= 0.0) { continue; }
        let tangent = q - up * height;
        let radius = 4.2 + 5.9 * dice.w * dice.w;
        let r = length(tangent) / radius;
        var depth = crater(r, roll.x) * min(1.0, radius / 7.0);
        // Fragments land together, just beyond one part of a larger rim.
        if (radius > 6.2 && roll.z < 0.48 && r > 0.96) {
            let axis = normalize(cross(up, unpack4x8unorm(hash(seed_ + 19u)).xyz - 0.5) + 1e-6);
            let across = cross(up, axis);
            let spray = unpack4x8unorm(hash(seed_ + 155u));
            let hit = tangent - axis * (radius + 1.8 + spray.z * 1.8);
            depth += (0.30 + 0.32 * spray.x) * crater(length(hit) / (1.7 + spray.x), roll.w);
            if (spray.y > 0.52) {
                let next = hit - across * (3.4 + spray.w * 3.2) + axis * (roll.w * 3.2 - 1.0);
                depth += 0.32 * crater(length(next) / (1.5 + 0.8 * spray.z), roll.x);
            }
        }
        change += fade * depth;
    }
    return clamp(change, -0.75, 1.45);
}

// Cut each orbital basin once, when its radius spans several lattice
// cells. The same angle spans twice as many cells on a body twice as big.
fn basin_cut(level: u32, point: vec3i) -> f32 {
    if (level > 12u || !has_basins(F.terrain) || F.craters <= 0.) { return 0.; }
    let octave_ = i32(level) + i32(round(log2(F.body_radius / 1737100.0)));
    if (octave_ < 4 || octave_ > 11) { return 0.; }
    let band = array(0u,5u,1u,2u,5u,3u,5u,4u)[octave_ - 4];
    if (band == 5u || (F.terrain == 4u && band < 3u)) { return 0.; }
    let direction = surface_frame(F.spin)*normalize(vec3f(point));
    let b = basin_at(F.terrain,direction,band,vec3f(0),0.);
    return min(1.,F.craters)*clamp(b.cut*F.body_radius / cell_size(level),-DETAIL_REACH,DETAIL_REACH);
}

fn bare_detail(level: u32, at: vec3i, i: vec3i) -> f32 {
    let cut = basin_cut(level,at*CELLS + i);
    if (level < 5u) { return cut; }
    var steep = vec2f(select(0.038, 0.014, level < 9u), 0.14);
    let mountain = smoothstep(5.0,8.0,f32(level)) * (1.0 - smoothstep(10.0,16.0,f32(level)));
    if (F.terrain == 1u) { steep = vec2f(0.046 + 0.027 * mountain,0.36); }
    if (F.terrain == 2u) { steep = vec2f(0.056 + 0.097 * mountain,0.76); }
    if (F.terrain == 4u) { steep = vec2f(0.026 + 0.138 * mountain,0.51); }
    let gas = (F.terrain >= 5u && F.terrain <= 8u) || F.terrain == 31u;
    if (gas) { steep = vec2f(0.068 + 0.045*mountain,0.27); }
    let moon = F.terrain >= 10u && F.terrain < 31u;
    let frost = F.terrain == 13u || F.terrain == 17u || F.terrain == 24u;
    if (moon) {
        steep = vec2f(0.031 + 0.076*mountain,0.24+0.38*unit(hash(F.terrain)));
        if (frost) { steep *= 0.41; }
    }
    var value = detail(level,at,i,steep);
    if (gas || moon) {
        let scale = i32(F.terrain)*vec3i(11,7,-13);
        let point = at*CELLS + i;
        let wave = noise((point >> vec3u(3u))+scale,vec3f(point & vec3i(7))/8.0,733u+level);
        value = value*0.42 + octave(wave,steep)*0.82;
        if (gas) {
            // Round banks of cloud and larger, scalloped granules on the Sun.
            let billow = select(0.29,0.61,F.terrain==31u);
            return clamp(value + billow*(abs(wave)-0.21),-DETAIL_REACH,DETAIL_REACH);
        }
        if (level >= 9u && level <= 19u) {
            let p = Spot(corner_of(at,level),vec3f(i)*cell_size(level));
            let crack = abs(noise_in(p,18u,831u+F.terrain)+0.13*noise_in(p,15u,755u));
            if (frost) { value += 1.18*(1.0-smoothstep(0.005,0.13-0.01*f32(level-9u),crack)); }
            if (F.terrain == 12u) { value -= 0.82*smoothstep(0.21,0.44,crack); }
            if (F.terrain == 21u) { value -= 0.55*smoothstep(0.12,0.32,crack); }
        }
        if (frost || F.terrain == 12u || F.terrain == 21u) {
            return relief_of(F.terrain,at,i,level,clamp(value,-DETAIL_REACH,DETAIL_REACH));
        }
    }
    // Add each shelf in a few passes. The contours are fixed to the rock,
    // with shorter waves eating into their edges as the bricks get smaller.
    if ((F.terrain == 2u || F.terrain == 4u) && level >= 10u && level <= 15u) {
        let p = Spot(corner_of(at,level),vec3f(i)*cell_size(level));
        if (F.terrain == 4u) {
            let plain = noise_in(p,18u,913u) + 0.18 * noise_in(p,16u,772u);
            let edge = 0.048 + 0.022*f32(level-10u);
            value -= 1.05 * smoothstep(edge,edge+0.115,plain);
        } else {
            let seam = abs(noise_in(p,17u,430u) + 0.15 * noise_in(p,15u,99u));
            value -= 1.25 * (1.0 - smoothstep(0.0,0.22,seam));
        }
    }
    if (F.terrain == 2u) { return relief_of(2u,at,i,level,clamp(value,-DETAIL_REACH,DETAIL_REACH)); }
    // Lunar mare flooding predates the sharp rims of the youngest impacts.
    if (F.terrain == 9u) { value = relief_of(9u,at,i,level,value); }
    if (level <= 21u && F.craters > 0.0) {
        let point = at * CELLS + i;
        value += impacts(point, level, select(0u,F.terrain,moon));
        // Older, eroded basins overlap the sharper young impacts.
        if (level <= 11u) { value += 0.64 * impacts(point, level, 1u); }
    }
    value = clamp(value+cut,-DETAIL_REACH,DETAIL_REACH);
    if (F.terrain == 9u && level>=12u && level<=14u && any(F.scar!=vec3i(0))) {
        // A 380 m radius cut in three octaves, each inside DETAIL_REACH.
        // Subtract whole steps at the lattice point before taking metres.
        let cell = cell_size(level);
        let d = vec3f(corner_of(at,level)-F.scar)*STEP + vec3f(i)*cell;
        if (dot(d,d)<900.*900.) {
            let up = normalize(vec3f(F.scar));
            let tangent = d - up*dot(d,up);
            let edge = noise_in(Spot(F.scar,d),15u,3729u);
            let r = length(tangent)/380. + .046*edge;
            let cut_ = .88*crater(r,1.)-.18*exp(-r*r*50.);
            value = clamp(value+cut_,-DETAIL_REACH,DETAIL_REACH);
        }
    }
    if (F.terrain == 9u) { return value; }
    return relief_of(F.terrain,at,i,level,value);
}
