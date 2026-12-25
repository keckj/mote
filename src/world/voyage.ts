/** WHY: the pilot, the sky and the navigator need the same distances. Keep
 * the layout fixed during a flight. Only the local field works in tiny steps. */
import type { Camera, Vec3 } from '../camera.ts';
import { HOME } from './valley.ts';
import { names, positions, parentOf, rocks, type Body } from './solar.ts';

export const plus = (a: Vec3,b: Vec3,s = 1): Vec3 => a.map((v,k) => v+s*b[k]!) as Vec3;
export const times = (a: Vec3,s: number): Vec3 => a.map(v => v*s) as Vec3;
export const unit = (a: Vec3): Vec3 => times(a,1/(Math.hypot(...a)||1));
export const dot = (a: Vec3,b: Vec3) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross = (a: Vec3,b: Vec3): Vec3 => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ease = (n: number) => { const t = Math.max(0,Math.min(1,n)); return t*t*(3-2*t); };
const blend = (a: Vec3,b: Vec3,f: number) => plus(times(a,1-f),b,f);
const rise = (a: number,b: number,f: number) => a*Math.pow(b/a,f);

// Keep a definite route over the pole even for opposite directions.
export function turn(a: Vec3,b: Vec3,f: number): Vec3 {
    const d = Math.max(-1,Math.min(1,dot(a,b)));
    if (d > 0.99999) return unit(blend(a,b,f));
    const across: Vec3 = Math.abs(a[1]) < 0.8 ? [0,1,0] : [1,0,0];
    const axis = d < -0.99999 ? across : b;
    const tangent = unit(plus(axis,a,-dot(axis,a)));
    const angle = Math.acos(d)*f;
    return plus(times(a,Math.cos(angle)),tangent,Math.sin(angle));
}

/** How far an arrival on a moon leans towards its parent when the Sun allows, the
 * height of the Sun, as a sine, below which it moves, and the height it then looks for. */
const LEAN = 0.43, DUSK = 0.2, SUNLIT = 0.34;

export interface Destination { name: Body; id: number; centre: Vec3; radius: number; light: Vec3; spin: number }
export class System {
    readonly worlds: Destination[];
    constructor() {
        this.worlds = names.map((name,id) => {
            const radius = name === 'earth' ? 6371000 : name === 'moon' ? 1737100 : rocks[name];
            return { name, id, centre: [0,0,0], radius, light: [0,1,0], spin: 0 };
        });
        this.fromChart(0);
    }
    get(name: Body): Destination { return this.worlds[names.indexOf(name)]!; }

    // One scale for all separations, including satellites. Scaling the
    // last leg differently moved the terminator on leaving the chart.
    fromChart(seconds: number): void {
        const chart = positions(seconds);
        const home = chart[this.get('earth').id]!.centre;
        for (const w of this.worlds) {
            const b = chart[w.id]!;
            w.centre = times(plus(b.centre,home,-1),38000000);
            w.spin = b.spin;
        }
        this.illuminate();
    }

    private illuminate(): void {
        const sun = this.get('sun');
        for (const w of this.worlds) {
            if (w !== sun) w.light = unit(plus(sun.centre,w.centre,-1));
        }
    }

    setMoon(centre: Vec3): void {
        const moon = this.get('moon');
        moon.centre = centre;
        moon.light = unit(plus(this.get('sun').centre,centre,-1));
    }

