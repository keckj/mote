/** WHY: the eye crosses a long way in one frame. Keep the segment it swept for the flock and a short,
 * slower trail for plants. Only differences from the current eye go to the card. */
import type { Vec3 } from '../camera.ts';
import type { Records } from './layout.ts';

interface Step { eye: Vec3; at: number }
const offset = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export class Wake {
    private last: Step | null = null;
    private readonly track: Step[] = [];

    forget(): void {
        this.last = null;
        this.track.length = 0;
    }

    write(record: Records, eye: Vec3, wind: number, strength: number): void {
        const elapsed = wind - (this.last?.at ?? wind);
        const step = offset(this.last?.eye ?? eye, eye);
        if (elapsed < 0 || elapsed > 0.3 || Math.hypot(...step) > 40 || strength === 0) this.forget();
        record.set('previous_eye', this.last ? step : [0, 0, 0]);
        record.set('elapsed', this.last ? elapsed : -1);
        record.set('wake', strength);
        this.last = { eye: [...eye], at: wind };
        if (this.track.length === 0 || wind - this.track[0]!.at >= 0.2) {
            this.track.unshift(this.last);
            this.track.length = Math.min(this.track.length, 7);
        }
        for (let k = 0; k < 7; k++) {
            const point = this.track[Math.min(k, this.track.length - 1)]!;
            record.set('foot' + k, [...offset(point.eye, eye), wind - point.at]);
        }
    }
}
