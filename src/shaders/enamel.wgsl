// WHY: keep scratches, pits and pigment on each individual wing case
// while the sky and the little caustics in the eyes turn with the light.
// Coordinates are on the unit ellipsoid. One pixel sets the finest layer.
fn flecks(q: vec2f) -> vec3f {
    let i = bitcast<vec2u>(vec2i(floor(q)));
    let t = smoothstep(vec2f(0),vec2f(1),fract(q));
    let a = unpack4x8unorm(hash2(i.x,i.y));
    let b = unpack4x8unorm(hash2(i.x+1u,i.y));
    let c = unpack4x8unorm(hash2(i.x,i.y+1u));
    let d = unpack4x8unorm(hash2(i.x+1u,i.y+1u));
    return mix(mix(a,b,t.x),mix(c,d,t.x),t.y).xyz-0.5;
}

// Staggered pores with an individual displacement and width. A lip
// catches the light on the side opposite the dark centre.
fn pit(q: vec2f, scatter: f32, radius: f32) -> vec4f {
    let h = cell(q);
    let at = bitcast<vec2u>(vec2i(round(2.0*(q-h))));
    let seed = unpack4x8unorm(hash2(at.x,at.y));
    let v = (h+scatter*(seed.xy-0.5))/(radius*(0.62+0.69*seed.z));
    let d = length(v);
    let depth = 1.0-smoothstep(0.18,0.94,d);
    let edge = 1.0-smoothstep(0.0,0.39,abs(d-0.99));
    return vec4f(v*(0.17*edge-0.66*depth),depth,edge);
}

