// WHY: the survey replaces the individual rocks and blades in orbit.
// The changing air, its shadow and the lakes all turn with Mars.
fn new_mars(n: vec3f, dry: vec3f, sun: vec3f, back: vec3f, width: f32) -> vec3f {
    let p = catchment(n);
    let land = detail_at(n*1.63,width*1.63);
    let grain = detail_at(n*8.6,width*8.6);
    let rain = saturate(0.68*land.g+0.49*grain.b-0.17*land.a);
    let depth = lake_level(p)-p.x+(grain.g-0.5)*138.0;
    let blur = clamp(width*34000.0,32.0,290.0);
    let flooded = liquid(n,p)*smoothstep(-blur,blur,depth);
    let glint = pow(clamp(dot(reflect(-back,n),sun),0.0,1.0),138.0);
    let sea = mix(vec3f(0.026,0.168,0.187),vec3f(0.004,0.039,0.094),smoothstep(-60.0,438.0,depth));
    let water = sea*(0.78+0.46*land.g) + vec3f(0.19,0.21,0.22)*glint;
    let soil = living_soil(n,p,dry,rain,1.0);
    let globe = mix(soil,water,flooded);
    let air = martian_air();
    if (F.cloud_cover<=0.0 || air<=0.0) { return globe; }

    // Condensation starts over the thawing basins. Carry the upper
    // layer eastwards on the same clock when the visitor rewinds.
    let east = cross(vec3f(0,1,0),n);
    let jet = east*(0.062+0.092*land.r)*F.terra.x;
    let curl = detail_at((n-jet)*3.1,width*3.1);
    let q = normalize(n-jet+0.057*(curl.bgr-0.5));
    let at = q*6375.4-breeze_at(q,weather_time());
    let mass = F.cloud_cover*(0.72+0.23*air);
    let front_ = overcast(at,6375.4*width,mass);
    let shadow = overcast(at+sun*62.0,6375.4*width,mass);
    let humid = air*(0.28+0.72*smoothstep(-0.16,0.21,F.terra.x-p.z));
    let light = vec3f(0.82,0.89,0.95)*(0.62+0.4*curl.g+0.37*(front_-shadow));
    return mix(globe*(1.0-0.27*shadow*humid),light,front_*0.67*humid);
}
