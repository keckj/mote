// WHY: at close range a skein resolves into individual geese. The
// primaries lag the upper wing and fold a little on the upstroke.
const GOOSE_PARTS = 36u;
@vertex
fn goose(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Animal {
    let g = migrating(i);
    let fade = g.visible*g.close;
    if (fade<0.001 || !in_view(F,g.at,1.3)) { return hidden_animal(); }
    let k = v/6u;
    let s = select(-1.0,1.0,(k&1u)!=0u);
    let body = goose_body(g);
    let ink = vec3f(0.023,0.018,0.017);
    let slate = mix(ink, vec3f(0.052,0.061,0.073), F.faces);
    let white = vec3f(0.9,0.82,0.66);
    let buff = vec3f(0.29,0.213,0.148);
    var at = vec3f(0);
    var axes = body;
    var radii = vec3f(0.112,0.118,0.303);
    var tint = buff;
    var marking = 0u;
    switch k {
        case 0u: { marking = 3u; }
        case 1u: { at = vec3f(0,-0.041,-0.038); radii = vec3f(0.095,0.092,0.269); tint = white; }
        case 2u: { at = vec3f(0,0.022,0.341); radii = vec3f(0.041,0.046,0.222); tint = slate; }
        case 3u: { at = vec3f(0,0.043,0.546); radii = vec3f(0.054,0.059,0.083); tint = slate; marking = 31u; }
        case 4u,5u: { at = vec3f(s*0.047,0.057,0.577); radii = vec3f(0.011); tint = ink*0.4; marking = 33u+(k&1u); }
        case 6u: { at = vec3f(0,0.033,0.637); radii = vec3f(0.031,0.018,0.063); tint = slate; marking = 32u; }
        case 7u: { at = vec3f(0,0.019,0.641); radii = vec3f(0.028,0.009,0.056); tint = slate*0.75; }
        case 8u: { at = vec3f(0,0.04,0.608); radii = vec3f(0.032,0.022,0.038); tint = slate; }
        case 9u: { at = vec3f(0,0,-0.281); radii = vec3f(0.094,0.026,0.129); tint = ink; }
        default: {
            let wing = goose_wing(g,body,s);
            let arm = wing.arm;
            if (k<12u) {
                at = transpose(body)*(arm*0.293);
                axes = mat3x3f(arm,s*cross(arm,g.forward),g.forward);
                radii = vec3f(0.328,0.052,0.176);
                marking = 2u;
            } else {
                let f = f32((k-12u)/2u)/11.0;
                let hand = wing.hand;
                let normal = s*cross(hand,g.forward);
                let tip = hand*(0.14+0.46*sin(f*1.95))-g.forward*(0.354-0.41*f*f);
                let axis = normalize(tip);
                axes = mat3x3f(axis,normal,cross(axis,normal));
                at = transpose(body)*(arm*(0.208+0.32*f)+0.4*tip+g.forward*0.053);
                radii = vec3f(length(tip)*0.566,0.019,0.069-0.037*f);
                tint = mix(buff,ink,smoothstep(0.2,0.6,f));
                marking = 20u;
            }
        }
    }
    return animal(v,g.at+body*at,axes,radii,vec4f(tint,fade),marking,false);
}
