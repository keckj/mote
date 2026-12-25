/** WHY: a few surveyed bearings in each region give the navigator
 * somewhere in daylight to aim for as the planets move around the Sun. */
import type { Vec3 } from '../camera.ts';
import type { Body } from './solar.ts';
import { cross, dot, plus, times, unit, type System } from './voyage.ts';

interface Site { world: Body; label: string; words: string; turn?: number; directions: Vec3[] }
export const sites = {
    canopy: { turn: 2.42, world: 'earth', label: 'Canopy', words: 'canopée jungle forêt', directions: [
        [-9102,1533,-3847], [4579,146,8889], [4987,1502,-8537], [-3025,108,9531], [9370,750,-3411], [-9761,-1298,1743]
    ] },
    savanna: { turn: 2.42, world: 'earth', label: 'Savanna', words: 'savane', directions: [
        [8917,3510,2857], [-5725,-3190,-7553], [-4723,-2760,8371], [649495113,-306158870,-696004917], [-9281,3300,1723], [1673,3375,9263]
    ] },
    tundra: { world: 'earth', label: 'Tundra', words: 'toundra', directions: [
        [1678,8229,5428], [-1807,-8071,-5621], [2549,-7965,5484], [-2134,7965,-5658], [-5480,-8110,2046], [569118251,801088669,-185368175]
    ] },
    scarps: { world: 'mercury', label: 'Mercury cliffs', words: 'mercure falaises', directions: [
        [37646,930897,-363338], [47119,-984261,170324], [-572453,129985,809569], [-258695,-197838,-945482], [905967,152795,394813], [-686939,-724856,-51951]
    ] },
    lava: { turn: 2.42, world: 'venus', label: 'Venus rifts', words: 'venus lave basaltes', directions: [
        [-3074,993279,-115700], [-11433,-984090,177302], [974014,-224546,29596], [-189325,73593,-979153], [-240245,-154773,958294], [-959323,106612,261405]
    ] },
    dunes: { turn: 2.42, world: 'mars', label: 'Mars dunes', words: 'sable', directions: [
        [-1184,5881,-8001], [-1170,-3377,9340], [8704,-4404,-2199], [-4515,5579,6963], [7481,-171,6634], [-949,-3500,-9319]
    ] },
    frost: { world: 'mars', label: 'Mars ice cap', words: 'mars glace givre calotte', directions: [
        [-204,9998,11], [-130,-9987,483], [3383,9406,278], [3228,-9427,843], [-3183,9425,1018], [-313464570,-945578973,87294724]
    ] },
    basin: { world: 'moon', label: 'Lunar basin', words: 'lune bassin', directions: [
        [404067,736944,541889], [-7071,-466599,-884441], [-988123,135264,72917], [989210,-131665,64255], [-4818,-1490,8635], [36447,538609,-841767]
    ] },
    sulphur: { world: 'io', label: 'Io sulphur', words: 'soufre', directions: [
        [5156,996428,-84291], [149272,-972791,177188], [-726001,56521,-685367], [-552844,291734,780548], [882621,-37593,-468580], [273310,-120748,954317]
    ] },
    crevasse: { turn: 2.42, world: 'europa', label: 'Europa ice', words: 'europe fracture', directions: [
        [-102551,983457,149317], [384464,-914618,-125147], [95197,-248604,963916], [-866231,-262973,-424839], [966124,214412,143635], [224943,184693,-956708]
    ] },
    tiger: { turn: 2.42, world: 'enceladus', label: 'Enceladus ice', words: 'encelade', directions: [
        [531607,830149,168067], [-586535,-786774,192258], [408301,-26986,912449], [577576,-140583,-804141], [-801154,175408,572175], [-553320,187734,-811538]
    ] },
    desert: { world: 'titan', label: 'Titan desert', words: 'désert', directions: [
        [4037,4715,-7841], [-592197,-322174,738584], [-589730,-523527,-614929], [323786,443166,835923], [-821487,422485,382970], [-538541,528251,-656448]
    ] },
} satisfies Record<string, Site>;

export type Landmark = keyof typeof sites;
export const landmarks = Object.keys(sites) as Landmark[];

export function isLandmark(name: string): name is Landmark {
    return Object.hasOwn(sites, name);
}

// The last turn of a guided flight and a direct visit frame the same
// skyline. A tangent here is well defined even at the geographic pole.
export function bearing(name: Landmark, system: System) {
    const site: Site = sites[name];
    const world = system.get(site.world);
    const options = site.directions.map(unit);
    const radial = options.reduce((a,b) => dot(a,world.light) > dot(b,world.light) ? a : b);
    const forward = system.arrival(world).ahead;
    const right = unit(cross(forward,radial));
    const turn = site.turn ?? 0;
    const gaze = plus(times(cross(radial,right),Math.cos(turn)),right,Math.sin(turn));
    return { radial, gaze };
}
