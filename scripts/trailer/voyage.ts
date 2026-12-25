/** WHY: the first take goes from the Sun down to a facet of a beetle's eye and back up until the Earth is a
 * globe (`dive.ts`, `tour.ts`). The owner asked that the rest set the small against the large the same way,
 * with no menu laid over the picture and no stop between places. So these two takes go on from that globe,
 * each one move:
 *
 * `moon-and-mars`: the pilot flies to the Moon. The visitor kneels (key C) and looks at the pebbles through
 * a drawn-in lens, then lifts the gaze to the Earth over the horizon. The pilot flies on to the ice cap of
 * Mars and the eye glides over it.
 *
 * `saturn-and-home`: the map of the system, once. A hand turns it, goes to Saturn and to Enceladus, and
 * lands there with the map's own button. The visitor kneels on the ice, rises over it and looks at Saturn.
 * The owner asked that the film then come back from Saturn to the Earth and end on a sunset: the eye flies
 * home across the system, the pilot sets it down in the valley late in the afternoon, and the day runs on
 * until the Sun is down.
 *
 * The rows of the Tab menu are still what starts a flight to a region (`film.choose`), but the menu is never
 * opened: the owner found it old in the picture. */
import type { Take } from './takes.ts';
import { LANDING, PACE } from './dive.ts';
import type { Transfer } from './transfer.ts';
import { LEFT, TOUR } from './tour.ts';

/** Seconds into the tour at which the first of these takes joins it: the globe, with the climb at its end. */
const OVER = 86;
/** The wind's clock then, so that the clouds below are the ones the tour left. */
const CLOCK = 214;
/** The pace of the two flights, as in `dive.ts`. The Moon is near: the pilot leaves slowly and is soon there.
 * Off Mars' neighbour the lift is quicker than off the Sun, whose ground the film lingers on. */
const TO_MOON = { ...PACE, leave: [[0, 0.3], [1.6, 0.3], [3, 1.6]] };
const TO_MARS = {
    ...PACE,
    lift: { climb: [[2, 2.4], [1e3, 2], [1e5, 1.5], [2.4e6, 1.1]], turn: [[0, 0.42], [2.45, 0.42]] },
    leave: [[0, 0.32], [1.5, 0.38], [2.5, 0.55]],
};
/** A glide: seconds, the wheel speed at its most (m/s), seconds to come to it, the turn over the whole of it
 * and the most the gaze is lifted, both radians. */
interface Glide { seconds: number; speed: number; ease: number; turn: number; lift: number }
const OVER_ICE: Glide = { seconds: 11, speed: 420, ease: 4, turn: 0.45, lift: 0.12 };
/** A value at given seconds. */
type Track = [number, number][];
/** A look at the ground from kneeling height. C is held between the two seconds of `kneel`. `lens` is the
 * share of the view's angle kept, `pitch` and `yaw` are radians from the gaze the move began with.
 * With `to`, the move ends on that body in the sky, wherever the landing left it: the last value of `pitch`
 * and of `yaw` then counts from its middle, and the last of `lens` is the share of the picture's height
 * its disc takes. With `rise`, the eye takes off at `from` seconds and climbs with Space held to the end:
 * its height grows by `rate` a second, a rate that comes in over `ease` seconds. */
interface Stoop { seconds: number; kneel: [number, number]; lens: Track; pitch: Track; yaw: Track; to?: string; rise?: { from: number; rate: number; ease: number } }
/** On the Moon: down to the pebbles, along them, and up to the Earth while the lens opens again. */
const REGOLITH: Stoop = {
    seconds: 16, kneel: [0, 13],
    lens: [[0, 1], [4.5, 0.3], [9, 0.3], [16, 1]],
    pitch: [[0, 0], [4.5, -0.8], [9, -0.68], [13, 0.18], [16, 0.26]],
    yaw: [[0, 0], [9, 0.22], [16, 0]],
};
/** On Enceladus: down to the pebbles, then straight up from them, looking down until they are a plain, and
 * round to Saturn, which the map's landing leaves anywhere in the sky. The landing place changes from one
 * flight to the next, and from the ground a slope or a boulder hid Saturn twice in three: from above none can. */
