/** WHY: the dive ends on a facet of a beetle's eye, and a film that stops there has shown one way down and
 * nothing of the valley. This is the way back out, in one move like the way in: off the leaf, over the
 * flowers and past the hares and the fox, up the meadow to the deer, down the brook to the lake, and from
 * there straight up until the Earth is a globe again.
 *
 * No hand on the keys flies that without a stop or a kink, and the owner sees every one. So the eye is
 * carried along a curve: a knot every `beat` seconds, each a place for the eye and a place it looks at, in
 * the valley's own frame (x, height, z in metres, `src/world/valley.ts`). The curve between them is a cubic
 * B-spline, which passes near its knots and not through them, and whose speed and turn never change at
 * once. Knots far apart are fast, knots close together slow. The heights along the brook are the water
 * levels of `src/shaders/creek.wgsl` and a metre or two; the rest were asked of the walker once, place by
 * place. Move a knot and fly `npm run bench -- explore rehearse`, which reports the least room under the eye.
 *
 * The climb is not a knot: a height that grows by a steady share each second has no place in a curve of even
 * steps. It is added to the curve along one line, leaning away from the lake, from a few seconds before the
 * curve comes to rest. By then the eye looks back down that line, so the lake draws away and nothing turns:
 * looking at the lake from a line that leaves it sideways span the picture a quarter turn in two seconds. */

/** Where the lens leaves the eye and what it looks at, for the rehearsal: the film takes it from the page. */
export const LEFT = [-0.137, 0.609, 1.214, 0.477, 0.313, 1.946];

/** The tour. `knots` are eye x, height, z and looked-at x, height, z. The first knot is the pose the lens
 * left, known only in the page.
 *
 * The picture never turns faster than some 15 degrees a second, and not at all while the lens is narrow. The
 * first tour went straight from the facet to the hares and turned at 128 degrees a second in a view 24
 * degrees high, then right round at the deer at 68: the owner felt sick. A point looked at from close by
 * swings the gaze as the eye passes it, so the points are far off, 20 m and more, except on the leaf.
 * The second tour turned half round on the leaf to face the meadow, 158 degrees while the lens opened, and
 * that was no better. This one leaves the leaf the way the lens looks, and comes round to the meadow at 4.4
 * degrees a second once the lens is open. */
