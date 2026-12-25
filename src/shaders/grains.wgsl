// WHY: between the great basins and individual stones there are beds,
// joints and grains. Read them at the splat's place, keeping the whole
// cell number for deposits larger than a stone.
struct Finish { tint: vec3f, normal: vec3f, rough: f32 }

// Even a filtered texture repeats. Retire a band while each copy
// still covers several dozen pixels, before it draws a grid in orbit.
fn grain_band(q: vec3f, width: f32) -> vec4f {
    if (width>=.044) { return vec4f(.5); }
    return mix(detail_at(q,width),vec4f(.5),smoothstep(.012,.044,width));
}

// The low 18 bits of the eye count steps within 1024 metres. Keep
// the whole interval for the hash even where the texture wraps.
fn tile_at(rel: vec3f) -> vec3f {
    return vec3f(F.eye_at & vec3i(262143))*F.unit+F.eye_rest+rel;
}

// The red channel of the volume has just four cells across. Give each
// 128 m cell its own colour and use the other three weights to bend the
// finer, filtered grit. q counts 512 m turns from tile_at's origin.
fn weathered(q: vec3f, width: f32) -> vec4f {
    let origin = (F.eye_at >> vec3u(18u))*8;
    let dust = strata_from(origin,4.*q,hash(F.terrain+951u));
    let grit = detail_at(q+.19*dust.gba,width);
    return vec4f(.5+dust.r,grit.gba);
}

fn bench_at(q: vec3f, width: f32) -> vec4f {
    if (F.terrain==0u) { return grain_band(q,width); }
    if (width>=.044) { return vec4f(.5); }
    return mix(weathered(q,width),vec4f(.5),smoothstep(.012,.044,width));
}

