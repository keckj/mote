// WHY: each duckling follows a slightly shorter or longer turn in
// open water. The ripples use the very same position and heading.
const BROOD = 6u;
const POOL = vec2f(92.5,-205.65);
const WATERLINE = -28.52;
fn swimmer(i: u32) -> vec4f {
    let k = f32(i);
    let young = min(1.0,k);
    let side = select(-1.0,1.0,(i & 1u)==1u);
    let t = F.wind;
    let phase = t*0.141-1.65-k*0.145-young*(0.075+0.034*sin(t*0.91+k*3.1));
    let offset = young*(0.22*side+0.18*sin(0.86*t+k*2.7));
    let radius = vec2f(4.3,3.85)+offset;
    let pos = POOL+radius*vec2f(sin(phase),cos(phase));
    let dir = normalize(radius*vec2f(cos(phase),-sin(phase)));
    return vec4f(pos,dir);
}
