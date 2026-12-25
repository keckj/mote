/** WHY: the moving animal is a small target. A single key gives the visitor the right line and
 * speed through its heart, then time to watch it come together. Steering always gives back the eye. */
import type { Camera, Vec3 } from '../camera.ts';

function ease(t: number, from: number, to: number): number {
    const x = Math.max(0, Math.min(1, (t - from) / (to - from)));
    return x * x * (3 - 2 * x);
}

export class Crossing {
    private readonly from: Vec3;
    private readonly right: Vec3;
    private readonly up: Vec3;
    private readonly ahead: Vec3;
    private readonly start: number;

    constructor(camera: Camera, wind: number) {
        this.from = [...camera.eye];
        this.right = camera.view().right;
        this.ahead = [...camera.heading];
        this.up = [...camera.up];
        this.start = wind;
    }

    fly(camera: Camera, wind: number): boolean {
        const t = wind - this.start;
        const enter = ease(t, 2.8, 9.3);
        const turn = ease(t, 7.35, 10.65);
        const part = ease(t, 11.6, 18.5);
        // Cross at 7.6 s. Wait just beyond the whale so the curious lights catch up, then back away.
        const x = 9 * enter - 16 * part;
        const h = 21 * ease(t, 2.4, 8.2) + 4 * part;
        const z = 93 * enter + 58 * part;
        const eye = this.from.map((v, k) => v + this.right[k]! * x + this.up[k]! * h + this.ahead[k]! * z) as Vec3;
        const yaw = 0.1 * ease(t, 0, 4) + (Math.PI - 0.04) * turn - 0.06 * part;
        const aim = eye.map((v, k) => v + this.ahead[k]! * Math.cos(yaw) + this.right[k]! * Math.sin(yaw)) as Vec3;
        camera.look(eye, aim);
        camera.pitch = -0.048 + 0.28 * ease(t, 1.4, 5.2) - 0.22 * ease(t, 5.4, 7.7) - 0.08 * turn;
        return t < 18.5;
    }
}
