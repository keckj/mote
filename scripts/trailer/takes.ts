/** WHY: the film is a technical tour in order of size, from a facet of a ladybird's eye to the whole
 * solar system. Each take says where the visitor goes and what a hand would do there. Keep them in the
 * order shown: only `last` changes when one is flown. */

/** Held keys with the seconds they go down and up. Every other track is a rate at given times. */
export interface Plan {
    seconds: number;
    keys?: [string, number, number][];
    /** The gaze in flight, radians a second. */
    yaw?: [number, number][];
    pitch?: [number, number][];
    speed?: number;
    /** The macro lens: wheel in natural logs of the span a second (above zero draws back), and a drag round the subject. */
    wheel?: [number, number][];
    orbit?: [number, number][];
    tilt?: [number, number][];
    /** Page code run once at a given second, as a click would. */
    acts?: [string, number][];
}
export interface Take extends Plan {
    name: string;
    /** Runs in the page before the take. `film.wait` and `film.until` pass the time off camera. */
    setup: string;
    /** The part of the take the film keeps: where it starts and how long it lasts, seconds. */
    cut: [number, number];
    /** Flown after all the others: it leaves the valley in the night, or the evening. */
    last?: boolean;
    /** Seconds of the dissolve from the take before. A jump between worlds is nearly a cut. */
    join?: number;
    /** The take ends where its last menu shuts, whenever that fell, and `cut` holds only the most it may last. */
    shuts?: boolean;
    /** The menus the take opens, by what they jump to (`MENUS` in `menu.ts`): photographed before the takes are flown. */
    menus?: string[];
}

const DAY = `mote.time(15.5);`;
const stop = (name: string, seconds = 3): string => `${DAY} mote.go('${name}'); await film.wait(${seconds}); mote.go('${name}'); await film.wait(0.5);`;
const place = (name: string, seconds = 5): string => `${DAY} mote.go('${name}'); await film.wait(${seconds});`;
const lens = (name: string, then = ''): string => `${DAY} mote.go('${name}'); await film.wait(4); ${then}`;
const event = (name: string, from: number): string => `mote.go('${name}'); await film.until(() => mote.moment() >= ${from}, 50);`;
const landed = `await film.until(() => mote.camera.walking && Math.abs(mote.walker.clearance - 1.7) < 0.2, 45); await film.wait(3);`;
const round = (rate: number, seconds: number): [number, number][] => [[0, 0], [0.8, rate], [seconds, rate]];
const beside = (key: string, rate: number, seconds: number, speed: number): Plan => ({ seconds, speed, keys: [[key, 0.4, seconds]], yaw: round(rate, seconds) });
/** An animal that outruns the eye: the game matches it on arrival and lets it pass within half a second.
 *  Asking for the same place again in every frame keeps the eye beside it. A held key lets the wind run on. */
const chase = (name: string, seconds: number): Plan => ({ seconds, speed: 0.01, keys: [['KeyW', 0.3, seconds]], acts: [[
    `const end = performance.now() + ${(seconds - 0.3) * 1000}; const again = () => { mote.go('${name}'); if (performance.now() < end) requestAnimationFrame(again); }; again();`, 0.3]] });

