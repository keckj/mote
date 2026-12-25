//! uses regions
// WHY: long parallel basins look like stripes from space. Take the
// same small step along each world axis over equal areas of each globe.
@group(0) @binding(0) var<storage, read_write> samples: array<vec4f>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3u, @builtin(num_workgroups) groups: vec3u) {
    let count = groups.x*64u;
    let world = array(1u,2u,4u,9u,12u,13u,21u)[id.y];
    let y = 1.0-(2.0*f32(id.x)+1.0)/f32(count);
    let r = sqrt(1.0-y*y);
    let a = 2.39996323*f32(id.x);
    let up = vec3f(r*cos(a),y,r*sin(a));
    let here = region_at(world,up).basin;
    var change: vec3f;
    for (var k = 0u; k<3u; k++) {
        var next = up;
        next[k] += 0.045;
        change[k] = abs(region_at(world,normalize(next)).basin-here);
    }
    samples[id.x+count*id.y] = vec4f(change,here);
}
