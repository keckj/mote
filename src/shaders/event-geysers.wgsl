//! uses living event
// WHY: jets leave separate breaks in the ice. Slow grains fall back.
// A small, fast fraction escapes and spreads along the moon's orbit.
@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let a = dice(i+2468u);
    let b = dice(i+64853u);
    let vent = dice((i%11u)+227u);
    let fly = i%7u==0u;
    let rate = S.cycle*select(3.,1.,fly);
    let t = fract(unit(hash(i+32u))+rate);
    let age = t*2.;
    let root = .09*(f32(i%11u)-5.)+.104*(vent.x-.5);
    let peak = .16+.63*vent.z;
    let cone = (.008+.109*a.w*a.w)*turn(TAU*a.y);
    let burst = .86+.14*cos((rate-t+vent.y)*TAU);
    let h = select(peak*(2.*age-age*age)*burst*(.42+.60*a.z),1.85*age-.38*age*age,fly);
    let spread = age*(cone+vec2f(.41*root+.13*(vent.w-.5),.054));
    let lane = (b.y-.5)*.024;
    let curl = (.09+.21*vent.w)*h*h;
    let mist = select(vec2f(0),.09*age*(b.xy-.5),fly);
    let p = vec3f(root+spread.x+lane+curl+mist.x,h-.012,spread.y+vent.y*.28+mist.y);
    let lit = mix(vec3f(.12,.39,.91),vec3f(.85,1.,1.),b.z);
    let fade = (1.-smoothstep(.65,1.,t))*(.92+.08*cos(71.*t));
    if (fly) {
        // Trace the escaping plume to the east. A veil of diffuse
        // grains catches sunlight between the sharper streams.
        let ray = vec3f((.18+.42*vent.w)*h+.18*root,1.,.04);
        let flare = .58+.42*cos(TAU*(vent.y+2.*rate-.87*age));
        let height = .29+.91*vent.x;
        let rise = (.22+.73*smoothstep(.03,.42,h))*flare*(1.-smoothstep(.18*height,height,h));
        return streak(v,p,.047*ray,.009+.019*b.z,vec4f(lit*rise*.174,0));
    }
    if (i%12u==0u) {
        return streak(v,p,vec3f(.003,.018*(1.-age),.001),.0025+.003*a.z,vec4f(lit*fade*.49,0));
    }
    return spark(v,p,.007+.042*t,lit*fade*(.024/(1.+56.*t)+.007*t));
}

// Seen against sunlit ice, the spray scatters light from the surface.
// Bound its brightness here while keeping faint grains against the sky.
@fragment
fn shine(s: Flake) -> @location(0) vec4f {
    let uv = s.at.xy / F.shown * vec2f(F.width,F.height) + F.shift;
    let floor_ = ground_near(uv);
    if (floor_*F.near > s.at.z*F.deep) { discard; }
    let ink = glow(s);
    if (floor_==0.) { return ink; }
    let gap = F.deep/floor_-F.near/s.at.z;
    let mist = ink.b*.58*smoothstep(0.,.056*S.scale,gap);
    return vec4f(mist*vec3f(.48,.81,1.),mist);
}
