//! uses living tone channel creek light fronts weather cloud-view veil bowls moon paddle air sky caustics submerged
// WHY: a translucent splat on the water reflects the sky and mountains and lets the pebbles below
// show through the shallows. Its depth hides submerged blades and masks the reflected flock.
@group(0) @binding(2) var<storage, read> streams : array<Reach>;
@group(0) @binding(3) var mist : texture_3d<f32>;
@group(0) @binding(4) var repeat_ : sampler;
@group(0) @binding(5) var level_ : sampler;

@group(0) @binding(6) var<storage, read> seen : array<vec2u>;
@group(0) @binding(7) var added : texture_3d<f32>;
@group(0) @binding(8) var left_ : texture_3d<f32>;
@group(0) @binding(9) var banks : texture_2d_array<f32>;
@group(0) @binding(10) var distance_ : texture_2d<f32>;

@group(0) @binding(11) var trees : texture_2d<f32>;
@group(0) @binding(12) var through : texture_2d<f32>;
@group(0) @binding(13) var many : texture_2d<f32>;

struct Drop {
    @builtin(position) at : vec4f,
    @location(0) point : vec3f,
    @location(1) uv : vec2f,
    @location(2) current : vec2f,
    @location(5) arc : f32,
    @location(4) @interpolate(flat) grade : f32,
    @location(3) @interpolate(flat) pools : vec2u,
    @location(6) stream : vec2f,
}

