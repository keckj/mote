/** WHY: the lakes, brook and cataract follow actual basins and a cliff surveyed in the stored field.
 * The two local frames keep the centimetres in the banks even after a flight from orbit. */
import { approach, pool } from './school.ts';
import { insects, Macro, type Insect } from './insects.ts';
import type { Camera, Vec3, View } from '../camera.ts';

type Basis = { origin: Vec3; x: Vec3; up: Vec3; z: Vec3 };
const unit = (v: Vec3): Vec3 => v.map(n => n / Math.hypot(...v)) as Vec3;
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];

export const HOME: Vec3 = [0.2, 0.6, -0.8];
const up = unit(HOME);
const right = unit(cross([30, 14, 20], up));
const valley: Basis = { origin: up.map(n => n * 6372332.712) as Vec3, x: right, up, z: cross(up, right) };
const lip: Vec3 = [1230440.8, 3758763.2, -5000556.1];
const top = unit(lip);
const side = unit(cross(top, [0, 0, 1]));
const cliff: Basis = { origin: lip, x: cross(side, top), up: top, z: side };

function place(b: Basis, [x, h, z]: Vec3): Vec3 {
    return b.origin.map((v, k) => v + b.x[k]! * x + b.up[k]! * h + b.z[k]! * z) as Vec3;
}

export const inMeadow = (p: Vec3): Vec3 => place(valley,p);
export const inValley = (eye: Vec3): Vec3 => valley.origin.map((v, k) => v - eye[k]!) as Vec3;
export const atCliff = (eye: Vec3): Vec3 => cliff.origin.map((v, k) => v - eye[k]!) as Vec3;
export const axes = { right: valley.x, up: valley.up, ahead: valley.z, across: cliff.x, top: cliff.up, side: cliff.z };

// Half spans in metres, then the width factor and its change along
// the leaf. The outline in herb.wgsl uses the same profile.
export const leafProfile = [0.048,0.076,1.11,0.29] as const;

/** Project the frame on the plane of a top leaf. A convex ellipse
 * inside its serrated edge (herb.wgsl) contains the whole picture
 * if it contains all four corners. Leave room for the soft fringe. */
export function leafDepth(view: View, centre: Vec3, aspect: number): number {
    if (Math.hypot(...centre) > 1) return 0;
    const [width,length,base,taper] = leafProfile;
    const height = dot(centre,up);
    const half = Math.tan(view.fov/2);
    let far = 0, narrowest = -1;
    const corners: number[] = [];
    for (const x of [-aspect*half,aspect*half]) for (const y of [-half,half]) {
        const ray = view.ahead.map((v,k) => v+x*view.right[k]!+y*view.up[k]!) as Vec3;
        const depth = height/dot(ray,up);
        if (!(depth > 0.02 && depth < 1)) return 0;
        const p = ray.map((v,k) => v*depth-centre[k]!) as Vec3;
        const u = dot(p,right)/width, v = dot(p,valley.z)/length;
        if (Math.abs(v)>0.95 || Math.abs(u)>1) return 0;
        corners.push(u,v);
        narrowest = Math.max(narrowest,v);
        far = Math.max(far,depth);
    }
    // Use the narrowest width factor anywhere in this frame, so the
    // edges between the corners are inside the same ellipse too.
    const scale = base+taper*narrowest;
    for (let i=0; i<corners.length; i+=2) {
        if (Math.hypot(corners[i]!*scale,corners[i+1]!)>0.95) return 0;
    }
    return far;
}

// x, water level, z, radius. The circles carry the sheet a little way under each bank.
// Adjacent discs of one lake lie in the same plane. It is the rock that cuts out the shore.
type Pool = [number, number, number, number];
export const TARN: Pool = [171, -282.2, -111, 77]; // in the frame of the cliff
const tarn = [TARN];
export const LAKES: Pool[] = [
    [122, -28.52, -242, 92], [114, -28.52, -151, 49], [65, -28.52, -280, 36],
    [342, -54.94, 14, 54], [322, -54.94, -38, 55], [358, -54.94, 74, 49],
    [205, -31.54, 374, 25], [239, -31.54, 400, 26], [181, -31.54, 363, 26], [255, -31.54, 415, 35],
    [-351, 38.31, 378, 38], [-313, 38.31, 394, 35], [340, -51.1, 208, 34],
    [1488, -129.85, 1984, 776], [2400, -129.85, 1456, 776], [2320, -129.85, 2336, 776],
    [1080, -129.85, 2816, 776], [3024, -129.85, 888, 776], [1376, -129.85, 3656, 610], [3168, -129.85, 1744, 776],
    [-3904, -339.72, -2120, 776], [-3200, -339.72, -2320, 776], [-1864, 245.04, 3216, 505],
    [-1456, 245.04, 2928, 265], [3080, -120.85, 2944, 387], [3072, -120.85, 3432, 290],
    [600, -81.57, 1424, 250], [568, -81.57, 1200, 214],
];

/** Match the union of discs in water.wgsl. The column of water follows
 * the lake under the eye, even on a dive a long way from the fish.
 * Start blending just before the near plane clips the surface. */
