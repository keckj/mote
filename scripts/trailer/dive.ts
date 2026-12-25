/** WHY: the tour cuts from one size to the next, and a cut hides what the engine does in between. This take
 * has none: from the Sun's own ground by the game's own flight to the valley, down to a leaf, and through
 * the lens to a facet of a beetle's eye. Then it draws back from the leaf and goes round the valley
 * (`scripts/trailer/tour.ts`), up through the clouds until the Earth is a globe. The takes of
 * `scripts/trailer/voyage.ts` go on from that globe.
 *
 * The game's Sun is 1.26 times as wide as its Earth, and 57 of its own radii away. Seen whole beside the
 * Earth it is a ball like another. So the take never shows it whole: it starts standing on it, where the
 * Earth is a speck low over the horizon (`film.over`), and the eye goes straight up off that ground while
 * the limb sinks out of a picture it never fitted in.
 *
 * The film flies from there to a point over the valley itself (`scripts/trailer/transfer.ts`): the pilot's
 * way swings round the Earth and rolls the picture half a turn, and the owner could not watch it. The
 * pilot is asked for the Earth only from straight over the valley, and brings the eye down. Its own pace
 * suits a player and not a film: it comes to rest 18 km up and leaves with a kick. So the film sets its
 * pace (`mote.haste`) frame by frame, so that the height falls by a steady share each second, slowly
 * changing, down to the ground. It works out where on its path the pilot is from the height alone, with
 * the path's own rules from `src/world/voyage.ts`; change them there and here together. It reports the
 * worst change of that share from one frame to the next: more than a hair means the two differ. The
 * flights of `voyage.ts` between other worlds keep the pilot's whole way, paced the same.
 *
 * The game goes from standing height into the lens by a jump too, and the leaf's plants come with it: the
 * gaze is lifted off that ground first, in the same slow look round that follows the landing. The film
 * carries the eye over that metre itself, which is the one move here that no hand can make: it lets the
 * lens set the eye as it always does and shows a pose part of the way there. The lens keeps its angles to
 * itself, so the film keeps count of them from the gains in `src/world/insects.ts`; change them there and
 * here together. It reports how far its count of the pitch strayed from the picture. The eye's wake is off
 * (`mote.wake(0)`): the way down scatters the flock, and the lens puts every bird back at once. The lens
 * also calls the flock to a new place, so the film hands it the flock it had.
 *
 * The lens keeps its angles to the beetle's body, and the beetle walks its round at 2 to 13 degrees a
 * second. With only the beetle in the picture nothing shows it. As the lens opens the leaf and the meadow
 * come in, and they went round at up to 36 degrees a second: the owner felt sick. So on the way out the
 * lens lets go of the beetle's heading and holds one way in the valley (`ROUTE.out`), the way the tour
 * then sets off, and the beetle walks on through a picture that stands still. */
import type { Take } from './takes.ts';
import { TOUR } from './tour.ts';
import type { Transfer } from './transfer.ts';

/** The pace of the flight. `leave` is the share of the pilot's own pace kept while the Sun falls behind, at
 * given seconds of the pilot's own clock: least while the gaze comes round from the Sun to the Earth, half a
 * turn in its first 1.65 s. Kept that low to the end, the pilot is never faster than `fall` asks, its line
 * ends at rest, and the descent starts with a kick 13,000 km up.
 * `fall` is the share of the height lost each second (as a natural log) at given heights in metres, and
 * `land` the same at given seconds of the last 18 km. It is least where the pilot hands over to the descent,
 * so that the eye's speed is the same on both sides of it. */
export const PACE = {
    leave: [[0, 0.38], [1.5, 0.38], [2.5, 0.55]],
    fall: [[18e3, 0.12], [3.2e4, 0.35], [1.2e5, 0.7], [1e6, 1], [1.5e8, 0.75], [3e9, 2]],
    land: [[0, 0.13], [1.5, 1.2], [5.6, 1.2], [6.9, 1.7]],
};
/** Seconds from the start of the crossing to the look round: the flight, and a short rest on the ground. */
const FLIGHT = 46.4;
/** Where the take starts on the Sun: the Earth so many radians over the horizon, a speck above a limb that
 * never fits in the picture. The game's Sun is hardly wider than its Earth, so only nearness can make it large. */
