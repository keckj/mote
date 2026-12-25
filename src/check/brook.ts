/** WHY: the brook was drawn as sheets that overlapped, and where the grade changed the end of
 * one cut a dry line across the water. The far bank of the lake had patches of sky in its
 * mirror image. Both read as holes in the water. Look for each from the picture alone. */
import type { Vec3 } from '../camera.ts';
import { shaderText } from '../gpu/programs.ts';
import { inMeadow, type Stop } from '../world/valley.ts';
import type { Tools } from './light.ts';

const WIDTH = 960, HEIGHT = 540;
// Lanes across the middle of the brook, in half widths, and the reach each side of a station.
const LANES = [-0.3, -0.225, -0.15, -0.075, 0, 0.075, 0.15, 0.225, 0.3];
const REACH = 3.2, STEP = 0.01;
// A cut is narrow: within GAP steps of it the water is back, and stays for CLEAR steps.
// A boulder standing in the current is wider.
const GAP = 14, CLEAR = 60;
// What the water changes in a cut, as a share of what it changes on both sides.
const FAINT = 0.45;

// A mirrored pixel shows sky when it is this blue, as a share of the open lake below it.
const SKY = 0.5;
// Rows under the waterline in which bars are counted.
const CLOSE = 14;

function stations(): number[][] {
    const text = shaderText('creek');
    const list = text.slice(text.indexOf('const BROOK'));
    return [...list.matchAll(/vec4f\(([-\d.]+), ([-\d.]+), ([-\d.]+), ([-\d.]+)\)/g)].map(m => m.slice(1, 5).map(Number));
}

