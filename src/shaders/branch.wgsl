//! uses living tone pine climate
// WHY: build the crown in whorls. Each spray is a tapered splat with drooping needles.
// The near end of a branch has the depth of the trunk, its tip has its own depth.
@group(0) @binding(2) var<storage, read> wood : array<Pine>;
@group(0) @binding(3) var grain : texture_3d<f32>;
@group(0) @binding(4) var loop_ : sampler;

struct Spray {
    @builtin(position) at : vec4f,
    @location(0) @interpolate(perspective, sample) uv : vec2f,
    @location(1) tint : vec3f,
    @location(2) kind : f32,
    @location(3) @interpolate(flat) bole : vec4f,
    @location(4) @interpolate(flat) fade : f32,
}

fn first_bough(tree: Pine, style: vec4f, spreading: f32) -> f32 {
    let mature = unit(hash(tree.seed + 871u)) < 0.54;
    return mix(select(0.11 + 0.19 * style.z, 0.31 + 0.105 * style.z, mature), 0.66, spreading);
}

// A single splat seen end on is round. From the side it follows the
// projected trunk and tapers towards the tip. Preserve the area of
// a subpixel crown when widening it to cover a pixel.
fn distant_crown(vertex: u32, i: u32, mirror: bool) -> Spray {
    let tree = wood[arrayLength(&wood) - HOSTS - CANOPIES + i];
    let up = normalize(tree.root - F.middle);
    let biome = climate(up);
    let spreading = max(biome.x, biome.y);
    let style = unpack4x8unorm(hash(tree.seed + 17u));
    var a = tree.root;
    var b = tree.root + up * tree.height;
    let dead = Spray(vec4f(2, 2, 2, 1), vec2f(0), vec3f(0), 0.0, vec4f(0), 0.0);
    if (mirror) {
        if (F.mirror >= -0.02 || dot(tree.root, F.bank_up) < F.mirror - 0.75) { return dead; }
        a -= F.bank_up * (2.0 * (dot(a, F.bank_up) - F.mirror));
        b -= F.bank_up * (2.0 * (dot(b, F.bank_up) - F.mirror));
    }
    let depths = vec2f(dot(a, F.ahead), dot(b, F.ahead));
    if (min(depths.x, depths.y) < F.near) { return dead; }
    let line = pixel(b) - pixel(a);
    let axis = select(vec2f(0, -1), line / max(length(line), 0.0001), length(line) > 0.0001);
    let q = square(vertex);
    let z = mix(depths.x, depths.y, 0.5 + 0.5*q.y);
    let centre = 0.5 * (depths.x + depths.y);
    let radius = mix(0.17 + 0.10*style.y, 0.34, spreading) * tree.height * shown_focal() / centre;
    let width = radius + 0.5;
    let half_ = 0.5 * length(line);
    let side = smoothstep(0.45, 1.95, half_ / width);
    let height = half_ + mix(width, 0.5, side);
    let at = 0.5 * (pixel(a) + pixel(b)) + axis * q.y * height + vec2f(-axis.y, axis.x) * q.x * width;
    let fade = tree.fade * radius * radius / (radius * radius + 0.08);
    let shape = vec4f(side, 1.0/width, style.x, first_bough(tree, style, spreading));
    return Spray(screen(at, z), q, tree.crown, -1.0, shape, fade);
}

