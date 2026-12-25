// WHY: the bare inner planets have different scales of weathering. Keep
// a deposit still in the world and let a pixel average the finer grains.

// Stretch a filtered volume along the wind. Whole turns in 1024 m
// keep each broken ripple fixed when the eye passes a grid boundary.
fn sand_ripples(at: vec3f, bend: vec3f, cell: f32) -> f32 {
    let course = vec3f(dot(at,vec3f(3,1,1))/16.0,(at.y-at.z)/64.0,(3.0*at.z-at.x)/64.0);
    let wave = detail_at(course+bend,cell*0.21);
    return 0.88*(wave.a-0.5)+0.23*(wave.g-0.5);
}

fn minerals(rel: vec3f, n: vec3f, cell: f32, base: vec3f) -> vec3f {
    // At a few pixels per plate even the mip average of the fine
    // grains lights up Mercury's narrow ejecta test.
    let visible = 1.0-smoothstep(0.012,0.044,cell/512.0);
    if (F.terrain==1u && visible<=0.0) { return base; }
    let up = normalize(rel-F.middle);
    let at = tile_at(rel);
    let plate = weathered(at/512.0,cell/512.0);
    let coarse = detail_at(at/32.0+0.19*plate.gba,cell/26.0);
    let bed = detail_at(at/4.0+0.19*coarse.bgr,cell/3.2);
    let sand = detail_at(at*4.0+0.12*bed.bag,cell*5.0);
    let grain = 0.53*(sand.g-0.5)+0.4*(bed.b-0.51)+0.36*(coarse.g-0.5);
    let level = smoothstep(0.65,0.99,dot(up,n));
    if (F.terrain==1u) {
        let crust = smoothstep(0.26,0.67,plate.g + 0.68*(coarse.a-0.5));
        let ejecta = (1.0-smoothstep(0.008,0.064,abs(plate.r-0.5+0.051*grain)))
            * smoothstep(0.38,0.84,coarse.g);
        let ash = mix(vec3f(0.69,0.55,0.44),vec3f(1.05,1.14,1.38),crust);
        let crust_ = base*(ash*(1.0+1.25*grain)+ejecta*vec3f(0.83,1.34,1.62));
        return mix(base,crust_,visible);
    }
    if (F.terrain==2u) {
        let seam = abs(coarse.r-0.51 + 0.2*(bed.g-0.5));
        let rift = 1.0-smoothstep(0.005,0.13,seam);
        let sulphur = smoothstep(0.46,0.87,plate.a+grain);
        let basalt = mix(vec3f(0.39,0.32,0.32),vec3f(1.51,1.25,0.47),sulphur);
        return base*basalt*(1.0-0.42*rift)*(1.0+grain);
    }
    // Advance the sand skin across the rock in gusts. Freeze it as the
    // soil takes water and slow the movement below the pixel footprint.
    let gust = F.wind*.18+.21*sin(F.wind*.8);
    let shift = gust*(1.0-smoothstep(.04,.48,F.terra.x))*(1.0-smoothstep(.02,.36,cell));
    let dunes = sand_ripples(at-vec3f(shift,0,0),0.21*coarse.agr+0.043*bed.grb,cell);
    let dark = mix(vec3f(0.56,0.47,0.53),vec3f(1.26,0.86,0.64),level);
    let sand_ = base*dark*(1.0+0.91*grain+level*dunes);
    return sand_;
}

// Narrow incandescent openings within the broken plates on Venus.
fn fissures(rel: vec3f, cell: f32) -> vec3f {
    if (cell >= 1.0) { return vec3f(0); }
    let at = tile_at(rel);
    let block = detail_at(at/64.0,cell/64.0);
    let fracture = detail_at(at/8.0+0.21*block.gbr,cell/5.0);
    let chip = detail_at(at+0.17*fracture.brg,cell);
    let rift = abs(fracture.g-0.47+0.28*(chip.g-0.5));
    let open = smoothstep(0.43,0.71,block.a)*(1.0-smoothstep(0.04,0.29,cell));
    let heat = 0.5+0.35*chip.b+0.12*sin(F.wind+block.g*12.0);
    return vec3f(1.0,0.095,0.002)*open*heat*(1.81*exp(-rift*134.0)+0.23*exp(-rift*32.0));
}

// Let fine bands follow the cracks cut into the ice. Keep a second
// scale of wind streaks in Titan's basins and dark rafts on Io.
fn ice_and_ash(rel: vec3f, cell: f32, base: vec3f) -> vec3f {
    let id = F.terrain;
    if (cell >= 32.0 || F.biomes == 0.0) { return base; }
    let at = tile_at(rel);
    let pool = weathered(at/512.0,cell/512.0);
    let shard = detail_at(at/32.0+0.16*pool.grb,cell/27.0);
    let line = abs(pool.r-0.49+0.12*(shard.a-0.5));
    let seam = 1.0-smoothstep(0.002,0.055+cell*0.011,line);
    var face = base;
    if (id == 13u || id == 17u || id == 24u || id == 29u) {
        let rust = select(vec3f(0.021,0.107,0.24),vec3f(0.34,0.083,0.019),id==13u);
        face = mix(base,vec3f(0.061,0.31,0.51),0.78*smoothstep(0.36,0.77,pool.b));
        face = mix(face,rust,seam);
        face += vec3f(0.19,0.34,0.41)*exp(-abs(line-0.081)*97.0);
    } else if (id == 12u) {
        let lava = smoothstep(0.55,0.79,pool.b+0.44*(shard.a-0.5));
        face = mix(base,vec3f(0.059,0.016,0.003),lava);
        face += vec3f(0.32,0.034,0.001)*seam;
    } else if (id == 21u) {
        let crest = sand_ripples(at.zxy/8.0,0.29*pool.bgr+0.09*shard.rag,cell/8.0);
        face *= 0.71+0.48*shard.g+1.23*crest;
    } else {
        face *= 0.67+0.71*pool.g+0.33*(shard.a-0.5);
    }
    return mix(base,face,F.biomes*(1.0-smoothstep(0.7,32.0,cell)));
}
