/**
 * WHY: feet, and wings that do not hit the ground, above, beside or over the head. The ground exists only on
 * the card, so the card is asked: 25 rays down under the eye, for a walker to stand on, and at 39 points along
 * the way how far the nearest rock is and which way is out. The answer is a few frames old, but rock does not
 * move: near a point that was asked, its distance still says how far the rock is from where the eye is now.
 *
 * Nothing here takes the ground to be below. An eye that did was thrown on top of every arch it flew under.
 */
import type { Camera, Vec3 } from '../camera.ts';
import type { Feet, Renderer } from '../gpu/frame.ts';
import { RADIUS } from './ground.ts';
import { Scout } from './scout.ts';

const EYE = 1.7;
const KNEELING = 0.35;  // with C held, to look at a pebble
const KNEEL = 7;        // a second: how briskly the eye goes down to that and up again, at rest at both ends
const LEAST = 0.25;     // a flier's eye stays this far from all ground
const SOFT = 0.2;       // of a walker's pace down to the ground, in the frame a guided landing hands over
const FIRM = 0.6;       // seconds until the whole of it
const SIDE = 5;         // these four as in feet.wgsl
const STEP = 0.25;      // metres between the rays down
const ALONG = 39;
const SECONDS = 0.8;
const BRAKE = 0.3;      // seconds: an approach is never faster than would reach the rock in this time
const STEEP = 0.45;     // ground that leans more than this (cosine) is a wall to a walker

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const along = (a: Vec3, s: number, b: Vec3, t: number): Vec3 => [a[0] * s + b[0] * t, a[1] * s + b[1] * t, a[2] * s + b[2] * t];

/**
 * Where a turning head will look a quarter of a second from now, so that ground about to come into view is made
 * first. `swing` is how fast the gaze moves, per second. The check that turns right round asks the same.
 */
export function lookingSoon(ahead: Vec3, swing: Vec3): Vec3 {
    const turned = [0, 1, 2].map((k) => ahead[k]! + Math.max(-4, Math.min(4, swing[k]!)) * 0.25) as Vec3;
    return along(turned, 1 / (Math.hypot(...turned) || 1), turned, 0);
}
const minus = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** The eye's height from the middle of the world, and its motion, split into rising and level. */
interface Travel { r: number; up: Vec3; rise: number; level: number; course: Vec3 }
function travel(camera: Camera): Travel {
    const { eye, motion } = camera;
    const r = Math.hypot(...eye) || 1;
    const up = along(eye, 1 / r, eye, 0);
    const rise = dot(motion, up);
    const flat = along(motion, 1, up, -rise);
    const level = Math.hypot(...flat);
    return { r, up, rise, level, course: level > 1e-6 ? along(flat, 1 / level, flat, 0) : [0, 0, 0] };
}
/** Where the eye gets in so many seconds: round the world, not straight on. */
function onward({ r, up, rise, course }: Travel, arc: number, seconds: number): Vec3 {
    const away = r + rise * seconds;
    return along(up, Math.cos(arc * seconds) * away, course, Math.sin(arc * seconds) * away);
}

/** A point that was asked: how far the nearest rock is, below zero inside it, and the way out. */
interface Probe { at: Vec3; out: Vec3; far: number }

/** Makes a motion go outwards at least so fast. */
function press(v: Vec3, out: Vec3, need: number): void {
    const short = need - dot(v, out);
    if (short > 0) for (let k = 0; k < 3; k++) v[k]! += out[k]! * short;
}

/** At speed the eye keeps further from the ground than at rest. */
const floorAt = (speed: number): number => LEAST + Math.min(12, Math.max(0, speed - 30) * 0.02);

