//! uses pelt
// WHY: when two coats overlap, drawing their translucent tips in the
// order the animals finished on the card makes a still picture flicker.
// Prefix the batch counts in animal order, then in body part order.
@group(0) @binding(0) var<storage,read> lobes: array<Lobe>;
@group(0) @binding(1) var<storage,read_write> order: Combs;
@group(0) @binding(2) var<storage,read_write> locks: array<Locks>;

var<workgroup> batches: array<u32,64>;
var<workgroup> base: u32;

@compute @workgroup_size(64)
fn main(@builtin(workgroup_id) group: vec3u, @builtin(local_invocation_index) k: u32) {
    let i = group.x;
    let last = i+1u==arrayLength(&order.counts);
    let total = order.counts[i];
    if (k==0u && (total>0u || last)) {
        var offset = 0u;
        for (var j=0u; j<i; j++) { offset += order.counts[j]; }
        base = offset;
        if (last) {
            order.draw.vertices = LOCKS*6u;
            order.draw.count = offset+total;
        }
    }
    let index = i*PARTS+k;
    var count = 0u;
    if (total>0u && k<PARTS) { count = batches_for(lobes[index].hairs); }
    batches[k] = count;
    workgroupBarrier();
    if (count==0u) { return; }
    var start = base;
    for (var j=0u; j<k; j++) { start += batches[j]; }
    for (var j=0u; j<count; j++) { locks[start+j] = Locks(index,j*LOCKS); }
}
