/** WHY: a black spot can fade into bright rock without any single frame
 * jumping. Follow the same sunlit floors through the entire descent. */
import { centreOfMoon } from '../world/moon.ts';
import { times, unit } from '../world/voyage.ts';
import type { Tools } from './light.ts';
import { brightening, dustPattern, gridStrength } from './crater-view.ts';

const SUN = unit([.89086,.116873,-.438986]);
const FLOOR = unit([.758681599,.5453743,-.35632724]);
const HEADING = unit([.0431836,-.59839115,-.8000395]);

export async function lunarDust(tools: Tools, picture: () => Promise<Uint8Array>): Promise<string> {
    const { renderer, ground, camera, settle, must } = tools;
    const { look, deep } = renderer;
    const before = { ...look };
    const results: string[] = [];
    try {
        // Keep the sun unobstructed while comparing the two materials.
        Object.assign(look,{ plain:false, upscale:false, shadows:false, craters:1, clouds:0, wind:0, sun:SUN });
        renderer.changeBody(ground,centreOfMoon(SUN,2));
        // The surveyed floor here lies 4242 m below the reference sphere.
        for (const height of [3882,1942]) {
            renderer.deep = height;
            camera.aim(times(FLOOR,renderer.bodyRadius+height-4242),HEADING);
            camera.pitch = -Math.PI/2;
            look.surfaceDetail = 1;
            await settle();
            const fine = await picture();
            const surface = await tools.picture(renderer.smoothed!);
            look.surfaceDetail = 0;
            const { wave, contrast } = dustPattern(camera.view(),fine,await picture(),surface,height);
            results.push(`${height} m, 512 m wave ${wave.toFixed(2)}, contrast ${contrast.toFixed(2)} of 255`);
            must(wave<.2*contrast && contrast>5,results.join(', '));
        }
        return results.join(', ');
    } finally {
        renderer.deep = deep;
        Object.assign(look,before);
        renderer.changeBody(ground,null);
    }
}

export async function craterFloors(tools: Tools, picture: () => Promise<Uint8Array>): Promise<string> {
    const { renderer, ground, camera, settle, must } = tools;
    const { look, deep } = renderer;
    const before = { ...look };
    const centre = centreOfMoon(SUN,2);
    const results: string[] = [];
    try {
        Object.assign(look,{ plain:false, upscale:false, shadows:true, craters:1, clouds:0, wind:0, sun:SUN });
        for (const [body,point] of [
            ['moon',FLOOR],
            ['mercury',[.758922672,.545278675,-.35596003]],
            ['tethys',[.76593070,.52543522,-.37049696]],
        ] as const) {
            renderer.changeBody(ground,body==='moon' ? centre : null,body==='moon' ? null : body);
            const pole = unit([...point]);
            const { width, height, bodyRadius } = renderer;
            const focal = height / (2*Math.tan(camera.fov/2));
            const levels: number[] = [];
            let faintest = Infinity;
            let far: Uint8Array | undefined;
            let gain = 0, peak = 0;
            for (const km of [160,130,100,70,40,17]) {
                renderer.deep = km*1000;
                camera.aim(times(pole,bodyRadius+renderer.deep),HEADING);
                camera.pitch = -Math.PI/2;
                await settle();
                // A kilometre about the axis. Green is in the same place
                // on both canvas formats. Keep a few pixels even in orbit.
                const radius = Math.max(4,focal/km);
                const green = (frame: Uint8Array) => {
                    let sum = 0, count = 0;
                    const r = Math.ceil(radius);
                    for (let y=-r; y<r; y++) for (let x=-r; x<r; x++) {
                        if (Math.hypot(x+.5,y+.5)>radius) continue;
                        sum += frame[4*((height/2+y)*width+width/2+x)+1]!;
                        count++;
                    }
                    return sum/count;
                };
                look.craterContrast = 1;
                const marked = await picture();
                look.craterContrast = 0;
                const plain = await picture();
                const floor = green(marked);
                levels.push(Math.round(floor));
                faintest = Math.min(faintest,green(plain)-floor);
                if (km===160) far = marked;
                if (km<=70 && far) {
                    const seen = await tools.picture(renderer.smoothed!);
                    gain = Math.max(gain,brightening(far,marked,seen,renderer.deep,160000-renderer.deep));
                    if (km===70) peak = gridStrength(camera.view(),marked,plain,seen,renderer.deep);
                }
            }
            // Read back the stored ground under the markings. An image
            // of a crater on a level plain would pass the colour test.
            const { light } = await tools.picture(renderer.smoothed!);
            let bottom = 0, middle = 0, bank = 0, outside = 0;
            for (let i=3; i<light.length; i+=4) {
                const z = renderer.deep/light[i]!;
                const x = (i>>2)%width+.5-width/2, y = Math.floor(i/(4*width))+.5-height/2;
                const r = Math.hypot(x,y)*z/focal;
                const h = Math.hypot(bodyRadius+renderer.deep-z,r)-bodyRadius;
                if (r<1000) { bottom += h; middle++; }
                if (r>8000 && r<9000) { bank += h; outside++; }
            }
            const rise = Math.round(bank/outside-bottom/middle);
            const detail = `${body} ${levels.join('/')} of 255, contrast ${faintest.toFixed(1)}, rise ${rise} m, `
                + `99th percentile gain ${gain.toFixed(1)}, grid ${peak.toFixed(3)}`;
            must(gain<23 && peak<.23,detail);
            must(Math.max(...levels)-Math.min(...levels)<32 && faintest>3 && rise>250,detail);
            results.push(detail);
        }
        // A flat plain looking straight down one lattice axis used to
        // lose every small impact as well as brighten across the view.
        renderer.changeBody(ground,centre);
        const plainAt = async (deep: number) => {
            renderer.deep = deep;
            camera.aim([renderer.bodyRadius+deep,0,0],[0,1,0]);
            camera.pitch = -Math.PI/2;
            look.craterContrast = 1;
            await settle();
            return picture();
        };
        const high = await plainAt(160000), low = await plainAt(17000);
        const gain = brightening(high,low,await tools.picture(renderer.smoothed!),17000,143000);
        look.craterContrast = 0;
        const bare = await picture();
        let marks = 0;
        for (let i=1; i<bare.length; i+=4) if (Math.abs(bare[i]!-low[i]!)>3) marks++;
        const detail = `lunar plain gain ${gain.toFixed(1)}, ${marks} marked pixels`;
        must(gain<23 && marks>2000,detail);
        results.push(detail);
        return results.join(', ');
    } finally {
        renderer.deep = deep;
        Object.assign(look,before);
        renderer.changeBody(ground,null);
    }
}
