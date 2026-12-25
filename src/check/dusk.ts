/** WHY: a shell and its leaf both used to get brighter as the sun set.
 * Follow the same pixels from noon through twilight, including the layers
 * drawn straight in screen colours, where the eye's exposure has no say. */
import { Day } from '../world/day.ts';
import { HOME, type Stop } from '../world/valley.ts';
import type { Tools } from './light.ts';

const views = {
    mushrooms: 'meadow grass', beetle: 'beetle and leaf', ladybird: 'ladybird and leaf',
    fish: 'fish', falls: 'waterfall spray', torrents: 'stream foam',
} as const;
type DuskStop = keyof typeof views;

const hours = [12, 5.2, 5.5, 5.8, 18.2, 18.5, 18.8, 0];

function report(values: number[], must: Tools['must']): string {
    const share = (hour: number) => 100 * values[hours.indexOf(hour)]! / values[0]!;
    const dawn = share(5.5), dusk = share(18.5), night = share(0);
    const peak = Math.max(...hours.slice(1).map(share));
    const detail = `05:30 ${dawn.toFixed(1)}, 18:30 ${dusk.toFixed(1)}, midnight ${night.toFixed(1)}, peak ${peak.toFixed(1)} % of noon`;
    // Grass can already be in the hill's shade before sunset. Only compare
    // the two horizons with midnight, and watch for a flare on either side.
    must(peak < 80 && night > 0.5 && night < 16
        && [dawn, dusk].every(x => x > 1.5 * night && x < 50), detail);
    return detail;
}

export async function duskChecks({ camera, renderer, check, must, idle }: Tools,
    arrive: (stop: Stop, hours: number) => Promise<void>, picture: () => Promise<Uint8Array>): Promise<void> {
    const { look } = renderer;
    const red = navigator.gpu.getPreferredCanvasFormat() === 'bgra8unorm' ? 2 : 0;
    // Undo the display power in shown() before averaging the light.
    const linear = Array.from({ length: 256 }, (_, k) => (k / 255) ** 2.2);
    for (const stop of Object.keys(views) as DuskStop[]) {
        await check(`Living dusk and dawn on ${views[stop]}`, async () => {
            const before = { ...look }, fov = camera.fov, magnifying = renderer.magnifying;
            const macro = stop === 'beetle' || stop === 'ladybird';
            const show = (on: boolean) => {
                if (macro) look.insects = on;
                if (stop === 'mushrooms') look.grass = Number(on);
                if (stop === 'fish') look.fish = on;
                if (stop === 'falls') look.cascade = Number(on);
                if (stop === 'torrents') look.water = on;
            };
            const mask: number[] = [];
            const mean = (pixels: Uint8Array) => {
                let sum = 0;
                for (const i of mask) {
                    sum += 0.2126 * linear[pixels[i + red]!]! + 0.7152 * linear[pixels[i + 1]!]!
                        + 0.0722 * linear[pixels[i + 2 - red]!]!;
                }
                return sum / mask.length;
            };
            try {
                renderer.magnifying = macro;
                await arrive(stop, 12);
                // With shadows off, hiding the insect gives the leaf just under it.
                Object.assign(look, { wind: 0, build: 0, wake: 0, grass: Number(macro), shadows: !macro,
                    insects: false, flies: 0, butterflies: 0, flowers: 0, mushrooms: 0, firefly: 0,
                    wildlife: false, ducks: false, pollen: 0, cascade: 0 });
                const subject: number[] = [], leaf: number[] = [];
                for (const hour of hours) {
                    look.sun = new Day(HOME, hour).sun;
                    // Give the charts time to turn before comparing the two pictures.
                    for (let k = 0; k < 12; k++) {
                        renderer.frame(camera.view(), null);
                        if (k % 4 === 3) await idle();
                    }
                    show(false);
                    const bare = await picture();
                    show(true);
                    const full = await picture();
                    const difference = (i: number) => Math.max(Math.abs(full[i]! - bare[i]!),
                        Math.abs(full[i+1]! - bare[i+1]!), Math.abs(full[i+2]! - bare[i+2]!));
                    if (hour === 12) {
                        // Select once. Reselecting as it gets dark would keep only the brightest flecks.
                        const near = stop === 'mushrooms' || stop === 'torrents';
                        for (let i = near ? full.length / 2 : 0; i < full.length; i += 4) {
                            const green = full[i+1]! - bare[i+1]!;
                            if (stop === 'falls' || stop === 'torrents') {
                                // White streaks on the stream, away from the darker blue current.
                                if (green >= 40 && (stop === 'falls' || full[i+red]! > 85)) mask.push(i);
                            } else if (difference(i) >= 40) mask.push(i);
                        }
                        must(mask.length > (stop === 'torrents' ? 300 : 5000), `only ${mask.length} pixels at noon`);
                    }
                    // A missing layer would give a plausible reading for the ground behind it.
                    let visible = 0;
                    for (const i of mask) if (difference(i) >= 4) visible++;
                    must(visible > mask.length / 5, `only ${visible} of ${mask.length} pixels still visible at ${hour} h`);
                    subject.push(mean(full));
                    if (macro) leaf.push(mean(bare));
                }
                let detail = `${mask.length} pixels, ${report(subject, must)}`;
                if (macro) {
                    const contrast = Math.max(...subject.map((x, i) => x / leaf[i]!));
                    detail += `, leaf ${report(leaf, must)}, shell up to ${contrast.toFixed(1)} times the leaf`;
                    must(contrast < (stop === 'beetle' ? 5 : 7), detail);
                }
                return detail;
            } finally {
                renderer.magnifying = magnifying;
                camera.fov = fov;
                Object.assign(look, before);
            }
        });
    }
}
