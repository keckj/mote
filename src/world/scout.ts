/**
 * WHY: an arrival on a moon is a direction worked out from the sky alone, and now and then it ends in a hole. On
 * Enceladus the eye came to rest 1.4 km down a crack, with dark walls on every side. Before such a landing the
 * rays under the feet are spread over a few kilometres instead (`F.spread`, feet.wgsl). Where the middle lies
 * well below the ground around it, the eye lands on higher and level ground instead. Open ground is left alone.
 */
import type { Vec3 } from '../camera.ts';
import type { Feet } from '../gpu/frame.ts';

const SIDE = 5;         // as in feet.wgsl
const DEEP = 1 / 12;    // of the spacing: a middle this far under the median is in a hole
const STEADY = 2;       // metres between two answers that count as the same ground
const HELD = 0.4;       // seconds without a change settle it: ground still arriving moves by more
const FLAT = 0.5;       // metres of relief below which the answer is the bare sphere, before any ground came
const PATIENCE = 2.5;   // seconds, after which the last answer has to do

const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export class Scout {
    /** Metres between the rays, 0 while no look round is wanted. */
    spread = 0;
    private waited = 0;
    private since = 0;
    private last: Vec3[] | null = null;
    private found: Vec3 | null = null;

    /** Asks for a look round under the eye. A spread of 0 calls it off. */
    start(spread: number): void {
        this.spread = spread;
        this.waited = this.since = 0;
        this.last = this.found = null;
    }

    /** Higher ground to land on, from the middle of the world, told once. Null: stay, or nothing is known yet. */
    take(): Vec3 | null {
        const place = this.found;
        this.found = null;
        return place;
    }

    wait(seconds: number): void {
        if (!this.spread) return;
        this.waited += seconds;
        if (this.waited > PATIENCE) this.decide();
    }

    /** Where each ray met the ground. One that met none says nothing about the rest either. */
    hear(from: Feet, heights: Float32Array): void {
        if (!this.spread || from.spread !== this.spread) return;
        const { at, down } = from;
        const raw = cross(down, Math.abs(down[0]) > 0.8 ? [0, 1, 0] : [1, 0, 0]);
        const side = raw.map(v => v / Math.hypot(...raw)) as Vec3, other = cross(down, side);
        const hits: Vec3[] = [];
        for (let i = 0; i < SIDE * SIDE; i++) {
            const h = heights[i]!;
            if (Math.abs(h) > 1e8) { this.last = null; return; }
            const x = (i % SIDE - 2) * from.spread, y = (Math.floor(i / SIDE) - 2) * from.spread;
            hits.push([0, 1, 2].map(k => at[k]! + side[k]! * x + other[k]! * y - down[k]! * h) as Vec3);
        }
        const before = this.last, radii = hits.map(p => Math.hypot(...p));
        const moved = before ? Math.max(...hits.map((p, i) => Math.hypot(...p.map((v, k) => v - before[i]![k]!)))) : Infinity;
        this.last = hits;
        if (moved > STEADY || Math.max(...radii) - Math.min(...radii) < FLAT) this.since = this.waited;
        else if (this.waited - this.since >= HELD) this.decide();
    }

    private decide(): void {
        const spread = this.spread;
        this.spread = 0;
        if (!this.last) return;
        const radii = this.last.map(p => Math.hypot(...p));
        const middle = (radii.length - 1) / 2;
        const median = [...radii].sort((a, b) => a - b)[middle]!;
        if (radii[middle]! > median - DEEP * spread) return;
        // The highest place of all was the flank of a mountain on Titan, and the eye stood askew
        // on it. Of the upper half, the place that lies most level with its neighbours.
        let best = -1, least = Infinity;
        for (let i = 0; i < radii.length; i++) {
            if (radii[i]! < median) continue;
            const x = i % SIDE, y = Math.floor(i / SIDE);
            let rough = 0;
            for (const [u, v] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]] as const) {
                if (u >= 0 && v >= 0 && u < SIDE && v < SIDE) rough = Math.max(rough, Math.abs(radii[v * SIDE + u]! - radii[i]!));
            }
            if (rough < least) { least = rough; best = i; }
        }
        this.found = this.last[best]!;
    }
}
