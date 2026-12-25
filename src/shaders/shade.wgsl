//! uses light chart sun dome air sky fronts overcast weather cloud-view veil stars blue earth moon dust bowls planets saturn satellites low photosphere neighbours giants minerals grains regions province climate rain thaw lakes bank field roots woodland treetops
// WHY: close gaps, then light the winning splat of each pixel. Dress the
// stored material at the scale that can still be resolved in this view.

struct Meter { gaps : atomic<u32>, open : atomic<u32> }

@group(0) @binding(0) var<uniform> F : Frame;
@group(0) @binding(1) var<storage, read> seen : array<vec2u>;
@group(0) @binding(2) var<storage, read> look : array<vec2u>;
@group(0) @binding(3) var picture : texture_storage_2d<rgba16float, write>;      // light, and nearness
@group(0) @binding(4) var offsets : texture_storage_2d<rg32uint, write>;         // where the splat's middle is, and which way it faces
@group(0) @binding(5) var<storage, read> pages : array<Page>;
@group(0) @binding(6) var<storage, read> place : array<u32>;          // and the parent's look, from elder_from(F)
@group(0) @binding(7) var hull : texture_depth_2d;
@group(0) @binding(8) var<storage, read_write> meter : Meter;
@group(0) @binding(9) var<storage, read> drawing : DrawingRead;
@group(0) @binding(10) var<storage, read> owners : array<u32>;        // the page of each chunk, from 0
@group(0) @binding(11) var<storage, read_write> sight : array<atomic<u32>>;     // for choose.wgsl
@group(0) @binding(12) var<uniform> charts : array<Chart, ON_HAND>;          // from here on: what sun.wgsl, dome.wgsl and sky.wgsl read
@group(0) @binding(13) var depths : texture_depth_2d_array;
@group(0) @binding(14) var tiles : texture_2d_array<f32>;
@group(0) @binding(15) var tops : texture_2d_array<f32>;
@group(0) @binding(16) var skylines : texture_2d_array<f32>;
@group(0) @binding(17) var level_ : sampler;
@group(0) @binding(18) var nearer : sampler_comparison;
@group(0) @binding(19) var through : texture_2d<f32>;
@group(0) @binding(20) var many : texture_2d<f32>;
@group(0) @binding(21) var whole : texture_2d_array<f32>;       // the light of the whole sky: air-tables.wgsl
@group(0) @binding(22) var added : texture_3d<f32>;             // haze.wgsl
@group(0) @binding(23) var left_ : texture_3d<f32>;

@group(0) @binding(24) var mist : texture_3d<f32>;
@group(0) @binding(25) var repeat_ : sampler;
@group(0) @binding(26) var banks : texture_2d_array<f32>;
@group(0) @binding(27) var distance_ : texture_2d<f32>;
@group(0) @binding(29) var fronts : texture_cube<f32>;
@group(0) @binding(30) var basins : texture_2d<f32>;
fn weather_time() -> f32 { return F.wind; }

fn near_at(p: vec2i) -> f32 { return bitcast<f32>(seen[u32(p.y) * u32(F.width) + u32(p.x)].y); }