export const TAKES: Take[] = [
    // Millimetres and below, through the lens.
    { name: 'ladybird', setup: lens('ladybird', `film.click('#macro-eye'); await film.wait(0.6); await film.zoom(-3.2, 1.5); await film.wait(1);`),
        seconds: 9, cut: [0.3, 8.1], wheel: [[0, 0], [1.2, 0], [2, 1], [8.2, 1], [9, 0]], orbit: [[0, 0], [2, 0.12], [9, 0.12]] },
    { name: 'ant', setup: lens('ant', `film.click('#macro-eye'); await film.wait(1.2);`),
        seconds: 6.5, cut: [0.3, 5.2], wheel: [[0, 0], [0.8, -0.62], [4.6, -0.62], [5.2, 0]], orbit: round(0.07, 6.5) },
    { name: 'beetle', setup: lens('beetle', `film.click('#macro-shell'); await film.wait(1);`),
        seconds: 6.5, cut: [0.3, 5.2], wheel: [[0, 0], [0.8, -0.6], [3, -0.6], [3.6, 0]], orbit: round(0.14, 6.5) },
    { name: 'firefly', setup: `mote.time(20.6); mote.go('firefly'); await film.wait(4); film.click('#macro-shell'); await film.wait(1);`,
        seconds: 5, cut: [0.3, 3.9], wheel: [[0, 0], [1, 0.25], [5, 0.25]], orbit: round(0.2, 5) },
    { name: 'bloom', setup: lens('bloom', `film.click('#bloom-flower'); await film.wait(5);`),
        seconds: 8, cut: [0.3, 6.7], acts: [[`document.querySelector('#bloom-fly').click()`, 0.8]] },
    // Centimetres to metres: what lives in the meadow and the lake.
    { name: 'butterflies', setup: stop('butterflies'), seconds: 5, cut: [0.2, 3.8], speed: 0.6, keys: [['KeyW', 0.3, 5]] },
    { name: 'mushrooms', setup: place('mushrooms'), seconds: 5, cut: [0.3, 3.7], speed: 0.08, keys: [['KeyW', 0.3, 5]] },
    { name: 'bark', setup: place('bark'), seconds: 5, cut: [0.3, 3.7], speed: 0.15, keys: [['KeyW', 0.3, 5]] },
    { name: 'fish', setup: `${DAY} mote.go('fish'); await film.wait(3); mote.swim(true); await film.wait(2.6);`, seconds: 10, cut: [0.3, 7.7] },
    { name: 'pond', setup: stop('pond'), cut: [0.2, 3.6], ...beside('KeyA', -0.05, 5, 0.5) },
    { name: 'hares', setup: stop('hares'), cut: [0.2, 3.4], ...beside('KeyD', -0.1, 5, 0.4) },
    { name: 'portrait', setup: stop('portrait'), cut: [0.4, 3.6], ...chase('portrait', 5) },
    { name: 'fox', setup: stop('fox'), cut: [0.2, 3.4], ...beside('KeyD', -0.12, 5, 0.5) },
    { name: 'deer', setup: stop('deer'), cut: [0.2, 3.6], ...beside('KeyD', -0.17, 6, 0.6) },
    { name: 'wolves', setup: stop('wolves'), seconds: 6, cut: [0.2, 3.2], keys: [['KeyD', 0.5, 6]], yaw: [[0, 0], [1, -0.1], [6, -0.14]] },
    { name: 'bear', setup: stop('bear'), seconds: 6, cut: [0.2, 3.4], speed: 0.6, keys: [['KeyW', 0.5, 6]] },
    // Tens of metres: flocks and lights.
    { name: 'kite', setup: stop('kite'), cut: [0.4, 3.6], ...chase('kite', 5) },
    { name: 'geese', setup: stop('geese'), cut: [0.4, 2.6], ...chase('geese', 5) },
    { name: 'starlings', setup: `${DAY} ${event('starlings', 0.11)}`, seconds: 6, cut: [0.2, 4.8] },
    { name: 'medusae', setup: event('medusae', 0.25), seconds: 5, cut: [0.2, 4] },
    { name: 'lights', setup: `mote.dive(true); await film.wait(6);`, seconds: 6, cut: [0.3, 4.7], last: true },
    // Hundreds of metres to the whole valley.
    { name: 'river', setup: place('river', 4), seconds: 5, cut: [0.4, 3.8], speed: 3, keys: [['KeyW', 0.3, 5]], yaw: round(0.05, 5) },
    { name: 'grove', setup: place('grove'), seconds: 7, cut: [0.4, 4.6], speed: 3, keys: [['KeyW', 0.2, 7]], yaw: [[0, 0], [2, 0.05], [7, 0.02]] },
    { name: 'falls', setup: place('falls'), seconds: 7, cut: [0.4, 3.7], speed: 22, keys: [['KeyW', 0.2, 7]], yaw: [[0, 0], [3, 0.05], [7, 0]], pitch: [[0, 0], [3, -0.03], [7, 0]] },
    { name: 'torrents', setup: place('torrents'), seconds: 6, cut: [0.4, 4], keys: [['KeyW', 0.3, 6]], yaw: round(0.04, 6) },
    { name: 'lake', setup: place('lake', 4), seconds: 6, cut: [0.5, 3.9], keys: [['KeyW', 0.3, 6]], yaw: [[0, 0], [2.5, -0.07], [6, -0.03]] },
    { name: 'meadow', setup: `${DAY} mote.go('earth'); await film.until(() => Math.abs(mote.walker.clearance - 1.7) < 0.2, 45); await film.wait(5);`, seconds: 9, cut: [0.6, 6.5],
        keys: [['KeyW', 0.9, 9], ['Space', 3.4, 9]], yaw: [[0, 0], [2, 0.1], [6, 0.16], [9, 0]], pitch: [[0, 0], [4.5, 0], [6.5, -0.09], [9, 0]] },
    { name: 'climb', setup: place('snow', 4), seconds: 9, cut: [0.4, 7.1],
        keys: [['Space', 0.3, 9], ['KeyW', 0.3, 9], ['ShiftLeft', 1.5, 9]], pitch: [[0, 0], [1, -0.2], [4, -0.12], [9, 0]] },
    // Other worlds, then all of them.
    { name: 'moon', setup: `mote.go('moon'); ${landed}`, seconds: 7, cut: [0.4, 4], keys: [['KeyW', 0.5, 7]], yaw: [[0, 0], [2, 0.12], [7, 0.05]] },
    { name: 'impact', setup: event('impact', 0.12), seconds: 6, cut: [0.2, 4.8] },
    { name: 'mars', setup: `mote.go('terraform'); await mote.renderer.thaw.load(); document.getElementById('terra-shore').click(); mote.terraform(0.4);
        await film.until(() => Math.abs(mote.walker.clearance - 1.7) < 0.1, 20); await film.wait(3);`,
        seconds: 8, cut: [0.3, 4.3], keys: [['KeyW', 0.6, 8], ['ShiftLeft', 2.5, 8]], yaw: [[0, 0], [1.5, -0.16], [8, -0.08]] },
    { name: 'duststorm', setup: `mote.terraform(0); ${event('duststorm', 0.2)}`, seconds: 5, cut: [0.2, 4] },
    { name: 'titan', setup: `mote.go('desert'); ${landed}`, seconds: 5, cut: [0.3, 4], keys: [['KeyW', 0.5, 5]], yaw: round(0.1, 5) },
    { name: 'volcano', setup: event('volcano', 0.25), seconds: 5.5, cut: [0.2, 4.6] },
    { name: 'geysers', setup: event('geysers', 0.25), seconds: 5, cut: [0.2, 4.2] },
    { name: 'aurora', setup: event('aurora', 0.25), seconds: 5, cut: [0.2, 4.2] },
    { name: 'icefield', setup: event('icefield', 0.3), seconds: 6, cut: [0.2, 5] },
    { name: 'comet', setup: event('comet', 0.3), seconds: 5, cut: [0.2, 4.2] },
    { name: 'loops', setup: event('loops', 0.3), seconds: 5, cut: [0.2, 4.2] },
    { name: 'shards', setup: event('shards', 0.12), seconds: 7, cut: [0.2, 6] },
    { name: 'system', setup: `mote.go('solar'); await film.wait(1); mote.orbit('saturn'); await film.wait(5);`, seconds: 9, cut: [0.3, 7.7], acts: [[`mote.go('solar')`, 1.5]] },
];
