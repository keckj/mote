/** WHY: the same grains stay in the meadow as the visitor enters or
 * leaves the lens. One reversible clock drives both the loop and the slider. */
import type { Vec3 } from '../camera.ts';

export const BLOOM: Vec3 = [-0.18,0.735,1.52];
const JOURNEY = 4;
const REST = 4;
const HALF = JOURNEY+REST;
const clamp = (n: number) => Math.min(1,Math.max(0,n));

export class Bloom {
    private start = 0;
    private origin = -REST;
    private target: number | null = null;
    private rate = 1;
    private offset = 0;

    get looping(): boolean { return this.target===null; }
    get slow(): boolean { return this.rate<1; }

    reset(wind: number): void {
        this.start = wind;
        this.origin = -REST;
        this.target = null;
        this.rate = 1;
        this.offset = 0;
    }

    /** Slow the wings and the pulse too. A drag changes only the journey. */
    time(wind: number): number { return this.offset+wind*this.rate; }

    private clock(wind: number): number { return this.origin+(wind-this.start)*this.rate; }

    at(wind: number): number {
        const t = this.clock(wind);
        if (this.target!==null) {
            const step = Math.max(0,t-this.origin)/JOURNEY;
            const from = this.origin/JOURNEY;
            return from+Math.sign(this.target-from)*Math.min(step,Math.abs(this.target-from));
        }
        const round = t-2*HALF*Math.floor(t/(2*HALF));
        return clamp((round<HALF ? round : HALF+JOURNEY-round)/JOURNEY);
    }

    /** A drag places the grains immediately. A button can send them
     * back along their very same paths, even halfway through a turn. */
    set(wind: number, value: number, slide = false): void {
        const from = this.at(wind);
        this.target = value<0 ? null : clamp(value);
        this.origin = JOURNEY*(slide ? from : this.target ?? from);
        if (this.looping && from===0) this.origin = -REST;
        this.start = wind;
    }

    speed(wind: number): void {
        this.origin = this.looping ? this.clock(wind) : JOURNEY*this.at(wind);
        this.start = wind;
        const now = this.time(wind);
        this.rate = this.slow ? 1 : 0.5;
        this.offset = now-wind*this.rate;
    }
}