// What a pixel shows. A pixel is a gap when the hull is nearer than its splat, or when its splat lies well
// behind nearly all its neighbours. It then takes a neighbour's splat: the furthest of those that lie in
// front, which is the surface the gap belongs to and not something passing before it.
fn settle(p: vec2i) -> vec2u {
    let row = u32(F.width);
    let hit = seen[u32(p.y) * row + u32(p.x)];
    if ((F.flags & NO_CLOSING) != 0u) { return hit; }
    let mine = bitcast<f32>(hit.y);
    let solid = textureLoad(hull, p, 0) / F.near;
    let size = vec2i(i32(F.width), i32(F.height));
    var best = hit;
    var floor_ = solid;
    if (mine >= solid) {
        if (p.x < 1 || p.y < 1 || p.x >= size.x - 1 || p.y >= size.y - 1) { return hit; }
        var before = 0u;
        for (var k = 0; k < 9; k++) {
            if (near_at(p + vec2i(k % 3, k / 3) - 1) > mine * 1.02 + 1e-5) { before++; }
        }
        floor_ = mine * 1.02 + 1e-5;
        if (before < 4u) { return hit; }
        // A pinhole a few pixels wide. Require a single sheet all around it, so a ridge cannot grow.
        if (before < 7u) {
            if (any(p < vec2i(2)) || any(p >= size - 2)) { return hit; }
            var far = 1e9;
            var near = 0.0;
            var count = 0u;
            for (var k = 0; k < 25; k++) {
                let d = near_at(p + vec2i(k % 5, k / 5) - 2);
                if (d > mine * 1.06 + 1e-5) {
                    count++;
                    far = min(far, d);
                    near = max(near, d);
                }
            }
            if (count < 19u || near > far * 1.06) { return hit; }
            floor_ = mine * 1.06 + 1e-5;
        }
    }
    atomicAdd(&meter.gaps, 1u);
    for (var reach = 1; reach <= 3; reach++) {
        var nearness = 1e9;
        for (var y = -reach; y <= reach; y++) {
            for (var x = -reach; x <= reach; x++) {
                let q = p + vec2i(x, y);
                if (any(q < vec2i(0)) || any(q >= size)) { continue; }
                let other = seen[u32(q.y) * row + u32(q.x)];
                let n = bitcast<f32>(other.y);
                if (n > floor_ && n < nearness) { nearness = n; best = other; }
            }
        }
        if (nearness < 1e9) { return best; }
    }
    // Rare: a crack beside ground that is still coarse. Look further, in eight directions.
    for (var reach = 5; reach <= 80; reach *= 2) {
        var nearness = 1e9;
        for (var k = 0; k < 9; k++) {
            let q = p + (vec2i(k % 3, k / 3) - 1) * reach;
            if (any(q < vec2i(0)) || any(q >= size)) { continue; }
            let other = seen[u32(q.y) * row + u32(q.x)];
            let n = bitcast<f32>(other.y);
            if (n > floor_ && n < nearness) { nearness = n; best = other; }
        }
        if (nearness < 1e9) { return best; }
    }
    atomicAdd(&meter.open, 1u);
    return hit;
}