fn finish_at(rel: vec3f, n: vec3f, rough: f32, cell: f32, view: vec3f) -> Finish {
    let id = F.terrain;
    let size = max(cell*.58,length(rel)/(F.focal*max(.19,abs(dot(n,view)))));
    let share = F.surface_detail*(1.-smoothstep(80.,460.,size));
    let home = id==0u;
    if (share<=0. || (home && size>=.4)) { return Finish(vec3f(1),n,rough); }
    let seed_ = unpack4x8unorm(hash(id+951u)).gbr;
    let wide = vec3f(F.eye_at & vec3i(33554431))*F.unit+F.eye_rest+rel;
    let at = tile_at(rel);
    let fine = vec3f(F.eye_at & vec3i(16383))*F.unit+F.eye_rest+rel;
    // Keep the millimetres out of the kilometre coordinates. Pass only
    // a small displacement from a broad band to the next finer one.
    var district = wide/131072.;
    if (bare_rock(id)) {
        // The three broad bands used to repeat together every 131 km.
        // Bend them in the rotating frame with a non-repeating field.
        let q = surface_frame(F.spin)*normalize(rel-F.middle);
        let p = outcrop(q)*(F.body_radius/131072.);
        district = p + .12*strata(p*3.1,951u+id).xyz;
    }
    let slab = grain_band(district+seed_,size/131072.);
    let ridge = grain_band(4.*district+.24*slab.agr+seed_,size/29491.);
    let fold = grain_band(16.*district+.27*ridge.bgr,size/7168.);
    let bench = bench_at(at/512.+.19*fold.agr+seed_,size/441.);
    let bed = grain_band(at/32.+.11*bench.gbr,size/26.);
    let broad = .46*(slab.g-.5)+.56*(ridge.a-.5)+.68*(fold.g-.5)+.62*(bench.a-.5)+.48*(bed.g-.5);
    var tint = vec3f(1.+broad);
    var slope = vec3f(0);
    var gloss = rough;
    let volcanic = id==2u || id==12u;
    let sand = id==4u || id==21u;
    let dark = id<=11u || id==15u || id==25u || id==28u;
    let frozen = !dark && !sand && !volcanic;
    if (frozen) {
        // Blue troughs have pale lips. Rust lies in the broken ice on
        // Europa, while Triton has dark deposits over its pink plains.
        let line = abs(fold.r-.5+.45*(ridge.g-.5)+.33*(bench.g-.5)+.11*(bed.a-.5));
        let trough = (1.-smoothstep(.006,.036,line))*(1.-smoothstep(14.,130.,size));
        let rim = (1.-smoothstep(.006,.027,abs(line-.052)))*(1.-smoothstep(5.,70.,size));
        var vein = vec3f(.21,.54,.73);
        if (id==13u) { vein = vec3f(.68,.24,.13); }
        if (id==29u) { vein = vec3f(.33,.25,.35); }
        if (id==22u || id==14u) { vein = vec3f(.32,.33,.41); }
        let split = mix(vec3f(1.+rim*.33),vein,trough*.82);
        if (id==14u || id==23u || id==26u) {
            // Grooved terrain on Ganymede, Miranda and Titania.
            let sets = grain_band(16.*district*vec3f(1,8,2)+.22*ridge.agr,size/990.);
            tint *= split*(1.+.84*(sets.g-.5));
        } else if (id==22u || id==29u || id==30u) {
            let dust = smoothstep(.44,.67,ridge.r+.61*(fold.g-.5)+.29*(bed.g-.5));
            tint *= mix(split,vec3f(.43,.33,.31),.72*dust);
        } else { tint *= split; }
    } else if (volcanic) {
        let crust = smoothstep(.47,.67,bench.g+.21*(fold.a-.5)+.13*(bed.b-.5));
        let burnt = select(vec3f(.46,.29,.26),vec3f(.48,.16,.09),id==12u);
        tint *= mix(vec3f(1.09,1.04,.92),burnt,crust);
    } else if (sand) {
        let bar = sand_ripples(at/8.,.16*bench.agr,size/8.)*(1.-smoothstep(.55,2.1,size));
        tint *= vec3f(1.+bar*.87,1.+bar,1.+bar*1.14);
    } else {
        let exposed = smoothstep(.38,.69,bench.r+.21*(bed.g-.5));
        tint *= mix(vec3f(.79,.76,.72),vec3f(1.17,1.22,1.27),exposed);
    }
    if (size<.4) {
        let visible = 1.-smoothstep(.045,.4,size);
        let chip = grain_band(fine/4.+.16*bed.agr+seed_,size/3.5);
        let u = fine*2.+.12*chip.brg;
        let flake = detail_at(u,size*2.35);
        let grain = detail_at(fine*16.+.17*flake.grb+seed_,size*19.);
        let grit = detail_at(fine*64.+.14*grain.brg,size*74.);
        // The slope of the broken plate affects the light on its edge.
        // Leave the true normal to the shadow bias and the walker.
        let e = .021;
        let dx = detail_at(u+vec3f(e,0,0),size*2.35);
        let dy = detail_at(u+vec3f(0,e,0),size*2.35);
        let dz = detail_at(u+vec3f(0,0,e),size*2.35);
        let grad = vec3f(dx.b,dy.b,dz.b)-flake.b;
        slope = (grad*.94+.31*(grain.agr-.5)+.21*(grit.rga-.5))*visible;
        let dust = .62*(chip.g-.5)+.58*(flake.a-.5)+.78*(grain.g-.5)+.56*(grit.g-.5);
        let fresh = smoothstep(.52,.73,flake.b+.18*(grain.a-.5));
        var rock = vec3f(.91+dust+.44*fresh);
        if (frozen || volcanic) {
            let line = abs(chip.r-.5+.19*(flake.g-.5)+.056*(grain.a-.5));
            let broken = (1.-smoothstep(.006,.036,line))*(1.-smoothstep(.01,.08,size));
            let lip = (1.-smoothstep(.004,.023,abs(line-.047)))*(1.-smoothstep(.01,.08,size));
            let ice = select(vec3f(.17,.48,.68),vec3f(.57,.21,.08),id==13u);
            rock *= mix(vec3f(1.+.25*lip),select(ice,vec3f(.25,.135,.095),volcanic),broken);
            if (frozen) { gloss = mix(rough,.32,visible*fresh); }
        } else if (sand) {
            let bend = .046*chip.rga+.021*flake.gbr;
            let ripple = sand_ripples(at*4.,bend,size*4.);
            rock *= 1.+.84*ripple;
            slope *= .62;
        } else {
            // Dark chips and light inclusions scatter through the dust.
            let fleck = smoothstep(.56,.72,grain.b+.17*(grit.g-.5));
            rock *= mix(vec3f(.98),vec3f(.47,.49,.59),fleck)+.56*smoothstep(.62,.85,grain.r);
        }
        tint *= mix(vec3f(1),rock,visible);
    }
    let amount = share*select(1.,.44*(1.-smoothstep(.07,.4,size)),home);
    let normal = normalize(n-(slope-n*dot(n,slope))*amount);
    return Finish(mix(vec3f(1),clamp(tint,vec3f(.18),vec3f(2.2)),amount),normal,mix(rough,gloss,amount));
}
