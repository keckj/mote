/**
 * WHY: where the sun stands at what time. The world turns under it once in 24 hours, a whole day in 24 minutes
 * when it is let run. The time is that of the place where the walk begins.
 */
import type { Vec3 } from '../camera.ts';

const SEASON = 10 * Math.PI / 180;      // how far the sun stands north of the world's middle
const MINUTES = 24;                     // a day when it runs

const unit = (a: Vec3): Vec3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export class Day {
    running = false;
    /** 0 to 24. */
    hours: number;
    private readonly home: number;
    private north = Math.sin(SEASON);

    /** `place`: as a direction from the middle of the world, whose axis is y. */
    constructor(place: Vec3, hours: number) {
        this.home = Math.atan2(place[2], place[0]);
        this.hours = hours;
    }

    get sun(): Vec3 {
        const turn = this.home + (this.hours - 12) / 12 * Math.PI;
        const across = Math.sqrt(Math.max(0,1-this.north*this.north));
        return [across * Math.cos(turn), this.north, across * Math.sin(turn)];
    }

    /** Read the clock from a globe without imposing the season at home. */
    face(direction: Vec3): void {
        this.north = direction[1];
        this.set(12 + (Math.atan2(direction[2],direction[0]) - this.home)*12/Math.PI);
    }

    get clock(): string {
        const minutes = Math.floor(this.hours * 60 + 1e-6) % 1440;
        return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    }

    set(hours: number): void { this.hours = ((hours % 24) + 24) % 24; }

    step(seconds: number): void { if (this.running) this.set(this.hours + seconds * 24 / (MINUTES * 60)); }
}

/** How high the sun stands for somebody at `eye`, degrees. */
export function sunHeight(sun: Vec3, eye: Vec3): number {
    const s = unit(sun), e = unit(eye);
    return Math.asin(Math.max(-1, Math.min(1, s[0] * e[0] + s[1] * e[1] + s[2] * e[2]))) * 180 / Math.PI;
}

/** One evening of a waxing moon. Both lights turn about the same pole, so the phase
 * holds through midnight and the moon stays among the same stars while the eye turns. */
export function moonFor(sun: Vec3): Vec3 {
    const turn = Math.atan2(sun[2], sun[0]) + 2.64;
    const north = 0.25;
    const across = Math.sqrt(1 - north * north);
    return [across * Math.cos(turn), north, across * Math.sin(turn)];
}
