// WHY: the solid coat and the soft hairs grow from the very same axes.
// Work in batches of hairs so a distant coat asks for no vertices.
const PARTS = 56u;
const LOCKS = 64u;
const BATCHES = 128u;

struct Lobe {
    at: vec3f, mark: u32,
    x: vec3f, hairs: f32,
    y: vec3f, fibre: f32,
    z: vec3f,
    radii: vec3f,
    comb: vec3f,
    ink: vec4f,
}
struct Locks { lobe: u32, first: u32 }
struct BrushOrder { vertices: u32, count: u32, first: u32, start: u32 }
struct Combs { draw: BrushOrder, counts: array<u32> }

fn batches_for(hairs: f32) -> u32 { return u32(ceil(hairs/f32(LOCKS))); }
