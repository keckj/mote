/** WHY: a flight should change the scale of a bird, not the pose of
 * its wings. A dive should keep the bed wet as the eye crosses the lake. */
import { axes, inMeadow, type Stop } from '../world/valley.ts';
import { plus, unit } from '../world/voyage.ts';
import type { Tools } from './light.ts';

export async function approachChecks({ camera, renderer, check, must, settle }: Tools,
    arrive: (stop: Stop) => Promise<void>, picture: () => Promise<Uint8Array>,
    changed: (a: Uint8Array, b: Uint8Array, limit: number) => number): Promise<void> {
    const { look } = renderer;
    await check('Living lake stays wet through the surface and beyond the school', async () => {
        await arrive('fish');
        Object.assign(look, { wind: 0, ducks: false, wildlife: false, fish: false });
        const wet: number[] = [];
        for (const point of [[108,-29.82,-199], [342,-56.24,14], [1488,-131.15,1984]] as const) {
            camera.aim(inMeadow([...point]), plus(axes.ahead, axes.up, -0.9));
            await settle();
            const bed = await picture();
            look.water = false;
            wet.push(changed(bed, await picture(), 12));
            look.water = true;
        }
        let jump = 0;
        for (const slope of [-1, 0, 1]) {
            // Moving half a centimetre changes the geometry a little. A
            // missing sheet changed almost every pixel in the same step.
            let previous: Uint8Array | undefined;
            for (let i = -8; i <= 8; i++) {
                camera.aim(inMeadow([135,-28.52-0.005*i,-204]), plus(axes.ahead, axes.up, slope));
                if (!previous) await settle();
                const frame = await picture();
                if (previous) {
                    let delta = 0;
                    for (let j = 1; j < frame.length; j += 4) delta += Math.abs(frame[j]! - previous[j]!);
                    jump = Math.max(jump, 4*delta/frame.length);
                }
                previous = frame;
            }
        }
        camera.aim(inMeadow([135,-29.82,-204]), plus(axes.ahead, axes.up, 2.2));
        await settle();
        const sky = await picture();
        const still = changed(sky, await picture(), 12);
        look.clarity = 0.25;
        const dimmed = changed(sky, await picture(), 12);
        look.clarity = 1;
        const detail = `${wet.join(', ')} wet pixels, largest mean green change ${jump.toFixed(2)}/255 per 5 mm, `
            + `${dimmed} sky pixels changed with clarity, ${still} at rest`;
        must(wet.every(n => n > 120000) && jump < 5 && dimmed > 200000 && still < 200, detail);
        return detail;
    });
    await check('Living caustics light the bed gently and leave the underside clear', async () => {
        await arrive('fish');
        const saved = { ...look };
        Object.assign(look,{wind:0,fish:false,ducks:false,wildlife:false});
        try {
            const measure = async (pitch: number) => {
                camera.aim(inMeadow([135,-29.82,-204]),plus(axes.ahead,axes.up,Math.tan(pitch)));
                await settle();
                const delta = (a: Uint8Array,b: Uint8Array) => {
                    let sum = 0;
                    for (let i=1; i<a.length; i+=4) sum += Math.abs(a[i]!-b[i]!);
                    return sum*4/a.length;
                };
                look.caustics = saved.caustics;
                const usual = await picture();
                look.wind = 1.35;
                const motion = delta(usual,await picture());
                look.wind = 0;
                look.caustics = 0;
                const bare = await picture();
                look.caustics = 1;
                return {lift:delta(usual,bare), full:delta(await picture(),bare), motion};
            };
            const {lift,full,motion} = await measure(-1.05);
            const roof = await measure(.62);
            const detail = `mean green change ${motion.toFixed(2)} of 255 in motion, lift ${lift.toFixed(2)}, full ${full.toFixed(2)}, underside ${roof.full.toFixed(2)}`;
            must(motion<2 && lift>.1 && lift<1.6 && full>1.8*lift && roof.full<.05,detail);
            return detail;
        } finally { Object.assign(look,saved); }
    });
    await check('Living geese keep their outline when flying into the V', async () => {
        await arrive('geese');
        Object.assign(look, { wind: 0, wake: 0, water: false, wildlife: false, build: 0 });
        const { shownWidth: width, shownHeight: height } = renderer;
        const focal = height/(2*Math.tan(camera.fov/2));
        // The surveyed close view looks straight at the leader. Follow
        // just that bird from two directions, holding its beat still.
        const leader = plus(camera.eye, camera.view().ahead, Math.hypot(1.88,0.81,1.42));
        const reports: string[] = [];
        for (const direction of [axes.ahead, unit(plus(axes.ahead,axes.up,-4))]) {
            const widths: number[] = [], heights: number[] = [];
            for (const scale of [6,8,10,12,14,16,18,21,24,27,30,36]) {
                camera.aim(plus(leader,direction,-focal/scale),direction);
                look.migration = true;
                const bird = await picture();
                look.migration = false;
                const bare = await picture();
                // Measure the spread of the silhouette about its centre
                // in metres, weighted by contrast against the same sky.
                const r = Math.ceil(1.35*scale);
                let mass = 0, xx = 0, yy = 0;
                for (let y=-r; y<r; y++) for (let x=-r; x<r; x++) {
                    const j = 4*((height/2+y)*width+width/2+x);
                    let d = 0;
                    for (let k=j; k<j+3; k++) d = Math.max(d,Math.abs(bird[k]!-bare[k]!));
                    if (d <= 8) continue;
                    mass += d;
                    xx += d*(x+0.5)**2;
                    yy += d*(y+0.5)**2;
                }
                widths.push(Math.sqrt(xx/mass)/scale);
                heights.push(Math.sqrt(yy/mass)/scale);
            }
            const ratio = (a: number[]) => Math.max(...a)/Math.min(...a);
            const detail = `width ×${ratio(widths).toFixed(2)}, height ×${ratio(heights).toFixed(2)}`;
            must(ratio(widths)<1.55 && ratio(heights)<1.65,detail);
            reports.push(detail);
        }
        return 'side and above, '+reports.join(', ');
    });
}