export class Walker {
    top = RADIUS + 16000;   // measured from the centre of the current body
    /** Metres from the eye straight down to the ground, as far as known. */
    clearance = Infinity;
    /** Metres to the nearest ground on any side. */
    nearest = Infinity;
    /** A look round for higher ground before a landing. Its answers are no ground to stand on. */
    readonly scout = new Scout();
    private from: Feet | null = null;
    private heights: Float32Array | null = null;
    private probes: Probe[] = [];
    /** Metres above the land at large, and how high that lies. */
    private high = 0;
    private openAbove = 1;
    private land = NaN;
    private known = false;
    /** Seconds since a guided landing handed the eye over. */
    private arrived = Infinity;
    /** The height the walker's eye is asked to keep, on its way between standing and kneeling, and its speed.
     *  Asked for the other height at once, the eye fell a quarter of a metre in the first frame. */
    private stance = EYE;
    private sinking = 0;
    private rested = 0;

    /** All of it, once a frame, after the camera has moved. Tells the renderer where the eye goes next. */
    step(camera: Camera, renderer: Renderer, seconds: number, landing = false): void {
        this.stand(camera, seconds);
        const t = travel(camera);
        renderer.feet = this.ask(camera, t);
        // During an automatic descent a finer surface can grow past the eye.
        // Reach down from clear air until the landing is over. Keep the 39
        // probes at the eye, and leave ordinary walks under arches alone.
        if (landing && !camera.held.size) {
            renderer.feet.at = along(camera.eye, 1, t.up, Math.max(16, EYE - this.nearest));
            renderer.feet.landing = true;
        }
        // A look round starts above every hill, wherever the eye is.
        this.scout.wait(seconds);
        if (this.scout.spread) {
            renderer.feet.spread = this.scout.spread;
            renderer.feet.at = along(camera.eye, this.top / t.r, camera.eye, 0);
        }
        this.hurry(camera, t, seconds);
        const high = Number.isFinite(this.nearest) ? this.nearest : t.r - this.top;
        renderer.deep = Math.max(0.1, Number.isFinite(this.nearest) ? this.nearest : 100);
        renderer.speed = [...camera.motion];
        const { swing } = camera;
        const busy = Math.hypot(...camera.motion) > 0.02 * Math.min(1, Math.max(0.1, high)) || Math.hypot(...swing) > 0.01;
        this.rested = busy ? 0 : this.rested + seconds;
        renderer.moving = this.rested < 0.25;
        renderer.soon = { eye: this.soon(t, 0.35), ahead: lookingSoon(camera.view().ahead, swing) };
    }

    /** A deliberate climb gains speed as soon as the eye clears the rocks.
     * Level flight keeps the wheel speed over hills. Further out, distance
     * per second grows with altitude, even with a slow wheel setting. */
    private hurry(camera: Camera, { r }: Travel, seconds: number): void {
        const height = this.clearance;
        if (Number.isFinite(height)) {
            const ground = r - height;
            this.land = Number.isNaN(this.land) ? ground : this.land + (ground - this.land) * (1 - Math.exp(-seconds / 4));
            const least = 0.6 * height, most = 1.6 * height + 200;
            this.land = r - Math.min(most, Math.max(least, r - this.land));
        }
        this.high = Math.max(0, Number.isNaN(this.land) ? r - this.top : r - this.land);
        const air = Math.max(0, this.high - 450);
        const wheel = (camera.speed / 40) ** 0.25;
        const cruise = 1.35 * Math.max(1, wheel) * air * (air / (air + 900));
        const rise = Math.max(0, (Number.isFinite(height) ? height : this.high) - 3);
        const climb = 2.3 * wheel * rise * (rise / (rise + 8)) * this.openAbove;
        // A slow wheel is for inspecting the last few metres. Use the
        // measured drop, with no 450 m dead zone on the way down.
        const drop = (1.55 + 0.38 * Math.min(wheel, 1.5)) * rise * (rise / (rise + 12)) * this.openAbove;
        // Even with a long drop below, an arch can be a few metres
        // overhead. Hand steering back to the probes on every side.
        const room = Math.min(1,Math.max(0,(this.nearest-8)/8));
        camera.clearToDive = room*room*(3-2*room);
        camera.descent = camera.walking ? 0 : Math.max(0, drop - cruise);
        camera.climb = camera.walking ? 0 : Math.max(0, climb - cruise);
        camera.pace = camera.walking ? 1 : 1 + cruise / camera.speed;
    }

