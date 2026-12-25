// WHY: roots and their distant cover leave the same clearing about the meadow.
fn in_bank(p: vec3f) -> vec3f {
    let v = p - F.valley;
    return vec3f(dot(v, F.bank_x), dot(v, F.bank_up), dot(v, F.bank_z));
}

// The same open ground carries meadow fungi and keeps the trees back.
fn woodland_share(here: vec3f) -> f32 { return smoothstep(28.0, 74.0, length(here.xz)); }
