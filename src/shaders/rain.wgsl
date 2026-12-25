// WHY: the same flood and germination fronts cross Mars on the chart,
// through another world's sky and underfoot. Only the last few miles
// replace the surveyed height with the height of the actual splat.
fn martian_air() -> f32 { return smoothstep(0.08,0.84,F.terra.x); }

fn catchment(n: vec3f) -> vec4f {
    let uv = vec2f(atan2(n.z,n.x)*0.15915494,asin(clamp(n.y,-1.0,1.0))*0.31830989)+0.5;
    let p = textureSampleLevel(basins,repeat_,vec2f(uv.x,clamp(uv.y,0.001,0.999)),0.0);
    return vec4f(p.xy*4080.0-1600.0,p.zw);
}

fn lake_level(p: vec4f) -> f32 {
    // The survey spans kilometres. Give the last forty metres a
    // separate, overlapping rise so a beach can take several seconds.
    let age = F.terra.x-p.z;
    let valley = 1.0-smoothstep(-0.109,0.024,age);
    let bank = 1.0-smoothstep(-0.047,0.15,age);
    return p.y-(1810.0+p.y)*valley*valley-40.0*bank;
}

fn liquid(n: vec3f, p: vec4f) -> f32 {
    return smoothstep(-0.095,0.018,F.terra.x-p.z)*smoothstep(-1460.0,-765.0,p.y)
        *(1.0-smoothstep(0.81,0.965,abs(n.y)));
}

// A loose stone and a stone already in the field both have the
// smoother finish from skin.wgsl, even on a level, sunny top.
fn bank_soil(rough: f32) -> f32 {
    return smoothstep(0.75,0.93,rough);
}

// Colonies start at wet roots. A sheltered hollow greens before
// the ridge above it, including on the far side of the same lake.
fn sprout(n: vec3f, p: vec4f, grain: f32) -> f32 {
    let dry = smoothstep(25.0,1260.0,p.x-p.y);
    let start = clamp(p.w-0.058+0.058*dry+0.17*(0.5-grain),0.55,0.91);
    let mild = smoothstep(start,min(1.0,start+0.205),F.terra.x);
    return mild*(1.0-smoothstep(0.71,0.93,abs(n.y)));
}

fn living_soil(n: vec3f, p: vec4f, dry: vec3f, grain: f32, ground: f32) -> vec3f {
    let height = max(0.0,p.x-lake_level(p));
    let bank = liquid(n,p);
    let damp = 1.0-smoothstep(270.0,2060.0,height-1250.0*(grain-0.5));
    // Darken the sand ahead of the waterline. Leave a mineral margin
    // and keep the dry colour and grain of the higher rock.
    let rain = smoothstep(-0.12,0.12,F.terra.x-p.z)*damp;
    let silt = (1.0-smoothstep(0.0,4.0+4.0*grain,height))*bank;
    let soil = dry*mix(vec3f(1),vec3f(0.34,0.57,0.67),0.81*rain+0.19*silt);
    let margin = mix(soil,vec3f(0.23,0.125,0.058)*(0.65+dry.r),0.54*silt*ground);
    let wet = smoothstep(0.20,0.88,grain+0.15*(damp-0.5));
    let shoots = mix(vec3f(0.133,0.155,0.038),vec3f(0.017,0.082,0.033),wet);
    let shade = (0.53+0.85*min(0.8,dry.r))*(0.91+0.18*grain);
    let cover = sprout(n,p,grain)*smoothstep(0.55,4.0+2.6*grain,height)*ground;
    return mix(margin,shoots*shade,saturate(F.terra.w*cover*(0.10+0.90*damp)));
}