// Light on a place in the open air. `rel` is seen from the eye, metres.
fn in_the_open(rel: vec3f, colour: vec3f, n: vec3f, rough: f32, view: vec3f, cell: f32) -> vec3f {
    if (F.terrain != 0u) {
        let up = normalize(rel-F.middle);
        var open = smoothstep(-0.006, 0.006, dot(F.sun,up));
        if (F.terrain != 31u && open > 0.0 && dot(n, F.sun) > 0.0 && (F.flags & NO_SHADOWS) == 0u) {
            open *= sun_free(rel, n, cell, 12u);
        }
        if ((F.terrain >= 5u && F.terrain <= 8u) || F.terrain == 31u) {
            return cloud_top(rel,colour,n,view,open,cell);
        }
        // Airless cratered worlds already have a surface here. Keep its
        // material and normals until orbit_light takes us to the globe.
        // Mixing in a second globe at 17 to 145 km replaced whole plains.
        let id = F.terrain;
        let scale = select(smoothstep(select(17.,18.,id<5u),145.,F.high),0.,bare_rock(id));
        var local = vec3f(0);
        if (scale < 1.) {
            let surface = surface_frame(F.spin)*up;
            // Until rain washes the grit away, rock and sand have
            // the same dry finish (14 of the 15 roughness steps).
            var finish = rough;
            if (id==4u) { finish = mix(14.0/15.0,rough,martian_air()); }
            let coat = finish_at(rel,n,finish,cell,view);
            var stone = colour*coat.tint;
            if (id<5u) { stone = minerals(rel,n,cell,stone); }
            stone = deposit(id,surface,stone);
            if (id>=10u) { stone = ice_and_ash(rel,cell,stone); }
            let width = length(rel)/(F.body_radius*F.focal*max(0.10,-dot(view,up)));
            stone *= basin_colour(id,surface,vec3f(0),width);
            if (id==4u && F.terra.x>0.) { stone = mars_shore(rel,up,n,cell,stone,rough); }
            if (id==2u || id==4u || id==21u) {
                local = in_dust(rel,stone,coat.normal,coat.rough,view,open);
                if (id==2u) { local += fissures(rel,cell); }
            } else {
                var fill = vec3f(.029,.039,.061)*(.29+.71*max(0.,dot(n,up)));
                if (id==1u) { fill = vec3f(.018,.015,.013); }
                if (id==9u) { fill = vec3f(.016,.022,.034)*(.4+.6*max(0.,dot(n,F.moon))); }
                local = lit_by(stone,coat.normal,coat.rough,view,SUN_POWER*open,fill,vec3f(0));
            }
        }
        if (scale<=0.) { return local; }
        let disc = world(id,up,F.sun,axis(id,F.sun),dot(up,F.sun),
            max(0.,-dot(view,up)),F.spin,-view,length(rel)/(F.body_radius*F.focal),0.);
        return mix(local,disc,scale);
    }
    let from_middle = rel - F.middle;
    let up = normalize(from_middle);
    let high = max(0.0, length(from_middle) * 0.001 - SEA);
    let sun_mu = dot(F.sun, up);
    var sun = SUN_POWER * sun_through(high, sun_mu);
    sun *= cloud_sun(from_middle * 0.001, up, high, sun_mu);
    let open = sun;
    if (dot(n, F.sun) > 0.0 && sun.x > 0.0 && (F.flags & NO_SHADOWS) == 0u) { sun *= sun_free(rel, n, cell, 12u); }

    let at = inset(vec2f((sun_mu + 0.3) / 1.3, sqrt(clamp(high / AIR, 0.0, 1.0))), vec2f(128.0, 16.0));
    let base = textureSampleLevel(whole, level_, at, 0, 0.0).rgb + NIGHT;
    let rise = textureSampleLevel(whole, level_, at, 1, 0.0).rgb;
    let side = textureSampleLevel(whole, level_, at, 2, 0.0).rgb;
    let sunward = normalize(F.sun - up * sun_mu + up * 1e-5);
    let sky = sky_on(rel, n, sunward, base, rise, side);
    // What the ground around throws back, from where the sun falls on it and from under the sky. Its colour is not
    // known here: half as this place, half as ground is on the whole. Obstacles whose shaded backs face this place
    // have already been left out of `sky.bounce`, and shaded obstacles reflect the local sky dome rather than the
    // sunset horizon hidden behind the hill, so they never glow warmer than the sky they block. Of that light little comes
    // back (0.45 of it, and from ground no paler than 0.45), so that shade deepens towards the rock that casts it.
    let tint = mix(colour, vec3f(0.27, 0.24, 0.20), 0.5) * F.bounce;
    let local_sky = mix(max(base + rise * 0.6, NIGHT), sky.light / max(sky.share * PI, 1e-3), smoothstep(0.02, 0.18, sky.share));
    let ground = tint * open * sky.bounce + min(tint, vec3f(0.45)) * local_sky * (PI * 0.45 * sky.ambient);
    let around = (sky.light + ground) / PI;

    let m = reflect(view, n);
    let mirrored = max(base + rise * max(dot(m, up), 0.0) + side * dot(m, sunward), vec3f(0.0)) * sky.share;
    let coat = finish_at(rel,n,rough,cell,view);
    let soil = soil_tint(up,colour)*coat.tint;
    let cover = distant_wood(rel,up,n,view,rough,cell,soil);
    let light = lit_by(cover, coat.normal, coat.rough, view, sun, around, mirrored);

    // The air between. From far out all of it lies in a thin layer before the ground, too thin for the solid picture:
    // its steps showed as rings.
    let away = length(rel) * 0.001;
    if (F.high > 40.0) {
        let up_here = normalize(-F.middle);
        let mu = dot(view, up_here);
        let air = in_air(F.high, mu);
        let r = air_along(F.high, mu, dot(F.sun, up_here), dot(view, F.sun), air.x, max(away, air.x), 12u, NO_GLOW, -1);
        return light * r.left + r.light;
    }
    let z = dot(rel, F.ahead);
    let uv = (axis_of(F) + vec2f(dot(rel, F.right), -dot(rel, F.up)) * F.focal / max(z, F.near)) / vec2f(F.width, F.height);
    return hazy(light, uv, away);
}

