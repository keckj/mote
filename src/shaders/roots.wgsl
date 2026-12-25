// WHY: prepare a patch before its first crown or petal comes into range.
// The choice of ground and the plants it carries must agree at each scale.
const TREE_LEVEL = 19u;     // eight metres across
const CANOPY_LEVEL = 17u;   // thirty-two metres across
const OUTER_LEVEL = 15u;    // 128 metres across
const SEED_LEVEL = 22u;     // one metre across
const WOOD_RANGE = 620.0;
const TREE_REACH = 28.0;   // include the crown when testing a root patch against a ridge
// On a small screen the eight metre patches can arrive much later
// on descent than they leave on a climb. Start the handover at the
// distance we can prepare in either direction, at each scale.
fn wood_range() -> f32 {
    return min(WOOD_RANGE * F.foliage_range, 2.0 * F.focal / F.detail);
}

fn canopy_range() -> f32 {
    return min(F.tree_range * F.foliage_range, 10.0 * F.focal / F.detail);
}
fn outer_range() -> f32 {
    return F.outer_wood * canopy_range();
}
const MEADOW_RANGE = 66.0;
const CAP_RANGE = 48.0;
const SHELF_RANGE = 24.0;

// A frond can lean across the edge of the picture with its root outside.
fn stem_reach() -> f32 { return max(0.65, 1.1 * F.grass); }