const ICE: Stoop = {
    seconds: 30, kneel: [0, 9], to: 'saturn', rise: { from: 9, rate: 0.48, ease: 3 },
    lens: [[0, 1], [4.5, 0.3], [9, 0.3], [14.5, 1], [19.5, 1], [25.5, 0.15], [30, 0.15]],
    pitch: [[0, 0], [4.5, -0.75], [9, -0.6], [14.5, -0.8], [22.5, -0.12], [30, -0.12]],
    // Saturn may stand behind the eye: half a turn in 8 s went at 34 degrees a second. In 12.5 s, and done
    // before the lens has closed far, it stays under 23.
    yaw: [[0, 0], [9, -0.2], [10, -0.2], [22.5, 0], [30, 0]],
};
/** The hand on the map: seconds, pixels dragged round and over, and the wheel back in natural logs. */
const CHART = { seconds: 7, round: 260, over: 45, back: 0.1 };
const DAY = 15.5;

const AWAY: Take = {
    name: 'moon-and-mars',
    setup: `mote.time(${DAY}); mote.wake(0); film.tour(${JSON.stringify(TOUR)}, ${OVER}, ${JSON.stringify(LEFT)}); await film.wait(7);
        mote.wind(${CLOCK}); window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyY' }));`,
    seconds: 106, cut: [0.3, 104.6],
    acts: [[`(async () => { const began = performance.now(), at = () => ((performance.now() - began) / 1000).toFixed(1);
        await film.wait(0.7);
        film.depart('moon'); await film.pilot(${JSON.stringify(TO_MOON)}, 'moon'); film.report = 'moon at ' + at() + ' s, ' + film.flown;
        await film.wait(0.8); await film.stoop(${JSON.stringify(REGOLITH)}); await film.wait(0.6);
        film.report += ' | left the Moon at ' + at() + ' s';
        film.chose = film.choose('Mars ice cap'); await film.pilot(${JSON.stringify(TO_MARS)}, 'mars');
        film.report += ' | ' + film.chose + ' at ' + at() + ' s, ' + film.flown;
        await film.wait(0.2); await film.look(0.7, 0.05, 4.5); await film.wait(0.4);
        await film.cruise(${JSON.stringify(OVER_ICE)}); film.report += ' | the glide ended at ' + at() + ' s'; })()`, 0.6]],
};

/** The hour the film comes home at: the Sun 17 degrees over the valley, an hour and a half before it sets. The
 * game keeps the Sun of the moment the map opens and gives it back to the Earth when the eye returns. */
const ARRIVAL = 16.6;
/** The chart's clock when the map opens. Landing from the map lays the worlds out as the chart has them, and
 * on the way home the game turns all of them about the Earth, in one frame, until its Sun is the one it kept:
 * every other world jumps across the sky. With the chart's Earth already where that Sun puts it, nothing is
 * left to turn. The map runs 25.9 s of its clock before the landing, and `film.square` takes off the rest. Of
 * the times that suit, one a year of the chart (233 s), this one has Saturn a quarter of the way round the Sun
 * from the Earth: the way home sees the Earth more than half lit and passes the Sun 20 degrees to one side. */
const EPOCH = 549.48;
/** The way home from over the ice, flown by the film as the first crossing is (`transfer.ts`): the eye is
 * already climbing, at the pace the move on the ice left it, and its lens is drawn in on Saturn. The lens
 * opens, and the picture goes over once to the Earth and the way the valley lies, wherever the landing
 * left them in the sky. The line the eye comes in on goes round the Earth only from 14 s, when Enceladus
 * is a dot: the eye then moves sideways at the scale of the way between the planets, and from 2 s the ice
 * below rose through half the picture in a fifth of a second. */