fn open_sky(view: vec3f) -> vec3f {
    if ((F.flags & MAGENTA_SKY) != 0u) { return vec3f(2.0, 0.0, 2.0); }
    if (F.terrain == 9u) { return neighbours_in(view,home_sky(view)); }
    if (F.terrain != 0u) {
        let sky_ = neighbours_in(view,2.7*starlight(view,-1.0));
        return bare_sky(view,sky_);
    }
    let up = normalize(-F.middle);
    let mu = dot(view, up);
    let nu = dot(view, F.sun);
    let air = in_air(F.high, mu);
    var r = NO_GLOW;
    if (air.y > air.x && F.orbital < 1.0) {
        r = air_along(F.high, mu, dot(F.sun, up), nu, air.x, air.y, 20u, r, select(0, 1, air.x == 0.0));
        r.light *= 1.0-F.orbital;
        r.left = mix(r.left,vec3f(1.0),F.orbital);
    }
    // The sun's disc, a little darker towards its edge.
    let off = length(view - F.disc_sun) / SUN_WIDTH;
    if (to_sea(F.high, mu) < 0.0) {
        let local = 1.0-smoothstep(850.0,1200.0,F.high);
        if (off < 1.0) { r.light += local * r.left * SUN_POWER * 14.0 * (0.4 + 0.6 * sqrt(1.0 - off * off)); }
        let height = dot(up, F.sun);
        let stars = starlight(view, height) * mix(1.0,2.7,smoothstep(40.0,240.0,F.high));
        let sky = moon_at(view,stars,height);
        r.light += r.left * mix(sky,neighbours_in(view,sky),smoothstep(16.0,90.0,F.high));
        // And the glare it makes in any eye.
        r.light += local*r.left * SUN_POWER * (0.5 * exp(-0.45 * max(off - 1.0, 0.0)) + 0.03 * exp(-0.06 * off));
    }
    return r.light + NIGHT * r.left * (1.0 - smoothstep(40.0,240.0,F.high));
}