    // Turning the clock turns the sky about the observer's world. Use
    // two orthonormal frames so that even a half turn preserves orbits.
    pointSun(here: Destination, direction: Vec3): void {
        if (here.name === 'sun' || Math.hypot(...direction) < 1e-10) return;
        const east = (z: Vec3): Vec3 => unit(Math.hypot(z[0],z[2]) < 1e-9 ? cross([1,0,0],z) : cross([0,1,0],z));
        const z = here.light, x = east(z), y = cross(z,x);
        const to = unit(direction), side = east(to), up = cross(to,side);
        for (const w of this.worlds) {
            const p = w.centre;
            w.centre = plus(plus(times(side,dot(x,p)),up,dot(y,p)),to,dot(z,p));
        }
        this.illuminate();
    }
    // Approach the side that sees the parent just above the horizon.
    // The part of the pole facing the Sun keeps relief legible on arrival.
    arrival(w: Destination): { up: Vec3; ahead: Vec3 } {
        const parent = this.get(parentOf(w.name));
        const forward: Vec3 = [30,14,20];
        if (w.name === 'sun') return { up: [0,0,1], ahead: [0,1,0] };
        if (w.name === 'moon') return { up: unit([0.76348,0.53577,-0.35952]), ahead: unit(times(w.centre,-1)) };
        if (w !== parent) {
            const to = unit(plus(parent.centre,w.centre,-1));
            const rim = unit(plus(w.light,to,-dot(w.light,to)));
            const across = cross(rim,to);
            // With the parent nearly opposite the Sun that place is in the dusk: Ganymede
            // came up black, and with the Sun 15° up the eye stood in the shade of a groove.
            // A place the Sun leaves below 12° gives way to the nearest where it stands 20° up,
            // the parent a little lower or higher.
            const site = (lean: number) => unit(plus(plus(rim,to,lean),across,0.37));
            let up = site(LEAN);
            const enough = dot(up,w.light) < DUSK ? SUNLIT : DUSK;
            for (let k = 1; k < 40 && dot(up,w.light) < enough; k++) {
                for (const lean of [LEAN - 0.05 * k, LEAN + 0.05 * k]) if (dot(site(lean),w.light) > dot(up,w.light)) up = site(lean);
            }
            return { up, ahead: to };
        }
        if (w.id >= 5 && w.id <= 8) {
            const side: Vec3 = [w.light[2],0,-w.light[0]];
            return { up: unit(plus(plus(w.light,[0,1,0],w.id === 6 ? -1.65 : -0.33),side,w.id === 6 ? 0.17 : 0.54)),
                ahead: [0,1,0] };
        }
        const angles: Partial<Record<Body,number>> = { mars: 0.51, mercury: 3.12, venus: -1.67 };
        const a = angles[w.name] ?? 0;
        // Quick visits to the inner planets start in daylight. Move the
        // landing site, keeping the Sun where it was during the flight.
        const home = unit(HOME);
        const up = w.name === 'earth' || dot(home,w.light) > 0.35 ? home : turn(w.light,home,0.34);
        const ahead = plus(times(forward,Math.cos(a)),cross(forward,up),Math.sin(a));
        return { up, ahead };
    }

    nearest(eye: Vec3, local: Destination): Destination {
        let next = local;
        let best = Math.hypot(...plus(eye,local.centre,-1))-local.radius;
        if (best < 200000) return local;
        for (const w of this.worlds) {
            if (w === local) continue;
            const d = Math.hypot(...plus(eye,w.centre,-1))-w.radius;
            if (d < best*0.88) { best = d; next = w; }
        }
        return next;
    }
}

/** Leave along the local vertical, turn in open space, then cross the
 * last few orders of magnitude slowly enough for the ground to arrive. */
export class Voyage {
    seconds = 0;
    private readonly radial: Vec3;
    private readonly departure: Vec3;
    private readonly arrival: Vec3;
    private readonly course: Vec3;
    private readonly high: number;
    private readonly ceiling: number;
    private readonly exit: number;
    private readonly line: number;
    private readonly approach: number;
    private readonly lift: number;
    private readonly finish: Vec3;
    readonly heading: Vec3;
    private readonly start: Vec3;
    private readonly initial: Vec3;

    private readonly system: System;
    readonly to: Destination;
    constructor(system: System, from: Destination, to: Destination,
        eye: Vec3, gaze: Vec3, site: { radial: Vec3; gaze: Vec3 }) {
        this.system = system;
        this.to = to;
        this.start = from.centre;
        this.initial = gaze;
        this.radial = unit(eye);
        this.high = Math.hypot(...eye);
        this.finish = site.radial;
        this.heading = site.gaze;
        const here = plus(this.start,eye);
        const delta = plus(to.centre,here,-1);
        const same = from === to;
        const far = this.high >= 2.4*from.radius;
        this.course = same || far ? this.radial : unit(delta);
        this.exit = Math.max(this.high,2.4*from.radius);
        this.departure = plus(this.start,this.course,this.exit);
        const along = plus(this.departure,to.centre,-1);
        this.ceiling = same ? this.exit : Math.min(Math.hypot(...along)*0.42,to.radius*3.1);
        this.arrival = same ? this.departure : plus(to.centre,unit(along),this.ceiling);
        this.lift = far ? 0 : 2.45;
        this.line = same ? 0 : 4.25;
        this.approach = 5.2;
    }

    /** Over the place of arrival, on the last 30 km of the way down: time to look round it. */
    get overSite(): boolean { return this.seconds >= this.lift + this.line + 0.8 * this.approach; }

