/** WHY: keep satellite paths in radii of their own planet. The map can then
 * carry a whole family along without a second clock or a jump on selection. */
import type { Vec3 } from '../camera.ts';

// Name, parent, radius, orbit, phase, speed and tilt from the parent's equator.
// The larger gaps are deliberate, especially outside Saturn's outer ring.
export const satellites = [
    ['moon',      3, 0.261, 1.99,  1.53, 0.117, 0.09],
    ['phobos',    4, 0.113, 1.54,  2.37, 0.154, 0.04],
    ['deimos',    4, 0.081, 2.24, -0.75, 0.083, 0.11],
    ['io',        5, 0.132, 1.48,  1.96, 0.131, 0.04],
    ['europa',    5, 0.115, 1.91, -0.46, 0.101, 0.02],
    ['ganymede',  5, 0.174, 2.47,  0.87, 0.075, 0.05],
    ['callisto',  5, 0.153, 3.05, -2.52, 0.052, 0.03],
    ['mimas',     6, 0.066, 2.46, -1.20, 0.150, 0.05],
    ['enceladus', 6, 0.077, 2.66,  1.71, 0.132, 0.02],
    ['tethys',    6, 0.084, 2.90,  0.65, 0.111, 0.04],
    ['dione',     6, 0.096, 3.16, -2.38, 0.089, 0.01],
    ['rhea',      6, 0.105, 3.44,  3.08, 0.076, 0.02],
    ['titan',     6, 0.186, 3.84, -0.19, 0.060, 0.02],
    ['iapetus',   6, 0.118, 4.38,  2.40, 0.042, 0.26],
    ['miranda',   7, 0.078, 1.36, -0.45, 0.148, 0.07],
    ['ariel',     7, 0.113, 1.72,  1.74, 0.122, 0.02],
    ['umbriel',   7, 0.108, 2.02, -2.26, 0.095, 0.01],
    ['titania',   7, 0.147, 2.41,  2.77, 0.072, 0.02],
    ['oberon',    7, 0.138, 2.87,  0.59, 0.051, 0.03],
    ['proteus',   8, 0.084, 1.42,  2.34, 0.133, 0.02],
    ['triton',    8, 0.165, 2.08, -0.35,-0.082, 0.39],
    ['nereid',    8, 0.079, 2.87, -2.18, 0.038, 0.18],
] as const;

// The E ring follows the orbital phase, including its initial offset.
export const iceStart = satellites.find(m => m[0] === 'enceladus')![4];

export interface Globe {
    id: number; parent: number; radius: number; path: number;
    angle: number; spin: number; centre: Vec3;
}

// Same pole as the painted parallels and rings in planets.wgsl.
export function companions(globes: Globe[], seconds: number): void {
    for (const [, parent, radius, distance, start, speed, inclination] of satellites) {
        const planet = globes[parent]!;
        const tilt = [0,0,0,0.41,0.44,-0.07,0.47,1.70,0.49][parent]! + inclination;
        // The surveyed surface is at rest at chart time zero. Only the
        // position along the orbit includes its starting longitude.
        const spin = speed * seconds;
        const t = start + spin;
        const a = planet.angle + Math.atan2(0.925,-0.38);
        const x = Math.cos(t)*Math.cos(tilt), z = Math.sin(t);
        const path = planet.radius * distance;
        const axis = planet.centre;
        const centre: Vec3 = [
            axis[0] + path*(x*Math.cos(a) - z*Math.sin(a)),
            -path*Math.cos(t)*Math.sin(tilt),
            axis[2] + path*(x*Math.sin(a) + z*Math.cos(a)),
        ];
        globes.push({ id: globes.length, parent, radius: planet.radius*radius, path,
            angle: planet.angle, spin, centre });
    }
}