export const TOUR = {
    beat: 1.1,
    /** Off the leaf: the first knots, as metres back from where the lens left the eye along its line of sight,
     * while the lens widens. Nothing turns in a narrow view. They are made in the page, from the pose it finds:
     * written down as places, they were 37 degrees off the gaze the lens really left. */
    back: [0.05, 0.15, 0.25],
    /** Seconds over which the lens's narrow view widens to the player's. */
    widen: [0.3, 5.5],
    knots: [
        // Over the leaf and on: the eye comes forward and rises a little, and the hares ahead grow in the picture.
        // Nothing turns for the first knots; then the gaze goes over to the way up the meadow at 4.4 degrees a second.
        [-0.22, 0.75, 1.17, 0.99, 0.16, 2.62],
        [-0.14, 0.85, 1.31, 1.31, 0.15, 3.03],
        [-0.05, 0.94, 1.46, 1.67, 0.11, 3.52],
        [0.03, 1.02, 1.63, 1.91, 0.12, 4.27],
        [0.11, 1.06, 1.83, 2.12, 0.1, 5.18],
        [0.19, 1.06, 2.04, 2.29, 0.04, 6.28],
        [0.27, 1.02, 2.3, 2.39, -0.03, 7.61],
        [0.35, 0.97, 2.58, 2.41, -0.09, 9.2],
        [0.45, 0.92, 2.92, 2.3, -0.11, 11.09],
        [0.58, 0.9, 3.3, 2.02, -0.04, 13.34],
        // Forward and down between the hares on the right and the fox on the left.
        [0.45, 0.7, 4.3, 1.23, -0.07, 16.55],
        [0.32, 0.5, 5.2, 0.08, 0.01, 20.04],
        [0.22, 0.36, 6.1, -1.49, 0.3, 23.97],
        // Up the meadow to the deer, slowly past the fox.
        [0.1, 0.25, 7, -3.6, 0.8, 28],
        [0, 0.38, 7.8, -4.05, 0.9, 29.5],
        [-0.1, 0.5, 8.6, -4.5, 1, 31],
        [-0.35, 0.68, 9.6, -5.25, 1.15, 32.5],
        [-0.6, 0.85, 10.6, -6, 1.3, 34],
        [-1.6, 1.3, 13.2, -8, 1.6, 37],
        [-3.2, 1.8, 16.8, -10.5, 2, 41],
        [-5.4, 2.2, 21.6, -11, 2.6, 40],
        [-7.8, 2.7, 27.6, -14.5, 2.9, 48],
        [-10, 3.3, 34, -17.5, 2.8, 53],
        [-10.8, 3.8, 40, -18, 2.7, 53],
        // Round the deer, slowly: the eye turns right on its way to the brook while the gaze stays on the deer and
        // then turns left to the water, 150 degrees and not the 210 the other way round.
        [-9.8, 4.05, 43.12, -18, 2.7, 53],
        [-8.27, 4.3, 46, -18, 2.7, 53],
        [-5.96, 4.55, 48.5, -18, 2.7, 53],
        [-3, 4.7, 50.75, -18, 2.7, 53],
        [0.12, 4.83, 52.94, -18.06, 2.69, 52.83],
        [3.25, 4.95, 55.12, -18.12, 2.67, 51.64],
        [5.81, 5.08, 57.31, -17.45, 2.62, 48.76],
        [8, 5.2, 59.5, -14.92, 2.57, 44.42],
        [10.5, 4.7, 60.12, -10.05, 2.31, 38.91],
        [12.45, 4.1, 59.5, -3.25, 1.81, 33.35],
        [13.58, 3.35, 57, 4.01, 1.04, 27.99],
        [14.7, 2.6, 53.75, 11.53, 0.09, 23.45],
        [15.5, 1.91, 50.31, 17.9, -0.86, 20.16],
        [15, 1.48, 46.88, 21.16, -1.52, 17.54],
        [14.12, 1.17, 43.25, 22.04, -1.95, 14.46],
        [13, 0.95, 39.5, 21.22, -2.19, 10.82],
        // Down the brook to the lake.
        [11.6, 0.6, 33, 20, -1.2, 16],
        [12.6, 0.5, 26.5, 24.5, -2, 9],
        [16.8, 0.3, 20.5, 25.5, -3.2, 0],
        [22, -0.1, 14.5, 29, -4.4, -8],
        [25, -0.8, 6.5, 36, -6.5, -19],
        [26, -2, -3, 40, -9.5, -29],
        [31.5, -3.4, -12, 50, -12.5, -39],
        [38, -5.6, -22, 62, -15.5, -49],
        [42, -8.6, -32, 70, -18, -60],
        [53, -11.3, -41, 72, -19, -72],
        [64, -14, -51, 76, -20.5, -85],
        [70.5, -16.3, -62, 79, -21.5, -97],
        [72.5, -17.6, -74, 88, -23, -110],
        // Over the lake the gaze comes round to the line of the climb, looking back down it, 10 degrees a second:
        // on that line nothing turns as the eye goes up, and the lake only draws away. The points looked at lie
        // under the ground, further each time, so that the climb does not swing the gaze round a near one.
        [76, -18.8, -86, 85.97, -28.27, -129.73],
        [81, -20, -98, 83.13, -34.65, -149.02],
        [88.5, -21.3, -109.5, 80.39, -42.45, -166.73],
        [89, -22, -121, 68.34, -51.21, -182.7],
        [95.5, -23.4, -131, 60.25, -62.53, -194.69],
        [104, -25.2, -141, 52.63, -76.43, -203.5],
        [112, -26.3, -149.5, 43.75, -92.18, -207.04],
        [119, -26.6, -160, 34.08, -110.11, -208.4],
        [123, -26.4, -172, 22.84, -130.98, -206.94],
        [125, -24.5, -183, 12.36, -154.12, -200.39],
        [126, -19, -191, 5.01, -178.22, -187.47],
        [126, -8, -196, 5.01, -167.22, -192.47],
        [126, 6, -198, 5.01, -153.22, -194.47],
    ],
    /** The climb: seconds before the curve's end at which it starts, how far the line leans from straight up
     * and which way round (0 is the valley's z), the height at which the steady share takes over, that share a
     * second (as a natural log), the seconds it takes to come and to go, and the height it ends at, all in
     * metres. The line goes through a gap in the clouds as the wind has them when the take gets there (clock
     * 150): a cloud turns from a veil to solid white in the frame the eye leaves its top, and the picture with
     * it. Change the take before the tour, or the knots' number, and look for the gap again. */
    climb: { early: 4.5, lean: 0.65, round: 1.6, scale: 40, rate: 1.3, ease: 3, ends: 1.9e7 },
};

