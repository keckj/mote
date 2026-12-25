//! uses living event regions
// WHY: an ocean or a ridge must stay on the same piece as the shell cracks.
// Turn each plate about its own pivot. Only ejecta follow individual paths.
fn tumble(p: vec3f, axis: vec3f, angle: f32) -> vec3f {
    let c = cos(angle);
    return p*c + cross(axis,p)*sin(angle) + axis*dot(axis,p)*(1.-c);
}

fn orbit(p: vec3f, phase: f32, tilt: f32) -> vec3f {
    let side = whirl(p.xz,phase);
    let slant = whirl(vec2f(p.y,side.y),tilt);
    return vec3f(whirl(vec2f(side.x,slant.x),-.24),slant.y);
}

@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    // Draw the two loose grains per sample last. Even a transparent
    // edge writes depth, and used to punch holes in a later solid.
    let count = arrayLength(&routes)/2u;
    let dust = i>=count*30u;
    let k = select(i/30u,i%count,dust);
    let piece = i%30u;
    let route = ends(k);
    let site = normalize(route[0]);
    let rock = routes[count+k];
    let pivot = ends(rock.x);
    let pole = normalize(pivot[0]);
    let edge = unpack2x16snorm(rock.y);
    let a = dice(rock.x+5138u);
    let b = dice(i+4881u);
    let c = dice(k+12573u);
    let t = S.cycle;
    let clock = min(t,1.-t);
    let delay = .041*a.x+.023*pole.y;
    let split = smoothstep(.146+delay,.337+delay,clock);
    let spread = smoothstep(.241+delay,.48,clock);
    let open = smoothstep(.06,.172+delay,clock);
    let phase = TAU*t;
    let spin = phase-.23*sin(phase)+spread*(.64-1.6*length(pivot[1]));
    let tilt = .46*spread;

    // Fine dust gathers in two narrow wakes. Large sparks leave the
    // same opening and move out to their own matched orbit.
    if (dust) {
        let alive = smoothstep(.126+delay,.24+delay,clock);
        if (alive<=0.) { return empty(); }
        let dt = alive*(.3+.7*spread);
        let trail = b.w<.57;
        let ring = route[1]*vec3f(2.58,2.25,1.83);
        let arc = normalize(ring.xz)*(1.79+.18*sign(b.z-.5)+.043*c.y);
        let wake = vec3f(arc.x,.14*sign(b.z-.5)+ring.y*.12,arc.y);
        let orbit_ = select(ring,wake,trail);
        let grit = mix(site*(.825+(.22+.89*b.x)*split),orbit_,spread);
        let p = grit+(.007+.054*dt)*(b.xyz-.5);
        let q = orbit(p,phase+dt*(1.12+.54*b.y-1.6*length(route[1])),tilt);
        let heat = mix(vec3f(1,.32,.052),vec3f(1,.88,.57),c.x);
        let width = select(.00135+.005*b.w*b.w,.0023+.0017*b.x,trail);
        let beam = select(.33+1.6*b.z,.13+.58*c.w,trail);
        let colour = vec4f(heat*beam,.32)*alive;
        return ellipse(v,q,vec2f(width),vec2f(1,0),colour,vec2f(1,0));
    }

    // Each sample carries the outer surface, a dark underside and a
    // cut face along the nearest fault. Tangent distances are in radians.
    let east = normalize(cross(site,vec3f(0,1,0)));
    let along = cross(site,east);
    let inward = unpack2x16snorm(rock.z);
    let face = normalize(east*inward.x+along*inward.y);
    let wall = piece>=21u && edge.x<.048;
    let skin = piece<16u;
    let offset = turn(f32(piece)*2.39996323+TAU*c.w)*.0106*sqrt((f32(piece%16u)+.5)/16.);
    let uv = east*offset.x+along*offset.y;
    let gap = max(0.,edge.x+dot(uv,face));
    let u = normalize(site+uv-select(vec3f(0),edge.x*face,wall));
    let mass = strata(u*2.7,1409u);
    let ridge = strata(outcrop(u+.19*mass.xyz)*7.94,8123u);
    let cliff = strata(outcrop(u+.073*ridge.yzx)*19.7,5108u);
    let scree = strata((u+.029*cliff.xyz)*54.,4261u);
    let sea = mass.w+.6*ridge.y+.31*cliff.x+.15*scree.a+.043*(b.x-.5);
    let coast = smoothstep(-.037,.018,sea);
    let radius = .876+.046*max(.0,sea);
    let depth = select(select(1.,(f32(piece)-20.87+.85*b.y)/9.,wall),0.,skin);
    let bottom = .714+.092*ridge.y+.061*cliff.z-.14*edge.y;
    let relief = strata(u*24.2+depth*face*4.8,2013u);
    let shell = u*mix(radius,bottom,depth)+depth*(1.-depth)*.073*relief.xyz;
    let centre = .78*pole;
    let axis = normalize(a.yzw-.5);
    let angle = split*(a.y-.5)*1.5+spread*(a.z-.5)*4.8;
    let scale = 1.-.19*split-spread*(.11+.42*a.w);
    let carried = tumble(shell-centre,axis,angle)*scale;
    let lift = pole*((.35+.38*a.z)*split);
    let belt = pivot[1]*vec3f(2.53,2.25,1.78);
    let body = mix(centre+lift,belt,spread)+carried;

    let pos = orbit(body,spin,tilt);
    let rough = (.17*cliff.xyz+.12*scree.xyz+select(.61*relief.xyz,vec3f(0),skin))*open;
    let side = select(-u,-face,wall);
    let normal = normalize(select(side,u,skin)+rough);
    let n = orbit(tumble(normal,axis,angle),spin,tilt);
    let star = .25+.19*split+.93*max(0.,dot(local(n),F.disc_sun));
    let limb = pow(1.-saturate(-n.z),3.);
    let water = mix(vec3f(.021,.071,.172),vec3f(.075,.75,.78),smoothstep(-.42,.01,sea));
    let stone = mix(vec3f(.17,.142,.12),vec3f(.81,.55,.31),smoothstep(-.28,.25,ridge.z+.21*mass.x));
    let haze = smoothstep(.108,.32,.43*mass.y+ridge.z+.089*abs(u.y)+.79*cliff.w+.54*scree.y);
    let globe = mix(mix(water,stone,coast),vec3f(.88,.9,.98),.79*haze)*(.98+.32*scree.x+.21*cliff.y);
    let basalt = vec3f(.21,.225,.264)*(.8+.44*cliff.z+.43*scree.y+.58*relief.x);
    let surface = select(basalt,globe,skin)*star;
    let sky = select(vec3f(0),vec3f(.15,.43,.84)*limb*(1.-split),skin);
    let onset = smoothstep(.05,.157,clock-.029*mass.y-.031*u.x);
    let fault = (exp(-185.*gap)+.14*exp(-38.*gap))*onset;
    let vein = exp(-18.*abs(.54*ridge.x+.68*relief.y+.25*cliff.w));
    let bed = exp(-15.*abs(depth-.74+.13*relief.z+.24*cliff.x));
    let melt = (.045+1.06*vein+1.18*bed+.49*depth*depth)*open;
    let heat = select(melt,1.53*fault,skin)*(1.-.48*spread);
    let fire = vec3f(1.,.183,.013)*heat+vec3f(1.,.88,.43)*heat*heat*.26;
    let width = select(select(.0073,.009,wall),.0051,skin)*mix(scale,1.,.51*spread);
    return ellipse(v,pos,vec2f(width),vec2f(1,0),vec4f(surface+sky+fire,1),vec2f(0));
}

@fragment
fn shine(s: Flake) -> @location(0) vec4f {
    let r = dot(s.uv,s.uv);
    if (r>1. || behind_ground(s.at)) { discard; }
    if (s.kind.x>.5) { return glow(s); }
    return s.ink;
}