fn spray(vertex: u32, i: u32, mirror: bool) -> Spray {
    if (vertex >= 6u * SPRAYS) { return distant_crown(vertex, i, mirror); }
    let tree = wood[i];
    let h = tree.height;
    let root = tree.root;
    let up = normalize(root - F.middle);
    let right = normalize(cross(up, select(vec3f(0, 0, 1), vec3f(1, 0, 0), abs(up.z) > 0.8)));
    let forward = cross(right, up);
    let k = vertex / 6u;
    let dice = unpack4x8unorm(hash2(tree.seed, k));
    let style = unpack4x8unorm(hash(tree.seed + 17u));
    let dead = Spray(vec4f(2, 2, 2, 1), vec2f(0), vec3f(0), 0.0, vec4f(0), 0.0);
    let t = f32((max(1u, k) - 1u) / 8u) / 15.0;
    // A mature pine has lost its low boughs. Leave the bole clear beneath the crown.
    let biome = climate(up);
    let spreading = max(biome.x,biome.y);
    let bottom = first_bough(tree, style, spreading);
    let height = mix(bottom, 0.985, t) + 0.037 * (dice.y - 0.5);
    let angle = f32(k) * 2.399963 + 0.6 * dice.w + style.x * 6.28;
    let radial = right * cos(angle) + forward * sin(angle);
    let wide = mix(0.116, 0.235, style.y);
    let reach = mix(wide * (1.0 - 0.92 * t),0.17+0.18*sin(2.98*t),spreading) * (0.72 + 0.46 * dice.y);
    let swing = 0.016 * sin(1.6 * F.wind + style.x * 7.0) + 0.005 * sin(F.wind * 2.81 + t);
    let lean = right * (swing + 0.065 * (style.w - 0.5)) + forward * (0.04 * (style.x - 0.5));
    let taper = mix(1.0 - 0.83 * t,1.31-0.48*t,spreading);
    var a = root + (up + lean * height) * (height * h);
    var b = a + h * (radial * reach + up * ((0.015 - 0.108 * dice.x) * taper + 0.017 * t + swing * dice.y));
    var radius = h * 0.052 * (0.93 + 0.24 * dice.z) * taper;
    var pigment = tree.crown * (0.62 + 0.65 * dice.x);
    if (k == 0u) {
        a = root - up * 0.92;
        b = root + h * (up + trunk_lean(tree, right, forward));
        radius = h * 0.014;
        pigment = vec3f(0.081, 0.037, 0.017);
    }
    if (mirror) {
        if (F.mirror >= -0.02 || dot(root, F.bank_up) < F.mirror - 0.75) { return dead; }
        a -= F.bank_up * (2.0 * (dot(a, F.bank_up) - F.mirror));
        b -= F.bank_up * (2.0 * (dot(b, F.bank_up) - F.mirror));
    }
    let za = dot(a, F.ahead);
    let zb = dot(b, F.ahead);
    if (max(za, zb) < F.near) { return dead; }
    let near_a = mix(a, b, clamp((F.near - za) / max(0.0001, zb - za), 0.0, 1.0));
    let near_b = mix(b, a, clamp((F.near - zb) / max(0.0001, za - zb), 0.0, 1.0));
    let start = pixel(near_a);
    let end = pixel(near_b);
    let line = end - start;
    let axis = normalize(line + 0.0001);
    let q = square(vertex);
    let s = 0.5 + 0.5 * q.y;
    let z = max(F.near, mix(max(za, F.near), max(zb, F.near), s));
    let width = clamp(radius * shown_focal() / z, 0.69, 0.4 * F.shown.y);
    let dir = vec2f(-axis.y, axis.x);
    let centre = mix(start, end, s) + width * (q.x * dir + q.y * axis * select(0.3, 0.0, k == 0u));
    let light = max(0.0, dot(F.sun, normalize(radial + 0.67 * up)));
    let sky = 0.0013 + 0.313 * daylight(dot(up, F.sun), F.dark);
    let lit_ = sky * vec3f(0.73, 0.85, 1.08) + tree.light * (0.305 * light);
    // Keep the coordinates of the original ends when the near plane clips a branch.
    let first = clamp((F.near-za) / max(0.0001, zb-za), 0.0, 1.0);
    let last = 1.0 - clamp((F.near-zb) / max(0.0001, za-zb), 0.0, 1.0);
    let along = mix(first, last, s);
    let shade = select((0.39 + 0.61 * t) * (0.29 + 0.94 * along), 0.56, k == 0u);
    let colour = shown(pigment * lit_ * shade);
    let haze = (1.0 - exp(-0.00082 * z)) * smoothstep(-0.18, 0.2, dot(up, F.sun));
    let tint = mix(colour, vec3f(0.56, 0.63, 0.72), haze);
    if (k == 0u) {
        // Give the ribbon perspective so its two triangles agree across the diagonal.
        let face = normalize(vec2f(-dot(a,right), -dot(a,forward)) + 1e-6);
        return Spray(screen(centre,z)*z, vec2f(q.x,along), tint, 0.0, vec4f(face,h,style.y),tree.fade);
    }
    // A spray cut by the near plane was drawn whole in what was left of it: a smooth dark
    // beam across the view from under a crown. It needs perspective too, or its needles bunch up.
    return Spray(screen(centre, z) * z, vec2f(q.x, along), tint, dice.z + 1.0, vec4f(0),tree.fade);
}