    // Finish turning while looking straight down. A change of heading
    // at the start of the final drop would roll the whole picture at once.
    alignment(dt: number): number {
        const span = 0.35*this.approach;
        const left = this.lift+this.line+this.approach-this.seconds;
        if (left >= span) return 0;
        if (left <= 0) return 1;
        return 1-ease(left/span)/ease((left+dt)/span);
    }

    step(dt: number) {
        const t = this.seconds += dt;
        let eye: Vec3, gaze: Vec3;
        const towards = (p: Vec3) => unit(plus(this.to.centre,p,-1));
        if (t < this.lift) {
            const part = t/this.lift;
            const axis = turn(this.radial,this.course,ease((part-0.29)/0.71));
            // Climb before crossing the limb, even when leaving the far side.
            const d = rise(this.high,this.exit,ease(part*1.35));
            eye = plus(this.start,axis,d);
            gaze = turn(this.initial,towards(eye),ease(part));
        } else if (t < this.lift+this.line) {
            const s = ease((t-this.lift)/this.line);
            const d = Math.hypot(...plus(this.arrival,this.departure,-1));
            const arch = Math.min(d*0.28,42000000)*Math.sin(Math.PI*s);
            eye = plus(blend(this.departure,this.arrival,s),[0,1,0],arch);
            gaze = this.lift ? towards(eye) : turn(this.initial,towards(eye),ease(s*3));
        } else {
            const f = (t-this.lift-this.line)/this.approach;
            const start = unit(plus(this.arrival,this.to.centre,-1));
            const axis = turn(start,this.finish,ease(f*1.8));
            const height = this.ceiling-this.to.radius;
            const high = rise(height,Math.min(height,18000),ease(f));
            eye = plus(this.to.centre,axis,this.to.radius+high);
            gaze = this.lift+this.line > 0 ? times(axis,-1) : turn(this.initial,times(axis,-1),ease(f*1.6));
            if (f >= 1) return {eye,gaze,done:true};
        }
        // A direct route to a moon can cross its parent. Bend it round
        // intervening bodies without moving either end of the journey.
        for (const w of this.system.worlds) {
            if (w.centre === this.start || w === this.to) continue;
            const rel = plus(eye,w.centre,-1);
            const d = Math.hypot(...rel);
            if (d < w.radius*2.6) {
                const push = w.radius*1.5*(1-ease((d/w.radius-1.0)/1.6));
                eye = plus(eye,unit(rel),push);
                gaze = towards(eye);
            }
        }
        return {eye,gaze,done:false};
    }
}

/** How near a wall the walker lets a flier come, and how many metres of drop
 * a descent has left for each metre of room beside it. */
const REACH = 0.25, BESIDE = 6;

/** A zoom and a flight both finish on the stored ground. Keep the initial
 * bearing and pitch, then lift the gaze gently over the last few kilometres.
 * Only the first part of the drop can use a distance to the whole globe.
 * A wall beside the eye ends the drop as the ground below does. Down an icy cliff on Europa
 * the ground under the eye stayed 2.4 m away while the walker held the eye a quarter of a metre
 * off the face: the descent slid down it for as long as the cliff went on and never landed. */
export class Descent {
    readonly to: Destination;
    private readonly initial: number;
    private readonly pitch: number;
    private seconds = 0;
    private progress = 0;

    constructor(to: Destination, camera: Camera) {
        this.to = to;
        this.initial = Math.max(1, Math.hypot(...camera.eye) - to.radius);
        this.pitch = camera.pitch;
    }

    step(camera: Camera, clearance: number, dt: number, nearest = Infinity): boolean {
        const high = Math.hypot(...camera.eye) - this.to.radius;
        if (!Number.isFinite(clearance) && high < 40000) return false;
        const orbit = ease((high - 25000) / 35000);
        const below = Number.isFinite(clearance) ? clearance + (high - clearance) * orbit : high;
        // Over open ground the nearest rock is the ground and this changes nothing.
        const left = Math.min(below, 1.7 + BESIDE * Math.max(0, nearest - REACH));
        this.seconds += dt;
        const rate = 2.25 * (1 - 0.88 * Math.exp(-this.seconds * 3.5));
        const drop = Math.max(0, left - 1.7) * (1 - Math.exp(-rate * dt));
        camera.eye = plus(camera.eye, camera.up, -drop);
        const fraction = Math.log1p(Math.max(0, left - drop - 1.7) / 8) / Math.log1p(this.initial / 8);
        this.progress = Math.max(this.progress, ease(1 - fraction));
        camera.pitch = left <= 1.95 ? 0 : this.pitch * (1 - this.progress);
        return left <= 1.95;
    }
}