const RETURN: Transfer = {
    climb: [[1e3, 0.48], [1e5, 0.75], [3e6, 0.75], [1.1e7, 0.8]],
    fall: PACE.fall as [number, number][],
    steady: [3e7, 4e7], cross: [9, 31], gaze: [3.5, 22], turn: { picture: [2, 31], way: [14, 28] }, lasts: 35, ends: 2.5,
    widen: [0, 6.5], moving: true,
};
/** The day runs on until the Sun is down, and the gaze goes to where it sets. */
interface Sunset { seconds: number; hour: number; ease: number; beside: number; lift: number; look: [number, number] }
const SUNSET: Sunset = { seconds: 34, hour: 18.45, ease: 6, beside: 0.2, lift: 0.06, look: [1, 15] };

const MAP: Take = {
    name: 'saturn-and-home', join: 0.5, last: true,
    setup: `mote.time(${ARRIVAL}); { const s = mote.sun(); mote.sun(s[0], 0, s[2]); } film.kept = [...mote.sun()]; mote.wake(0);
        mote.epoch(${EPOCH}); mote.go('solar'); await film.wait(4); film.grab();`,
    seconds: 158, cut: [0.3, 156],
    acts: [[`(async () => { const began = performance.now(), at = () => ((performance.now() - began) / 1000).toFixed(1);
        await film.chart(${JSON.stringify(CHART)}); await film.wait(0.3);
        mote.orbit('saturn'); await film.wait(8);
        mote.orbit('enceladus'); await film.wait(6); film.report = 'left the map at ' + at() + ' s, its clock at ' + mote.epoch().toFixed(2);
        document.querySelector('#land').click();
        await film.until(() => mote.camera.walking && Math.abs(mote.walker.clearance - 1.7) < 0.2, 60); film.report += ' | on the ice at ' + at() + ' s, ' + film.square();
        await film.wait(1.2); film.report += ' | ' + await film.stoop(${JSON.stringify(ICE)}) + ' at ' + at() + ' s, ' + film.bearing();
        await film.transfer(${JSON.stringify(RETURN)}); film.report += ' | ' + film.crossed + ' at ' + at() + ' s';
        mote.flyTo('earth'); await film.pilot(${JSON.stringify(LANDING)}); film.report += ' | ' + film.flown + ', home at ' + at() + ' s';
        await film.wait(1.5); film.report += ' | ' + await film.sunset(${JSON.stringify(SUNSET)}) + ' at ' + at() + ' s'; })()`, 0.5]],
};

export const VOYAGE: Take[] = [AWAY, MAP];

/** The sunset alone, from the view the pilot's landing leaves, for laying it out: not part of the film. */
export const EVENING: Take = {
    name: 'sunset-trial',
    setup: `mote.time(${ARRIVAL}); { const s = mote.sun(); mote.sun(s[0], 0, s[2]); } mote.wake(0); await film.wait(8);`,
    seconds: 38, cut: [0.3, 37],
    acts: [[`(async () => { await film.wait(1.5); film.report = await film.sunset(${JSON.stringify(SUNSET)}); })()`, 0.5]],
};