const LOW = 0.2;
/** The crossing from the Sun to a point over the valley, which the film flies itself (`transfer.ts`). The
 * photosphere's grain is thousands of kilometres wide, so the first metres go fast, and the limb is given
 * time. The eye goes over to the Earth's side between 7 and 20 s, and the pilot takes it 2.5 radii out. */
const SUNRISE: Transfer = {
    climb: [[2, 6], [100, 5], [1e4, 3], [1e5, 1.5], [2e5, 0.75], [3e6, 0.75], [1.1e7, 0.8]],
    fall: PACE.fall as [number, number][],
    steady: [3e7, 4e7], cross: [7, 20], gaze: [2, 13], lasts: 23.5, ends: 2.5,
};
/** The last of the way down is slower than the pilot's other landings: the gaze comes up from straight down
 * to the horizon with the height, a quarter turn, and at their pace it did so at 21 degrees a second. */
export const LANDING = { ...PACE, land: [[0, 0.13], [1.5, 0.85], [8.4, 0.85], [9.7, 1.3]] };
/** The wind's clock at the start of the take: the tour's climb then meets the gap in the clouds it was laid out
 * for. The tour starts 81 s into the take, at clock 128, and its climb comes 73.6 s later. */
const WIND = 47.3;

/** The way from standing height to the facet, in seconds from the moment the lens is asked for. */
const ROUTE = {
    /** The lens turns to face the way the eye already looks, then the eye goes down to it. The gaze goes down
     * 56 degrees on the way: in 3.8 s it did so at 31 degrees a second. */
    hold: 0.4, glide: 6.4,
    /** The height of the picture in body lengths: the lens at its widest, the whole beetle, its head, a facet.
     * The wheel starts before the eye is down, so the eye never comes to rest between the two. */
    wheel: [[3, 23], [9, 1.25], [9.9, 1.25], [14.4, 0.24], [15, 0.24], [20.5, 0.0125], [22.8, 0.0125], [30.4, 1.25]],
    /** The lens goes round to the eye's side over the whole way in. The beetle walks its circuit meanwhile, at 2 to
     * 13 degrees a second, and the lens is fixed to its heading: a turn made in 5.8 s on top of that swung the
     * leaf and the meadow behind it at 25 degrees a second. */
    turn: [1, 14.4], pan: [9.4, 13.6],
    /** After the facet the lens draws back to the whole beetle, and holds one way in the valley as it does
     * (`out`: radians round from the valley's own way ahead, and over the level). Brought back to where it
     * came in on a beetle that had walked half round its leaf, the meadow went round behind it at 36 degrees
     * a second. This way looks up the meadow past the beetle to the hares, where the tour goes next. */
    back: [23.4, 30.2], ends: 30.6, out: { yaw: 0.698, pitch: 0.3 },
    size: 20,
    body: { yaw: 0.87, pitch: 0.68, centre: [0, 0.098, 0], wanted: 1.25 },
    eye: { yaw: 1.09, pitch: 0.24, centre: [0.134, 0.175, 0.372] },
};

/** Runs in the page. Adds `film.pilot`, which paces the game's flight, `film.look`, a look round as a hand on
 * the mouse gives it, and `film.beetle`: the eye's way from where it stands to a facet of the beetle's eye. */