    /** The card's answer to what `ask` asked: heights of the ground from where the rays started, and the probes. */
    hear(from: Feet, heights: Float32Array, probes: Float32Array): void {
        if (from.spread) this.scout.hear(from, heights);
        else {
            this.from = from;
            this.heights = heights;
        }
        const { way } = from;
        if (!way) return;
        this.probes = Array.from({ length: ALONG }, (_, i) => ({
            at: onward(way, way.level / way.r > 1.5 ? 1.5 : way.level / way.r, SECONDS * (i / (ALONG - 1)) ** 1.5),
            out: [probes[i * 4]!, probes[i * 4 + 1]!, probes[i * 4 + 2]!], far: probes[i * 4 + 3]!,
        }));
    }

    forget(): void {
        this.high = 0;
        this.known = false;
        this.stance = EYE;
        this.sinking = 0;
        this.heights = null;
        this.probes = [];
        this.clearance = this.nearest = Infinity;
        this.land = NaN;
        this.scout.start(0);
    }

    /** A guided landing leaves the eye a quarter of a metre above where it will stand: the rest is walked
     * down. Set there at once, as an eye from nowhere is, the picture jumped in the frame of the touch-down.
     * The walk down starts at the pace the descent ended with (`SOFT`) and firms up over `FIRM` seconds:
     * at the full pace of a walk over bumps the eye dipped five times faster than it had come down. */
    arrive(): void {
        this.known = true;
        this.arrived = 0;
    }

    private ask(camera: Camera, t: Travel): Feet {
        // The rays down start a little ahead, so that a walker is still over them when the answer comes.
        return {
            at: along(camera.eye, 1, t.course, t.level < 25 ? t.level * 0.04 : 0), down: along(t.up, -1, t.up, 0),
            course: t.course, arc: Math.min(1.5, t.level / t.r), rise: t.rise, way: t,
        };
    }

    /** How far a place is from the nearest rock, and the way out; null where nothing was asked close enough. */
    private rock(place: Vec3): { far: number; out: Vec3 } | null {
        let best: Probe | null = null, least = Infinity;
        for (const p of this.probes) {
            const off = Math.hypot(...minus(place, p.at));
            if (off < least) { least = off; best = p; }
        }
        // Rock near that point is as good as a plane for about as far as it is away.
        if (!best || least > 3 + Math.abs(best.far)) return null;
        return { far: best.far + dot(best.out, minus(place, best.at)), out: best.out };
    }

    /** Height of the ground below the eye, from the middle of the world; NaN where the last answer says nothing. */
    private ground(camera: Camera, { up, r }: Travel): number {
        if (this.from && this.heights) {
            const { at, down } = this.from;
            const raw = cross(down, Math.abs(down[0]) > 0.8 ? [0, 1, 0] : [1, 0, 0]);
            const side = along(raw, 1 / Math.hypot(...raw), raw, 0);
            const other = cross(down, side);
            const off = minus(camera.eye, at);
            const x = dot(off, side), y = dot(off, other);
            const reach = STEP * (SIDE - 1) / 2;
            // After a leap the next answers are still about the old place. From high up that hardly matters.
            const middle = -this.heights[12]!;
            if (Math.hypot(x, y) < reach * 1.5 + (middle < 1e8 ? Math.max(0, middle) * 0.3 : 0)) {
                const most = SIDE - 1.001;
                const u = Math.min(most, Math.max(0, x / STEP + 2)), v = Math.min(most, Math.max(0, y / STEP + 2));
                const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
                // A ray that started in rock knows nothing (feet.wgsl answers 1e9) and is left out, never mixed in: a
                // twentieth part of one put the ground fifty thousand kilometres up, and a walker's eye with it. The rays
                // that do know are a quarter of a metre apart, so even one alone is near enough.
                // After a drop under an arch an old fan of rays can still see the lip above the eye.
                // Keep the rays which made it to this floor. Averaging the two heights throws us back up.
                const origin = Math.hypot(...at);
                const highest = !this.from.landing && origin - r > EYE ? r - origin + STEP : Infinity;
                let sum = 0, weight = 0;
                for (const [p, q, w] of [[i, j, (1 - a) * (1 - b)], [i + 1, j, a * (1 - b)], [i, j + 1, (1 - a) * b], [i + 1, j + 1, a * b]] as const) {
                    const h = this.heights[q * SIDE + p]!;
                    if (Math.abs(h) < 1e8 && h <= highest) { sum += h * (w + 1e-3); weight += w + 1e-3; }
                }
                if (weight > 0) return origin + sum / weight;
            }
        }
        const rock = this.rock(camera.eye);
        return rock && dot(rock.out, up) > 0.35 ? r - rock.far / dot(rock.out, up) : NaN;
    }