export async function brookChecks({ camera, renderer, check, must, settle }: Tools,
    arrive: (stop: Stop, hours?: number) => Promise<void>, picture: () => Promise<Uint8Array>): Promise<void> {
    const { look } = renderer;
    const differs = (a: Uint8Array, b: Uint8Array, i: number): number =>
        Math.max(Math.abs(a[i]! - b[i]!), Math.abs(a[i + 1]! - b[i + 1]!), Math.abs(a[i + 2]! - b[i + 2]!));
    const pair = async (): Promise<[Uint8Array, Uint8Array]> => {
        look.water = true;
        const wet = await picture();
        look.water = false;
        const dry = await picture();
        look.water = true;
        return [wet, dry];
    };

    await check('Living brook runs through every bend without a dry line across it', async () => {
        await arrive('river');
        const brook = stations();
        let cuts = 0, seen = 0, most = 0;
        const where: number[] = [];
        for (let k = 2; k + 2 < brook.length; k++) {
            const [x, level, z, half] = brook[k] as [number, number, number, number];
            const flat = (a: number[], b: number[]): [number, number] => {
                const d = [b[0]! - a[0]!, b[2]! - a[2]!], l = Math.hypot(d[0]!, d[1]!);
                return [d[0]! / l, d[1]! / l];
            };
            const before = flat(brook[k - 1]!, brook[k]!), after = flat(brook[k]!, brook[k + 1]!);
            // From above and a little upstream, so the picture has an up of its own.
            camera.look(inMeadow([x - before[0], level + 9, z - before[1]]), inMeadow([x, level, z]));
            await settle();
            const [wet, dry] = await pair();
            const view = camera.view(), focal = HEIGHT / (2 * Math.tan(view.fov / 2));
            // How much the water changes the pixel over a place in the meadow.
            const changeAt = (p: Vec3): number => {
                const place = inMeadow(p).map((v, n) => v - view.eye[n]!);
                const along = (axis: Vec3) => place[0]! * axis[0]! + place[1]! * axis[1]! + place[2]! * axis[2]!;
                const depth = along(view.ahead);
                const px = Math.round(WIDTH / 2 + focal * along(view.right) / depth - 0.5);
                const py = Math.round(HEIGHT / 2 - focal * along(view.up) / depth - 0.5);
                if (depth <= 0 || px < 0 || py < 0 || px >= WIDTH || py >= HEIGHT) return 0;
                // As a share of the light there: a boulder's shadow across the brook is not a cut.
                const i = (py * WIDTH + px) * 4;
                return 255 * differs(wet, dry, i) / (24 + Math.max(wet[i]!, wet[i + 1]!, wet[i + 2]!));
            };
            // Follow each lane downstream across the station. Note every narrow place where the
            // water all but goes, with open water for some way on both sides. A boulder in
            // the current is long, and the shallows round it are broken water.
            const found: number[] = [];
            for (const lane of LANES) {
                const change: number[] = [];
                for (let s = -REACH; s <= REACH; s += STEP) {
                    const way = s < 0 ? before : after;
                    change.push(changeAt([x + way[0] * s - way[1] * lane * half, level, z + way[1] * s + way[0] * lane * half]));
                }
                // The weakest water over a stretch, pebbles left out.
                const open = (from: number, to: number): number => {
                    if (from < 0 || to > change.length) return 0;
                    const sorted = change.slice(from, to).sort((a, b) => a - b);
                    return sorted[Math.floor(0.08 * sorted.length)]!;
                };
                for (let n = CLEAR; n + CLEAR < change.length; n++) {
                    const around = Math.min(open(n - CLEAR, n - GAP), open(n + GAP, n + CLEAR));
                    if (around < 30 || change[n]! > FAINT * around) continue;
                    found.push(-REACH + n * STEP);
                    n += GAP;
                }
            }
            // A cut crosses the brook: nearly every lane meets it at about the same place.
            found.sort((a, b) => a - b);
            let together = 0;
            for (const s of found) together = Math.max(together, found.filter(other => Math.abs(other - s) < 0.45).length);
            seen++;
            most = Math.max(most, together);
            if (together >= LANES.length - 2) { cuts++; where.push(k); }
        }
        const detail = `${cuts} of ${seen} stations cut${cuts ? ` (${where.join(', ')})` : ''}, at most ${most} of ${LANES.length} lanes dry together`;
        must(cuts === 0 && seen > 18, detail);
        return detail;
    });

    await check('Living lake mirrors its far bank without sky patches or bars', async () => {
        await arrive('lake');
        look.wind = 0;
        look.woods = 1;
        camera.look(inMeadow([119, -26.6, -160]), inMeadow([127, -28.5, -215]));
        await settle();
        const [wet, dry] = await pair();
        const red = navigator.gpu.getPreferredCanvasFormat() === 'bgra8unorm' ? 2 : 0;
        const blue = (image: Uint8Array, i: number): number => image[i + 2 - red]! - image[i + red]!;
        const light = (image: Uint8Array, i: number): number => image[i]! + image[i + 1]! + image[i + 2]!;
        let asked = 0, sky = 0, columns = 0, bars = 0;
        for (let x = 20; x < WIDTH - 20; x++) {
            // The far waterline: the first row that is water with water below it.
            let shore = -1;
            for (let y = 40; y < HEIGHT - 60 && shore < 0; y++) {
                let all = true;
                for (let n = 0; n < 8 && all; n++) all = differs(wet, dry, ((y + n) * WIDTH + x) * 4) > 15;
                if (all) shore = y;
            }
            if (shore < 0) continue;
            // How much land stands over it before the sky begins.
            let land = 0;
            while (shore - 1 - land > 0 && blue(dry, ((shore - 1 - land) * WIDTH + x) * 4) < 25) land++;
            // A bank this tall is mirrored at least half as tall. No sky belongs in that.
            if (land < 36) continue;
            // What the lake shows of the open sky, further down the same column.
            const open: number[] = [];
            for (let y = shore + 2 * land + 20; y < shore + 2 * land + 60 && y < HEIGHT; y++) {
                const i = (y * WIDTH + x) * 4;
                if (differs(wet, dry, i) > 15) open.push(blue(wet, i));
            }
            if (open.length < 20) continue;
            const clear = open.sort((a, b) => a - b)[open.length >> 1]!;
            if (clear < 30) continue;
            columns++;
            for (let y = shore + 2; y < shore + (land - 14) / 2; y++) {
                const i = (y * WIDTH + x) * 4;
                if (differs(wet, dry, i) <= 15) continue;
                asked++;
                if (blue(wet, i) > SKY * clear) sky++;
                if (y >= shore + CLOSE) continue;
                // Just under the waterline, a level edge six pixels long: the end of a bar.
                const way = Math.sign(light(wet, i + 4 * WIDTH) - light(wet, i));
                let level = true;
                for (let n = 0; n < 6 && level; n++) {
                    level = (light(wet, i + 4 * (WIDTH + n)) - light(wet, i + 4 * n)) * way > 60;
                }
                if (level) bars++;
            }
        }
        // Measured: 229 and 97 as it stands. With no walk along the mirrored ray 752 show sky,
        // and with waves at full height in the distance 250 are bars.
        const detail = `${sky} of ${asked} mirrored pixels show sky and ${bars} end a bar, under ${columns} columns of bank`;
        must(columns > 600 && asked > 15000 && sky < 0.022 * asked && bars < 170, detail);
        return detail;
    });
}