/** Runs in the page. Adds `film.tour`: the eye's way along the knots and up. `film.rehearse` flies the same
 * way without a film and gives the room under the eye. */
export function guide(): void {
    type V = [number, number, number];
    interface Tour {
        beat: number; widen: [number, number]; knots: number[][]; back: number[];
        climb: { early: number; lean: number; round: number; scale: number; rate: number; ease: number; ends: number };
    }
    const page = window as unknown as {
        mote: {
            camera: { eye: V; fov: number; walking: boolean; held: Set<string>; look(from: V, to: V): void; view(): { ahead: V } };
            walker: { clearance: number; nearest: number };
        };
        film: Record<string, unknown> & { wait(seconds: number): Promise<void> };
    };
    const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
    const smooth = (x: number): number => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
    /** The curve at `u` knots from its start: every part of a knot weighed by the four knots round it. */
    const curve = (knots: number[][], u: number): number[] => {
        const i = clamp(Math.floor(u), 0, knots.length - 4), s = clamp(u - i, 0, 1);
        const w = [(1 - s) ** 3 / 6, (3 * s ** 3 - 6 * s * s + 4) / 6, (-3 * s ** 3 + 3 * s * s + 3 * s + 1) / 6, s ** 3 / 6];
        return knots[0]!.map((_, k) => w.reduce((sum, weight, j) => sum + weight * knots[i + j]![k]!, 0));
    };
    /** The whole way: the pose `seconds` after the start, in the valley's frame, and how long it lasts. */
    const way = (tour: Tour, first: number[]): { at(seconds: number): { eye: V; to: V }; lasts: number } => {
        const last = tour.knots[tour.knots.length - 1]!;
        const gaze = [0, 1, 2].map(k => first[k + 3]! - first[k]!), far = Math.hypot(...gaze);
        const back = tour.back.map((metres, j) => [0, 1, 2, 3, 4, 5].map(k => first[k]! - gaze[k % 3]! / far * (metres - (k < 3 ? 0 : 0.1 * j))));
        const knots = [first, first, first, ...back, ...tour.knots, last, last];
        const still = (knots.length - 3) * tour.beat;
        const { early, lean, round, scale, rate, ease, ends } = tour.climb;
        const hold = Math.log(ends / scale + 1) / rate - ease;
        const line: V = [Math.sin(lean) * Math.sin(round), Math.cos(lean), Math.sin(lean) * Math.cos(round)];
        /** The steady share summed up: it comes over `ease` seconds, holds, and goes the same way. */
        const grown = (t: number): number => {
            const part = (x: number): number => { const c = clamp(x, 0, 1); return c ** 3 - c ** 4 / 2; };
            const going = clamp((t - ease - hold) / ease, 0, 1);
            return rate * (ease * part(t / ease) + clamp(t - ease, 0, hold) + ease * (going - part(going)));
        };
        return {
            lasts: still - early + 2 * ease + hold,
            at: (seconds) => {
                const p = curve(knots, seconds / tour.beat), up = scale * (Math.exp(grown(Math.max(0, seconds - still + early))) - 1);
                return { eye: [p[0]! + line[0] * up, p[1]! + line[1] * up, p[2]! + line[2] * up], to: [p[3]!, p[4]!, p[5]!] };
            },
        };
    };
    const frame = async (): Promise<{ local(p: V): V; world(p: V): V; turned(d: V): V }> => {
        const valley = await import(/* @vite-ignore */ `${location.origin}/src/world/valley.ts`) as { inMeadow(p: V): V; axes: { right: V; up: V; ahead: V } };
        const axes = [valley.axes.right, valley.axes.up, valley.axes.ahead], origin = valley.inMeadow([0, 0, 0]);
        const turned = (d: V): V => axes.map(a => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]) as V;
        return { world: valley.inMeadow, turned, local: p => turned([p[0] - origin[0], p[1] - origin[1], p[2] - origin[2]]) };
    };
    /** Where the lens left the eye, as the first knot: it looks a metre ahead. */
    const standing = (valley: { local(p: V): V; turned(d: V): V }): number[] => {
        const { camera } = page.mote, eye = valley.local(camera.eye), ahead = valley.turned(camera.view().ahead);
        return [...eye, eye[0] + ahead[0], eye[1] + ahead[1], eye[2] + ahead[2]];
    };

    page.film.tour = async (tour: Tour, from = 0, first?: number[]): Promise<void> => {
        const { camera } = page.mote, valley = await frame();
        const path = way(tour, first ?? standing(valley)), narrow = from ? Math.PI / 3 : camera.fov, wide = Math.PI / 3;
        // The game widens the view in a third of a second as the lens goes: the film does it slowly.
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' }));
        camera.walking = false;
        camera.held.clear();
        let shown = narrow;
        Object.defineProperty(camera, 'fov', { configurable: true, enumerable: true, get: () => shown, set: () => { /* the film's */ } });
        const began = performance.now() - from * 1000;
        await new Promise<void>(resolve => {
            const tick = (now: number): void => {
                const t = Math.min(path.lasts, (now - began) / 1000), pose = path.at(t);
                // Widened by a steady share, as a zoom ring turns: the picture grows evenly.
                shown = narrow * Math.exp(Math.log(wide / narrow) * smooth((t - tour.widen[0]) / (tour.widen[1] - tour.widen[0])));
                camera.look(valley.world(pose.eye), valley.world(pose.to));
                if (t < path.lasts) { requestAnimationFrame(tick); return; }
                Object.defineProperty(camera, 'fov', { configurable: true, enumerable: true, writable: true, value: wide });
                resolve();
            };
            requestAnimationFrame(tick);
        });
    };

    /** The same way in steps of `step` seconds, standing a moment at each: the least room found under the eye
     * in each stretch of five seconds, and where. */
    page.film.rehearse = async (tour: Tour, first: number[], step: number, until: number): Promise<string> => {
        const { camera, walker } = page.mote, valley = await frame(), path = way(tour, first);
        camera.walking = false;
        const found: string[] = [];
        let least = Infinity, where = '';
        for (let t = 0; t <= Math.min(until, path.lasts); t += step) {
            const pose = path.at(t);
            camera.look(valley.world(pose.eye), valley.world(pose.to));
            await page.film.wait(0.3);
            const room = Math.min(walker.clearance, walker.nearest);
            if (room < least) { least = room; where = `${t.toFixed(1)} s at ${pose.eye.map(n => n.toFixed(1)).join(' ')}`; }
            if (Math.floor((t + step) / 5) > Math.floor(t / 5)) { found.push(`${least.toFixed(2)} m (${where})`); least = Infinity; }
        }
        return `the way lasts ${path.lasts.toFixed(1)} s; least room: ${found.join('; ')}`;
    };
}
