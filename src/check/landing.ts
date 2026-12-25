/**
 * WHY: the look round before a landing on a moon (scout.ts) needs no card to be judged. A made-up ground is
 * laid under it: a crack 1.4 km deep through the middle, as on Enceladus, and a steep flank at one side that
 * is the highest of all. The place it names is compared with that ground: out of the crack, and level.
 * Without the crack it must name nothing, and ground that keeps changing must be waited for.
 */
import type { Vec3 } from '../camera.ts';
import type { Feet } from '../gpu/frame.ts';
import { Scout } from '../world/scout.ts';

const RADIUS = 1082000, SPREAD = 1200, HIGH = 15000;

/** Metres above the mean radius, at metres along two level axes. */
type Relief = (x: number, z: number) => number;
const crack: Relief = (x) => -1400 * Math.exp(-((x / 600) ** 2));
const flank: Relief = (_, z) => 0.9 * Math.max(0, z - 1000);

/** What feet.wgsl would answer over this ground, which is level but for its relief. */
function answer(relief: Relief): { from: Feet; heights: Float32Array } {
    const heights = new Float32Array(25);
    // As in feet.wgsl with the rays straight down the second axis: the first side is z, the other -x.
    for (let i = 0; i < 25; i++) heights[i] = -(HIGH - relief(-(Math.floor(i / 5) - 2) * SPREAD, (i % 5 - 2) * SPREAD));
    return { from: { at: [0, RADIUS + HIGH, 0], down: [0, -1, 0], spread: SPREAD }, heights };
}

function looked(relief: Relief, changing = 0): { place: Vec3 | null; seconds: number } {
    const scout = new Scout();
    scout.start(SPREAD);
    let seconds = 0;
    for (; scout.spread && seconds < 10; seconds += 0.05) {
        const grown = Math.min(seconds, changing) * 400;
        const { from, heights } = answer((x, z) => relief(x, z) + grown * Math.sin(x + z));
        scout.hear(from, heights);
        scout.wait(0.05);
    }
    return { place: scout.take(), seconds };
}

export function landingLooksRound(must: (ok: boolean, otherwise: string) => void): string {
    const both: Relief = (x, z) => crack(x, z) + flank(x, z);
    const { place, seconds } = looked(both);
    must(place !== null, 'an eye over a crack 1.4 km deep was left to land in it');
    const [x, y, z] = place!;
    const lifted = y - RADIUS - both(0, 0);
    must(Math.abs(y - RADIUS - both(x, z)) < 0.01, `the place named is ${(y - RADIUS - both(x, z)).toFixed(2)} m off the ground`);
    must(lifted > 1300, `the place named is only ${lifted.toFixed(0)} m above the bottom of the crack`);
    const slope = Math.max(...[[SPREAD, 0], [-SPREAD, 0], [0, SPREAD], [0, -SPREAD]].map(([u, v]) => Math.abs(both(x + u!, z + v!) - both(x, z)))) / SPREAD;
    must(slope < 0.1 && flank(x, z) === 0, `the place named is on the steep flank, a slope of ${slope.toFixed(2)}`);
    must(seconds < 1, `steady ground took ${seconds.toFixed(2)} s to believe`);

    const open = looked((x, z) => 0.02 * x + flank(x, z));
    must(open.place === null, 'open ground on a gentle slope was taken for a hole');

    const late = looked(both, 1.5);
    must(late.place !== null && late.seconds > 1.5, `ground that changed for 1.5 s was believed after ${late.seconds.toFixed(2)} s`);
    return `out of a 1.4 km crack by ${lifted.toFixed(0)} m to a slope of ${slope.toFixed(2)} in ${seconds.toFixed(2)} s, `
        + `open ground left alone, changing ground waited for (${late.seconds.toFixed(2)} s)`;
}
