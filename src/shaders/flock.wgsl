// WHY: each light has a permanent place on each animal, a displacement from that moving place, and
// momentum of its own. Positions here are relative to the flock, so neither the eye nor a camera cut
// drags the cloud through the air.
struct Flight { flock : vec2u, whale : vec2u, butterfly : vec2u }
struct Mote {
    place : vec3f,
    tint : f32,
    offset : vec3f,
    follow : f32,
    velocity : vec3f,
    flare : f32,
}

fn dusk(sun: vec3f, up: vec3f) -> f32 { return 1.0 - smoothstep(-0.15, 0.01, dot(up, sun)); }