    /**
     * Bends a wanted motion: along rock and never into it. It is turned rather than slowed, so a flight over hills
     * keeps its speed; only straight at a wall or the ground it brakes.
     */
    guide(camera: Camera, wish: Vec3): Vec3 {
        const v = [...wish] as Vec3;
        let speed = Math.hypot(...v);
        // Top speed: at the ground 600 m/s, a hundred metres up a kilometre a second.
        const most = this.probes.length > 0 || Math.hypot(...camera.eye) > this.top ? 600 + 5 * this.high : 50;
        if (speed > most) {
            for (let k = 0; k < 3; k++) v[k]! *= most / speed;
            speed = most;
        }
        if (speed < 1e-4) return v;
        const limits = this.limits(camera, v, speed, 0);
        const along_ = (): void => {
            // Where several planes meet, going round a few times finds the way along all of them.
            for (let round = 0; round < 4; round++) for (const { out, need } of limits) press(v, out, need);
        };
        along_();
        if (camera.walking) return v;
        const left = Math.hypot(...v);
        const turned = Math.min(1, Math.max(0, (left / speed - 0.35) / 0.4));
        const wanted = left + (speed - left) * turned * turned * (3 - 2 * turned);
        if (left > 1e-3 && wanted > left) {
            for (let k = 0; k < 3; k++) v[k]! *= wanted / left;
            along_();
        }
        return v;
    }

    /** The last word, for rock that would be hit within a fifth of a second. No softness here. */
    halt(camera: Camera): void {
        const speed = Math.hypot(...camera.motion);
        if (speed < 1e-4) return;
        for (let round = 0; round < 3; round++) {
            for (const { out, need } of this.limits(camera, camera.motion, speed, 0.2)) press(camera.motion, out, need);
        }
    }

    /** How fast the motion must at least go outwards from each rock on its way. `within`: only those so near, seconds. */
    private limits(camera: Camera, v: Vec3, speed: number, within: number): { out: Vec3; need: number }[] {
        const { eye } = camera;
        const t = travel(camera);
        // In space the probes can reach the far side of the planet.
        // Brake along the course itself. The radial closing speed bounds
        // the drop along a straight line until the next sample.
        if (camera.space === 1 && t.r > this.top) {
            const closing = -dot(v, t.up);
            const allowed = (t.r - this.top) / (within > 0 ? within * 0.5 : BRAKE);
            if (closing <= allowed) return [];
            return [{ out: along(v, -1 / speed, v, 0), need: -speed * allowed / closing }];
        }
        const here = this.rock(eye);
        // A turn can put the eye a few frames to the side of the probes. Leave that much room even
        // in the last correction, which otherwise cuts across the bend made by guide().
        const floor = camera.walking ? LEAST : LEAST + Math.min(12, Math.max(0, speed - 10) * 0.045);
        const limits: { out: Vec3; need: number }[] = [];
        const limit = (out: Vec3, need: number): void => { limits.push({ out, need: Math.min(need, speed + 5) }); };
        if (!camera.walking) {
            const far = here ? here.far : t.r > this.top ? t.r - this.top : Infinity;
            if (Number.isFinite(far)) limit(here ? here.out : t.up, (floor - far) / (within > 0 ? within * 0.5 : BRAKE));
        }
        for (const p of this.probes) {
            const way = minus(p.at, eye);
            const seconds = dot(way, v) / (speed * speed);
            if (seconds < 0.02 || (camera.walking && seconds > 0.4) || (within > 0 && seconds > within)) continue;
            const against = dot(p.out, v) < 0;
            // As seen from here the rock at that point is a plane this far away.
            const plane = p.far - dot(p.out, way);
            if (against && !camera.walking) limit(p.out, (floor - plane) / seconds);
            if (against && camera.walking) {
                // Only walls stop a walker, and they push sideways. Slopes are for the feet.
                const tilt = dot(p.out, t.up);
                const flat = along(p.out, 1, t.up, -tilt);
                const size = Math.hypot(...flat);
                if (tilt < STEEP && size > 0.3) limit(along(flat, 1 / size, flat, 0), (floor - plane) / seconds / size);
            }
            // What lies behind the first rock on the way is no matter. Its way out may even be the far side.
            if (p.far < 0) break;
        }
        // A probe far ahead may hit a sloping face. Braking normal to
        // that face steers a dive sideways long before reaching it. Limit
        // the speed along the ray while there is still room to stop.
        if (camera.dive) {
            const weight = camera.dive;
            for (const plane of limits) {
                const closing = -dot(plane.out,v);
                if (plane.need >= 0 || closing <= -plane.need) continue;
                plane.out = along(plane.out,1-weight,v,-weight*closing/(speed*speed));
                const size = Math.hypot(...plane.out);
                plane.out = along(plane.out,1/size,v,0);
                plane.need /= size;
            }
        }
        return limits;
    }