export function immersion(origin: Vec3, ridge: Vec3) {
    const mountain = Math.hypot(...ridge) < 800;
    if (!mountain && Math.hypot(...origin) > 7200) return null;
    const basis = mountain ? cliff : valley;
    const from = mountain ? ridge : origin;
    const x = dot(from,basis.x), y = dot(from,basis.up), z = dot(from,basis.z);
    let depth = Infinity, cover = 0, index = -1;
    const pools = mountain ? tarn : LAKES;
    for (let i = 0; i < pools.length; i++) {
        const [a,h,b,r] = pools[i]!;
        const water = y + h;
        if (water < -0.24 || water > depth) continue;
        const rim = ((x+a)**2 + (z+b)**2) / (r*r);
        if (rim >= 1) continue;
        if (water < depth) { depth = water; index = mountain ? LAKES.length : i; cover = 0; }
        cover = Math.max(cover, Math.min(1, (1-rim)/0.2));
    }
    if (index < 0) return null;
    const t = Math.min(1, (depth+0.24)/0.2);
    return { index, depth, wet: cover*cover*(3-2*cover)*t*t*(3-2*t) };
}

/** Only this connected sheet may receive tree and animal reflections. The brook and the other
 * lakes are drawn afterwards, each with its own view of the mountains. */
export interface Mirror { strength: number; height: number; first: number; end: number }

export function surface(origin: Vec3): Mirror | null {
    if (Math.hypot(...origin) > 7200) return null;
    const x = dot(origin, right), y = dot(origin, up), z = dot(origin, valley.z);
    let best = 105, lake = -1;
    for (let i = 0; i < LAKES.length; i++) {
        const [a, h, b, r] = LAKES[i]!;
        const d = Math.max(0, Math.hypot(x + a, z + b) - r) + Math.abs(y + h);
        if (d < best && y + h < -0.02) { best = d; lake = i; }
    }
    if (lake < 0) return null;
    const level = LAKES[lake]![1];
    let first = lake, end = lake + 1;
    while (LAKES[first - 1]?.[1] === level) first--;
    while (LAKES[end]?.[1] === level) end++;
    const strength = Math.min(1, (105 - best) / 50, (-level - y - 0.02) / 0.25);
    return { height: level + y, strength, first, end };
}

export const STOPS = ['lake', 'river', 'falls', 'grove', 'snow', 'mushrooms', 'bark', 'torrents'] as const;
export const animals = {
    ...insects,
    bloom: ['Pollen flight', 'fleur libellule métamorphose essaim dragonfly flower phosphorescent macro'],
    fish: ['Fish school', 'poissons banc doré nage plongée lac shoal swim'],
    fox: ['Red fox', 'renard roux'], portrait: ['Fox portrait', 'portrait renard museau tête'],
    bear: ['Brown bear and cubs', 'ours brun ourse brune oursons bears'],
    wolves: ['Wolf pack', 'loups loup gris meute louve louveteaux'],
    deer: ['Deer', 'cerf biche faon'], hares: ['Hares', 'lièvres lapins'],
    geese: ['Wild geese', 'oies sauvages migration bernaches'], kite: ['Red kites', 'milan royal rapaces'], pond: ['Ducklings', 'canards canetons'], butterflies: ['Butterflies', 'papillons'],
};
export type AnimalView = keyof typeof animals;
export const animalViews = Object.keys(animals) as AnimalView[];
export const PLACES = [...STOPS, ...animalViews] as const;
export type Stop = typeof PLACES[number];

// Keep the same area for counting colonies and the same run over the
// grass for the benchmark. The close view aims down into the patch.
export function overPatch(camera: Camera): void {
    camera.look(inMeadow([-0.6, 0.64, 2.75]), inMeadow([-1.2, 0.12, 5.6]));
}

// The four nearby paths are also used by tracks.wgsl and kite.wgsl.
// Aim at the visitor's choice once. Never pull the view along afterwards.
export function paths(wind: number): [number, number, number, number] {
    const walk = (stride: number) => stride + 0.93 * Math.sin(stride);
    const tick = (wind + 32.05) * 0.68;
    const t = Math.min(1, Math.max(0, (tick - Math.floor(tick) - 0.18) / 0.38));
    const hop = 0.64 * (Math.floor(tick) + t*t*(3 - 2*t));
    return [walk(wind * 0.31), walk((wind + 1.027) * 0.13), hop, 0.37 * wind];
}

function insect(stop: Stop): stop is Insect { return stop in insects; }

// Both cubs follow the same turn through a clearing above the brook.
// Keep the angle unwrapped so their shorter strides cross the start too.
export function family(wind: number): [number, number, number, number] {
    const t = 0.12 * wind;
    return [-67, 150, 2.4, t + 0.32 * Math.sin(2*t)];
}

