//! uses living event
// WHY: at grazing angles blocks above and below the thin ring cross
// the eye independently. Rotate each chipped silhouette about its centre.
@vertex
fn place(@builtin(vertex_index) v: u32,@builtin(instance_index) i: u32) -> Flake {
    let row = vec2f(f32(i&255u),f32(i>>8u))-128.;
    let cell = bitcast<vec2u>(vec2i(S.grid+row));
    let id = hash2(cell.x,cell.y);
    let a = dice(id+8417u);
    let b = dice(id+477u);
    let xz = (row+(a.xy-.5)*.81)*.058;
    let here = .058*(S.grid+row);
    let lane = .5+.5*sin(6.*here.x+4.*here.y+1.6*cos(4.*here.y));
    let size = (.002+.024*b.w*b.w*b.w)*(.33+.67*lane);
    let spin = TAU*(b.x+S.cycle*select(-1.,1.,a.z>.48));
    let p = vec3f(xz.x+.04*sin(spin),(.076+.16*lane)*(a.z-.5)+.011*cos(spin),xz.y+.086*cos(spin));
    let range = length(there(p))/S.scale;
    let fade = 1.-smoothstep(4.,6.,range);
    let opacity = smoothstep(.72,1.81,range/size);
    if (fade<=0. || opacity<=0.) { return empty(); }
    let tint = mix(vec3f(.39,.48,.61),vec3f(1.,.88,.69),b.y);
    return ellipse(v,p,size*vec2f(1.13,.53+.53*a.w)*fade,turn(spin),vec4f(tint,1)*opacity,vec2f(spin,b.z*32.));
}

@fragment
fn shine(s: Flake) -> @location(0) vec4f {
    let footprint = length(fwidth(s.uv));
    if (behind_ground(s.at)) { discard; }
    let q = s.uv;
    let seed_ = s.kind.y;
    let bend = q+vec2f(sin(q.y*4.+seed_),cos(q.x*3.+seed_))*.061;
    let rim = max(length(bend),max(abs(q.x-.41*q.y),abs(q.y+.47*q.x))*1.07);
    let chip = sin(17.*q.x+seed_)*cos(14.*q.y-seed_);
    if (rim > .92+.044*chip) { discard; }
    // Boundaries are the bisectors of unevenly spaced crystals. A
    // regular square lattice showed through the largest passing blocks.
    let rock = whirl(bend,seed_)+.11*turn(6.*q.x-4.*q.y);
    let point = rock*3.6+seed_;
    var first = 5.;
    var second = 5.;
    var flaw = .0;
    for (var k=0u;k<9u;k++) {
        let o = vec2f(f32(k%3u),f32(k/3u))-1.;
        let id = bitcast<vec2u>(vec2i(floor(point)+o));
        let sample_ = dice(hash2(id.x,id.y));
        let r = o+.13+.74*sample_.xy-fract(point);
        let d = dot(r,r);
        second = min(second,max(first,d));
        if (d<first) { first = d; flaw = 2.*sample_.z-1.; }
    }
    let frost = exp(-48.*(second-first));
    let crack = .56*flaw+.28*sin(rock.y*32.+seed_+7.*second)+.16*chip;
    // Grains smaller than a pixel average to grey as a block recedes.
    let detail = 1.-smoothstep(.004,.016,footprint);
    let salt = detail*(unit(hash2(bitcast<u32>(i32(rock.x*157.)),bitcast<u32>(i32(rock.y*157.))))-.5);
    let normal = normalize(vec3f(whirl(bend+.105*vec2f(flaw,crack)+.036*salt,s.kind.x),sqrt(max(.0,1.-rim*rim))));
    let sun = vec3f(dot(F.sun,F.right),-dot(F.sun,F.up),-dot(F.sun,F.ahead));
    let light = max(0.,dot(normal,sun));
    let flash = pow(saturate(dot(normal,normalize(sun+vec3f(.0,.0,1.001)))),16.);
    let back = .31*smoothstep(.57,.96,rim)*max(.0,-sun.z);
    let col = s.ink.rgb*(.17+.86*light+.069*flaw+.045*crack+.079*frost+.062*salt)
        + vec3f(.62,.85,1.)*((back+.67*flash)*s.ink.a);
    return vec4f(col,s.ink.a);
}