@vertex
fn bough(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Spray { return spray(v, i, false); }

@vertex
fn below(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Spray { return spray(v, i, true); }

fn needles(s: Spray, footprint: vec2f) -> f32 {
    let t = s.uv.y;
    let x = abs(s.uv.x);
    if (s.kind < 0.0) {
        // One trunk below the first whorl. Lose the individual tips
        // as their separation falls below a pixel.
        let level = (0.5 + 0.5*t - s.bole.w) / (1.0 - s.bole.w);
        let phase = 47.0*level + 9.0*x + 23.0*s.bole.z;
        let fringe = (0.13*sin(phase) + 0.09*sin(1.7*phase)) * (1.0-smoothstep(0.14, 0.55, s.bole.y));
        let cone = (1.0 - 0.95*level) * smoothstep(-0.1, 0.07, level);
        let broad = sqrt(max(0.0, 1.0 - (2.0*level-1.0)*(2.0*level-1.0)));
        let crown = mix(cone, broad, smoothstep(0.42, 0.66, s.bole.w)) * (1.0 + fringe);
        let trunk = 0.065 + 0.34*s.bole.y;
        return mix(1.0 - length(s.uv), max(trunk, crown) - x, s.bole.x);
    }
    if (s.kind == 0.0) { return 1.0 - 0.81 * t - x; }
    let a = 38.0 * t + 6.0 * x + 17.0 * s.kind;
    // Drop each ripple as soon as the spacing of its tips falls
    // below two pixels. Their mean width still belongs to the branch.
    let phase = dot(footprint, vec2f(6,38));
    let weight = 1.0 - smoothstep(vec3f(1.57), vec3f(3.14), phase * vec3f(1,2.42,5.17));
    let fringe = 0.84 + dot(weight,vec3f(0.19 * sin(a), 0.12 * sin(a * 2.42), 0.086 * cos(a * 5.17)));
    return min(1.0, 0.28 + t * 5.0) * sqrt(max(0.0, 1.0 - t)) * fringe - x;
}

fn coverage(s: Spray, edge: f32) -> f32 {
    if (s.kind < 0.0) { return smoothstep(0.0, s.bole.y, edge); }
    return 1.0;
}

// The grain wraps around a tapering trunk. Sample it in metres along the
// tree, with long cracks between plates and shorter flakes across their rims.
fn bark(s: Spray, footprint: vec2f) -> vec3f {
    let taper = max(0.19,1.0 - 0.81*s.uv.y);
    let x = clamp(s.uv.x/taper, -1.0, 1.0);
    let front = sqrt(max(0.0,1.0-x*x));
    let radial = front * s.bole.xy + x * vec2f(s.bole.y,-s.bole.x);
    let h = s.bole.z;
    let r = h * 0.014;
    let base = s.uv.y*(h+0.92)-0.92;
    let width = max(r*footprint.x/(taper*max(0.19,front)), 0.24*(h+0.92)*footprint.y);
    let p = vec3f(radial*r,base*0.24) + s.bole.w*2.7;
    let ridge = textureSampleLevel(grain,loop_,p*0.69,log2(max(1.0,width*90.0)));
    let q = p + 0.055*(ridge.gar-0.5);
    let plate = textureSampleLevel(grain,loop_,q*1.72,log2(max(1.0,width*224.0)));
    let flake = textureSampleLevel(grain,loop_,q*5.7,log2(max(1.0,width*736.0)));
    let fine = 1.0-smoothstep(0.006,0.07,width);
    let relief = plate.b + 0.26*(flake.a-0.5);
    let fissure = 1.0-smoothstep(0.28,0.41,relief);
    let lip = smoothstep(0.29,0.42,relief)*(1.0-smoothstep(0.42,0.57,relief));
    let ridgeLight = 0.92 + 0.48*(ridge.g-0.5) + 0.28*(ridge.b-0.5);
    let scale = 1.0 + fine*(0.52*(plate.a-0.5) + 0.64*(flake.b-0.5) - 0.49*fissure + 0.18*lip);
    let silver = smoothstep(0.35,0.85,ridge.r + 0.38*(plate.g-0.5));
    let tint = mix(vec3f(0.91,0.88,0.82),vec3f(1.14,1.40,1.72),silver);
    let footing = mix(0.72,1.0,smoothstep(0.0,0.86,base));
    return s.tint * tint * (ridgeLight*scale*footing*(0.65+0.58*front));
}

fn foliage(s: Spray, sample_: u32, filtered: bool) -> vec4f {
    let footprint = fwidth(s.uv);
    let edge = needles(s,footprint);
    if (edge < 0.0) { discard; }
    let at = s.at.xy / F.shown * vec2f(F.width,F.height) + F.shift;
    let ground = textureLoad(land,clamp(vec2i(at),vec2i(0),vec2i(textureDimensions(land))-1),0);
    let gap = 1.0 - ground.w * F.near / (s.at.z * F.deep);
    if (gap <= 0.0) { discard; }
    var fade = s.fade;
    if (filtered) {
        // Soften the contact with the shifted ground over a pixel.
        // The two scales give up samples in opposite order. A fading
        // bough leaves room for the crown behind it to show through.
        let contact = smoothstep(0.0,1.0,gap * F.focal);
        let rank = select(sample_, 3u - sample_, s.kind < 0.0);
        fade = contact * saturate(4.0 * s.fade - f32(rank));
    }
    let opacity = coverage(s,edge) * fade;
    if (opacity <= 0.0) { discard; }
    var colour = s.tint;
    if (s.kind < 0.0) {
        let base = 0.5 + 0.5*s.uv.y - s.bole.w;
        let bark_ = 1.0 - smoothstep(-0.1, 0.0, base);
        colour *= mix(vec3f(0.85 + 0.22 * edge + 0.16 * s.uv.y * s.bole.x), vec3f(0.62,0.43,0.36), bark_*s.bole.x);
    } else if (s.kind == 0.0) {
        colour = bark(s,footprint);
    } else {
        var glint = 0.99 + 0.15 * s.uv.x;
        // Break up nearby sprays without drawing bands across the whole crown.
        let width = max(footprint.x*0.49,footprint.y*2.7);
        if (width < 0.12) {
            let p = vec3f(0.49*s.uv.x,2.7*s.uv.y + 0.32*abs(s.uv.x),s.kind*2.6);
            let tuft = textureSampleLevel(grain,loop_,p,log2(max(1.0,width*128.0)));
            glint += (1.0-smoothstep(0.024,0.12,width))*(0.78*(tuft.a-0.5) + 0.32*(tuft.b-0.5));
        }
        colour *= glint;
    }
    if (filtered) { return vec4f(colour * opacity, opacity); }
    // With only one sample, blend at the nearest branch. Accumulating
    // its sprays in arbitrary draw order would multiply the fade.
    if (opacity < 1.0) { colour = mix(shown(ground.rgb),colour,opacity); }
    return vec4f(colour, 1.0);
}

@fragment
fn fir(s: Spray) -> @location(0) vec4f {
    return foliage(s,0u,false);
}

@fragment
fn leaf(s: Spray, @builtin(sample_index) index: u32) -> @location(0) vec4f {
    return foliage(s,index,true);
}

@group(0) @binding(5) var leaves : texture_multisampled_2d<f32>;
@group(0) @binding(6) var stems : texture_depth_multisampled_2d;

@vertex
fn corner(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
    let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
    return vec4f(uv * 2.0 - 1.0, 0.0, 1.0);
}

// Each sample holds the nearest branch at that point. Blend once
// over the actual view so thin needles show the lake between them.
struct Canopy { @location(0) colour: vec4f, @builtin(frag_depth) depth: f32 }
@fragment
fn forest(@builtin(position) at: vec4f) -> Canopy {
    let p = vec2i(at.xy);
    var colour = vec4f(0);
    var depth = 0.0;
    for (var i = 0; i < 4; i++) {
        colour += textureLoad(leaves, p, i);
        depth = max(depth, textureLoad(stems, p, i));
    }
    if (colour.a == 0.0) { discard; }
    return Canopy(vec4f(colour.rgb / colour.a, 0.25 * colour.a), depth);
}

@fragment
fn reflection(s: Spray) -> @location(0) vec4f {
    let edge = needles(s,fwidth(s.uv));
    if (edge < 0.0) { discard; }
    // The mirror is drawn at the internal resolution, even when the
    // main view is enlarged. Its depth belongs to the unshifted ray.
    let v = (s.at.xy - vec2f(F.width, F.height) * 0.5) / F.focal;
    let ray = F.ahead + F.right * v.x - F.up * v.y;
    let d = dot(ray, F.bank_up);
    if (d >= -0.0001) { discard; }
    let image = ray * (F.near / s.at.z);
    let h = dot(image, F.bank_up) - F.mirror;
    if (h >= 0.0) { discard; }
    // A ridge hiding the real tree also hides its reflection. Outside
    // the picture there is no ground depth, but the tree can still show.
    let real = image - 2.0 * h * F.bank_up;
    let uv = pixel(real) / F.shown;
    if (all(uv > vec2f(0.0)) && all(uv < vec2f(1.0))) {
        let near = ground_near(uv * vec2f(F.width, F.height) + F.shift);
        if (near * (dot(real, F.ahead) - 0.35) > F.deep) { discard; }
    }
    let opacity = s.fade * coverage(s,edge);
    return vec4f(s.tint * opacity, opacity);
}

struct Shade {
    @builtin(position) at : vec4f,
    @location(0) @interpolate(flat) root : vec3f,
    @location(1) @interpolate(flat) reach : vec3f,
    @location(2) @interpolate(flat) size : vec3f,
}

@vertex
fn cast_tree(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Shade {
    let tree = wood[i];
    let up = normalize(tree.root - F.middle);
    let shine = smoothstep(0.0, 1.2, tree.light.x);
    let reach = pine_shadow(up, tree.height) * shine;
    let width = tree.height * 0.21;
    // The eye can cross the middle of a shadow that still fills the picture.
    // Bound the taper at both ends, including the whole soft edge in under().
    let tip = tree.root + reach;
    let radii = width * 1.32 * vec2f(1.12, 0.28);
    let depths = vec2f(dot(tree.root, F.ahead), dot(tip, F.ahead));
    let front = depths - radii;
    let back = depths + radii;
    let far = max(back.x, back.y);
    if (far <= F.near || length(tree.root) >= SHADE_RANGE) {
        return Shade(vec4f(2, 2, 2, 1), tree.root, reach, vec3f(0));
    }
    // In each signed screen direction the largest slope uses the near
    // face for positive offsets, the far face for negative ones.
    let q = square(v);
    let a = q * vec2f(dot(tree.root, F.right), -dot(tree.root, F.up)) + radii.x;
    let b = q * vec2f(dot(tip, F.right), -dot(tip, F.up)) + radii.y;
    let span = max(a, b);
    let z = max(F.near, min(front.x, front.y));
    var slope = span / select(vec2f(far), vec2f(z), span > vec2f(0));
    // Outside the near plane project each end separately. A long
    // evening shadow seen end on needs very little of the screen.
    if (z > F.near) {
        slope = max(a / select(vec2f(back.x), vec2f(front.x), a > vec2f(0)),
                    b / select(vec2f(back.y), vec2f(front.y), b > vec2f(0)));
    }
    let at = clamp(F.shown * 0.5 + q * slope * shown_focal(), vec2f(0), F.shown);
    let fade = tree.fade * (1.0 - smoothstep(180.0, SHADE_RANGE, length(tree.root)));
    return Shade(screen(at, z), tree.root, reach, vec3f(width, shine, fade));
}

// Test against the water at the depth of the soil, even if the
// box that bounds the shadow comes all the way up to the eye.
struct FloorShade { @location(0) colour: vec4f, @builtin(frag_depth) depth: f32 }

@fragment
fn under(s: Shade) -> FloorShade {
    let at = s.at.xy * vec2f(F.width, F.height) / F.shown + F.shift;
    let near = ground_near(at);
    if (near <= 0.0) { discard; }
    let uv = (at - axis_of(F)) / F.focal;
    let r = (F.ahead + F.right * uv.x - F.up * uv.y) * (F.deep / near) - s.root;
    let t = clamp(dot(r, s.reach) / max(0.001, dot(s.reach, s.reach)), 0.0, 1.0);
    let d = length(r - s.reach * t) / (s.size.x * (1.12 - 0.84 * t));
    let alpha = (1.0 - smoothstep(0.28, 1.32, d)) * (0.17 + s.size.y * 0.39);
    return FloorShade(vec4f(0.02, 0.045, 0.058, alpha * s.size.z), F.near * near / F.deep);
}