// Project the atmosphere on both sides of the silhouette. Use the same
// ray as neighbours_in so coarse splat normals cannot move the crescent.
fn orbit_light(view: vec3f, light: vec3f, ground: bool) -> vec3f {
    if (F.orbital <= 0.0 || F.terrain == 31u) { return light; }
    let id = select(F.terrain,3u,F.terrain == 0u);
    let depth = dot(view,F.middle);
    if (depth <= 0.0) { return light; }
    let off = (view*depth-F.middle)/F.body_radius;
    let gap = length(off)-1.0;
    if (!ground && gap > 0.24) { return light; }
    let face = sqrt(max(0.0,1.0-dot(off,off)));
    let normal = normalize(off-view*face);
    let aa = 0.68*length(F.middle)/(F.body_radius*F.focal);
    let mu = dot(normal,F.sun);
    var far = light;
    if (ground) { far = world(id,normal,F.sun,axis(id,F.sun),mu,face,F.spin,-view,aa,0.0); }
    return mix(light,far+limb(id,mu,gap,aa),F.orbital);
}

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
    if (id.x >= u32(F.width) || id.y >= u32(F.height)) { return; }
    let at = vec2f(id.xy) + 0.5;
    let view = normalize(ray_of(at));
    let hit = settle(vec2i(id.xy));
    let flood = F.terrain == 4u && F.terra.x > 0.08 && F.high < 145.0 && (F.flags & PLAIN_LIGHT) == 0u;
    if (hit.y == 0u) {
        var light = vec3f(0.0);
        if ((F.flags & PLAIN_LIGHT) != 0u) { light = sky(view); }
        else if (F.leaf_depth == 0.0) {
            light = foreground(view,1e12,orbit_light(view,cloudy(open_sky(view),at,1e8),false));
        }
        if (flood) { light = mix(light,lake_view(view,1e12,light).rgb,1.0-smoothstep(18.0,145.0,F.high)); }
        textureStore(picture, id.xy, vec4f(light, 0.0));
        textureStore(offsets, id.xy, vec4u(0u));
        return;
    }
    let words = look[hit.x];
    let index = owners[hit.x / CHUNK];
    let slide = bitcast<f32>(drawing.list[index].y);
    // One pixel in sixteen says what it shows. A brick is some twenty pixels wide.
    if (((id.x + 4u * id.y) & 15u) == (F.turn & 15u)) { atomicStore(&sight[index], F.clock); }
    var colour = unpack_colour(words.y);
    let own = unpack_normal(words.x);
    var n = own;
    if (slide < 1.0) {
        let old = place[elder_from(F) + hit.x];
        n = normalize(mix(elder_normal(old, own), own, slide));
        colour = mix(elder_colour(old, colour), colour, slide);
    }
    if ((F.flags & SHOW_PAGES) != 0u) {
        let h = hash(index);
        colour = vec3f(unit(h), unit(hash(h)), unit(hash(h + 7u))) * 0.8 + 0.1;
    }
    // The splat's true middle, as seen from this pixel's middle, in pixels: 12 bits an axis over +-8.
    let rel = from_eye(F, pages[index].origin) + pages[index].size * unpack_place(place[hit.x])
            + elder_normal(place[elder_from(F) + hit.x], own) * (unpack_slide(place[hit.x]) * pages[index].spacing * (1.0 - slide));
    let rough = unpack_rough(words.x, slide);
    var light = vec3f(0.0);
    // At great distance the ocean, lunar plains and Titan's cloud
    // cover belong to the same globe as the one drawn in the sky.
    // Use the surface normal on this ray, even on a very coarse splat.
    let plain = (F.flags & PLAIN_LIGHT) != 0u;
    let globe = select(F.orbital,0.0,F.terrain == 31u);
    if (plain) {
        light = lit(colour, n, rough, view, normalize(rel - F.middle));
    } else if (globe < 1.0) {
        // The light is that of the splat's own place, where the filter takes it to be. Coarse ground close by has
        // splats tens of pixels wide: those ask per pixel, or a shadow's edge steps in whole splats until the fine comes.
        let wide = pages[index].spacing * F.focal * bitcast<f32>(hit.y) > 2.5;
        light = in_the_open(select(rel, ray_of(at) / bitcast<f32>(hit.y), wide), colour, n, rough, view, pages[index].spacing * (2.0 - slide));
    }
    var ground_share = 1.0;
    var near = bitcast<f32>(hit.y);
    if (!plain) {
        let distance_ = length(ray_of(at))/bitcast<f32>(hit.y);
        ground_share = 1.0-globe;
        if (flood) {
            let wet = lake_view(view,distance_,light);
            let weight = 1.0-smoothstep(18.0,145.0,F.high);
            light = mix(light,wet.rgb,weight);
            if (wet.w > 0.0) {
                near = mix(near,1.0/max(F.near,wet.w*dot(view,F.ahead)),weight);
                ground_share *= 1.0-weight;
            }
        }
        if (globe < 1.0) {
            let cloud = veil(at,distance_*0.001);
            light = light*(1.0-cloud.a) + cloud.rgb;
            ground_share *= 1.0-cloud.a;
        }
        light = foreground(view,distance_,orbit_light(view,light,true));
    }
    textureStore(picture, id.xy, vec4f(light, min(near * F.deep, 60000.0)));
    let scale = F.focal / max(dot(rel, F.ahead), F.near);
    let middle = axis_of(F) + vec2f(dot(rel, F.right), -dot(rel, F.up)) * scale;
    // Both the clouds and the distant globe were sampled on this ray.
    // Only the visible ground belongs at the centre of its splat.
    let off = vec2u(round(clamp((middle - at) * ground_share / 16.0 + 0.5, vec2f(0.0), vec2f(1.0)) * 4095.0));
    let size = u32(clamp(pages[index].spacing * scale * 16.0, 0.0, 255.0));
    textureStore(offsets, id.xy, vec4u(off.x | (off.y << 12u) | (size << 24u), pack4x8snorm(vec4f(n, 0.0)), 0u, 0u));
}
