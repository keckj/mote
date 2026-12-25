// WHY: colour and roughness of a splat, for the size of its cell. What is too small to show is not left out
// but averaged in, so a hillside keeps its colour from a hand's breadth away to orbit.

struct Skin { colour : vec3f, rough : f32 }

const STONE_MEAN = vec3f(0.262, 0.236, 0.205);      // of the tints below
const STONE_SHADE = 0.75;       // a bed of stones too small to see is this much darker than flat ground: they lean
const UNEVEN_SOIL = 0.0020;     // light lost to each level of waves too fine to show
const UNEVEN_ROCK = 0.0100;
const UNEVEN_LAND = 0.84;        // the same for hills and mountains, times the square of their steepness
fn light_lost(drawn: u32, relief: f32, rock: f32) -> f32 {
    var lost = f32(DEEPEST - max(drawn, 13u)) * mix(UNEVEN_SOIL, UNEVEN_ROCK, rock);
    for (var k = drawn + 1u; k <= 13u; k++) {
        let steep = steepness(k, relief, 0.0, 1500.0).x;
        lost += UNEVEN_LAND * steep * steep;
    }
    return lost;
}

fn stone_tint(t: f32) -> vec3f {
    let grey = mix(vec3f(0.150, 0.142, 0.135), vec3f(0.370, 0.335, 0.290), t);
    return grey * mix(vec3f(1.06, 0.97, 0.88), vec3f(0.94, 1.0, 1.06), fract(t * 7.31));
}

// How much of the ground is bare of stones too small to show: for the brick's level, and for its parent's.
fn bare_of(place: Place, spot: Spot, level: u32) -> vec2f {
    var bare = vec2f(1.0);
    for (var size = max(BIGGEST, level); size <= SMALLEST; size++) {
        var share = vec2f(stone_share(size, place.rock.x, place.sand, place.snow), stone_share(size, place.rock.y, place.sand, place.snow));
        // Their patches are wider than they are, and show a little longer.
        let keep = kept(64.0 * cell_size(size), cell_size(level));
        if (keep.x > 0.0) { share *= mix(vec2f(1.0), vec2f(stone_patch(spot, size)), keep); }
        let covered = 1.0 - COVERS * min(share, vec2f(1.0));
        bare *= vec2f(select(1.0, covered.x, size > level), covered.y);
    }
    return bare;
}

