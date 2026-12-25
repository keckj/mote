/** WHY: the pilot's way between two worlds suits a player and not a film. It flies a straight line to a point
 * 3.1 radii from the world ahead, swings round that world to the place of arrival, and turns the picture to
 * its heading while it looks straight down. Paced by the height alone, the film showed all three: the globe
 * began to turn under the eye in one frame (12.6 to 22.3 degrees a second), and then the whole picture
 * rolled half a turn about the line of sight, at up to 44 degrees a second, and stopped in a frame.
 *
 * So the film flies that part itself, as a hand could in free flight, and gives the eye to the pilot only
 * straight over the place of arrival, 2.5 radii from the middle, with the picture already turned the way it
 * will stand on the ground. The pilot then has nothing left to swing or to roll: it brings the eye down.
 *
 * The way is a blend of two straight lines: up from the ground the eye stands on, and down on the place of
 * arrival. The height over the first grows by a share each second and the height over the second falls by
 * one, as in the pilot's flight, so the grain of the Sun and the globe of the Earth both pass at a steady
 * pace; far from both, where a share of the height would be faster than light is in the game, the speed is
 * held. The blend comes in and goes out with every rate at rest, so nothing on the way starts or stops.
 * The gaze goes once from where it was to the place of arrival and stays on it, and the top of the picture
 * goes once from one world's sky to the other's heading. `film.over` chooses where to stand on the first
 * world so that this is hardly a turn at all.
 *
 * The way home starts where a landing from the map left the eye, and there the two poses are most of a half
 * turn apart. Gaze and top turned one after the other, the top passed through the line of sight and the
 * picture spun at 95 degrees a second. Turned to the world ahead first and then round it to the place, it
 * went through 262 degrees where 151 lie between the two poses, nearly all of them a roll. With `turn` the
 * whole picture goes over once about one line, the shortest way there is, a share of what is left in every
 * beat. The eye comes in along a line that itself goes round the world ahead, from the way it came to
 * straight over the place, so that world drifts into the middle of the picture as it grows. */

/** Seconds or metres, and the value there. */
type Keys = [number, number][];
export interface Transfer {
    /** The share of the height over the world left that is gained each second, at heights in metres. */
    climb: Keys;
    /** The share of the height over the world ahead that is lost each second, at heights in metres: the
     * pilot's own, so that the speed is the same on both sides of the moment it takes over. */
    fall: Keys;
    /** The heights over the two worlds past which the eye keeps its speed, in metres. */
    steady: [number, number];
    /** The seconds between which the eye goes over from the one line to the other. */
    cross: [number, number];
    /** The seconds between which the gaze goes to the place of arrival. */
    gaze: [number, number];
    /** The seconds the whole of it lasts, and how high over the world ahead it ends, in radii of that world:
     * at least 1.4, since from lower the pilot first lifts the eye. */
    lasts: number;
    ends: number;
    /** The seconds between which the whole picture turns once, about one line, to the pose over the place of
     * arrival, and those between which the line the eye comes in on goes round the world ahead to stand
     * over that place. It replaces `gaze` and the turn of the top with `cross`. */
    turn?: { picture: [number, number]; way: [number, number] };
    /** The seconds between which a lens drawn in opens again to the player's, by a steady share. */
    widen?: [number, number];
    /** The eye is already climbing: it starts at its true height over the world and at once at the pace of
     * `climb`, not from rest two metres up. */
    moving?: boolean;
}

