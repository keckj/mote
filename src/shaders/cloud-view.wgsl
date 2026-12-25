// WHY: interpolate the cloud along each ray up to this pixel's rock
// before mixing rays. Averaging their depths first lets a far hillside
// drag the cloud over a summit at the edge of the sky.
struct BankView {
    light: vec4f,
    depth: f32, // weighted by opacity, in kilometres. Negative if no ray met rock.
}

fn on_rock(uv: vec2f, away: f32, layers: texture_2d_array<f32>, distances: texture_2d<f32>) -> BankView {
    let size = textureDimensions(layers);
    let at = uv * vec2f(size) - 0.5;
    let base = vec2i(floor(at));
    let f = fract(at);
    var sum = vec4f(0.0);
    var depth = 0.0;
    var weight = 0.0;
    for (var k = 0; k < 4; k++) {
        let o = vec2i(k & 1, k >> 1);
        let q = clamp(base + o,vec2i(0),vec2i(size) - 1);
        let span = textureLoad(distances,q,0);
        if (span.y >= 1e8) { continue; }
        let blend = clamp((away - span.y) / max(0.00001,span.z - span.y),0.0,1.0);
        let nearest = textureLoad(layers,q,1,0);
        let furthest = textureLoad(layers,q,2,0);
        // Give the most weight to texels that actually saw this surface.
        // Keep a soft margin for the slope between adjacent pixels.
        let gap = max(max(span.y - away,away - span.z),0.0);
        let apart = gap / max(0.001,away * 0.02);
        let w = select(1.0-f,f,o==vec2i(1));
        let tap = w.x * w.y / (1.0 + apart * apart);
        sum += mix(nearest,furthest,blend) * tap;
        // For motion, bound the further bank by the light that got
        // through to the first face and the distance of the second.
        let extra = max(0.0,furthest.a - nearest.a);
        let far_depth = min(span.x,span.w + extra * span.z);
        depth += mix(span.w,far_depth,blend) * tap;
        weight += tap;
    }
    if (weight <= 0.0) { return BankView(vec4f(0),-1.0); }
    return BankView(sum / weight, depth / weight);
}
