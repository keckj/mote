// WHY: luminous vapour and grains can share a soft edge and ground test.
@fragment
fn shine(s: Flake) -> @location(0) vec4f {
    if (behind_ground(s.at) && s.kind.x<.5) { discard; }
    return glow(s);
}