    /** After the motion: sets a walker's eye above the ground, or pushes a flier's out of the rock. */
    private stand(camera: Camera, seconds: number): void {
        const t = travel(camera);
        const here = this.rock(camera.eye);
        // Under an arch the floor can be far below. Lose the extra climb
        // as the nearest face turns from a slope to a wall or a ceiling.
        const sky = here ? Math.min(1, Math.max(0, dot(here.out, t.up) / STEEP)) : 1;
        this.openAbove = sky * sky * (3 - 2 * sky);
        this.nearest = here ? here.far : t.r > this.top ? t.r - this.top : this.nearest;
        const ground = this.ground(camera, t);
        if (!Number.isNaN(ground)) this.clearance = t.r - ground;
        else if (t.r > this.top) this.clearance = t.r - this.top;
        // A walker set down from on high waits up there while the landing looks round.
        if (camera.walking && !this.scout.spread) {
            if (Number.isNaN(ground)) return;
            // Smooth over small bumps when slow. When fast, never more than half a metre of way behind the ground.
            const off = this.stance - (camera.held.has('KeyC') ? KNEELING : EYE), pull = (this.sinking + KNEEL * off) * seconds;
            const fade = Math.exp(-KNEEL * seconds);
            this.stance += (off + pull) * fade - off;
            this.sinking = (this.sinking - KNEEL * pull) * fade;
            const high = this.stance + floorAt(t.level) - LEAST;
            if (camera.held.size) this.arrived = Infinity;
            const firm = Math.min(1, SOFT + (1 - SOFT) * this.arrived / FIRM);
            this.arrived += seconds;
            let lift = (high - this.clearance) * (this.known ? 1 - Math.exp(-seconds * (12 + 2 * t.level) * firm) : 1);
            lift = Math.max(lift, LEAST - this.clearance);
            this.known = true;
            for (let k = 0; k < 3; k++) camera.eye[k]! += t.up[k]! * lift;
            this.clearance += lift;
        } else if (here && here.far < LEAST) {
            // Ground that becomes finer may grow round the eye. Out the shortest way, gently if it only comes close.
            const push = (LEAST - here.far) * (here.far < 0 ? 1 : 0.3);
            for (let k = 0; k < 3; k++) camera.eye[k]! += here.out[k]! * push;
            this.nearest += push;
        }
    }

    /** Where the eye will be in `seconds`, and never in the ground. */
    private soon(t: Travel, seconds: number): Vec3 {
        const there = onward(t, Math.min(1.5, t.level / t.r), seconds);
        const rock = this.rock(there);
        const least = Math.min(1, Math.max(LEAST, this.nearest));
        if (rock) return rock.far < least ? along(there, 1, rock.out, least - rock.far) : there;
        const r = Math.hypot(...there);
        return r < this.top && t.r > this.top ? along(there, this.top / r, there, 0) : there;
    }
}
