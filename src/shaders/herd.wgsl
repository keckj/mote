// WHY: the pass that places the feet and the one that paints the coat
// need the same stride. All distances on the animal are in body lengths.
const LOCAL = 17u;
const FAMILY = 9u;
const PACK = 12u;
const ROAMING = 27u;
const STAG = 0u;
const DOE = 1u;
const FAWN = 2u;
const FOX = 3u;
const HARE = 4u;
const BEAR = 5u;
const CUB = 6u;
const WOLF = 7u;
const BEAR_STRIDE = 0.79;
struct Pose {
    root: vec3f, size: f32,
    ahead: vec3f, gait: f32,
    up: vec3f, kind: u32,
    floor_: vec4f,
    light: f32, fade: f32, hop: f32, time: f32,
    orbit: f32,         // radius in body lengths
    member: u32,
}

// A whole number of strides brings the same four paws to rest at the
// clearing. The two diagonal pairs trot together. During stance rotate
// each paw back through exactly the arc travelled by the shoulders.
fn wolf_strides(orbit: f32) -> f32 {
    return round(6.2831853*orbit/0.93);
}

fn wolf_step(gait: f32, leg: u32, orbit: f32, member: u32) -> vec4f {
    let front = leg<2u;
    let side = select(-1.0,1.0,leg%2u!=0u);
    let first = (front==(side>0.0)) == (member%2u==0u);
    let t = fract(gait+select(0.04,0.54,first));
    let swing = max(0.0,(t-0.58)/0.42);
    // At rest bring the paws under the shoulders. Shorten the actual
    // prints on either side of the stop so a planted paw never skates.
    let steps = wolf_strides(orbit);
    let prints = gait+vec2f(0.29,1.29)-t;
    let stop = steps*round(prints/steps);
    let targets = mix(stop,prints,0.26+0.74*smoothstep(vec2f(0.26),vec2f(1.46),abs(prints-stop)));
    let a = (mix(targets.x,targets.y,smoothstep(0.0,1.0,swing))-gait)*6.2831853/steps;
    let lift = 4.0*swing*(1.0-swing);
    let r = orbit+side*(0.092+0.026*lift);
    let reach = select(-0.355,0.36,front);
    return vec4f(r*cos(a)-reach*sin(a)-orbit,0.103*lift*lift,r*sin(a)+reach*cos(a),a);
}

fn step_of(kind: u32, gait: f32, leg: u32) -> vec3f {
    let fox = kind == FOX;
    let hare = kind == HARE;
    let front = leg<2u;
    let side = select(-1.0,1.0,(leg&1u)!=0u);
    if (hare) {
        let arc = 4.0*gait*(1.0-gait);
        let swing = arc*(2.0*gait-1.0);
        return vec3f(side*select(0.158,0.099,front),0.0,
            select(-0.198-0.39*arc+0.62*swing,0.306+0.53*swing,front));
    }
    let angle = gait + select(3.141593,0.0,front == (side>0.0));
    let stride = 0.19;
    let reach = 0.39;
    return vec3f(side*select(0.145,0.099,fox),0.49*stride*max(0.0,sin(angle)),
        select(-reach,reach,front)+stride*cos(angle));
}

// A hind foot lands before the forefoot on its side. Keep the sole
// fixed on the curved path for 61 percent of a stride. Rotate its
// toes back by the same angle as the shoulders have turned since.
fn bear_step(gait: f32, leg: u32, orbit: f32) -> vec4f {
    let front = leg<2u;
    let side = select(-1.0,1.0,(leg&1u)!=0u);
    let t = fract(gait + select(0.0,0.5,side>0.0) + select(0.24,0.0,front));
    let swing = max(0.0,(t-0.61)/0.39);
    let a = BEAR_STRIDE*(0.305-t+smoothstep(0.0,1.0,swing))/orbit;
    let lift = 4.0*swing*(1.0-swing);
    let r = orbit+side*(0.169+0.023*lift);
    let reach = select(-0.355,0.366,front);
    return vec4f(r*cos(a)-reach*sin(a)-orbit,0.076*lift*lift,r*sin(a)+reach*cos(a),a);
}
