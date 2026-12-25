//! uses air sky light fronts overcast weather layers
// WHY: gather light in a bank of cloud, once for several pixels. Keep the full bank for the
// sky and the light that reaches the eye before the ray meets each side of a ridge.

@group(0) @binding(0) var<uniform> F : Frame;
@group(0) @binding(1) var through : texture_2d<f32>;
@group(0) @binding(2) var many : texture_2d<f32>;
@group(0) @binding(3) var level_ : sampler;
@group(0) @binding(4) var mist : texture_3d<f32>;
@group(0) @binding(5) var repeat_ : sampler;
@group(0) @binding(6) var banks : texture_storage_2d_array<rgba16float, write>;
@group(0) @binding(7) var distance_ : texture_storage_2d<rgba32float, write>;
@group(0) @binding(8) var fronts : texture_cube<f32>;
@group(0) @binding(9) var<storage, read> seen : array<vec2u>;

// A cloud texel can cover both a summit and a distant hillside. Keep
// the two distances separate and leave the open sky out of both.
fn rock_span(uv: vec2f, size: vec2u) -> vec2f {
    let screen = vec2f(F.width,F.height);
    let at = uv * screen + F.shift;
    let half_width = 0.5 * screen / vec2f(size);
    let lo = max(vec2i(0),vec2i(floor(at - half_width)));
    let hi = min(vec2i(screen),vec2i(ceil(at + half_width)));
    var first = 1e8;
    var last = 0.0;
    for (var y = lo.y; y < hi.y; y++) {
        for (var x = lo.x; x < hi.x; x++) {
            let z = bitcast<f32>(seen[u32(y) * u32(F.width) + u32(x)].y);
            if (z <= 0.0) { continue; }
            let d = 0.001 * length(ray_of(vec2f(f32(x),f32(y)) + 0.5)) / z;
            first = min(first,d);
            last = max(last,d);
        }
    }
    return vec2f(first,max(first,last));
}

// Enter and leave the first stretch of cloud, even from inside it or from orbit.
fn shell(mu: f32, radius: f32, high: f32, base: f32, top: f32) -> vec2f {
    let b = (radius + high) * mu;
    let h = (vec2f(base,top) - high) * (2.0 * radius + vec2f(base,top) + high);
    let d = b * b + h;
    if (d.y <= 0.0) { return vec2f(0.0); }
    let root = sqrt(max(d, vec2f(0.0)));
    if (b < 0.0) {
        // A ray skimming the limb can cross the top twice without ever going below the bank.
        let end = select(-b + root.y, -b - root.x, d.x > 0.0);
        return max(vec2f(0.0), vec2f(-b - root.y, end));
    }
    if (b > 0.0 && high >= top) { return vec2f(0.0); }
    return max(vec2f(0.0), root - b);
}

fn density(p: vec3f, h: f32, fine: f32, size: f32, weather: f32) -> f32 {
    let shape = tufted(p, weather, size) - 0.25 * h * h;
    // Keep the entire fringe in which the smaller waves can add cloud.
    // Together the three terms below can raise the density input by 0.199.
    if (shape < -0.012 - 0.20 * fine) { return 0.0; }
    var cut = 0.0;
    if (fine > 0.0) {
        let billow = air_wave(p / 6.7, size / 6.7);
        let edge = air_wave(p / 1.73 + vec3f(0.0, F.wind * 0.0007, 0.0), size / 1.73);
        cut = (billow.b - 0.49) * 0.2 + (edge.b - 0.51) * 0.105 + (edge.a - 0.5) * 0.09;
    }
    return smoothstep(-0.012, 0.115, shape + cut * fine) * smoothstep(0.0, 0.11, h) * (1.0 - smoothstep(0.75, 1.0, h));
}

