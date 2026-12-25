// WHY: the globe and the stored ground need the same impacts, down to
// the last eroded lip. Work in the rotating frame of the body.
struct Bowl {
    cut: f32,      // depth as a fraction of the body's radius
    mark: f32,     // change in reflectance, including distant wall light
}

fn has_basins(id: u32) -> bool {
    return id == 1u || id == 4u || id == 9u || (id >= 10u && id < 31u &&
        id != 12u && id != 13u && id != 17u && id != 21u && id != 24u);
}

// Mars still needs the passage through blowing dust and cloud.
fn bare_rock(id: u32) -> bool { return has_basins(id) && id != 4u; }

// delta points out from the impact in crater radii. A glancing
// intersection with a bowl should leave a faint arc, never a white disc.
fn bowl_profile(n: vec3f, tangent: vec3f, width: f32, delta: vec3f, radius: f32, depth: f32, seed_: u32) -> Bowl {
    let r = length(delta);
    let wall = saturate((r - 0.34)/0.56);
    let lip = saturate(abs(r - 0.90)/0.18);
    let floor_ = 1.0 - wall*wall*(3.0 - 2.0*wall);
    let rim = 1.0 - lip*lip*(3.0 - 2.0*lip);
    let slope = 6.0*(wall*(1.0-wall)/0.56 - 0.26*sign(r-0.90)*lip*(1.0-lip)/0.18);
    let pixel = width/radius;
    let cover = 1.0-smoothstep(0.25,1.0,pixel);
    let edge = 1.0-smoothstep(0.09,0.45,pixel);
    let side = dot(delta,tangent)/max(0.34,r);
    let age = unpack4x8unorm(hash(seed_));
    let fresh = 1.0 - smoothstep(0.46,0.89,abs(dot(n,delta)));
    let ejecta = (0.06 + 0.14*age.w) * saturate(0.71 + dot(age.xyz-0.5,delta));
    let tint = fresh*cover*(ejecta*rim - 0.17*floor_);
    return Bowl(radius * depth * (floor_ - 0.26*rim), tint - edge*side*slope*depth);
}

// Large basins keep their old locations. Both cubics end inside the
// cell even for the widest one. Older basins have shallower sides.
fn basin_at(id: u32, n: vec3f, band: u32, tangent: vec3f, width: f32) -> Bowl {
    if (band >= 3u) { return small_bowls(id,n,band,tangent,width); }
    let scale = select(array(3.4,10.0,27.0)[band],array(2.7,9.3,31.4)[band],id>=10u);
    let offset = vec3f(0.137,0.451,0.317)*f32(id);
    let p = (n + select(vec3f(0),offset,id>=10u))*scale;
    let cell = vec3u(vec3i(floor(p)));
    let seed_ = hash2(cell.x, hash2(cell.y,cell.z));
    let dice = unpack4x8unorm(seed_);
    let size = 0.12 + 0.2*dice.w;
    let delta = (fract(p) - 0.35 - 0.3*dice.xyz) / size;
    if (dot(delta,delta) > 1.08*1.08) { return Bowl(0.,0.); }
    return bowl_profile(n,tangent,width,delta,size/scale,0.125*min(1.0,scale/30.0),seed_);
}

// Small impacts can land anywhere in their cell. Restricting them to
// the central third left rows of empty space, especially near the poles.
// The widest lip reaches less than half a cell, so eight neighbours suffice.
fn small_bowls(id: u32, n: vec3f, band: u32, tangent: vec3f, width: f32) -> Bowl {
    let scale = select(102.,364.,band==4u);
    if (width*scale >= 0.36) { return Bowl(0.,0.); }
    let p = n*scale - 0.5;
    let base = vec3u(vec3i(floor(p)));
    let local = fract(p)+0.5;
    let step = vec3u(0x8da6b343u,0xd8163841u,0xcb1ab31fu);
    let salt = dot(base,step) + 733u*id + 971u*band;
    var result = Bowl(0.,0.);
    for (var k=0u; k<8u; k++) {
        let o = vec3u(k,k>>1u,k>>2u) & vec3u(1u);
        let seed_ = hash(salt + dot(o,step));
        let dice = unpack4x8unorm(seed_);
        let size = 0.09 + 0.27*dice.w*dice.w;
        let d = local - vec3f(o) - dice.xyz;
        if (dot(d,d) >= 1.08*1.08*size*size) { continue; }
        let b = bowl_profile(n,tangent,width,d/size,size/scale,0.125,seed_);
        result.cut += b.cut;
        result.mark += b.mark;
    }
    return result;
}

// Local normals and shadows take over from the estimated tilt of
// the distant walls. Both views keep the material on the floor and rim.
fn basin_colour(id: u32, n: vec3f, sunlight: vec3f, width: f32) -> f32 {
    if (!has_basins(id) || F.craters <= 0.0 || F.crater_contrast <= 0.0) { return 1.0; }
    let tangent = sunlight - n*dot(n,sunlight);
    var mark = 0.0;
    for (var k = select(0u,3u,id==4u); k<5u; k++) {
        mark += basin_at(id,n,k,tangent,width).mark;
    }
    return 1.0 + F.crater_contrast*min(F.craters,1.0)*clamp(mark,-0.46,0.58);
}