@vertex
fn sheet(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Drop {
    let q = square(v);
    let hidden = Drop(vec4f(2, 2, 2, 1), vec3f(0), q, vec2f(0), 0.0, 0.0, vec2u(0), vec2f(0));
    let lakes = F.lakes;
    let ridge = i >= lakes && i < arrayLength(&streams);
    var arc = 0.0;
    var grade = 0.0;
    if (ridge) { grade = 0.001; }
    var flow = vec2f(0);
    var pools = vec2u(0);
    var uv = q;
    var stream = vec2f(0);
    var point: vec3f;
    if (i < lakes) {
        // One splat per connected lake. Separate depth writes on the same plane let
        // a fading edge win over the middle of its neighbour, leaving arcs of bare rock.
        let h = streams[i].head.y;
        if (i > 0u && streams[i - 1u].head.y == h) { return hidden; }
        var lo = vec2f(1e6);
        var hi = -lo;
        var end = i;
        while (end < lakes && streams[end].head.y == h) {
            let pool = streams[end].head;
            lo = min(lo, pool.xz - pool.w);
            hi = max(hi, pool.xz + pool.w);
            end++;
        }
        let half_ = 0.5 * (hi - lo);
        let mid = vec3f(lo.x + half_.x, h, lo.y + half_.y);
        if (!in_view(F, local_point(mid), length(half_))) { return hidden; }
        point = mid + vec3f(q.x * half_.x, 0.0, q.y * half_.y);
        pools = vec2u(i, end);
    } else if (ridge) {
        let path = streams[i];
        if (i == lakes) {
            pools = vec2u(i, i + 1u);
            point = path.head.xyz + vec3f(q.x, 0.0, q.y) * path.head.w;
        } else {
            let span = path.tail.xyz - path.head.xyz;
            let mid = 0.5 * (path.head.xyz + path.tail.xyz);
            if (!in_view(F, on_ridge(mid), 0.5 * length(span) + max(path.head.w, path.tail.w))) { return hidden; }
            let t = q.y * 0.5 + 0.5;
            arc = mix(path.arc.x, path.arc.y, t);
            let edge = mix(path.banks.xy, path.banks.zw, t);
            point = mix(path.head.xyz, path.tail.xyz, t) + q.x * vec3f(edge.x, 0.0, edge.y);
            flow = normalize(span.xz);
            grade += -span.y / length(span);
        }
    } else {
        // The brook is one ribbon. Two stretches share both corners at their station, cut along
        // the bisector of the bend. Sheets that overlapped ended above or below each other where
        // the grade changed, and the bank showed through the step as a gap across the water.
        let j = i - arrayLength(&streams);
        let head = BROOK[j];
        let tail = BROOK[j + 1u];
        let span = tail.xyz - head.xyz;
        let dist = length(span.xz);
        let radius = max(head.w, tail.w);
        let mid = 0.5 * (head.xyz + tail.xyz);
        if (!in_view(F, local_point(mid), 0.5 * length(span) + radius * 2.0)) { return hidden; }
        flow = span.xz / dist;
        let far = q.y > 0.0;
        let k = j + u32(far);
        let station = select(head, tail, far);
        var edge = flow;
        var wide = station.w;
        var reach = 0.0;
        uv.y = -1.0;
        if (k > 0u && k + 1u < STATIONS) {
            // Both stretches work the corner out from the same three stations, to the last bit.
            let after = normalize(BROOK[k + 1u].xz - station.xz);
            edge = normalize(normalize(station.xz - BROOK[k - 1u].xz) + after);
            wide /= max(0.7, dot(edge, after));
        } else {
            // Only the spring and the mouth reach past their station and fade.
            reach = overlap(radius, dist) * select(-1.0, 1.0, far);
            uv.y = 1.0;
        }
        var run = reach * dist;
        for (var s = 0u; s < k; s++) { run += distance(BROOK[s].xz, BROOK[s + 1u].xz); }
        stream = vec2f(station.w * q.x, run);
        point = station.xyz + reach * span + vec3f(-edge.y, 0.0, edge.x) * (wide * q.x);
    }
    let p = select(local_point(point), on_ridge(point), ridge);
    let z = dot(p, F.ahead);
    let xy = vec2f(dot(p, F.right), dot(p, F.up)) * 2.0 * F.focal / vec2f(F.width, F.height);
    return Drop(vec4f(xy, F.near, z), point, uv, flow, arc, grade, pools, stream);
}

// Water close to the eye mirrors sky that lies above the picture. Give it the air of shade.wgsl
// and the bank of clouds.wgsl in a few steps: a plain gradient there ended every reflected
// cloud on one line across the lake.
fn overhead(p: vec3f, r: vec3f, up: vec3f) -> vec3f {
    let mu = max(dot(r, up), 0.03);
    let sun_mu = dot(F.sun, up);
    let nu = clamp(dot(r, F.sun), -1.0, 1.0);
    let air = in_air(F.high, mu);
    let rise = BASE - F.high - 0.001 * dot(up, p);
    if (F.clouds <= 0.0 || rise <= 0.0) {
        let clear = air_along(F.high, mu, sun_mu, nu, air.x, air.y, 5u, NO_GLOW, 1);
        return clear.light + NIGHT * clear.left;
    }
    // One march of the air in two parts: as far as the clouds, then on behind them.
    let away = rise / mu;
    let front = air_along(F.high, mu, sun_mu, nu, air.x, clamp(away + 0.4 * THICK / mu, air.x, air.y), 3u, NO_GLOW, 1);
    let sky = air_along(F.high, mu, sun_mu, nu, clamp(away + 0.4 * THICK / mu, air.x, air.y), air.y, 3u, front, 0);
    let light = sky.light + NIGHT * sky.left;
    let from_ = (p - F.middle) * 0.001 - drift(up);
    let step = r / mu;
    let power = SUN_POWER * sun_through(BASE + 1.4, sun_mu);
    let lit_ = smoothstep(-0.09, 0.35, sun_mu);
    let sky_light = mix(vec3f(0.0008, 0.0011, 0.002), vec3f(0.17, 0.245, 0.37), lit_)
        + vec3f(0.026, 0.009, 0.006) * smoothstep(-0.15, -0.04, sun_mu);
    let glare = 0.19 + 0.45 * pow(max(nu, 0.0), 9.0) + 2.0 * pow(max(nu, 0.0), 72.0);
    // A slanting ray crosses many billows on its way through the layer: three slices left
    // thin streaks where the picture had clouds, and without the tufts there were none.
    let slices = clamp(i32(ceil(2.6 / mu)), 5, 12);
    let part = 1.0 / f32(slices);
    let thick = THICK * part / mu * 3.5 * min(1.0, F.clouds * 5.0);
    let size = 2.0 * away / F.focal;
    let low = weather_at(from_ + step * rise);
    let high = weather_at(from_ + step * (rise + THICK));
    var left = 1.0;
    var glow = vec3f(0.0);
    for (var i = 0; i < slices && left > 0.03; i++) {
        let h = (f32(i) + 0.5) * part;
        let shape = tufted(from_ + step * (rise + THICK * h), mix(low, high, h), size) - 0.25 * h * h;
        let wet = smoothstep(-0.012, 0.115, shape) * smoothstep(0.0, 0.11, h) * (1.0 - smoothstep(0.75, 1.0, h));
        // Seen from below, the sun reaches a slice through whatever lies over it.
        let shade = wet * (0.6 + 3.4 * (1.0 - h));
        let weight = left * (1.0 - exp(-wet * thick));
        let sun = power * (glare * exp(-shade) + 0.105 * exp(-0.48 * shade));
        glow += weight * (sun + sky_light * (0.35 + 0.85 * h));
        left -= weight;
    }
    return light * left + front.light * (1.0 - left) + front.left * glow;
}

// How much of the picture a reflected place may use. Only the top gives way before the picture
// ends: the sky goes on above it. A wave that bends the ray past a side or the bottom takes the last
// column, and fades beyond it. Faded inside every edge, a still lake had a pale band down both sides.
fn within(uv: vec2f) -> f32 {
    let past = max(max(-uv.x, uv.x - 1.0), uv.y - 1.0);
    return smoothstep(0.0, 0.045, uv.y) * (1.0 - smoothstep(0.0, 0.03, past));
}

const WALK = 11;
const BEYOND = 3;
const HALVED = 3;

// Trace from the surface up into the picture. First walk the ray in steps that are even on the
// screen, for the first place it passes behind the ground: a low bank across the lake has sky
// behind the far end of its ray, and asked there alone its reflection broke into steps of sky.
// The ground must lie within the step, or it is a rock in front of the water and not in the way.
// With nothing close, ask at the far end and correct the direction twice for the crest of a
// mountain. The nearer sample there can itself be the shore at our feet.
fn hillside(p: vec3f, r: vec3f, day: f32, up: vec3f) -> vec3f {
    let along = max(dot(r, F.ahead), 0.05);
    let own = dot(p, F.ahead);
    let shift = F.shift / vec2f(F.width, F.height);
    let reach = own / along;
    var value = vec4f(0);
    var edge = 0.0;
    var before = 0.0;
    var behind = 0.0;
    var passed = own;
    for (var k = 1; k <= WALK + BEYOND; k++) {
        let rest = select(f32(WALK + 1 - k), exp2(f32(WALK - k)), k > WALK) / f32(WALK + 1);
        let d = reach * (1.0 - rest) / rest;
        let c = p + r * d;
        let uv = pixel(c) / F.shown + shift;
        if (uv.y < 0.0 || uv.y > 1.0 || uv.x < 0.0 || uv.x > 1.0) { break; }
        let found = textureSampleLevel(land, level_, uv, 0.0);
        let z = dot(c, F.ahead);
        let ground = F.deep / max(found.w, 1e-9);
        if (found.w > 0.00001 && ground < z && ground > 0.999 * passed) {
            behind = d;
            value = found;
            edge = within(uv);
            break;
        }
        before = d;
        passed = z;
    }
    for (var k = 0; k < HALVED && behind > 0.0; k++) {
        let d = 0.5 * (before + behind);
        let c = p + r * d;
        let uv = pixel(c) / F.shown + shift;
        let found = textureSampleLevel(land, level_, uv, 0.0);
        if (found.w > 0.00001 && F.deep / found.w < dot(c, F.ahead)) {
            behind = d;
            value = found;
            edge = within(uv);
        } else {
            before = d;
        }
    }
    // Halving leaves the place an eighth of a step out, and a skyline in the mirror came out
    // in stairs. The depth found there says where on the ray the ground stands.
    for (var k = 0; k < 2 && behind > 0.0; k++) {
        let d = clamp((F.deep / value.w - own) / along, before, behind);
        let uv = pixel(p + r * d) / F.shown + shift;
        let found = textureSampleLevel(land, level_, uv, 0.0);
        if (found.w <= 0.00001) { break; }
        value = found;
        edge = within(uv);
    }
    var at = p + r * max(3200.0, 20.0 * length(p));
    for (var k = 0; k < 3 && behind <= 0.0; k++) {
        let uv = pixel(at) / F.shown + shift;
        edge = within(uv);
        value = textureSampleLevel(land, level_, uv, 0.0);
        if (value.w <= 0.00001) { break; }
        let d = (F.deep / value.w - own) / along;
        // The last correction can land just in front of the water where
        // the bank meets it. Keep the bank's colour there. Falling back
        // to open sky draws a bright seam along the last wet pixel.
        if (d < 0.1) { break; }
        at = p + r * min(d, 1e5);
    }
    let sky = mix(vec3f(0.14, 0.19, 0.27), vec3f(0.65, 0.79, 0.91) - vec3f(0.37, 0.29, 0.16) * max(0.0, dot(up, r)), day);
    // If the reflected sky has left the screen, keep the moon on its own ray.
    // In view it is already in the picture, with the hills and clouds in front of it.
    var outside = sky;
    if (edge < 1.0 && F.terrain == 0u) { outside = shown(overhead(p, r, up)); }
    if (edge < 1.0 && dot(r, up) > 0.0 && F.moonlight > 0.0 && dot(r, F.moon) > 0.90) {
        let high = F.high + dot(up, p) * 0.001;
        let light = moon_at(r, vec3f(0.0), dot(F.sun, up));
        let clear = cloud_light((p - F.middle) * 0.001, up, high, F.moon, dot(F.moon, up));
        let left = exp(-vec3f(0.052, 0.106, 0.23) / max(0.02, dot(r, up)));
        let glint = shown(light * left * smoothstep(0.28, 1.0, clear));
        outside += (1.0 - outside) * glint;
    }
    return mix(outside, shown(value.xyz), edge);
}

// The two crests open out behind the breast. Fade ripples narrower than
// a water pixel, particularly when looking along the sheet from the bank.
fn ripples(point: vec2f, width: f32, distance_: f32) -> vec2f {
    let delta = point-POOL;
    if (dot(delta,delta) > 64.0 || distance_ > 75.0) { return vec2f(0); }
    var crest = 0.0;
    var shade = 0.0;
    for (var i=0u; i<BROOD; i++) {
        let bird = swimmer(i);
        let d = (point-bird.xy)*select(1.0,2.4,i!=0u);
        if (dot(d,d) > 10.0) { continue; }
        let back = -dot(d,bird.zw);
        let side = abs(dot(d,vec2f(-bird.w,bird.z)));
        let gap = side-0.113-0.32*back;
        let line = 0.038+0.026*max(0.0,back)+0.4*width;
        let shape = exp(-gap*gap/(line*line));
        let strength = smoothstep(-0.15,0.12,back)*(1.0-smoothstep(0.15,2.75,back));
        let paddle = 0.71+0.29*sin(14.0*back+6.1*F.wind+f32(i));
        crest += shape*strength*paddle;
        shade += exp(-26.0*side*side-7.5*back*back);
    }
    return vec2f(crest*(1.0-smoothstep(0.05,0.35,width)),shade)*(1.0-smoothstep(46.0,75.0,distance_));
}

@fragment
fn water(w: Drop) -> @location(0) vec4f {
    let river = w.pools.y == 0u;
    // Let the water column take over before the near plane clips the
    // sheet. Its underside is seen through the diver's lens only.
    let entering = select(0.0, F.immersion, w.pools.x <= F.basin && F.basin < w.pools.y);
    if (entering > 0.0 && (F.waterline >= 0.0 || entering >= 1.0)) { discard; }
    var rim = select(2.0, w.uv.x * w.uv.x + max(0.0, w.uv.y - 0.6) * 1.9, river);
    for (var k = w.pools.x; k < w.pools.y; k++) {
        let pool = streams[k].head;
        let q = (w.point.xz - pool.xz) / pool.w;
        rim = min(rim, dot(q, q));
    }
    let ridge = w.grade > 0.0;
    if (ridge && river) { rim = w.uv.x * w.uv.x; }
    if (rim >= 1.0) { discard; }
    let p = select(local_point(w.point), on_ridge(w.point), ridge);
    let up = select(F.bank_up, F.cliff_up, ridge);
    let right = select(F.bank_x, F.cliff_x, ridge);
    let ahead = select(F.bank_z, F.cliff_z, ridge);
    let view = normalize(p);
    let dist = length(p);
    let look = dot(-view, up);
    let mu = dot(F.sun, up);
    let day = smoothstep(-0.15, 0.27, mu);
    let along = max(0.005, dot(view, F.ahead));
    let uv = w.at.xy / F.shown + F.shift / vec2f(F.width, F.height);
    // A half-float depth can be metres out on a distant bank. Use the splat's original
    // depth unless shade filled a hole. Compare on its own shifted ray, even when upscaling.
    let at = clamp(vec2i(uv * vec2f(F.width, F.height)), vec2i(0), vec2i(textureDimensions(land)) - 1);
    let raw = bitcast<f32>(seen[u32(at.y) * u32(F.width) + u32(at.x)].y);
    let saved = ground_near(vec2f(at));
    let closed = abs(raw * F.deep - saved) > max(0.001 * saved, 6e-8);
    let depth = select(raw, saved / F.deep, closed);
    let ray = ray_of(vec2f(at) + 0.5);
    let slope = dot(ray, up);
    var z = dot(p, F.ahead);
    if (!river && slope * look < 0.0) { z = dot(p, up) / slope; }
    if (depth * z >= 1.0) { discard; }
    let column = (1.0 / max(1e-9, depth) - z) / along;
    let below = textureSampleLevel(land, level_, uv, 0.0);
    let t = F.wind;
    let current = w.current * t * 1.45;
    // The brook's ripples ride along its own length, so they cross a bend without a seam.
    let q = select(w.point.xz - current, w.stream - vec2f(0.0, 1.45 * t), river && !ridge);
    // A pixel near the far bank can span metres of waves. Average
    // them before bending the mirrored branches, especially at grazing angles.
    let width = select(z / (shown_focal() * max(0.02, abs(look))), 0.0, river);
    let a = air_wave(vec3f(q * vec2f(0.019, 0.039) + vec2f(0.009, -0.003) * t, 0.003 * t), width * 0.039);
    let b = air_wave(vec3f(q * vec2f(0.06, 0.15) - vec2f(0.018, 0.03) * t, -0.016 * t), width * 0.15);
    let coarse = 1.0 - smoothstep(25.0, 280.0, dist);
    let waves = (a.xy - 0.5) + (b.yz - 0.5) * (0.55 * coarse);
    // Far across a lake one row of pixels spans metres of water, and each row has a tilt of
    // its own: the mirrored shore broke into bars a pixel high. Waves flatten as rows widen.
    let calm = min(1.0, F.glassy / max(width, 1e-6));
    let scale = select(0.035, 0.17, river) * mix(0.3, 1.0, coarse) * calm;
    let d = length(p - up * dot(up, p));
    let ring = sin(d * 10.0 - t * 7.0) * exp(-0.44 * d) * (1.0 - smoothstep(1.6, 3.2, abs(dot(p, up)))) * F.wake;
    let run = right * w.current.x + ahead * w.current.y;
    let n = normalize(up + scale * (waves.x * right + waves.y * ahead) + min(w.grade, 0.72) * run + view * (0.05 * ring));
    let bounced = reflect(view, n);
    var mirror = hillside(p, bounced, day, up);
    // Only the connected lake under the eye owns this mirror. Use its
    // actual waves, in world coordinates, for both trees and mountains.
    let ducks = !river && !ridge && F.ducks != 0u && abs(w.point.y-WATERLINE)<0.01;
    if (!river && !ridge && (F.woods > 0.0 || ducks) && F.reflection > 0.0 && look > 0.0
        && abs(dot(F.valley, up) + w.point.y - F.mirror) < 0.01) {
        let bent = reflect(bounced, up);
        let sample_at = pixel(p + bent * max(12.0, dist)) / F.shown;
        let inside = min(sample_at, 1.0 - sample_at);
        let strength = F.reflection * (1.0 - smoothstep(0.0, 0.012, -min(inside.x, inside.y)));
        // Filter coverage and colour together. A single tap lets thin
        // needles blink as a wave moves their image across a pixel.
        let dx = vec2f(0.58 / F.width, 0.0);
        let dy = vec2f(0.0, 0.58 / F.height);
        let wood = 0.25 * (textureSampleLevel(trees, level_, sample_at + dx + dy, 0.0)
                         + textureSampleLevel(trees, level_, sample_at + dx - dy, 0.0)
                         + textureSampleLevel(trees, level_, sample_at - dx + dy, 0.0)
                         + textureSampleLevel(trees, level_, sample_at - dx - dy, 0.0));
        mirror = mirror * (1.0 - strength * wood.a) + strength * wood.rgb;
    }
    let fresnel = 0.065 + 0.89 * pow(clamp(1.0 - dot(-view, n), 0.0, 1.0), 4.0);
    let shimmer = pow(clamp(dot(bounced, F.sun), 0.0, 1.0), 860.0) * smoothstep(0.0, 0.07, mu);
    let refraction = waves * min(column, 1.5) * (0.008 * coarse);
    let through = textureSampleLevel(land, level_, uv + refraction, 0.0);
    let stones = shown(select(through.xyz, below.xyz, through.w <= 0.0 || through.w > F.deep / max(0.01, dot(p, F.ahead))));
    let sun = 0.6 + 0.4 * max(0.0, mu);
    let deep = mix(vec3f(0.021, 0.079, 0.12), vec3f(0.024, 0.38, 0.455) * sun, day);
    let clear = exp(-column * vec3f(0.88, 0.44, 0.32));
    let bed = mix(deep, stones * vec3f(0.73, 1.0, 1.03), clear);
    var colour = mix(bed, mirror, fresnel) + vec3f(1.0, 0.88, 0.68) * shimmer * 2.0;
    if (ducks && look > 0.0) {
        let trail = ripples(w.point.xz,width,dist);
        colour = colour*(1.0-0.6*trail.y)+vec3f(0.24,0.32,0.36)*day*trail.x;
    }
    let foam = smoothstep(0.57, 0.94, b.g + (a.b - 0.5) * 0.57);
    let shore = 1.0 - smoothstep(0.03, 0.45, column * max(0.1, look));
    let white = select(shore * 0.29, 0.26 + shore * 0.7, river);
    colour = mix(colour, vec3f(0.84, 0.94, 1.0) * (0.26 + day * 0.74), foam * white);
    if (look < 0.0) { colour = mix(colour, deep, 0.66); }
    if (ridge && river) {
        // Faster water breaks into long white streaks on the steep ground.
        let across = w.uv.x * 5.0;
        let down = w.arc - t * 5.1;
        let spray = vapour(vec3f(across * 0.16, down * 0.041, 0.02 * t)).g;
        let froth = smoothstep(0.52, 0.84, spray + w.grade * 0.12 + 0.17 * (b.a - 0.5));
        let torrent = mix(vec3f(0.012, 0.221, 0.29), vec3f(0.79, 0.94, 0.99), froth);
        let mix_ = smoothstep(0.03, 0.70, column) * (0.32 + w.grade * 0.20 + 0.36 * froth);
        colour = mix(colour * 0.82, torrent * (0.05 + 0.95 * day), mix_);
    }
    // The distant surface passes through the same air as the land. Water far below
    // an overcast sky must disappear into the cloud when seen from above.
    if (dist > 400.0) {
        let away = 0.001 * dist;
        let broad = vapour(vec3f(w.point.xz * 0.00045, t * 0.002));
        let gust = vapour(vec3f(w.point.xz * vec2f(0.00051, 0.0017), t * 0.002) + 0.23 * broad.rgb).g;
        let water_depth = column * max(0.05, look);
        let shelf = exp(-water_depth * 0.094);
        let lake = mix(vec3f(0.006, 0.043, 0.070), vec3f(0.018, 0.136, 0.146), shelf);
        let sky = vec3f(0.12, 0.20, 0.32) * (0.32 + gust);
        let bright = mix(lake * (0.83 + 0.36 * gust), sky, fresnel) + vec3f(0.46, 0.39, 0.32) * shimmer;
        let wet = mix(vec3f(0.0002, 0.0008, 0.0011), bright * sun, day);
        let light = hazy(wet, uv, away);
        let aerial = shown(cloudy(light, uv * vec2f(F.width, F.height), away));
        colour = mix(colour, aerial, smoothstep(400.0, 2400.0, dist) * smoothstep(0.0, 1.3, column));
    }
    if (ridge && river) { rim += 1.0 - smoothstep(0.0, 4.5, w.arc); }
    let fade = (1.0 - smoothstep(0.80, 1.0, rim)) * (1.0 - smoothstep(22000.0, 40000.0, dist));
    return vec4f(colour, fade * (1.0-entering));
}