// Air up to the visible part of the bank. Haze from beyond the ridge
// must not tint a wisp between the eye and the slope.
fn through_air(sample_: vec4f, depth: f32, mu: f32, sun: f32, nu: f32) -> CloudSample {
    if (sample_.a <= 0.0001) { return CloudSample(vec4f(0),0.0); }
    let air = in_air(F.high,mu);
    let front = air_along(F.high,mu,sun,nu,air.x,max(air.x,depth/sample_.a),8u,NO_GLOW,select(1,-1,F.high>TOP));
    // Depth and opacity must interpolate with exactly the same weight.
    let alpha = unpack2x16float(pack2x16float(vec2f(sample_.a,0.0))).x;
    return CloudSample(vec4f(front.light * sample_.a + front.left * sample_.rgb,alpha),depth * alpha / sample_.a);
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let size = textureDimensions(banks);
    if (any(id.xy >= size)) { return; }
    let uv = (vec2f(id.xy) + 0.5) / vec2f(size);
    // Keep the low resolution grid still while terrain samples move by
    // subpixels. The final lookup accounts for the shift exactly once.
    let view = normalize(ray_of(uv * vec2f(F.width, F.height) + F.shift));
    let up = normalize(-F.middle);
    let mu = dot(view, up);
    let range = shell(mu,SEA,F.high,BASE,TOP);
    let length_ = min(range.y - range.x, 100.0);
    let away = range.x;
    var rock = vec2f(1e8);
    var close = vec4f(0.0);
    var far = vec4f(0.0);
    var close_depth = 0.0;
    var far_depth = 0.0;
    var cloud = vec4f(0.0);
    var depth = 0.0;
    if (F.terrain==0u && length_ > 0.0) {
        let eye = -F.middle * 0.001;
        let entry = eye + away * view;
        let above = normalize(entry);
        let sun_mu = dot(F.sun, above);
        let nu = clamp(dot(view, F.sun), -1.0, 1.0);
        let fine = 1.0 - smoothstep(24.0, 200.0, away);
        // Keep neighbouring rays on the same shells around the eye. If
        // every ray divides its own path into equal parts, a grazing ray
        // stretches those parts across whole billows. Even a small turn
        // then replaces each horizontal slice with another one.
        // A 62 m first step skipped the small tufts above the horizon.
        // Start at 29 m, still under 150 m apart at 50 km.
        // Just above the layer keep a fixed grid relative to its top.
        // Only widen the intervals when a pixel spans a whole billow.
        // A moving grid aliasing against those billows makes them flash.
        let pixel_angle = F.height / (F.focal * f32(size.y));
        let across = (F.high-TOP) * pixel_angle;
        let reach = 12.0;
        let rate = 290.0 * F.cloud_detail;
        let growth = exp2(1.0 / rate) - 1.0;
        let near_top = smoothstep(TOP,9.0,F.high)*(1.0-smoothstep(0.060,0.19,across));
        let first = min(away, mix(36.0,3.0,near_top));
        let index = floor(log2(1.0 + first / reach) * rate);
        // Slide the last fraction of a shell to the entry point while
        // the shell spacing is fixed, before the next change of scale.
        var cursor = (reach * (exp2(index / rate) - 1.0) - first) * (1.0-smoothstep(10.0,16.0,F.high));
        let entry_high = clamp(F.high, BASE, TOP);
        let entry_mu = dot(view, above);
        let from_ = entry - drift(above);
        let power = SUN_POWER * sun_through(BASE + 1.4, sun_mu);
        let day = smoothstep(-0.09, 0.35, sun_mu);
        let sky_light = mix(vec3f(0.0008, 0.0011, 0.002), vec3f(0.17, 0.245, 0.37), day)
            + vec3f(0.026, 0.009, 0.006) * smoothstep(-0.15, -0.04, sun_mu);
        let glare = 0.19 + 0.45 * pow(max(nu, 0.0), 9.0) + 2.0 * pow(max(nu, 0.0), 72.0);
        var left = 1.0;
        var light = vec3f(0.0);
        // Along a distant shell a texel covers a long stretch of weather.
        // Up close the march already samples that stretch in depth. Keep
        // the smaller billows that still span several pixels across the ray.
        let slope = max(0.16, abs(entry_mu));
        let spread = pixel_angle / mix(slope, 1.0, fine);
        let footprint = spread * away;
        let distant = max(smoothstep(1.0,5.0,footprint),smoothstep(600.0,1600.0,F.high));
        if (distant < 1.0) { rock = rock_span(uv,size); }
        var stop_at = rock - away;
        // A billow has to span more than one ray to keep its outline
        // on the way up. Keep the fine edges seen from inside and below.
        let filter_ = 1.0 + 0.8*smoothstep(TOP,14.0,F.high) + 0.45*smoothstep(35.0,115.0,away);
        // Interpolate the large fronts between the ends of each short
        // stretch of the ray. Sample the small tufts on every shell.
        let span = 2.0;
        var stop = 0.0;
        var last = 0.0;
        var next = 0.0;
        if (distant < 1.0) { next = weather_at(from_); }
        // At the highest setting 435 * log2(1 + 100/12) is under 1402.
        for (var i = 0u; i < 1410u && distant < 1.0 && cursor < length_ && left > 0.002; i++) {
            let start = max(0.0, cursor);
            let stride = (reach + first + cursor) * growth;
            cursor += stride;
            let end = min(cursor, length_);
            let t = 0.5 * (start + end);
            let p = from_ + view * t;
            let h = (height_after(entry_high, entry_mu, t) - BASE) / THICK;
            // Keep the near footprint at about 12 m as the step shrinks.
            // Filtering the old, wider steps more heavily erased thin tufts.
            let along = mix(0.405,0.58,smoothstep(0.0,24.0,first+t));
            let width = max((away + t) * spread * filter_, along * stride);
            let detail = fine * (1.0 - smoothstep(0.08, 0.46, width));
            if (t > stop) {
                last = next;
                stop += span;
                next = weather_at(from_ + view * stop);
            }
            let weather = mix(next,last,(stop-t)/span);
            let wet = density(p, h, detail, width, weather);
            if (wet <= 0.0) { continue; }
            let extinction = wet * 3.5 * min(1.0, F.clouds * 5.0);
            let weight = left * (1.0 - exp(-extinction * (end - start)));
            // A few steps towards the sun. Thin edges transmit forward light, thick cores take the blue of the sky.
            let a = density(p + 0.18 * F.sun, h + 0.18 * sun_mu / THICK, detail, width, weather);
            let b = density(p + 0.56 * F.sun, h + 0.56 * sun_mu / THICK, detail, width, weather);
            let c = density(p + 1.34 * F.sun, h + 1.34 * sun_mu / THICK, detail, width, weather);
            let shade = 1.1 * a + 1.9 * b + 2.4 * c;
            let sun = power * (glare * exp(-shade) + 0.105 * exp(-0.48 * shade));
            let colour = sun + sky_light * (0.35 + h * 0.85);
            // Snapshot the integral as it passes each face. A cut in a
            // gap takes the previous sum. A cut inside a step takes only
            // its visible length, including the exponential attenuation.
            if (min(stop_at.x,stop_at.y) <= end) {
                let part = left * (1.0 - exp(-extinction * clamp(stop_at - start,vec2f(0.0),vec2f(end-start))));
                if (stop_at.x <= end) {
                    close = vec4f(light + part.x * colour, 1.0 - left + part.x);
                    close_depth = depth + part.x * (away + 0.5 * (start + stop_at.x));
                    stop_at.x = 1e8;
                }
                if (stop_at.y <= end) {
                    far = vec4f(light + part.y * colour, 1.0 - left + part.y);
                    far_depth = depth + part.y * (away + 0.5 * (start + stop_at.y));
                    stop_at.y = 1e8;
                }
            }
            light += weight * colour;
            depth += weight * (away + t);
            left -= weight;
        }
        var alpha = 1.0 - left;
        if (distant > 0.0) {
            let middle = length_*0.5;
            let position = turned(from_ + view * middle,F.spin);
            let cover = overcast(position,footprint,F.clouds) * smoothstep(0.0,1.4,length_);
            let colour = sky_light*0.91 + power*(0.14+0.07*glare);
            light = mix(light,cover*colour,distant);
            depth = mix(depth,cover*(away + middle),distant);
            alpha = mix(alpha,cover,distant);
        }
        let sun_height = dot(up,F.sun);
        let full = through_air(vec4f(light,alpha),depth,mu,sun_height,nu);
        cloud = full.light;
        depth = full.depth;
        if (rock.x < 1e8) {
            // A face beyond the last visible step takes the full bank.
            // From orbit the broad front takes over on all three rays.
            if (stop_at.x < 1e8) {
                close = cloud;
                close_depth = depth;
            } else {
                let near = through_air(close,close_depth,mu,sun_height,nu);
                close = mix(near.light,cloud,distant);
                close_depth = mix(near.depth,depth,distant);
            }
            if (stop_at.y < 1e8) { far = cloud; }
            else { far = mix(through_air(far,far_depth,mu,sun_height,nu).light,cloud,distant); }
        }
    }
    let upper = high_bank(view,F.height/(F.focal*f32(size.y)));
    if (upper.light.a>0.) {
        if (upper.depth*cloud.a < depth*upper.light.a) {
            cloud = upper.light + (1.-upper.light.a)*cloud;
            depth = upper.depth + (1.-upper.light.a)*depth;
        } else {
            depth += (1.-cloud.a)*upper.depth;
            cloud += (1.-cloud.a)*upper.light;
        }
        let rounded = unpack2x16float(pack2x16float(vec2f(cloud.a,0))).x;
        depth *= rounded/max(cloud.a,1e-8);
        cloud.a = rounded;
    }
    if (rock.x < 1e8) {
        if (upper.light.a > 0.0) {
            if (upper.depth < rock.x * upper.light.a) {
                close_depth = upper.depth + (1.-upper.light.a)*close_depth;
                close = upper.light + (1.-upper.light.a)*close;
            }
            if (upper.depth < rock.y * upper.light.a) { far = upper.light + (1.-upper.light.a)*far; }
        }
        textureStore(banks,id.xy,1,close);
        textureStore(banks,id.xy,2,far);
    }
    textureStore(banks, id.xy, 0, cloud);
    textureStore(distance_, id.xy, vec4f(depth, rock, close_depth));
}