/** Runs in the page. Adds `film.over` and `film.transfer`. */
export function transfer(): void {
    type V = [number, number, number];
    interface World { name: string; centre: V; radius: number }
    interface Eye { eye: V; fov: number; pitch: number; bodyRadius: number; aim(from: V, direction: V): void; keepHorizon(right: V): void; look(from: V, to: V): void; view(): { ahead: V; up: V; right: V } }
    const page = window as unknown as {
        mote: {
            camera: Eye; world(): string;
            renderer: { neighbours: { system: { worlds: World[]; get(name: string): World; nearest(eye: V, local: World): World; arrival(w: World): { up: V; ahead: V } } } };
        };
        film: Record<string, unknown>;
    };
    const add = (a: V, b: V, s = 1): V => [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]];
    const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const unit = (a: V): V => add([0, 0, 0], a, 1 / (Math.hypot(...a) || 1));
    const level = (a: V, up: V): V => unit(add(a, up, -dot(a, up)));
    const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
    const smooth = (x: number): number => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
    /** As `smooth`, with its bend at rest at both ends as well. */
    const smoother = (x: number): number => { const t = clamp(x, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };
    /** From 0 to 1 with every rate at rest at both ends: its start is slower than any share a second. */
    const flat = (x: number): number => {
        const f = (y: number): number => y > 0 ? Math.exp(-1 / y) : 0;
        return f(x) / (f(x) + f(1 - x));
    };
    const between = (a: V, b: V, f: number): V => {
        const angle = Math.acos(clamp(dot(a, b), -1, 1));
        if (angle < 1e-7) return b;
        return unit(add(add([0, 0, 0], a, Math.sin((1 - f) * angle)), b, Math.sin(f * angle)));
    };
    /** A direction turned about a line by an angle. */
    const about = (v: V, axis: V, angle: number): V => {
        const c = Math.cos(angle);
        return add(add(add([0, 0, 0], v, c), cross(axis, v), Math.sin(angle)), axis, dot(axis, v) * (1 - c));
    };
    /** A pose part of the way from one to another, turned about the one line that leads there. */
    const swung = (a0: V, u0: V, a1: V, u1: V, f: number): { ahead: V; up: V } => {
        const r0 = cross(a0, u0), r1 = cross(a1, u1);
        // The turn that takes the first pose to the second, as a matrix: its axes' outer products, summed.
        const m = (i: number, j: number): number => r1[i]! * r0[j]! + u1[i]! * u0[j]! + a1[i]! * a0[j]!;
        const angle = Math.acos(clamp((m(0, 0) + m(1, 1) + m(2, 2) - 1) / 2, -1, 1));
        if (angle < 1e-7) return { ahead: a1, up: u1 };
        const axis = unit([m(2, 1) - m(1, 2), m(0, 2) - m(2, 0), m(1, 0) - m(0, 1)]);
        const ahead = unit(about(a0, axis, f * angle));
        return { ahead, up: level(about(u0, axis, f * angle), ahead) };
    };
    const eased = (keys: Keys, x: number): number => {
        let before = keys[0]!, after = keys[keys.length - 1]!;
        for (const key of keys) {
            if (key[0] <= x) before = key;
            if (key[0] >= x) { after = key; break; }
        }
        const span = after[0] - before[0];
        return before[1] + (after[1] - before[1]) * (span > 0 ? smooth((x - before[0]) / span) : 0);
    };
    const logs = (keys: Keys): Keys => keys.map(([high, share]): [number, number] => [Math.log(high), share]);
    const BEAT = 1 / 60;
    /** Where the pilot sets the eye down on a world, and the way it then faces, level. */
    const site = (to: string): { up: V; ahead: V } => {
        const { system } = page.mote.renderer.neighbours, { up, ahead } = system.arrival(system.get(to));
        return { up: unit(up), ahead: level(ahead, unit(up)) };
    };
    /** Stands the eye on the world it is on, at the height it stood at, where another world is so many
     * radians above the horizon, and turns it to the horizon below that world. Of all such places it takes
     * the one whose sky is the way the eye will face on the ground of that other world. */
    page.film.over = (low: number, to = 'earth'): void => {
        const { camera } = page.mote, { system } = page.mote.renderer.neighbours;
        const there = unit(add(system.get(to).centre, system.get(page.mote.world()).centre, -1));
        const up = add(add([0, 0, 0], there, Math.sin(low)), level(site(to).ahead, there), Math.cos(low));
        const eye = add([0, 0, 0], up, Math.hypot(...camera.eye));
        camera.look(eye, add(eye, there));
        camera.pitch = 0;
    };
    /** Flies the eye from the ground it stands on to a point straight over the pilot's place on another
     * world, and leaves it there looking down, moving at the pace the pilot will keep. */
    page.film.transfer = (plan: Transfer, to = 'earth') => new Promise<void>(resolve => {
        const { camera } = page.mote, { system } = page.mote.renderer.neighbours;
        const from = system.get(page.mote.world()), goal = system.get(to), { up: over, ahead: facing } = site(to);
        const start = plan.moving ? Math.max(2, Math.hypot(...camera.eye) - camera.bodyRadius) : 2;
        const first = unit(camera.eye), ground = Math.hypot(...camera.eye) - start, narrow = camera.fov, wide = Math.PI / 3;
        // Every other world, to say how near the way came to one: a globe passed close by fills the picture.
        const others = system.worlds.filter(world => world.name !== from.name && world.name !== to);
        let near = Infinity, nearest = '';
        const gaze0 = camera.view().ahead, top0 = camera.view().up;
        const climb = logs(plan.climb), fall = logs(plan.fall), steps = Math.round(plan.lasts / BEAT);
        // The height over the world ahead at every beat, counted back from the end.
        const last = (plan.ends - 1) * goal.radius, down = new Float64Array(steps + 1);
        down[steps] = last;
        for (let i = steps - 1; i >= 0; i--) {
            const k = down[i + 1]!;
            down[i] = k * Math.exp(eased(fall, Math.log(k)) * BEAT / Math.hypot(1, (k - last) / plan.steady[1]));
        }
        const place = goal.radius, mark = add(goal.centre, over, place);
        let high = start, beat = 0, local = from, worlds = from.name, worst = 0, sudden = 0, least = Infinity;
        let was: { ahead: V; up: V } | null = null, turned = 0;
        let held = { ahead: gaze0, up: top0 }, before = 0;
        const nadir: V = [-over[0], -over[1], -over[2]];
        // The way the eye comes from, seen from the world ahead, and the turn from there to over the place.
        const came = unit(add(add(from.centre, first, ground + start), goal.centre, -1));
        const hinge = unit(cross(came, over)), round = Math.acos(clamp(dot(came, over), -1, 1));
        const pose = (i: number): { eye: V; ahead: V; up: V } => {
            const t = i * BEAT, share = flat((t - plan.cross[0]) / (plan.cross[1] - plan.cross[0]));
            const a = add(from.centre, first, ground + high), b = add(goal.centre, over, place + down[i]!);
            const eye = add(a, add(b, a, -1), share);
            if (plan.turn) {
                const { picture, way } = plan.turn;
                // Straight in along the way it came, and that line turned about the world ahead.
                const straight = add(a, add(add(goal.centre, came, place + down[i]!), a, -1), share);
                const eye = add(goal.centre, about(add(straight, goal.centre, -1), hinge, round * smooth((t - way[0]) / (way[1] - way[0]))));
                // Each beat takes its share of what is left to turn, from the pose of the beat before. Taken
                // from the first pose, the line to turn about flips over when the two are half a turn apart.
                const done = smooth((t - picture[0]) / (picture[1] - picture[0]));
                held = swung(held.ahead, held.up, nadir, facing, done >= 1 ? 1 : (done - before) / (1 - before));
                before = done;
                return { eye, ...held };
            }
            const ahead = between(gaze0, unit(add(mark, eye, -1)), smoother((t - plan.gaze[0]) / (plan.gaze[1] - plan.gaze[0])));
            return { eye, ahead, up: level(between(top0, facing, share), ahead) };
        };
        const tick = (): void => {
            const pace = plan.moving ? 1 : smooth(beat * BEAT);
            if (beat > 0) high += high * eased(climb, Math.log(high)) / Math.hypot(1, high / plan.steady[0]) * pace * BEAT;
            const { eye, ahead, up } = pose(beat);
            // The game changes worlds by itself in free flight: the place is given from the one it is in.
            local = system.get(page.mote.world());
            if (!worlds.endsWith(local.name)) worlds += ' ' + local.name;
            camera.aim(add(eye, local.centre, -1), ahead);
            camera.keepHorizon(cross(ahead, up));
            if (plan.widen) camera.fov = narrow * Math.exp(Math.log(wide / narrow) * smooth((beat * BEAT - plan.widen[0]) / (plan.widen[1] - plan.widen[0])));
            for (const world of others) {
                const off = Math.hypot(...add(eye, world.centre, -1)) / world.radius;
                if (off < near) { near = off; nearest = world.name; }
            }
            least = Math.min(least, Math.hypot(...add(eye, from.centre, -1)) - ground);
            if (was) {
                // How fast the picture turns, about any line, and how much that changes in a frame.
                const cosine = (dot(ahead, was.ahead) + dot(up, was.up) + dot(cross(ahead, up), cross(was.ahead, was.up)) - 1) / 2;
                const now = Math.acos(clamp(cosine, -1, 1)) / BEAT;
                worst = Math.max(worst, now);
                if (beat > 1) sudden = Math.max(sudden, Math.abs(now - turned) / BEAT);
                turned = now;
            }
            was = { ahead, up };
            if (beat++ < steps) { requestAnimationFrame(tick); return; }
            page.film.crossed = `the crossing took ${plan.lasts} s through ${worlds}; the picture turned at ${(worst * 180 / Math.PI).toFixed(1)} degrees a second at most, `
                + `changing by at most ${(sudden * 180 / Math.PI).toFixed(1)} a second each second; it ended ${((Math.hypot(...camera.eye) - goal.radius) / 1000).toFixed(0)} km up and came within ${near.toFixed(1)} radii of ${nearest}`
                + (plan.turn ? `; the way in went ${(round * 180 / Math.PI).toFixed(1)} degrees round` : '');
            resolve();
        };
        tick();
    });
}
