// WHY: the same plate boundary has to cross the globe, the skyline and
// the rock underfoot. Work in the three coordinates of a direction so
// neither the poles nor a longitude seam can give away the map.
struct Region { basin: f32, fault: f32, frost: f32 }

// One corner gives four independent weights. The first three bend
// the next scale of rock and the fourth sets the height of this one.
fn strata_from(origin: vec3i, p: vec3f, seed_: u32) -> vec4f {
    let step = vec3u(0x8da6b343u,0xd8163841u,0xcb1ab31fu);
    let base = seed_ + dot(vec3u(origin+vec3i(floor(p))),step);
    let w = smoothstep(vec3f(0),vec3f(1),fract(p));
    var rows: array<vec4f,4>;
    for (var i=0u; i<4u; i++) {
        let j = base + (i&1u)*step.y + (i>>1u)*step.z;
        rows[i] = mix(unpack4x8unorm(hash(j)),unpack4x8unorm(hash(j+step.x)),w.x);
    }
    return mix(mix(rows[0],rows[1],w.y),mix(rows[2],rows[3],w.y),w.z)-0.5;
}

fn strata(p: vec3f, seed_: u32) -> vec4f {
    return strata_from(vec3i(0),p,seed_);
}

// Rotate the lattice between scales. A broad massif carries bent
// foothills and increasingly narrow inlets along its edges.
fn outcrop(p: vec3f) -> vec3f {
    return (p*vec3f(-2,1,-2) + p.yzx*vec3f(2,2,1) + p.zxy*vec3f(1,2,2))/3.0;
}

fn region_at(id: u32, n: vec3f) -> Region {
    // Choose Mars for its dry dune stops and a shallow bank at Shore.
    // Survey the new beds before changing this seed (scripts/basins.mjs).
    let s = hash(select(id+120u,1980882u,id==4u));
    let p = outcrop(n);
    let mass = strata(p*2.83,s);
    let q = outcrop(p+0.20*mass.xyz);
    let ridge = strata(q*6.79,s+1u);
    let r = outcrop(q+0.084*ridge.yzx);
    let valley = strata(r*15.37,s+2u);
    let t = outcrop(r+0.044*valley.zxy);
    let rock = strata(t*33.1,s+3u);
    let grit = strata(outcrop(t+0.015*rock.xyz)*83.7,s+4u);
    let height = mass.w + 0.60*ridge.w + 0.35*valley.w + 0.19*rock.w + 0.095*grit.w;
    let basin = smoothstep(-0.174,0.246,height);
    let edge = abs(height+0.082+0.14*valley.x);
    let fault = (1.0-smoothstep(0.004,0.082,edge))*smoothstep(-0.15,0.24,ridge.x+rock.y*0.52);
    let frost = smoothstep(0.753,0.929,abs(n.y)+0.163*ridge.z+0.094*valley.y+0.047*rock.x+0.023*grit.y);
    return Region(basin,fault,frost);
}
