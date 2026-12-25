/** WHY: the air must have a top and a bottom even when the horizon
 * looks cloudy. Probe the actual opacity before the ground is mixed in. */
import type { Tools } from './light.ts';
import { times, unit } from '../world/voyage.ts';

export async function layers({ renderer, ground, camera, picture, must }: Tools): Promise<string> {
    const { look } = renderer;
    const before = { ...look };
    const up = unit([.2,.6,-.8]);
    const sample = async (km: number, pitch: number) => {
        camera.heading = [1,0,0];
        camera.look(times(up,renderer.bodyRadius + km*1000),[0,0,0]);
        camera.pitch = pitch;
        renderer.frame(camera.view(),null);
        const { light } = await picture(renderer.weather.layer);
        let sum = 0, squares = 0;
        for (let i=3; i<light.length; i+=4) {
            const a = light[i]!;
            sum += a;
            squares += a*a;
        }
        const mean = sum*4/light.length;
        return {light, mean, spread: Math.sqrt(Math.max(0,squares*4/light.length-mean*mean))};
    };
    const results: string[] = [];
    let worst = 0;
    renderer.resize(480,270);
    Object.assign(look,before,{plain:false,upscale:false,clouds:.43,wind:0,sun:up,atmosphere:1,eruptions:1});
    try {
        for (const [body,height] of [
            [null,11],['venus',24],['mars',7],['jupiter',21],['saturn',18],
            ['uranus',14],['neptune',15],['titan',23],['triton',7],['sun',60],
        ] as const) {
            renderer.changeBody(ground,null,body);
            // The very first view must also forget the previous bank.
            const above = await sample(height*2.6,1.3);
            // Look up on Earth to exclude the familiar low banks.
            const pitch = body ? 0 : .68;
            const inside = await sample(height,pitch);
            const nearer = await sample(height-.005,pitch);
            // Five metres into the bank, individual wisps can change,
            // but a moving sampling grid must not replace whole rows.
            let delta = 0;
            for (let i=3; i<inside.light.length; i+=4) delta += Math.abs(inside.light[i]!-nearer.light[i]!);
            const movement = delta*4/inside.light.length;
            worst = Math.max(worst,movement);
            const below = await sample(1,-1.3);
            const detail = `${body ?? 'earth'} ${above.mean.toFixed(3)}/${inside.mean.toFixed(3)}/${below.mean.toFixed(3)}, spread ${inside.spread.toFixed(3)}, change ${movement.toFixed(4)}`;
            must(above.mean===0 && below.mean===0 && inside.mean>.005 && inside.spread>.003 && movement<.03,detail);
            results.push(inside.spread.toFixed(3));
        }
        return `clear above and below, largest 5 m change ${worst.toFixed(4)}, opacity spreads inside ${results.join(', ')}`;
    } finally {
        renderer.changeBody(ground,null);
        Object.assign(look,before);
        renderer.resize(800,450);
    }
}
