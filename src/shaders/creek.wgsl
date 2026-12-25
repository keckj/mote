// WHY: the brook cuts a shallow channel in the coarse field before the small stones arrive.
// Each station is x, water level, z and half width in the meadow frame. Both banks and water
// use these surveyed levels, independently of the visitor and of which bricks are open.
struct Reach { head : vec4f, tail : vec4f, banks : vec4f, arc : vec2f, skip : u32, bound : vec4f }

const STATIONS = 26u;
const BROOK = array<vec4f, STATIONS>(
    vec4f(9, 3.28, 68, 1.3),
    vec4f(12, 2.85, 61, 1.7),
    vec4f(15, 1.4, 54, 2.1),
    vec4f(16, 0.65, 50, 2.6),
    vec4f(13, 0.05, 41, 2.4),
    vec4f(11, -0.48, 34, 1.8),
    vec4f(14, -0.55, 24, 2.3),
    vec4f(21, -1.02, 17, 2.5),
    vec4f(25, -1.7, 10, 2.5),
    vec4f(25, -3.1, 0, 2.7),
    vec4f(31, -4.25, -10, 2.5),
    vec4f(38, -6.94, -21, 2.7),
    vec4f(40, -9.93, -30, 2.8),
    vec4f(52, -12.9, -40, 2.7),
    vec4f(63, -15.75, -50, 3),
    vec4f(70, -17.9, -60, 3),
    vec4f(71, -18.9, -70, 3.6),
    vec4f(76, -20.15, -80, 3),
    vec4f(76, -20.9, -90, 2.8),
    vec4f(83, -22.08, -100, 3.4),
    vec4f(90, -23.15, -110, 3.1),
    vec4f(88, -23.7, -120, 3.5),
    vec4f(95, -25.22, -130, 3.2),
    vec4f(103, -27.15, -140, 3.8),
    vec4f(111, -28.1, -147, 4),
    vec4f(118, -28.52, -155, 6),
);