// For a splat itself `k_` is 0, for its parent's look 1. q in cells of the brick. Classes up to `drawn` are
// shapes of their own; `on` is the one this splat belongs to.
fn skin(list: u32, place: Place, k_: u32, bare: f32, q: vec3f, n: vec3f, drawn: u32, on: i32) -> Skin {
    let grain = place.grain[k_];
    let rock = place.rock[k_];
    if (F.terrain != 0u) {
        let plains = 0.098 + 0.078 * place.relief + 0.054 * place.moss[k_];
        let soil = mix(plains, 0.075, select(0.36 * (1.0 - bare), 0.82, on >= 0));
        let grey = max(0.035, soil * (1.0 + 0.9 * grain)) * exp(-light_lost(drawn, place.relief, rock));
        if (F.terrain == 1u) { return Skin(vec3f(0.83,0.72,0.63) * grey,0.82); }
        if (F.terrain == 2u || F.terrain == 4u) {
            let dust = smoothstep(0.69,0.99,dot(place.up,n)) * select(bare,0.06,on >= 0);
            let tint = mix(vec3f(0.64,0.28,0.16),vec3f(2.94,1.03,0.40),dust);
            let basalt = mix(vec3f(0.32,0.28,0.26),vec3f(1.62,1.17,0.51),dust);
            var rough = 0.95;
            // Keep the smooth exposed rock when a stone enters the
            // field. Only the rougher, sandy bed can take roots.
            if (F.terrain==4u) {
                var exposed = 1.0;
                if (on<0) {
                    let coat = swallowed_stones(list,q,n,drawn).weight;
                    exposed = max(coat.x,coat.y);
                }
                rough = mix(rough,0.73,exposed);
            }
            return Skin(select(tint,basalt,F.terrain==2u)*grey*(1.0 + 0.36*place.beds[k_]),rough);
        }
        if (F.terrain >= 10u && F.terrain < 31u) {
            let stone = vec3f(1.09,0.9,0.72);
            let ice = vec3f(2.45,3.3,4.2);
            let layer = place.beds[k_];
            let line = smoothstep(0.15,0.32,abs(layer+0.28*grain));
            let id = F.terrain;
            var tint = mix(stone,ice,0.21+0.64*unit(hash(id)));
            if (id == 10u || id == 11u) { tint = stone*select(0.86,1.3,id == 11u); }
            if (id == 12u) { tint = mix(vec3f(0.21,0.036,0.006),vec3f(4.5,2.4,0.20),smoothstep(-0.49,0.29,layer+grain)); }
            if (id == 13u || id == 17u || id == 24u) {
                let vein = select(vec3f(0.37,0.85,1.35),vec3f(1.46,0.43,0.19),id==13u);
                tint = mix(ice*1.16,vein,0.8*line);
            }
            if (id == 14u) { tint = mix(stone,ice,place.relief); }
            if (id == 15u) { tint = stone*0.56; }
            if (id == 21u) { tint = vec3f(1.36,0.56,0.16); }
            if (id == 22u) { tint = mix(stone*0.29,ice,smoothstep(-0.18,0.16,(surface_frame(F.spin)*place.up).x+grain*0.21)); }
            if (id == 29u) { tint = mix(ice,vec3f(2.7,1.03,0.62),0.56+0.44*layer); }
            // Only ice has a gloss. With it the sun left white blots on Titan's far dunes,
            // and Callisto's dark dust shone like wet clay towards the sun.
            let dust = id == 10u || id == 11u || id == 15u || id == 21u;
            return Skin(tint*grey*(1.0+0.38*layer),mix(0.88,select(0.43,0.88,dust),line));
        }
        return Skin(vec3f(1.03, 1.0, 0.98) * grey, 0.91);
    }
    // Moss on stones: not among rocks, nor in the snow, the desert or the thin air.
    let mossy = (1.0 - rock) * (1.0 - place.alpine) * (1.0 - 0.8 * place.sand) * (1.0 - smoothstep(0.80, 1.05, place.snow));
    var colour = ground_colour(place, n, k_);
    var rough = 0.93;
    let level = dot(n, place.up);
    colour = mix(STONE_MEAN * STONE_SHADE, colour, mix(1.0, bare, smoothstep(0.55, 0.75, level)));
    // Waves too fine to show tilt the ground this way and that, which costs a little light at every level.
    colour *= exp(-light_lost(drawn, place.relief, rock));

    // Which stone is this? One with a shape of its own is known. Those the ground has swallowed are asked
    // whether they lie close by and face the same way. A large one says so of all that stands on it, so the
    // smaller stone always goes over the larger: else a rock on a boulder would take on the boulder's colour.
    if (on >= 0) { return paint(Skin(colour, rough), list, on, 1.0, mossy, grain, level); }
    let coat = swallowed_stones(list,q,n,drawn);
    let over = coat.index;
    let weight = coat.weight;
    var r = Skin(colour, rough);
    if (over.y >= 0) { r = paint(r, list, over.y, weight.y, mossy, grain, level); }
    if (over.x >= 0) { r = paint(r, list, over.x, weight.x, mossy, grain, level); }
    return r;
}

struct StoneCover { index: vec2i, weight: vec2f }

fn swallowed_stones(list: u32, q: vec3f, n: vec3f, drawn: u32) -> StoneCover {
    var over = vec2i(-1);       // the smallest that says yes, and the next
    var weight = vec2f(0.0);
    var size = vec2u(0u);
    let near_ = lists[list].near;
    let far_ = lists[list].far;
    for (var i = 0u; i < near_ + far_; i++) {
        let k = select(ROOM_ - 1u - (i - near_), i, i < near_);
        let s = lists[list].stones[k];
        if (s.size + SWALLOWED > drawn) { continue; }
        let off = q - s.at;
        if (dot(off, off) > s.bound * s.bound * 1.5) { continue; }
        let d = stone_at(s, q);
        // Finer waves have moved its surface a little, inwards and outwards. Further out is the ground at its foot.
        let off_by = d.w / s.bound;
        let w = (1.0 - smoothstep(0.02, 0.05, off_by)) * (1.0 - smoothstep(0.05, 0.10, -off_by)) * smoothstep(0.35, 0.65, dot(n, d.xyz));
        if (w <= 0.0) { continue; }
        if (s.size > size.x || (s.size == size.x && w > weight.x)) {
            over = vec2i(i32(k), over.x); weight = vec2f(w, weight.x); size = vec2u(s.size, size.x);
        } else if (s.size > size.y || (s.size == size.y && w > weight.y)) {
            over.y = i32(k); weight.y = w; size.y = s.size;
        }
    }
    return StoneCover(over,weight);
}

fn paint(under: Skin, list: u32, which: i32, weight: f32, mossy: f32, grain: f32, level: f32) -> Skin {
    let s = lists[list].stones[which];
    let top = smoothstep(0.6, 0.9, level + 0.5 * grain) * mossy * (1.0 - smoothstep(20.0, 23.0, f32(s.size)));
    let own = mix(stone_tint(s.tint) * (1.0 + 0.8 * grain), vec3f(0.12, 0.15, 0.045) * (1.0 + 0.6 * grain), 0.7 * top);
    return Skin(mix(under.colour, own, weight), mix(under.rough, mix(0.72, 0.93, top), weight));
}
