//! uses field forest tuft pine roots
// WHY: pick out the few pages near enough to grow grass before asking a whole workgroup about each.
@group(0) @binding(0) var<uniform> F : Frame;
@group(0) @binding(1) var<storage, read> nodes : array<Node>;
@group(0) @binding(2) var<storage, read> pages : array<Page>;
@group(0) @binding(3) var<storage, read_write> picked : array<SeedPage>;
@group(0) @binding(4) var<storage, read_write> groups : array<atomic<u32>>;
@group(0) @binding(5) var<storage, read> trees : array<Pine>;
@group(0) @binding(6) var<storage, read_write> orders : Wood;

// Ask once per metre patch. A lone tree in open grass is no wood.
// Even the smallest tree's culling margin covers the whole neighbourhood.
fn under_trees(centre: vec3f) -> f32 {
    if (F.woods <= 0.0 || F.high >= 3.5) { return 0.0; }
    let count = atomicLoad(&orders.count);
    var host = 0.0;
    var grove = 0.0;
    for (var j = 0u; j < count; j++) {
        let tree = trees[orders.nearby[j]];
        let delta = tree.root - centre;
        let d2 = dot(delta, delta);
        if (d2 >= 100.0) { continue; }
        let grown = tree.fade * smoothstep(0.5, 3.0, tree.height);
        host = max(host, grown * (1.0 - smoothstep(16.0, 25.0, d2)));
        grove += grown * (1.0 - smoothstep(81.0, 100.0, d2));
        if (host >= 1.0 && grove >= 3.0) { return 1.0; }
    }
    return host * smoothstep(2.0, 3.0, grove);
}

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u) {
    let i = id.x;
    if (i >= F.pages || nodes[i].level != SEED_LEVEL || (nodes[i].state & BUILT) == 0u) { return; }
    let page = pages[i];
    let centre = from_eye(F, page.origin) + page.centre;
    if (page.count == 0u || length(centre) > MEADOW_RANGE * F.foliage_range + page.reach ||
        !in_view(F, centre, page.reach + stem_reach())) { return; }
    let slot = atomicAdd(&groups[0], 1u);
    if (slot < arrayLength(&picked)) {
        var wood = 0.0;
        if (length(centre) < CAP_RANGE * F.foliage_range + page.reach && mushroom_patch(corner_hash(page.origin, 129u))) {
            wood = under_trees(centre);
        }
        picked[slot] = SeedPage(i, smoothstep(0.0, 0.16, F.time - nodes[i].born), wood);
    } else { atomicMin(&groups[0], arrayLength(&picked)); }
}