fn enamel(a: Animal, skin: Skin, n: vec3f, view: vec3f) -> vec4f {
    let p = skin.p;
    let u = abs(p.x);
    let k = a.marking%16u;
    let kind = (a.marking/16u)%4u;
    let id = a.marking/64u;
    let x = normalize(a.x);
    let y = normalize(a.y);
    let z = normalize(a.z);
    let px = skin.footprint;
    let close = F.chitin*(1.0-smoothstep(0.012,0.068,px));
    let micro = F.chitin*(1.0-smoothstep(0.003,0.014,px));
    let fine = F.chitin*(1.0-smoothstep(0.0007,0.0045,px));
    let coat = k==WINGS || k==SPOTS || k==CASES;
    // Equal-area projection keeps pores round at the collar's sides.
    // Bound the scale near the hidden pole underneath the thorax.
    let top = vec2f(p.x,p.z)*(1.26*inverseSqrt(max(0.12,1.0+p.y)));
    let side = vec2f(p.z,p.y)*(1.22-0.38*u);
    let uv = select(side,top,coat || k==COLLAR || k==SHIELD || (k==COPPER && id==2u));
    let across = select(z,x,coat || k==COLLAR || k==SHIELD || (k==COPPER && id==2u));
    let along = select(y,z,coat || k==COLLAR || k==SHIELD || (k==COPPER && id==2u));
    let dye = flecks(uv*5.8+vec2f(p.x,p.y)*1.3);
    let stain = flecks(uv*26.0+dye.xy);
    let grain = flecks(uv*151.0+1.9*stain.yz);
    let dust = flecks(uv*728.0+2.0*grain.xy);
    let wear = stain.x*0.68+dye.y*0.44+grain.z*0.24;
    let pores = pit(uv*37.0+0.4*dye.xy,0.46,0.167);
    var tilt = close*(0.064*stain.yz+0.42*pores.xy)+micro*0.111*grain.xy+fine*0.093*dust.xy;
    var ink = a.ink.rgb;
    var spec = 0.29;
    var lit = vec3f(0);
    var normal = n;
    if (k==FACETS) {
        let density = array(10.0,18.0,13.0,16.0)[kind];
        let tint = array(vec3f(0.062,0.024,0.009),vec3f(0.01,0.046,0.042),vec3f(0.028,0.019,0.029),vec3f(0.012,0.027,0.046))[kind];
        let q = side*density;
        let v = cell(q);
        let at = bitcast<vec2u>(vec2i(round(2.0*(q-v))));
        let seed = unpack4x8unorm(hash2(at.x,at.y));
        let seen = skin.fine*smoothstep(0.1,0.47,u);
        let hex = max(abs(v.x),dot(abs(v),vec2f(0.5,0.8660254)));
        let edge = smoothstep(0.411,0.503,hex);
        let curved = v*(0.43+0.38*smoothstep(0.25,0.52,hex));
        normal = normalize(n+seen*(z*curved.x+y*curved.y));
        let deep = normalize(n-seen*(z*v.x+y*v.y)*0.7);
        let under = reflect(-view,deep);
        let gleam = glossy(dot(under,normalize(F.bank_up-0.49*F.bank_x)),7.0);
        let ring = 1.0-smoothstep(0.0,0.042,abs(length(v)-0.345));
        let back = vec3f(0.29,0.69,0.77)*gleam*(0.16+0.15*seed.y);
        let core = smoothstep(0.04,0.35,length(v));
        ink = mix(ink,(tint*(0.31+core+0.17*ring)*(0.71+0.53*seed.x)+back)*(1.0-0.94*edge),seen);
        let pin = glossy(1.0-length(v-vec2f(0.141,0.18)),21.0);
        ink += vec3f(0.15,0.146,0.117)*seen*pin;
        spec = (0.82+0.23*seed.w)*(1.0-0.81*edge);
        tilt = vec2f(0);
    } else if (k==LIMB || k==HINGE) {
        let ridge = p.z + 0.068*p.y + 0.027*stain.x + 0.04*sin(4.1*p.x+0.7*p.y);
        let rim = abs(ridge) - (0.63+0.046*sin(f32(id)));
        let fold = 1.0-smoothstep(0.0,0.12,abs(rim));
        let lip = 1.0-smoothstep(0.0,0.09,abs(rim+0.104));
        let scale = select(0.43,1.0,k==HINGE);
        let dark = 1.0-0.66*smoothstep(0.67,1.07,abs(ridge));
        ink *= dark*(1.0+0.61*wear+scale*(0.39*lip-0.52*fold));
        ink += vec3f(0.068,0.024,0.005)*lip*scale;
        tilt.x += sign(ridge)*scale*(0.21*lip-0.14*fold);
        spec = (0.26+0.071*wear)*dark*(1.0-0.71*fold);
    } else if (k==COPPER || k==WINGS) {
        // Blue-green at a glancing angle, yellow-green head on. The
        // varying thickness of the varnish breaks up the colour bands.
        let facing = clamp(dot(view,n),0.0,1.0);
        let phase = facing+0.159*wear+0.063*sin(12.0*p.z+2.1*dye.x);
        ink = mix(vec3f(0.008,0.029,0.094),vec3f(0.004,0.142,0.133),smoothstep(0.01,0.55,phase));
        ink = mix(ink,vec3f(0.026,0.171,0.026),smoothstep(0.54,0.91,phase));
        let brass = smoothstep(0.888,1.106,phase);
        ink = mix(ink,vec3f(0.28,0.18,0.009),0.76*brass);
        let flank = smoothstep(0.72,0.96,u+wear*0.116-0.089*p.z);
        ink = mix(ink,vec3f(0.236,0.067,0.006),flank);
        let pits = pit(uv*16.0+0.28*dye.yz,0.41,select(0.191,0.115,coat));
        tilt += close*pits.xy;
        ink *= 1.0+close*(0.39*wear-0.69*pits.z+0.21*pits.w);
        if (k==WINGS) {
            let lane = top.x*(7.6+1.3*p.z*p.z)+0.029*stain.x;
            let v = vec2f(fract(lane+0.5)-0.5,fract(22.0*top.y+0.21*floor(lane+0.5)+0.098*dye.x)-0.5);
            let d = length(v*vec2f(2.34,1));
            let hole = 1.0-smoothstep(0.075,0.29,d);
            let ring = 1.0-smoothstep(0.0,0.086,abs(d-0.31));
            let groove = glossy(cos(lane*6.283185),4.0);
            tilt += close*(vec2f(-0.104*sin(lane*6.283185),0)+(0.38*ring-1.6*hole)*v*vec2f(2.3,1));
            ink *= 1.0-0.25*groove+close*(0.27*ring-0.84*hole);
            let bar = 4.52*p.z-0.43*u+0.096*sin(13.0*u)+0.12*stain.z;
            let broken = fract(u*3.77+0.74*floor(bar)+0.12*dye.y);
            let chalk = 1.0-smoothstep(0.015,0.057,abs(fract(bar)-0.37)+0.14*abs(broken-0.44)+micro*grain.y*0.037);
            ink = mix(ink,vec3f(0.77,0.66,0.47),chalk*smoothstep(0.29,0.61,u-0.32*p.z));
        }
        spec = 1.17+micro*grain.z*0.42;
    } else if (k==SPOTS || k==COLLAR) {
        let q = vec2f(u,p.z);
        let d = min(length(q-vec2f(0,0.625))-0.159,length(q-vec2f(0.69,0.344))-0.18);
        let e = min(length(q-vec2f(0.42,-0.15))-0.208,length(q-vec2f(0.591,-0.57))-0.148);
        let curve = min(d,e)+0.019*dye.x+0.018*stain.x+0.007*micro*grain.x;
        let patch_ = length(vec2f(1.34*(u-0.68),p.z-0.57))+0.031*wear;
        let red = mix(vec3f(0.45,0.005,0.003),vec3f(0.97,0.069,0.004),clamp(0.27+p.y*0.48+wear,0.0,1.0));
        ink = select(mix(BLACK,vec3f(0.87,0.71,0.45),1.0-smoothstep(0.35,0.38,patch_)),
            mix(BLACK,red,smoothstep(-0.012,0.022,curve)),coat);
        tilt *= 0.57;
        spec = 0.89;
    } else if (k==CASES || k==SHIELD) {
        if (coat) {
            let rib = 0.5+0.5*cos(31.0*top.x);
            ink *= 0.61+rib;
            tilt.x -= 0.077*sin(31.0*top.x);
            let rim = smoothstep(0.854,0.923,length(p.xz)+0.044*wear);
            ink = mix(ink,vec3f(0.47,0.196,0.026),rim);
        } else {
            let mark = length(vec2f(1.28*p.x,p.z+0.25))+0.062*wear;
            ink = mix(SLATE,EMBER,smoothstep(0.57,0.63,mark));
            ink += vec3f(0.49,0.26,0.036)*smoothstep(0.85,0.97,u+p.z*0.155);
        }
        spec = 0.58;
    } else if (k==WINDOW) {
        let arch = p.z+0.16*(p.y*p.y-0.33)+0.041*sin(9.0*p.y+f32(id))+0.031*dye.x;
        let band = 1.0-smoothstep(0.33,0.87,abs(arch));
        let cells = cell(side*13.0+dye.xy*0.46+0.26*stain.yz);
        let vein = smoothstep(0.39,0.56,length(cells));
        let pigment = 0.77+0.23*band+close*(0.37*wear-0.18*vein+0.18*grain.x);
        ink *= 0.36+0.47*band;
        let lemon = mix(vec3f(0.055,0.66,0.004),vec3f(0.94,1.00,0.014),band*band*(0.71+0.23*dye.x));
        lit = F.signal*lemon*pigment*(0.021+0.054*band)*mix(0.60,1.0,smoothstep(-0.72,0.83,p.y));
        spec = 0.36;
    } else if (kind==ANT || k==GASTER) {
        let contour = 59.0*p.z+11.0*p.y+9.0*dye.x+1.54*stain.x;
        let fold = glossy(cos(contour),4.0);
        let soot = clamp(0.36-0.32*p.y+0.91*wear,0.0,1.0);
        ink *= mix(vec3f(0.42,0.39,0.48),vec3f(1.88,1.63,1.11),soot);
        tilt.x += close*0.085*sin(contour);
        ink *= 1.0-close*(0.176*fold+0.25*pores.z);
        if (k==GASTER) {
            let rings = 2.19*p.z+0.115*p.y+0.092*p.y*p.y+0.022*sin(7.0*p.y+3.1*p.z)+0.024*dye.z+0.011*stain.y;
            let v = fract(rings+0.5)-0.5;
            let band = 1.0-smoothstep(0.012,0.047,abs(v));
            let lip = glossy(cos(6.283*rings-0.41),28.0);
            ink *= 1.0-0.84*band+1.18*lip;
            tilt.x += 0.19*(band-lip);
            spec = 0.53;
        }
        if (id==6u) {
            let socket = length((p.zy-vec2f(0.026,0.254))*vec2f(1,1.16));
            ink *= 0.24+0.76*smoothstep(0.32,0.58,socket);
        }
    } else if (k==DEW) {
        spec = 2.0;
        ink *= 0.29+1.51*glossy(1.0-p.y,2.0);
        tilt *= 0.0;
    } else if (k==STALK) {
        spec = 0.06;
    } else {
        ink *= 1.0+0.54*wear;
        if (kind==LADY && id==3u) {
            // The ivory patches follow the curve of the brow.
            let brow = length((vec2f(u,p.z)-vec2f(0.57,0.36))*vec2f(1.17,0.96));
            let patch_ = 1.0-smoothstep(0.224,0.265,brow+0.048*dye.x+0.018*stain.y);
            ink = mix(ink,vec3f(0.81,0.71,0.51)*(1.0+0.21*wear),patch_*smoothstep(0.2,0.56,p.y));
        }
        tilt *= 0.63;
    }
    if (coat) {
        // The wing cases meet along one meandering groove. Both lips
        // follow its centre, but each has its own worn edge.
        let join = p.x + 0.012*sin(6.7*p.z+f32(kind)) + 0.004*sin(19.3*p.z+0.3)
            + 0.009*dye.x + 0.004*stain.x + micro*0.0016*grain.z;
        let width = 0.011+0.005*dye.z+0.004*stain.y+0.012*smoothstep(0.61,0.96,abs(p.z));
        let seam = 1.0-smoothstep(0.23*width,1.58*width,abs(join));
        let lip = 1.0-smoothstep(0.001,0.016,abs(abs(join)-width-0.011-0.005*stain.x));
        let edge = case_edge(p);
        let rolled = 1.0-smoothstep(0.002,0.033,abs(edge-0.056-0.009*dye.x));
        ink *= 1.0-0.96*seam+(0.21+0.14*wear)*lip+0.26*rolled;
        tilt.x += sign(join)*(0.131*lip-0.45*seam);
        tilt.y += 0.13*rolled;
        spec *= 1.0-seam;
        ink *= 0.27+0.73*smoothstep(0.0,0.11,edge);
    }
    if (k!=FACETS && k!=DEW) {
        ink *= 1.0+micro*0.24*grain.x+fine*0.18*dust.z+close*(0.23*pores.w-0.56*pores.z);
    }
    normal = normalize(normal+across*tilt.x+along*tilt.y);
    let up = F.bank_up;
    let r = reflect(-view,normal);
    let h = dot(r,up);
    let fresnel = glossy(1.0-dot(view,normal),3.0);
    let mu = dot(up,F.sun);
    let sun = sun_tint(mu);
    let star = dot(r,F.sun);
    let mist = glossy(dot(r,normalize(up+0.59*F.bank_x+0.29*F.bank_z)),14.0);
    let sky = smoothstep(0.084,0.71,h);
    let rim = glossy(1.0-abs(h-0.38),8.0)*(0.67+0.23*dot(r,F.bank_z));
    let glint = glossy(star,77.0)+glossy(star,490.0)*3.9;
    let white = vec3f(0.97,0.91,0.78);
    let around = vec3f(0.34,0.61,1)*(0.024+fresnel*0.43)*sky+vec3f(0.14,0.24,0.31)*rim+white*mist*0.15;
    let reflection = around*leaf_light(mu)+white*glint*max(0.0,mu)*sun;
    let fill = 0.30+0.18*dot(normal,up);
    let bottom = 0.44+0.56*smoothstep(-0.55,0.40,dot(n,up));
    let diffuse = ink*(fill*sky_tint(mu)+1.12*max(0.0,dot(normal,F.sun))*sun);
    if (F.signal>0.0 && k!=WINDOW) {
        let delta = lantern_at()-skin.ray*(F.near/skin.near);
        lit += (ink+0.039)*spill(delta,normal);
    }
    // The firefly supplies its own light, even after the sun has set.
    let colour = bottom*(diffuse+spec*reflection)*daylight(mu,F.dark);
    return vec4f(shown(colour+lit),skin.alpha);
}
