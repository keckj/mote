//! uses living tuft tone fruit
// WHY: fruiting bodies grow in colonies. A bolete is stout, a parasol carries a ring
// and a chanterelle opens into a fluted cup. Each part keeps its own depth.
@group(0) @binding(2) var<storage, read> grass : array<Tuft>;

@vertex
fn cap(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Part {
    let index = arrayLength(&grass) - 1u - i;
    let g = grass[index];
    let kind = v / 6u;
    let dice = unpack4x8unorm(hash(g.seed + 7u));
    let up = normalize(g.root - F.middle);
    let axis = normalize(up + g.gust);
    let species = u32(g.flower);
    let height = g.height;
    let width = array<f32, 6>(0.108, 0.205, 0.128, 0.058, 0.165, 0.084)[species];
    var size = vec2f(width * 1.32, 0.45);
    var y = 0.22;
    if (kind == 1u) {
        size = vec2f(width, 0.56);
        y = 0.50;
        // End the stalk in the base of the cup, below its hollow.
        if (species == CHANTERELLE) { y = 0.35; size.y = 0.35; }
    } else if (kind == 2u) {
        size = array<vec2f, 6>(vec2f(0.55, 0.40), vec2f(0.65, 0.44), vec2f(0.63, 0.37),
            vec2f(0.56, 0.18), vec2f(0.28, 0.52), vec2f(0.46, 0.53))[species];
        size *= vec2f(0.86 + 0.26 * dice.y, 0.76 + 0.44 * dice.z);
        y = select(1.0, 1.13, species == MOREL);
    } else if (kind == 3u) {
        size = select(vec2f(0.0), vec2f(width * 2.45, 0.041), species == PARASOL || species == AGARIC);
        y = 0.71;
    }
    return part(v, g.root + axis * height * y, axis, size * height, index, kind);
}

// The distance to the nearest two pits gives a raised, irregular honeycomb.
fn honeycomb(angle: f32, y: f32, seed_: u32) -> vec3f {
    let v = vec2f(12.0 * angle / 6.283185, 3.8 * y) + 0.12 * sin(vec2f(y * 17.0, angle * 9.0));
    let cell = vec2i(floor(v));
    var first = vec3f(5, 0, 0);
    var second = first;
    for (var k = 0; k < 9; k++) {
        let o = vec2i(k % 3, k / 3) - vec2i(1);
        let id = cell + o;
        let h = hash2(seed_, u32((id.x + 12) % 12 + id.y * 19));
        let q = vec2f(o) + 0.15 + 0.7 * unpack4x8unorm(h).xy - fract(v);
        let pit = vec3f(dot(q, q), q);
        if (pit.x < first.x) { second = first; first = pit; }
        else if (pit.x < second.x) { second = pit; }
    }
    let span = sqrt(max(vec2f(first.x, second.x), vec2f(1e-6)));
    let slope = first.yz / span.x - second.yz / span.y;
    return vec3f(span.y - span.x, slope);
}

@fragment
fn fruit(p: Part) -> Surface {
    let h = meet(p);
    let ray = h.ray;
    let axis = p.axis;
    let size = p.size;
    let c = h.c;
    let d = h.d;
    var z = h.z;
    let g = grass[p.index];
    let species = u32(g.flower);
    let cap_ = p.kind == 2u;
    let cup = cap_ && species == CHANTERELLE;
    var inner = false;
    // The inside of the funnel cuts out the top of an ellipsoid.
    if (cup) {
        let centre = c + 0.23 * size.x * axis;
        let along = dot(centre, d) / dot(d, d);
        let off = centre - along * d;
        let span = 0.955 * size.x * size.x - dot(off, off);
        if (span > 0.0) {
            let half_ = sqrt(span / dot(d, d));
            if (along - half_ <= z) {
                z = along + half_;
                if (z >= h.back) { discard; }
                inner = true;
            }
        }
    }
    let gills = cap_ && !cup && species != MOREL && dot(z * ray - p.centre, axis) < -0.16 * size.y;
    if (gills) {
        if (dot(ray, axis) <= 0.0) { discard; }
        z = (dot(p.centre, axis) - 0.16 * size.y) / dot(ray, axis);
        let edge = z * d - c;
        if (dot(edge, edge) > size.x * size.x) { discard; }
    }
    if (z <= F.near || behind_ground(vec4f(p.at.xy, F.near / z, 1))) { discard; }
    let q = (z * d - c) / size.x;
    var n = select(facing_part(q, axis, h.stretch), -axis, gills);
    if (inner) { n = -facing_part(q - 0.23 * axis, axis, h.stretch); }
    let side = normalize(cross(axis, select(vec3f(0, 0, 1), vec3f(1, 0, 0), abs(axis.z) > 0.85)));
    let across = cross(axis, side);
    let xy = vec2f(dot(side, q), dot(across, q));
    let angle = atan2(xy.y, xy.x + 1e-6);
    let tangent = across * cos(angle) - side * sin(angle);
    let rise = dot(q, axis);
    let radius = length(xy);
    let pixel_ = z / (shown_focal() * size.x);
    let detail = F.cap_detail * (1.0 - smoothstep(0.045, 0.18, pixel_));
    let fine = 1.0 - smoothstep(0.016, 0.067, pixel_ / max(0.01, radius));
    let fibre = cos(47.0 * angle) * fine;
    // Project from under the cap so scales keep their breadth all
    // the way down the rim. On the stem the fibres run lengthways.
    let uv = select(xy + rise * vec2f(0.09, 0.04), xy * (1.6 / (1.35 + rise)), cap_ && !gills);
    let stain = grain_at(uv * 6.0, g.seed, 6.0 * pixel_);
    let grain = grain_at(uv * 32.0, g.seed, 32.0 * pixel_);
    let dust = grain_at(uv * 113.0, g.seed, 113.0 * pixel_);
    let ivory = vec3f(0.86, 0.69, 0.44);
    var colour = ivory * (0.62 + 0.069 * fibre);
    var shade = 0.36;
    var glossiness = select(0.001, 0.035, cap_ && !gills);
    if (species == CHANTERELLE) {
        let folds = sin(6.0 * angle) + 0.57 * cos(11.0 * angle);
        if (cup) { n = normalize(n + folds * 0.16 * axis + 0.08 * fibre * side); }
        let ribs = select(0.14, 0.035, inner);
        colour = vec3f(0.87, 0.244 + 0.12 * g.warmth, 0.013) * (0.79 + ribs * fibre + 0.06 * folds);
        let rib = 31.0 * angle + 1.6 * folds + 2.4 * rise + grain;
        let fork = sin(rib) + 0.53 * cos(2.0 * rib + folds) * smoothstep(0.33, 0.79, radius);
        let relief = select(0.87, 0.31, inner);
        n = normalize(n + tangent * detail * (0.27 * fork * fine * relief + 0.16 * folds));
        colour *= 1.0 + detail * (0.32 * stain + 0.28 * grain + relief * fine * fork * 0.21
            + select(0.0, 0.41 * rise, inner));
        shade = select(0.64, 1.0, cap_);
    } else if (gills) {
        colour = ivory * (0.52 + select(0.29, 0.04, species == BOLETE) * fibre);
        let spoke = 48.0 * angle + 1.3 * sin(7.0 * angle + radius) + 0.6 * stain;
        let lamella = cos(spoke) - 0.61 * cos(2.0 * spoke) * smoothstep(0.48, 0.92, radius);
        let ridges = 0.51 + 0.28 * fine * lamella;
        let pores = 0.61 + 0.24 * grain - 0.42 * smoothstep(0.1, 0.39, dust);
        let underside = select(vec3f(1,0.78,0.54) * ridges, vec3f(0.92,0.59,0.18) * pores, species == BOLETE);
        colour = mix(colour, underside * (0.53 + 0.58 * radius), detail);
        if (species != BOLETE) { n = normalize(n + tangent * (0.39 * detail * fine * sin(spoke))); }
    } else if (cap_) {
        let ripe = mix(vec3f(0.52, 0.014, 0.003), vec3f(0.95, 0.068, 0.008), g.warmth);
        let chestnut = mix(vec3f(0.115, 0.032, 0.008), vec3f(0.44, 0.15, 0.044), g.warmth);
        colour = select(chestnut, ripe, species == AGARIC);
        if (species == BUTTON) { colour = mix(ivory, vec3f(0.76, 0.29, 0.061), g.warmth); }
        if (species == PARASOL) {
            let scales = 0.5 + 0.5 * cos(37.0 * length(xy) + sin(angle * 17.0) + 0.69 * fibre);
            colour = mix(chestnut, ivory, smoothstep(0.1, 0.53, length(xy)) * (0.49 + 0.51 * scales));
            let curl = sin(34.0 * radius + sin(13.0 * angle) + 4.0 * stain);
            let flakes = smoothstep(0.09, 0.29, stain + 0.68 * grain + 0.22 * curl);
            colour = mix(colour, mix(ivory, chestnut, 0.9 * flakes + 0.06), detail * smoothstep(0.12, 0.35, radius));
            n = normalize(n + detail * fine * (q - axis * rise) * (0.11 * curl + 0.19 * flakes));
        }
        if (species == MOREL) {
            let pit = honeycomb(angle, rise, g.seed);
            let ridge = 1.0 - smoothstep(0.034, 0.26, pit.x);
            colour = mix(vec3f(0.045, 0.014, 0.004), vec3f(0.56, 0.29, 0.072), ridge);
            let wall = smoothstep(0.0, 0.14, pit.x) * (1.0 - smoothstep(0.17, 0.54, pit.x));
            let slope = tangent * pit.y + (axis - n * dot(axis, n)) * pit.z;
            n = normalize(n + detail * wall * slope * 0.94);
            colour += detail * (vec3f(0.175,0.076,0.022) * wall + ridge * vec3f(0.11,0.089,0.06));
            glossiness *= 1.0 - 0.86 * detail;
        }
        if (species == AGARIC) {
            let at = uv * 4.9;
            let h = hash2(g.seed, hash2(u32(i32(floor(at.x))), u32(i32(floor(at.y)))));
            let spot = unpack4x8unorm(h);
            let local = fract(at) - 0.28 - 0.44 * spot.xy;
            let d2 = length(local) + detail * (0.19 * grain + 0.09 * dust);
            let flake = (1.0 - smoothstep(0.065 + spot.z * 0.12, 0.16 + spot.z * 0.12, d2)) * smoothstep(0.16, 0.48, spot.w);
            let fleck = mix(0.065, flake, 1.0 - smoothstep(0.035, 0.15, pixel_));
            let scale = side * local.x + across * local.y;
            n = normalize(n + (scale - n * dot(n, scale)) * (4.8 * detail * fleck));
            colour *= 1.0 - 0.49 * detail * fleck * (1.0 - fleck);
            colour = mix(colour, vec3f(1.0, 0.89, 0.65), fleck);
            glossiness += 0.032 * detail * (1.0 - fleck);
        }
        if (species == BOLETE || species == BUTTON) {
            let blush = smoothstep(0.27, 0.89, rise + stain * 0.6 + grain * 0.26);
            colour *= mix(vec3f(1), mix(vec3f(1.39,1.42,1.63), vec3f(0.65,0.44,0.32), blush), detail);
        }
        let edge = select(smoothstep(-0.15, 0.07, dot(q, axis)), 1.0, species == MOREL);
        colour = mix(ivory, colour * (0.95 + 0.05 * fibre), edge);
        shade = 1.0;
    } else {
        let veins = 0.3 * fibre + 0.69 * grain + 0.48 * stain;
        let collar = p.kind == 3u;
        let foot = select(0.74 + 0.19 * rise, 1.0 - 0.53 * smoothstep(0.25, 0.94, rise), p.kind == 1u);
        colour *= 1.0 + detail * (0.57 * veins + select(foot, 1.22, collar) - 1.0);
        n = normalize(n + tangent * (0.24 * veins * detail));
    }
    colour *= 1.0 + detail * (0.39 * stain + 0.33 * grain + 0.39 * dust);
    n = normalize(n + detail * (side * (0.13 * grain + 0.17 * dust) + across * (0.12 * stain - 0.11 * dust)));
    let direct = max(0.0, dot(F.sun, n)) * 0.318;
    let gloss = pow(clamp(dot(reflect(normalize(ray), n), F.sun), 0.0, 1.0), 24.0);
    let bounce = (0.027 + 0.067 * (1.0 - shade)) * vec3f(1.0, 0.79, 0.56);
    let light = colour * (g.sky * (0.71 + 0.28 * dot(n, axis)) + g.sun * (direct * shade + bounce));
    let hue = light + g.sun * gloss * glossiness;
    return Surface(vec4f(shown(hue), 1.0), F.near / z);
}