export function abroad(): void {
    type V = [number, number, number];
    interface Eye { held: Set<string>; speed: number; pitch: number; fov: number; walking: boolean; eye: V; heading: V; up: V; turn(angle: number): void; view(): { ahead: V } }
    const page = window as unknown as {
        mote: {
            camera: Eye; world(): string; walker: { clearance: number; high: number }; time(hours?: number): number; sun(x?: number, y?: number, z?: number): V;
            renderer: { neighbours: { system: { get(name: string): { centre: V; radius: number; light: V } } } };
        };
        film: Record<string, unknown> & { wait(seconds: number): Promise<void> };
    };
    const tick = (): Promise<number> => new Promise(resolve => requestAnimationFrame(resolve));
    const smooth = (x: number): number => { const f = Math.min(1, Math.max(0, x)); return f * f * (3 - 2 * f); };
    /** A curve through a track that never turns back between two of its values and rests only where the
     * track does. Plain easing from value to value stops at each, and the owner sees every stop. */
    const through = (keys: Track, t: number): number => {
        const n = keys.length - 1;
        if (t <= keys[0]![0]) return keys[0]![1];
        if (t >= keys[n]![0]) return keys[n]![1];
        let i = 0;
        while (t > keys[i + 1]![0]) i++;
        const rise = (k: number): number => (keys[k + 1]![1] - keys[k]![1]) / (keys[k + 1]![0] - keys[k]![0]);
        const slope = (k: number): number => {
            if (k <= 0 || k >= n) return 0;
            const a = rise(k - 1), b = rise(k);
            return a * b <= 0 ? 0 : 2 * a * b / (a + b);
        };
        const [t0, v0] = keys[i]!, [t1, v1] = keys[i + 1]!, h = t1 - t0, s = (t - t0) / h;
        return v0 * (2 * s ** 3 - 3 * s * s + 1) + h * slope(i) * (s ** 3 - 2 * s * s + s) + v1 * (3 * s * s - 2 * s ** 3) + h * slope(i + 1) * (s ** 3 - s * s);
    };
    const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const degrees = (radians: number): string => (radians * 180 / Math.PI).toFixed(3);
    /** A direction turned about the pole, the way the Sun goes round in a day. */
    const round = (v: V, angle: number): V => [Math.cos(angle) * v[0] - Math.sin(angle) * v[2], v[1], Math.sin(angle) * v[0] + Math.cos(angle) * v[2]];
    const bearing = (v: V): number => Math.atan2(v[2], v[0]);
    /** On another world: turns the whole system about the Earth, by the little the chart's clock left, until
     * the Earth's light is the Sun the game kept when the map opened (`film.kept`). The game then has nothing
     * to turn when the eye comes back to the Earth. Here it moves the Sun and the planets in the sky by that
     * little, in one frame: keep it under a twentieth of a degree with `EPOCH`. */
    page.film.square = (): string => {
        const { mote } = page, { system } = mote.renderer.neighbours, kept = page.film.kept as V;
        const off = bearing(kept) - bearing(system.get('earth').light);
        const by = Math.atan2(Math.sin(off), Math.cos(off));
        mote.sun(...round(system.get(mote.world()).light, by));
        const left = Math.acos(Math.min(1, dot(system.get('earth').light, kept)));
        return `the system turned ${degrees(by)} degrees to the hour kept and is ${degrees(left)} from it`;
    };
    /** How far round the gaze has to go from where it looks to another world, for the report. */
    page.film.bearing = (to = 'earth'): string => {
        const { mote } = page, { system } = mote.renderer.neighbours, here = system.get(mote.world());
        const away = system.get(to).centre.map((v, k) => v - here.centre[k]! - mote.camera.eye[k]!) as V;
        return `${to} ${degrees(Math.acos(dot(away, mote.camera.view().ahead) / Math.hypot(...away)))} degrees from the gaze`;
    };
    /** The day runs on to an hour at a pace that comes in and goes out over `ease` seconds, as a hand on the
     * panel's clock would give it, while the gaze goes round to where the Sun will stand at that hour, less
     * `beside`: the Sun goes down off the middle of the picture. */
    page.film.sunset = async (plan: Sunset): Promise<string> => {
        const { mote } = page, { camera } = mote, from = mote.time(), began = await tick();
        const low = round(mote.sun(), (plan.hour - from) * Math.PI / 12), h = camera.heading, u = camera.up;
        const side: V = [h[1] * u[2] - h[2] * u[1], h[2] * u[0] - h[0] * u[2], h[0] * u[1] - h[1] * u[0]];
        const there = Math.atan2(dot(low, side), dot(low, h)), turn = Math.sign(there) * Math.max(0, Math.abs(there) - plan.beside);
        // The share of the hours gone by: the pace is a ramp up, a level and a ramp down.
        const e = plan.ease / plan.seconds, ramp = (x: number): number => e * (x ** 3 - x ** 4 / 2);
        const gone = (x: number): number => (x < e ? ramp(x / e) : x > 1 - e ? 1 - e - ramp((1 - x) / e) : x - e / 2) / (1 - e);
        for (let t = 0, done = 0; t < plan.seconds;) {
            t = Math.min(plan.seconds, (await tick() - began) / 1000);
            mote.time(from + (plan.hour - from) * gone(t / plan.seconds));
            const f = smooth((t - plan.look[0]) / (plan.look[1] - plan.look[0]));
            camera.turn(turn * (f - done));
            camera.pitch += plan.lift * (f - done);
            done = f;
        }
        return `the day ran from ${from.toFixed(2)} to ${mote.time().toFixed(2)} h; the Sun went down ${degrees(there)} degrees round from the gaze, which turned ${degrees(turn)}`;
    };
    /** Kneels to the pebbles as a visitor does (C held), with the lens drawn in, and looks up again. */
    page.film.stoop = async (s: Stoop): Promise<string> => {
        const { camera } = page.mote, wide = camera.fov, level = camera.pitch, began = await tick();
        /** The track with `by` added to the knots that hold its last value: where the move rests at its end. */
        const last = (track: Track, by: number): Track => {
            let rest = track.length - 1;
            while (rest > 0 && track[rest - 1]![1] === track[rest]![1]) rest--;
            return track.map(([at, v], k): [number, number] => [at, k >= rest ? v + by : v]);
        };
        /** Where the body stands now: radians over the level, radians round from the heading, and its width. */
        const aim = (to: string): { high: number; round: number; wide: number } => {
            const { system } = page.mote.renderer.neighbours, there = system.get(to), here = system.get(page.mote.world());
            const away = there.centre.map((v, k) => v - here.centre[k]! - camera.eye[k]!) as V, far = Math.hypot(...away);
            const side: V = [camera.heading[1] * camera.up[2] - camera.heading[2] * camera.up[1], camera.heading[2] * camera.up[0] - camera.heading[0] * camera.up[2], camera.heading[0] * camera.up[1] - camera.heading[1] * camera.up[0]];
            return { high: Math.asin(dot(away, camera.up) / far), round: Math.atan2(dot(away, side), dot(away, camera.heading)), wide: 2 * Math.asin(there.radius / far) };
        };
        const first = s.to ? aim(s.to) : null, share = first ? Math.min(1, first.wide / s.lens.at(-1)![1] / wide) : 1, { walker } = page.mote;
        const lens = (first ? last(s.lens, share - s.lens.at(-1)![1]) : s.lens).map(([at, kept]): [number, number] => [at, Math.log(kept)]);
        const usual = camera.speed;
        for (let t = 0, turned = 0, low = 0; t < s.seconds;) {
            t = Math.min(s.seconds, (await tick() - began) / 1000);
            if (t >= s.kneel[0] && t < s.kneel[1]) camera.held.add('KeyC');
            else camera.held.delete('KeyC');
            if (s.rise && t >= s.rise.from) {
                const height = (): number => Number.isFinite(walker.clearance) ? walker.clearance : walker.high;
                if (camera.walking) {
                    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF' }));
                    low = Math.max(0.3, height());
                }
                camera.held.add('Space');
                // Held, Space climbs faster the higher the eye is (`hurry` in walker.ts), and a wheel set once
                // ends anywhere between a hill and an orbit. So the wheel is set in every frame, to the speed
                // that keeps the eye on one curve: the game's own sum, solved for the wheel.
                const { rate, ease } = s.rise, past = t - s.rise.from, x = Math.min(1, past / ease);
                const want = low * Math.exp(rate * (past < ease ? ease * (x ** 3 - x ** 4 / 2) : past - ease / 2));
                const high = height(), climb = Math.max(0, high - 3), air = Math.max(0, high - 450);
                const given = (speed: number): number => {
                    const wheel = (speed / 40) ** 0.25;
                    return speed + Math.max(1.35 * Math.max(1, wheel) * air * air / (air + 900), 2.3 * wheel * climb * climb / (climb + 8));
                };
                const asked = Math.max(0, want * rate * smooth(x) + 2 * (want - high));
                let least = Math.log(1e-3), most = Math.log(1e5);
                for (let k = 0; k < 30; k++) { const mid = (least + most) / 2; if (given(Math.exp(mid)) < asked) least = mid; else most = mid; }
                camera.speed = Math.exp(least);
            }
            camera.fov = wide * Math.exp(through(lens, t));
            // The end is aimed again in every frame: the landing may still turn the eye as the move begins,
            // and a gaze worked out once ended a hand's width under Saturn, on a slope.
            const now = s.to ? aim(s.to) : null;
            const yaw = through(now ? last(s.yaw, turned + now.round) : s.yaw, t);
            camera.pitch = level + through(now ? last(s.pitch, now.high - level) : s.pitch, t);
            camera.turn(yaw - turned);
            turned = yaw;
        }
        const up = s.rise ? `, ${(Number.isFinite(walker.clearance) ? walker.clearance : walker.high).toFixed(0)} m up` : '';
        camera.held.delete('Space');
        if (s.rise) camera.speed = usual;
        if (!s.to || !first) return 'looked up' + up;
        const end = aim(s.to);
        return `${s.to} ${first.high.toFixed(2)} rad up and ${first.round.toFixed(2)} rad round, ${first.wide.toFixed(3)} rad wide, lens ${share.toFixed(2)}; `
            + `the gaze ended ${(camera.pitch - end.high).toFixed(3)} rad over it and ${end.round.toFixed(3)} rad beside it, pitch ${level.toFixed(2)} at first` + up;
    };
    /** Clicks the row of the menu that starts with these words, as a visitor does. Says which row that was. */
    page.film.choose = (row: string): string => {
        const found = [...document.querySelectorAll<HTMLButtonElement>('#destinations button')]
            .find(button => (button.textContent ?? '').trim().replace(/\s+/g, ' ').startsWith(row));
        found?.click();
        return found?.textContent?.trim().replace(/\s+/g, ' ') ?? 'no row';
    };
    /** Takes off (key F) and flies ahead with W held. The wheel speed comes up from nothing and goes back to
     * nothing, so the eye leaves and stops without a start. The gaze turns with the speed, and is lifted
     * on the way and level again at the end. */
    page.film.cruise = async (c: Glide): Promise<void> => {
        const { camera } = page.mote;
        if (camera.walking) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF' }));
        const usual = camera.speed, began = await tick();
        camera.speed = 0.1;
        camera.held.add('KeyW');
        // The whole of the turn is the pace's sum over the flight: all of it but one easing.
        for (let before = began, lifted = 0, t = 0; t < c.seconds;) {
            const now = await tick(), gap = Math.min(0.05, (now - before) / 1000);
            before = now;
            t = (now - began) / 1000;
            const pace = smooth(t / c.ease) * smooth((c.seconds - t) / c.ease);
            // Close to the ground a little speed is a lot: it comes in as the square, with the height.
            camera.speed = Math.max(0.1, c.speed * pace * smooth(t / c.ease));
            camera.turn(c.turn / (c.seconds - c.ease) * pace * gap);
            const lift = c.lift * pace;
            camera.pitch += lift - lifted;
            lifted = lift;
        }
        camera.held.delete('KeyW');
        await page.film.wait(0.4);
        camera.speed = usual;
    };
    const at = (type: string, x: number, y: number): void => {
        document.querySelector('#solar')!.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, buttons: 1, bubbles: true }));
    };
    /** A hand on the map: a slow drag round the system while the wheel draws back. */
    page.film.chart = async (c: { seconds: number; round: number; over: number; back: number }): Promise<void> => {
        const root = document.querySelector<HTMLElement>('#solar')!, began = await tick();
        for (let done = 0, t = 0; t < c.seconds;) {
            t = (await tick() - began) / 1000;
            const f = smooth(t / c.seconds);
            at('pointermove', 966 + c.round * f, 540 + c.over * f);
            root.dispatchEvent(new WheelEvent('wheel', { deltaY: c.back * (f - done) / 0.003, bubbles: true, cancelable: true }));
            done = f;
        }
        at('pointerup', 966 + c.round, 540 + c.over);
    };
    /** Puts the hand on the map before the take. The map takes the first few pixels of a drag for a click and
     * then turns by all of them at once, so they are spent off camera. */
    page.film.grab = (): void => {
        at('pointerdown', 960, 540);
        at('pointermove', 966, 540);
    };
}