// Stop together at the edge of the clearing. Ramp the speed up and
// down over two seconds as the pack leaves and returns.
export const WOLF_LAP = 36;
export function wolfPack(wind: number): [number, number, number, number] {
    const t = Math.max(0, wind % WOLF_LAP - 6);
    const ramp = (s: number) => 0.25*s*s;
    const travel = t < 2 ? ramp(t) : t > 28 ? 28 - ramp(30-t) : t-1;
    return [-98, 6.22, 68, 2*Math.PI*travel/28];
}

export function visit(camera: Camera, stop: Stop, wind = 0): Macro | null {
    if (stop==='bloom' || insect(stop)) {
        const lens = new Macro(stop,inMeadow);
        lens.follow(camera,wind);
        camera.speed = 0.15;
        return lens;
    }
    // Match the near kite as we arrive, then let it fly past.
    const [fox, stag, hare, a] = paths(wind);
    const [bx, bz, radius, turn] = family(wind);
    const bear = (ahead: number, y: number, across: number): Vec3 => [
        bx + Math.cos(turn)*ahead + Math.sin(turn)*across, y,
        bz + Math.sin(turn)*ahead - Math.cos(turn)*across,
    ];
    const [wx, wy, wz, angle] = wolfPack(wind);
    const clearing = (ahead: number, height: number, across: number): Vec3 => [
        wx + Math.cos(angle)*ahead + Math.sin(angle)*across, wy + height,
        wz + Math.sin(angle)*ahead - Math.cos(angle)*across,
    ];
    const fx = -2 + 1.07*Math.sin(fox), fz = 9 - 1.07*Math.cos(fox);
    const along = Math.cos(fox), side = Math.sin(fox);
    const hx = 2 + 0.89*Math.sin(hare), hz = 5 - 0.89*Math.cos(hare);
    const h = Math.sin(hare), c = Math.cos(hare);
    const swim = wind*0.141-1.65;
    const u = Math.sin(swim), v = Math.cos(swim);
    const duckX = 92.5+4.3*u, duckZ = -205.65+3.85*v;
    const dx = -18 + 1.47*Math.sin(stag), dz = 53 - 1.47*Math.cos(stag);
    const x = -12 + 19*Math.sin(a), z = 20 + 19*Math.cos(a), y = 24 + 1.4*Math.sin(0.82*wind);
    // Face the nearest of the three passing flocks from just ahead of it.
    const routes = [0,1,2].map(n => ({ n, x: (13*wind+637*n+843)%1800-900 }));
    const leader = routes.reduce((a,b) => Math.abs(a.x)<Math.abs(b.x) ? a : b);
    const gx = leader.x, gy = 50+leader.n*9+4*Math.sin(0.017*gx), gz = 135+leader.n*39+26*Math.sin(0.009*gx);
    const views: Record<Exclude<Stop,Insect | 'bloom'>, [Basis, Vec3, Vec3]> = {
        fish: [valley, approach, pool],
        lake: [valley, [81, -25.5, -201], [173, -30.4, -246]],
        bear: [valley, bear(1.41,0.05,-0.59), bear(-0.49,-0.35,radius-0.18)],
        wolves: [valley, clearing(1.62,1.62,1.68), clearing(-1.6,0.59,4.14)],
        fox: [valley, [fx + 0.64, 0.61, fz - 1.64], [fx, 0.35, fz]],
        portrait: [valley, [fx+0.80*along+0.56*side, 0.531, fz+0.80*side-0.56*along],
            [fx+0.388*along, 0.505, fz+0.388*side]],
        deer: [valley, [dx + 2.73, 2.93, dz - 2.05], [dx, 2.59, dz]],
        hares: [valley, [hx+0.46*c+0.65*h, -0.07-0.26*h, hz+0.46*h-0.65*c], [hx, -0.299-0.18*h, hz]],
        geese: [valley, [gx+1.88, gy+0.81, gz-1.42], [gx,gy,gz]],
        kite: [valley, [x + 1.19*Math.cos(a) + 0.86*Math.sin(a), y + 1.32, z - 1.19*Math.sin(a) + 0.86*Math.cos(a)], [x,y,z]],
        pond: [valley, [duckX+1.09*u+1.22*v, -27.98, duckZ+1.09*v-1.22*u], [duckX-0.35*v, -28.324, duckZ+0.35*u]],
        butterflies: [valley, [-1.6, 0.68, 2.1], [-2.30, 0.32, 3.1]],
        river: [valley, [8.6, 1.7, 27], [13, 0.55, 42]],
        falls: [cliff, [442, -26, -93], [53, -109, -6]],
        grove: [valley, [-54, 13, 114], [-91, 5, 146]],
        mushrooms: [valley, [-0.37, 0.163, 4.22], [-0.58, 0.017, 4.62]],
        bark: [valley, [-73.54, 4.81, 123.27], [-71.898, 4.68, 123.224]],
        torrents: [cliff, [152, -75, 158], [91, -168, 70]],
        snow: [cliff, [54, 83, -85], [-3, 67, -38]],
    };
    const [basis, from, to] = views[stop];
    camera.look(place(basis, from), place(basis, to));
    const close = stop === 'mushrooms' || stop === 'bark' || stop in animals;
    camera.speed = basis === cliff ? 45 : close ? 2 : 12;
    return null;
}
