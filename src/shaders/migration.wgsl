// WHY: distant brush strokes hand over to feathered geese on the
// very same beat. The leader of each V is also a visitor's perch.
struct Crossing {
    at: vec3f, beat: f32,
    forward: vec3f, visible: f32,
    close: f32,
}
fn migrating(i: u32) -> Crossing {
    let dice = unpack4x8unorm(hash(i + 15313u));
    let rank = f32((i%19u+1u)/2u);
    let s = select(1.0,-1.0,((i%19u)&1u)!=0u);
    let group = f32(i/19u);
    let t = F.wind;
    let x = fract((13.0*t+637.0*group+843.0)/1800.0)*1800.0-900.0-3.8*rank;
    let z = 135.0+group*39.0+26.0*sin(0.009*x)+s*select(0.0,4.4*rank+dice.x,rank>0.0);
    let beat = 11.0*t+dice.x*23.0;
    let effort = smoothstep(-0.2,0.6,sin(t+dice.y));
    let h = 50.0+group*9.0+4.0*sin(0.017*x)+select(0.0,0.31*sin(2.5*t+dice.y*5.0),rank>0.0);
    let p = F.valley+F.bank_x*x+F.bank_z*z+F.bank_up*h;
    let vis = (1.0-dusk(F.sun,F.bank_up))*(1.0-smoothstep(640.0,780.0,abs(x)));
    let forward = normalize(F.bank_x+0.234*cos(0.009*x)*F.bank_z+0.068*cos(0.017*x)*F.bank_up);
    let pixels = shown_focal()/max(F.near,dot(p,F.ahead));
    return Crossing(p,0.08+0.83*sin(beat)*effort,forward,vis,smoothstep(5.0,17.0,pixels*F.bird_detail));
}

// Both pictures turn with the bird and bend at the same wrist.
fn goose_body(g: Crossing) -> mat3x3f {
    let right = normalize(cross(g.forward,F.bank_up));
    return mat3x3f(right,cross(right,g.forward),g.forward);
}

struct FlightWing { arm: vec3f, hand: vec3f }
fn goose_wing(g: Crossing, body: mat3x3f, s: f32) -> FlightWing {
    let beat = g.beat;
    let angle = beat*0.73-0.21;
    return FlightWing(s*body[0]*cos(beat)+body[1]*sin(beat),s*body[0]*cos(angle)+body[1]*sin(angle));
}