export function direct(): void {
    type V = [number, number, number];
    interface Eye {
        eye: V; fov: number; pitch: number; speed: number; bodyRadius: number; walking: boolean; held: Set<string>; turn(angle: number): void;
        look(from: V, to: V, keep?: boolean): void; aim(from: V, direction: V, keep?: boolean): void; view(): { ahead: V };
    }
    /** `lift` paces the pilot's own way off the ground: `climb` is the share of the height gained each second
     * at given heights, and `turn` the most of the pilot's own pace at given seconds of its clock. */
    interface Pace { leave: [number, number][]; fall: [number, number][]; land: [number, number][]; lift?: { climb: [number, number][]; turn: [number, number][] } }
    interface Route {
        hold: number; glide: number; wheel: [number, number][]; turn: [number, number]; pan: [number, number]; back: [number, number]; ends: number; out: { yaw: number; pitch: number }; size: number;
        body: { yaw: number; pitch: number; centre: V; wanted: number }; eye: { yaw: number; pitch: number; centre: V };
    }
    const page = window as unknown as {
        mote: {
            camera: Eye; go(name: string): void; haste(pace?: number): number; world(): string; destination(): string | null; wind(): number;
            renderer: { flock: unknown; neighbours: { system: { get(name: string): { centre: V; radius: number } } } };
        };
        film: Record<string, unknown>;
    };
    const add = (a: V, b: V, s = 1): V => [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]];
    const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const unit = (a: V): V => add([0, 0, 0], a, 1 / (Math.hypot(...a) || 1));
    const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
    const smooth = (x: number): number => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
    /** The same with no start in its speed's change either: for a turn that takes over from another. */
    const smoother = (x: number): number => { const t = clamp(x, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };
    const between = (a: V, b: V, f: number): V => {
        const angle = Math.acos(clamp(dot(a, b), -1, 1));
        if (angle < 1e-6) return b;
        return unit(add(add([0, 0, 0], a, Math.sin((1 - f) * angle)), b, Math.sin(f * angle)));
    };
    /** A value between keys, eased from each to the next. */
    const eased = (keys: [number, number][], x: number): number => {
        let before = keys[0]!, after = keys[keys.length - 1]!;
        for (const key of keys) {
            if (key[0] <= x) before = key;
            if (key[0] >= x) { after = key; break; }
        }
        const span = after[0] - before[0];
        return before[1] + (after[1] - before[1]) * (span > 0 ? smooth((x - before[0]) / span) : 0);
    };
    /** Where `smooth` gives y. */
    const unsmooth = (y: number): number => 0.5 - Math.sin(Math.asin(1 - 2 * clamp(y, 0, 1)) / 3);
    /** The pilot's line to a world from a place given from the middle of the world the eye is on: how far
     * the eye goes for the whole of it at a share `s` of the way, which way it sets out, and how high over
     * the world it flies to it is at `s`. The line ends 3.1 radii from the middle of that world, or sooner
     * when the two are close, and arches to one side by up to 42,000 km, as in `voyage.ts`. */
    const course = (from: V, to: string): { rate(s: number): number; first: V; high(s: number): number } => {
        const { system } = page.mote.renderer.neighbours, there = system.get(to);
        const back = add(add(system.get(page.mote.world()).centre, from), there.centre, -1), gap = Math.hypot(...back);
        const length = gap - Math.min(0.42 * gap, 3.1 * there.radius), arch = Math.min(0.28 * length, 42e6);
        const leg = (s: number): V => add(add([0, 0, 0], back, -length / gap), [0, 1, 0], Math.PI * arch * Math.cos(Math.PI * s));
        const high = (s: number): number => Math.hypot(...add(add([0, 0, 0], back, 1 - s * length / gap), [0, 1, 0], arch * Math.sin(Math.PI * s))) - there.radius;
        return { rate: s => Math.hypot(...leg(s)), first: unit(leg(0)), high };
    };
    /** Sets the pilot's bar to a world and presses its button. */
    page.film.depart = (to: string): void => {
        const list = document.querySelector<HTMLSelectElement>('#to-world')!;
        list.value = to;
        list.dispatchEvent(new Event('change'));
        document.querySelector<HTMLElement>('#depart')!.click();
    };
    /** Paces the pilot from its button to the ground of the world it flies to. The seconds of each part of
     * its path, the height where its line ends, the height where it hands over and the rate of the descent
     * are the pilot's. Its line starts from rest.
     * From the ground the pilot first lifts the eye to 2.4 radii, which it does in a second and a half. The
     * film reads the pilot's clock from the height and lets the height grow by a steady share each second.
     * The lift ends in a turn at one height, where only the pilot's clock can pace it: by then the ground
     * it left is behind the eye. */
    page.film.pilot = (pace: Pace, to = 'earth') => new Promise<void>(resolve => {
        const { mote } = page, { camera } = mote;
        const LIFT = 2.45, LINE = 4.25, APPROACH = 5.2, LOW = 18000, BEAT = 1 / 60;
        // Where the pilot's line starts: here, or 2.4 radii out towards the world it flies to.
        const { system } = mote.renderer.neighbours;
        const high0 = Math.hypot(...camera.eye), exit = 2.4 * camera.bodyRadius, ground = high0 - 2;
        const ahead = unit(add(system.get(to).centre, add(system.get(mote.world()).centre, camera.eye), -1));
        const lifts = pace.lift && high0 < exit ? pace.lift : null, span = Math.log(exit / high0);
        // Asked from high over the world it lands on, the pilot has no line: it comes straight down from here.
        const same = mote.world() === to;
        const way = course(lifts ? add([0, 0, 0], ahead, exit) : camera.eye, to), top = same ? high0 - camera.bodyRadius : way.high(1);
        const leave = (): number => eased(pace.leave, spent);
        const climb = (lifts?.climb ?? []).map(([high, share]): [number, number] => [Math.log(high), share]);
        // The pace the lift asks for: the lesser of what the height wants and what the clock allows.
        const rising = (): number => {
            const far = Math.hypot(...camera.eye), f = Math.log(far / high0) / span;
            if (f < 0.9) lifted = LIFT * unsmooth(f) / 1.35;
            // The eye leaves the ground from rest: the share comes in over the first second.
            const h = Math.max(2, far - ground), k = eased(climb, Math.log(h)) * smooth(risen++ * BEAT);
            const g = Math.log((ground + h * Math.exp(k * BEAT)) / high0) / span;
            return Math.min(g < 1 ? (LIFT * unsmooth(g) / 1.35 - lifted) / BEAT : 16, eased(lifts!.turn, lifted));
        };
        // Where on the line the eye is so high over the world it flies to, between two shares of the way.
        const share_at = (high: number, lo: number, hi: number): number => {
            for (let i = 0; i < 44; i++) { const mid = (lo + hi) / 2; if (way.high(mid) > high) lo = mid; else hi = mid; }
            return (lo + hi) / 2;
        };
        let risen = 0;
        let lifted = lifts ? 0 : LIFT, spent = same ? LINE : 0;
        const fall = pace.fall.map(([high, share]): [number, number] => [Math.log(high), share]);
        const began = performance.now();
        // Seconds of its own the pilot has flown on its line, and the same for the descent.
        // Straight down, the first step is as long as the last one before it: the eye is already moving.
        const step0 = (): number => unsmooth(eased(fall, Math.log(top)) * BEAT / Math.log(top / LOW)) * APPROACH / BEAT;
        let sunk = 0, moved = 0, set = lifts ? clamp(rising(), 0.004, 16) : same ? clamp(step0(), 0.004, 16) : leave();
        let before = Infinity, down = false, paced = false, falling = false;
        let share: number | null = null, worst = 0, where = 0, still = 0;
        mote.haste(set);
        const tick = (): void => {
            if (!mote.destination()) {
                if (!camera.walking) { requestAnimationFrame(tick); return; }
                mote.haste(1);
                page.film.flown = `the flight took ${((performance.now() - began) / 1000).toFixed(2)} s; the share of the height lost each second changed by at most `
                    + `${worst.toFixed(3)} in a frame (${(where / 1000).toFixed(1)} km up); the eye stood still for ${still} frames on the way`;
                resolve();
                return;
            }
            if (lifted < LIFT) lifted += BEAT * set;
            else spent += BEAT * set;
            let wanted = leave();
            // The height over the world the eye flies to: measured once the eye is in that world, and read off
            // the pilot's line before. So the pace can pass to the height wherever it is due, and not only
            // at the change of worlds, where it halved the speed in a frame on the way to Mars.
            const there = mote.world() === to;
            const high = there ? Math.hypot(...camera.eye) - camera.bodyRadius : way.high(smooth(spent / LINE));
            if (lifted < LIFT) wanted = rising();
            else if (there || spent < LINE) {
                const depth = Math.log(top / LOW);
                if (there && before < Infinity && high > 3000) {
                    const now = Math.log(before / high) / BEAT;
                    if (high === before) still++;
                    if (share !== null && Math.abs(now - share) > worst) { worst = Math.abs(now - share); where = high; }
                    share = now;
                }
                const part = (h: number): number => unsmooth(Math.log(top / h) / depth);
                if (down) {
                    // The hand-over itself shifts the eye by a hair: only a real step starts the descent's clock.
                    falling ||= before - high > 0.5;
                    if (falling) { sunk += BEAT * set; moved += BEAT; }
                    const k = eased(pace.land, moved);
                    wanted = 1;
                    for (let i = 0; i < 5; i++) wanted = k / (2.25 * (1 - 0.88 * Math.exp(-3.5 * (sunk + BEAT * wanted))));
                } else if (there && high <= LOW + 0.01) {
                    // The descent's first step: its clock starts here, and counts that step before it moves.
                    down = true;
                    wanted = 1;
                    for (let i = 0; i < 5; i++) wanted = eased(pace.land, 0) / (2.25 * (1 - 0.88 * Math.exp(-3.5 * BEAT * wanted)));
                } else {
                    const next = high * Math.exp(-eased(fall, Math.log(high)) * BEAT);
                    if (!there || high > top) {
                        // In its world the pilot's clock is read from the height, a little either side of the film's count of it.
                        const about = smooth(spent / LINE), s = there ? share_at(high, Math.max(0, about - 0.04), Math.min(1, about + 0.04)) : about, u = unsmooth(s);
                        if (there) spent = LINE * u;
                        const needs = next > top ? (unsmooth(share_at(next, s, 1)) - u) * LINE : (1 - u) * LINE + part(next) * APPROACH;
                        // The pilot's own pace until it is too fast, and never again: its line ends at rest.
                        paced ||= needs / BEAT < leave();
                        wanted = paced ? needs / BEAT : leave();
                    } else {
                        // The last few steps of the line share what is left of it evenly, and the very last
                        // asks for more than its part: the game's frame is not always as long as this one's,
                        // and a step a hair short left the eye still for a frame before the descent.
                        const step = high - next, left = high - LOW, steps = Math.max(1, Math.round(left / step));
                        const aim = left > 4.5 * step ? next : steps > 1 ? high - left / steps : LOW;
                        wanted = (aim > LOW ? (part(aim) - part(high)) * APPROACH : (1 - part(high)) * APPROACH * 1.3 + 1e-6) / BEAT;
                    }
                }
                if (there) before = high;
            }
            set = mote.haste(clamp(wanted, 0.004, 16));
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
    /** Turns and lifts the gaze as a hand on the mouse does, by so many radians over so many seconds. */
    page.film.look = (turn: number, lift: number, seconds: number) => new Promise<void>(resolve => {
        const { camera } = page.mote, began = performance.now();
        let done = 0;
        const tick = (now: number): void => {
            const f = smooth((now - began) / 1000 / seconds);
            camera.turn(turn * (f - done));
            camera.pitch += lift * (f - done);
            done = f;
            if (f < 1) requestAnimationFrame(tick);
            else resolve();
        };
        requestAnimationFrame(tick);
    });
    page.film.beetle = (route: Route) => new Promise<void>(resolve => {
        const { camera } = page.mote;
        const view = document.querySelector<HTMLCanvasElement>('#view')!;
        const tall = view.clientHeight;
        const eye0: V = [...camera.eye], gaze0 = camera.view().ahead, fov0 = camera.fov, up = unit(eye0);
        const began = performance.now();
        const way = (): number => ((performance.now() - began) / 1000 - route.hold) / route.glide;
        const plain = camera.look;
        // What the lens asked for last, whatever the film showed of it.
        let from: V = eye0, to: V = add(eye0, gaze0), asked = fov0, shown = fov0;
        camera.look = (a, b, keep) => {
            from = a;
            to = b;
            const f = way();
            if (f >= 1) plain.call(camera, a, b, keep);
            // The gaze goes down ahead of the eye, so the leaf is in the picture before it is near.
            else camera.aim(add(eye0, add(a, eye0, -1), smooth(f)), between(gaze0, unit(add(b, a, -1)), smooth(1.25 * f)), keep);
        };
        Object.defineProperty(camera, 'fov', {
            configurable: true, enumerable: true, get: () => shown,
            set: (v: number) => { asked = v; shown = fov0 + (v - fov0) * smooth(way()); },
        });
        page.film.away = true;
        // The lens calls the flock anew, before its own gaze, and the birds in the sky would jump: they stay where they fly.
        const birds = page.mote.renderer.flock;
        page.mote.go('beetle');
        page.mote.renderer.flock = birds;
        const { body } = route;
        let yaw = body.yaw, pitch = body.pitch, wanted = body.wanted;
        const centre: V = [...body.centre];
        const roll = (logs: number): void => {
            const step = clamp(logs, -0.45, 0.45);
            view.dispatchEvent(new WheelEvent('wheel', { deltaY: step / 0.002, bubbles: true, cancelable: true }));
            wanted = clamp(wanted * Math.exp(step), 0.0125, 23);
        };
        // A drag, with the film's count of what the lens made of it. A mouse gives whole pixels, and a lens
        // steered in whole pixels turns in steps: the event is given its parts of a pixel after it is made,
        // since its maker rounds them off.
        const drag = (dx: number, dy: number, pan: boolean, span: number): void => {
            if (Math.abs(dx) + Math.abs(dy) < 1e-9) return;
            const moved = new PointerEvent('pointermove', { buttons: pan ? 2 : 1, bubbles: true });
            Object.defineProperty(moved, 'movementX', { value: dx * tall });
            Object.defineProperty(moved, 'movementY', { value: dy * tall });
            view.dispatchEvent(moved);
            if (!pan) {
                yaw -= 4.5 * dx;
                pitch = clamp(pitch + 3.2 * dy, 0.105, 1.56);
                return;
            }
            const u = Math.sin(yaw), v = Math.cos(yaw), p = Math.sin(pitch), scale = span / route.size;
            centre[0] = clamp(centre[0] + scale * (-dx * v - dy * p * u), -0.8, 0.8);
            centre[1] = clamp(centre[1] + scale * dy * Math.cos(pitch), 0, 0.65);
            centre[2] = clamp(centre[2] + scale * (dx * u - dy * p * v), -0.9, 1);
        };
        for (let i = 0; i < 8; i++) roll(1);
        const level = (v: V): V => add(v, up, -dot(v, up));
        const rate = (keys: [number, number][], t: number): number => Math.exp(eased(keys.map(([at, span]): [number, number] => [at, Math.log(span)]), t));
        let gain = 1, last: number | null = null, faced: number | null = null, strayed = 0;
        let before: number | null = null, rest: number | null = null;
        const heading = page.film.heading as (name: string, wind: number) => number;
        const tick = (now: number): void => {
            const t = (now - began) / 1000;
            const back = add(from, to, -1), far = Math.hypot(...back);
            const span = 2000 * far * Math.tan(asked / 2);
            if (t > 0.1) strayed = Math.max(strayed, Math.abs(Math.asin(clamp(dot(back, up) / far, -1, 1)) - pitch));
            if (t < route.hold) {
                // Which way a drag turns the lens in the world is found by trying one.
                const lens = level(add(to, from, -1)), wish = level(add(to, eye0, -1));
                const off = Math.atan2(dot(cross(lens, wish), up), dot(lens, wish));
                if (last !== null && Math.abs(off) > Math.abs(last) + 1e-4) gain = -gain;
                last = off;
                drag(gain * off / 4.5, 0, false, span);
            } else {
                faced ??= yaw;
                page.film.away = way() < 1;
                const goal = route.eye.yaw + 2 * Math.PI * Math.round((faced - route.eye.yaw) / (2 * Math.PI));
                const home = 1 - smooth((t - route.back[0]) / (route.back[1] - route.back[0]));
                const turned = smooth((t - route.turn[0]) / (route.turn[1] - route.turn[0]));
                // On the way out the lens lets go of the beetle's heading and holds one way in the valley: the
                // beetle walks on across a picture that stands still. The game follows with the wind of the
                // next frame, so that is the heading taken off.
                const out = smoother((t - route.back[0]) / (route.back[1] - route.back[0]));
                const wind = page.mote.wind(), locked = faced + (goal - faced) * turned;
                const fixed = route.out.yaw - Math.PI - heading('beetle', 2 * wind - (before ?? wind));
                before = wind;
                rest = fixed + 2 * Math.PI * Math.round(((rest ?? locked) - fixed) / (2 * Math.PI));
                const low = body.pitch + (route.eye.pitch - body.pitch) * turned;
                drag(-(locked + (rest - locked) * out - yaw) / 4.5, (low + (route.out.pitch - low) * out - pitch) / 3.2, false, span);
                const moved = home * smooth((t - route.pan[0]) / (route.pan[1] - route.pan[0]));
                const left = add(add(body.centre, add(route.eye.centre, body.centre, -1), moved), centre, -1);
                const u = Math.sin(yaw), v = Math.cos(yaw), p = Math.sin(pitch), scale = span / route.size;
                drag(dot(left, [-v, 0, u]) / scale, dot(left, [-p * u, Math.cos(pitch), -p * v]) / scale, true, span);
                const logs = Math.log(rate(route.wheel, t) / wanted);
                if (Math.abs(logs) > 1e-5) roll(logs);
            }
            if (t < route.ends) { requestAnimationFrame(tick); return; }
            delete (camera as { look?: unknown }).look;
            Object.defineProperty(camera, 'fov', { configurable: true, enumerable: true, writable: true, value: asked });
            page.film.report = `${page.film.crossed}; ${page.film.flown}; the film's count of the lens strayed ${strayed.toFixed(4)} rad from the picture`;
            resolve();
        };
        requestAnimationFrame(tick);
    });
}

/** One take, start to end: on the Sun with the Earth low over its horizon, the pilot's button for Earth, from
 * the landing on to the leaf and the facet, and the tour of the valley after it. The wind's clock is set so
 * that the tour meets the clouds it was laid out for, and the take says what it was there. The lens is asked for a fixed time
 * after the button, so the cut can be fixed too. The cut ends a third of a second after the globe has come
 * to rest: the next take starts on the same picture, and a longer rest reads as a stop. */
export const DIVE: Take = {
    name: 'sun-to-facet',
    setup: `film.heading = (await import(location.origin + '/src/world/insects.ts')).heading; mote.time(15.5); mote.wake(0); mote.flyTo('sun'); await film.wait(2); await film.until(() => !mote.destination(), 40); await film.wait(2);
        film.over(${LOW}); await film.wait(7); mote.wind(${WIND}); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyY' }));`,
    seconds: 172, cut: [0.3, 168.15],
    acts: [[`(async () => { const left = performance.now();
        await film.transfer(${JSON.stringify(SUNRISE)}); mote.flyTo('earth');
        await film.pilot(${JSON.stringify(LANDING)});
        await film.until(() => performance.now() - left > ${FLIGHT * 1000}, 20); await film.look(0.3, 0.3, 2.8);
        await film.beetle(${JSON.stringify(ROUTE)});
        film.report += '; the tour started ' + ((performance.now() - left) / 1000 + 1.2).toFixed(2) + ' s into the take with the wind at ' + mote.wind().toFixed(1);
        await film.tour(${JSON.stringify(TOUR)}); })()`, 1.2]],
};

/** The flight alone, for laying it out: not part of the film. */
export const TRIAL: Take = {
    ...DIVE, name: 'sun-trial', seconds: 52, cut: [0.3, 51],
    acts: [[`(async () => { await film.transfer(${JSON.stringify(SUNRISE)}); mote.flyTo('earth');
        await film.pilot(${JSON.stringify(LANDING)}); film.report = film.crossed + '; ' + film.flown; })()`, 1.2]],
};
