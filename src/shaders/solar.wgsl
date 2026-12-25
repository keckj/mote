//! uses stars fronts overcast blue tone bowls planets saturn satellites low photosphere regions province climate rain thaw
// WHY: at chart scale each world fits in one splat. Draw it in its own local
// frame so the same bands and shadows hold from the overview to low orbit.
struct MapView {
    pixels: vec2f, focal: f32, scale: f32,
    right: vec3f, wind: f32,
    up: vec3f, lines: f32,
    eye: vec3f, exposure: f32,
    centre: vec3f, stars: f32,
    sky_axis: vec3f, ocean: f32,
    high: f32, convergence: f32, eruptions: f32, opacity: f32,
    ring_eye: vec4f, ring_height: f32, ice: f32, hexagon: f32,
    ice_phase: f32,
    terra: vec4f,
    cloud_cover: f32, weather_time: f32, biomes: f32,
    craters: f32, crater_contrast: f32,
}
struct Globe {
    bounds: vec4f, offset: vec3f, radius: f32,
    order: u32, turn: f32, strength: f32, path: f32,
    sun: vec3f,
}
const SKY_ID = 0xffffffffu;
const BELT_ID = 0xfffffffeu;
@group(0) @binding(0) var<uniform> F: MapView;
@group(0) @binding(1) var<storage, read> bodies: array<Globe>;
@group(0) @binding(2) var mist: texture_3d<f32>;
@group(0) @binding(3) var repeat_: sampler;
@group(0) @binding(5) var fronts: texture_cube<f32>;
@group(0) @binding(6) var basins : texture_2d<f32>;
fn weather_time() -> f32 { return F.weather_time; }
fn display_light(value: vec3f) -> vec3f { return shown(value); }
fn vapour(p: vec3f) -> vec4f { return textureSampleLevel(mist, repeat_, p, 0.0); }

struct Patch {
    @builtin(position) pos: vec4f,
    @location(0) xy: vec2f,
    @location(1) @interpolate(flat) id: u32,
    @location(2) @interpolate(flat) strength: f32,
}

