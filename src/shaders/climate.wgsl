// WHY: the soil, grass and tree crowns share a growing season. Let
// rain belts meander across latitudes without a seam at the meridian.
fn climate(up: vec3f) -> vec3f {
    let lat = abs(up.y);
    let rain = 0.5+0.27*sin(11.0*up.x+4.0*up.z)+0.23*sin(15.0*up.z+6.0*up.y);
    let lush = (1.0-smoothstep(0.12,0.35,lat))*smoothstep(0.11,0.61,rain);
    let dry = (1.0-smoothstep(0.075,0.25,abs(lat-0.31)))*(1.0-smoothstep(0.35,0.77,rain));
    let cold = smoothstep(0.63,0.81,lat+0.036*(rain-0.5));
    return vec3f(lush,dry,cold)*F.biomes;
}

fn soil_tint(up: vec3f, colour: vec3f) -> vec3f {
    let biome = climate(up);
    let green = smoothstep(0.005,0.064,colour.g-colour.b);
    var tint = mix(vec3f(1),vec3f(0.49,1.31,0.86),biome.x*green);
    tint = mix(tint,vec3f(1.70,0.96,0.49),biome.y*(0.42+0.58*green));
    tint = mix(tint,vec3f(1.19,0.68,0.86),biome.z*green);
    return clamp(colour*tint,vec3f(0),vec3f(1));
}
