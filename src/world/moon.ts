/** WHY: the world and its moon each have a local origin. Only the flight between them needs
 * their separation. Close to either, the same small steps measure rocks under the visitor. */
import type { Camera, Vec3 } from '../camera.ts';
import { moonFor } from './day.ts';
import { RADIUS } from './ground.ts';
import { axes } from './valley.ts';
import { turn as arc } from './voyage.ts';

export const MOON = 1737100;
const dot = (a: Vec3, b: Vec3): number => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const scale = (a: Vec3, s: number): Vec3 => a.map(v => v * s) as Vec3;
const unit = (a: Vec3): Vec3 => scale(a, 1 / (Math.hypot(...a) || 1));
const along = (a: Vec3, n: number, b: Vec3, m: number): Vec3 => a.map((v, k) => v * n + b[k]! * m) as Vec3;
const site = unit([0.76348, 0.53577, -0.35952]);

/** Radius as seen from the meadow. Changing the angle moves the moon along the same line. */
export function centreOfMoon(sun: Vec3, degrees: number): Vec3 {
    return along(axes.up, RADIUS, moonFor(sun), MOON / Math.sin(degrees * Math.PI / 180));
}

/** The far body as seen from the eye. Both the sky and free flight use this vector. */
export function otherBody(eye: Vec3, centre: Vec3, lunar: boolean): Vec3 {
    return along(centre, lunar ? -1 : 1, eye, -1);
}

/** The gaze on arrival, a little above level: with a level gaze the top of a wide
 * screen cut the Earth in two. */
const EARTHRISE = 0.26;

export function approach(camera: Camera, centre: Vec3, height: number): void {
    const eye = scale(site, MOON + height);
    camera.look(eye, scale(centre, -1));
    camera.turn(-0.31);
    camera.pitch = EARTHRISE;
    camera.speed = 3;
}

const ease = (x: number): number => {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
};

/** A guided departure, a turn onto the near side and a vertical descent. The last
 * metres use the distance measured by the same feet as a free flight. */
export class Transfer {
    private time = 0;
    private readonly lift?: { origin: Vec3; gaze: Vec3 };
    private readonly from: Vec3;
    private readonly roll: number;
    private readonly start: Vec3;
    readonly centre: Vec3;

    constructor(camera: Camera, centre: Vec3) {
        this.centre = centre;
        this.start = [...camera.eye];
        // The Moon may be below the local horizon. Climb first, then
        // round the limb until a straight flight clears the planet.
        const up = unit(camera.eye), towards = unit(centre);
        const angle = Math.acos(Math.max(-1,Math.min(1,dot(up,towards))));
        const orbit = RADIUS + 450000;
        const visible = Math.acos(Math.min(1,orbit/Math.hypot(...centre) + 0.1));
        if (angle > visible) {
            this.lift = { origin: this.start, gaze: camera.view().ahead };
            this.start = scale(arc(up,towards,1-visible/angle),orbit);
            this.time = -2.4;
        }
        this.from = along(this.start, 1, centre, -1);
        // Keep the old vertical when changing origins. Turn towards the home
        // planet gradually while the new ground is still far below.
        const side = unit(cross(this.start, site));
        const forward = cross(site, side);
        this.roll = Math.atan2(-dot(centre, side), -dot(centre, forward)) - 0.31;
    }

    step(camera: Camera, seconds: number, lunar: boolean, clearance: number): 'fly' | 'switch' | 'land' {
        const t = this.time += seconds;
        if (this.lift && t < 0) {
            const { origin, gaze } = this.lift;
            const f = 1+t/2.4;
            const radius = Math.hypot(...origin);
            const r = radius + (Math.hypot(...this.start)-radius)*ease(f*1.6);
            const eye = scale(arc(unit(origin),unit(this.start),ease((f-0.18)/0.82)),r);
            camera.aim(eye,arc(gaze,unit(along(this.centre,1,eye,-1)),ease(f)));
            return 'fly';
        }
        if (!lunar && t >= 2.4) return 'switch';
        if (t < 6.5) {
            const turn = ease((t - 3.75) / 2.75);
            const outward = unit(along(unit(this.from), 1 - turn, site, turn));
            const initial = Math.hypot(...this.from);
            const r = initial * Math.pow((MOON + 360000) / initial, ease(t / 6.5));
            const offset = along(outward, r, unit(this.start), 90000 * Math.sin(Math.PI * ease(t / 2.4)));
            if (!lunar) {
                camera.look(along(this.centre, 1, offset, 1), this.centre);
            } else {
                camera.look(offset, this.start);
                camera.turn(this.roll * ease((t - 2.4) / 4.1));
                camera.pitch = -Math.PI * 0.5 + 0.43 * turn;
            }
        } else {
            const h = Math.hypot(...camera.eye) - MOON;
            const above = h > 18000 || !Number.isFinite(clearance) ? h : clearance;
            if (above <= 2.15 || t > 15) { camera.pitch = EARTHRISE; return 'land'; }
            const descent = Math.max(0, above - 1.7) * (1 - Math.exp(-2.2 * seconds * ease((t - 6.5) / 0.9)));
            approach(camera, this.centre, h - descent);
            camera.pitch = EARTHRISE - (1.141 + EARTHRISE) * ease(Math.log(Math.max(above, 1) / 3) / 11);
        }
        return 'fly';
    }
}