@vertex fn place(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Patch {
    let square = array(vec2f(-1,-1),vec2f(1,-1),vec2f(-1,1), vec2f(-1,1),vec2f(1,-1),vec2f(1,1));
    var xy = square[v];
    var pixel = xy;
    var id = SKY_ID;
    var strength = 1.0;
    if (i > 0u) {
        let belt = select(0u, 3400u, F.lines > 0.0);
        if (i <= belt) {
            id = BELT_ID;
            let dice = unpack4x8unorm(hash(i));
            let r = 14.56 + (dice.x + dice.y - 1.0) * 1.16;
            let angle = unit(hash(i + 5309u)) * 6.283185 + F.wind * (0.016 - 0.002 * (r - 14.56));
            let p = vec3f(cos(angle)*r, (dice.z - 0.5)*0.54, sin(angle)*r) - F.centre;
            let size = 0.86 + dice.w * dice.w * min(2.6, F.scale * 0.063);
            strength = (0.09 + dice.w * 0.36) * F.lines;
            pixel = F.pixels * 0.5 + vec2f(dot(p, F.right), -dot(p, F.up)) * F.scale + size * xy;
        } else {
            id = bodies[i - belt - 1u].order;
            let b = bodies[id].bounds;
            strength = bodies[id].strength;
            pixel = b.xy + xy * b.zw;
            if (strength == 0.0) { pixel = vec2f(-1.0); }
        }
        pixel = pixel / F.pixels * 2.0 - 1.0;
    }
    return Patch(vec4f(pixel.x, -pixel.y, 0.0, 1.0), xy, id, strength);
}

fn galaxy(xy: vec2f) -> vec3f {
    let uv = xy * 0.5 * F.pixels;
    let d = normalize(F.right * uv.x - F.up * uv.y - F.eye * F.focal);
    // Keep the brighter galactic band behind the paths in the overview.
    // By the time the paths disappear we see the stars of the flight.
    let flight = 2.7 * starlight(d,-1.0);
    if (F.lines == 0.0) { return shown(flight); }
    let wave = vapour(d * 0.91);
    let veil = vapour(d * 2.7 + 0.14 * wave.rgb);
    let cloud = vapour(d * 9.0);
    let lane = dot(d, normalize(vec3f(-0.45, 0.83, -0.5))) + 0.076 * (wave.g - 0.5);
    let dust = 0.56 * wave.r + 0.36 * wave.g + 0.42 * veil.g + 0.22 * cloud.a - 0.54;
    let band = exp(-24.0 * lane*lane);
    let tint = mix(vec3f(0.020,0.043,0.098), vec3f(0.095,0.053,0.054), smoothstep(0.32,0.85,veil.r));
    let cloudlight = tint * max(dust,0.0) * (0.055 + band * (0.22 + 0.36 * veil.b));
    let stars = 5.8 * stars_in(d, 56.0, 0.19) + 2.6 * stars_in(d, 153.0, 0.043 + 0.14 * band)
        + 0.56 * stars_in(d, 332.0, 0.05 + 0.39 * band);
    var sky = vec3f(0.00055,0.00105,0.0024) + F.stars * (cloudlight + stars);
    if (F.lines > 0.0 && abs(F.eye.y) > 0.01) {
        // Intersect the plane of the paths. Project the radial gradient back
        // onto the screen so each hairline stays one pixel wide at the sides.
        let plane = F.centre + (F.right * uv.x - F.up * uv.y) / F.scale;
        let q = plane - F.eye * (plane.y / F.eye.y);
        let r = max(0.001, length(q));
        let near = F.scale * r / length(vec2f(r, dot(q, F.eye) / F.eye.y));
        var gap = 100.0;
        for (var k = 1u; k <= 8u; k++) { gap = min(gap, abs(r - bodies[k].path)); }
        let m = gap * near;
        sky += F.lines * smoothstep(0.05, 0.23, F.eye.y) * vec3f(0.019, 0.031, 0.048) * exp(-m*m*1.35);
    }
    return shown(mix(flight,sky,F.lines));
}

@fragment fn paint(p: Patch) -> @location(0) vec4f {
    if (p.id == SKY_ID) { return vec4f(galaxy(p.xy), 1.0); }
    if (p.id == BELT_ID) {
        return vec4f(0.94, 0.79, 0.61, 1.0) * (p.strength * max(0.0, 1.0 - dot(p.xy,p.xy)));
    }
    let b = bodies[p.id];
    // The local tangent plane goes through the camera's aim. A convergence
    // of zero gives the overview with no division by a distant eye position.
    let uv = (p.pos.xy - 0.5*F.pixels) / F.scale;
    let q = F.right*uv.x - F.up*uv.y;
    let back = normalize(F.eye - q*F.convergence);
    let at = (q-b.offset)/b.radius;
    let side = at - back*dot(at,back);
    let r = length(side);
    let face = sqrt(max(0.0,1.0-r*r));
    let n = normalize(side + back*face);
    // Signed angular distance from the limb, divided by its apparent radius.
    // The projected radius alone starts falling again above a low horizon.
    let to_eye = F.eye - F.convergence*b.offset;
    let centre = length(to_eye);
    let half_ = F.convergence*b.radius;
    let tangent = sqrt(max(0.0,dot(to_eye,to_eye)-half_*half_));
    let gap = (r*tangent-dot(to_eye,back))/max(1e-6,centre);
    let pixel = 0.68/(F.scale*b.radius);
    let aa = clamp(pixel*centre,0.00001,0.35);
    let edge = 1.0-smoothstep(-aa,aa,gap);
    let texel = max(0.000001,pixel*(dot(to_eye,back)-half_*face));
    if (p.id == 0u) { return fire(b.turn,n,side,back,face,edge,gap,dot(to_eye,back)/max(half_,1e-6),texel) * p.strength; }
    let sun = b.sun;
    let mu = dot(n,sun);
    let pole = axis(p.id,sun);
    var colour = vec3f(0.0);
    if (edge > 0.0) { colour = world(p.id,n,sun,pole,mu,face,b.turn,back,texel,F.lines); }
    let rim = limb(p.id,mu,gap,aa);
    var light = vec4f(mix(shown(rim),shown(colour+rim),edge),edge);
    if (p.id == 6u) {
        let height = dot(back,pole);
        if (abs(height) > 0.001) {
            let z = -dot(side,pole) / height;
            let spot = side + z*back;
            let distance_ = 1.0-F.convergence*dot(b.offset+spot*b.radius,F.eye);
            if (distance_ > 0.0) {
                let ring = rings(spot,sun,0.68*distance_/(F.scale*b.radius),back,pole);
                if (z > face) { light = ring + light * (1.0 - ring.a); }
                else { light += ring * (1.0 - edge); }
            }
        }
    }
    return light * p.strength;
}

// Composite the whole chart at once. Fading the galaxy and each
// globe separately would let stars shine through opaque planets.
@group(0) @binding(4) var chart : texture_2d<f32>;

@vertex fn cover(@builtin(vertex_index) v: u32) -> @builtin(position) vec4f {
    let at = array(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
    return vec4f(at[v], 0, 1);
}

@fragment fn handover(@builtin(position) p: vec4f) -> @location(0) vec4f {
    return textureLoad(chart, vec2i(p.xy), 0) * F.opacity;
}
