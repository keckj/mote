/** WHY: a turn at a fixed height cannot catch weather that rearranges
 * itself when the ground shrinks. Follow places on the cloud layer. */
import type { Vec3 } from '../camera.ts';
import { RADIUS } from '../world/ground.ts';
import { axes, visit } from '../world/valley.ts';
import { plus, times, unit } from '../world/voyage.ts';
import type { Tools } from './light.ts';

// On a straight flight the central ray runs along the same line in
// still air. At Shift speed a thin bank used to vanish for one frame
// as the shells passed through it. Keep the centre on a single texel.
export async function fastClouds({ renderer, camera, picture, must }: Tools): Promise<string> {
    const fov = camera.fov;
    const results: string[] = [];
    try {
        // A small crop with the angular spacing of a 1080 line picture.
        renderer.resize(162,90);
        camera.fov = 2*Math.atan(Math.tan(fov/2)*90/1080);
        // The last column is mean opacity from a march with four times
        // the original samples. Blurring the thin bank away must fail.
        for (const [above,turn,step,cover,expected] of [
            [5300,0,180,.55,.41], [4841,3.36,200,.43,.78], [5288,4.2,240,.43,.07],
        ] as const) {
            renderer.look.clouds = cover;
            visit(camera,'lake');
            const start = times(axes.up,RADIUS+above);
            camera.aim(start,camera.heading);
            camera.pitch = 0;
            camera.turn(turn);
            const { ahead } = camera.view();
            let a = 0, b = 0, worst = 0, sum = 0;
            for (let k=0; k<=20; k++) {
                camera.eye = plus(start,ahead,k*step);
                renderer.frame(camera.view(),null);
                const { light } = await picture(renderer.weather.layer);
                const c = light[light.length/2+1]!;
                if (k>1 && (b-a)*(b-c)>0) worst = Math.max(worst,Math.min(Math.abs(b-a),Math.abs(b-c)));
                sum += c;
                a = b;
                b = c;
            }
            const mean = sum/21;
            results.push(`${above} m, mean ${mean.toFixed(3)}, reversal ${worst.toFixed(3)}`);
            must(worst<.06 && Math.abs(mean-expected)<.09 && mean>.02,results.join(', '));
        }
        return results.join(', ');
    } finally { camera.fov = fov; }
}

// A recording over the lake shows the top fringe blinking even while the
// central ray is steady. Match the angle per pixel of that 956 line view
// and follow the same bank along the local horizon with the wind running.
export async function cloudWisps({ renderer, camera, must }: Tools, picture: () => Promise<Uint8Array>): Promise<string> {
    const { fov } = camera;
    const { deep, speed, width, height } = renderer;
    try {
        camera.fov = 2 * Math.atan(Math.tan(Math.PI / 6) * height / 956);
        visit(camera, 'lake');
        const start = times(axes.up, RADIUS + 5300);
        camera.aim(start, camera.heading);
        camera.pitch = 0;
        const { ahead } = camera.view();
        renderer.deep = 3500;
        const step = 20, fps = 15;
        renderer.speed = times(ahead, step * fps);
        // The recorded strip of sky sits a little right of centre.
        const left = width / 2 - 360, top = height / 2 - 220;
        let a: Uint8Array | undefined, b: Uint8Array | undefined;
        let jumps = 0, worst = 0, samples = 0, edge = 0;
        for (let k = 0; k < 34; k++) {
            const up = unit(plus(start, ahead, 19460 + step * k));
            camera.aim(times(up, RADIUS + 5300), ahead);
            camera.pitch = 0;
            renderer.look.wind = 46 + k / fps;
            const c = await picture();
            if (a && b) {
                for (let y = top; y < top + 196; y++) {
                    for (let x = left; x < left + 822; x++) {
                        const i = 4 * (y * width + x) + 1;
                        const change = Math.max(0, b[i]! - Math.max(a[i]!, c[i]!), Math.min(a[i]!, c[i]!) - b[i]!);
                        if (change >= 4) jumps++;
                        worst = Math.max(worst, change);
                        edge += Math.abs(c[i]! - c[i + 4]!);
                        samples++;
                    }
                }
            }
            a = b;
            b = c;
        }
        // A blur can also stop the blinking. A march with four times as
        // many samples gives about 0.44 green levels between neighbours.
        const detail = `${jumps} reversals in ${samples}, worst ${worst}, mean edge ${(edge / samples).toFixed(3)}`;
        must(jumps < 50 && worst <= 6 && edge / samples > 0.39, detail);
        return detail;
    } finally { camera.fov = fov; Object.assign(renderer, { deep, speed }); }
}

export async function crossWeather({ renderer, camera, picture, must }: Tools): Promise<string> {
    visit(camera, 'lake');
    const heading = camera.heading;
    const sea = RADIUS/1000, radius = sea + 4.5;
    const answer: string[] = [];
    for (const base of [14,135,1250]) {
        // A coarse picture hides the small billows just above the layer.
        // Further out, the wide footprint of each ray is the harder case.
        if (base === 14) renderer.resize(2560,1440);
        else renderer.resize(960,540);
        const heights = Array.from({ length: 13 }, (_,i) => base * 1.013**i);
        if (base === 1250) heights.reverse();
        const frames: Float32Array[] = [];
        for (const h of heights) {
            camera.heading = [...heading];
            camera.look(axes.up.map(x => x*(sea+h)*1000) as Vec3, [0,0,0]);
            camera.pitch = -Math.PI/2;
            renderer.frame(camera.view(),null);
            const { light } = await picture(renderer.weather.layer);
            const alpha = new Float32Array(light.length/4);
            for (let i = 0; i < alpha.length; i++) alpha[i] = light[4*i+3]!;
            frames.push(alpha);
        }
        // The first frame after resize attaches the new weather textures.
        const { width, height } = renderer.weather.layer;
        const cx = (width-1)/2, cy = (height-1)/2;
        const focal = height/(2*Math.tan(camera.fov/2));
        let reversals = 0, clear = 0, thick = 0, count = 0;
        const eye = sea + base;
        // Project each point seen in the closest picture onto the others.
        // Leave out the limb where even the top and base move far apart.
        for (let y = 10; y < height-10; y++) for (let x = 10; x < width-10; x++) {
            const q = ((x-cx)**2+(y-cy)**2)/(focal*focal);
            const d = radius**2 - (eye**2-radius**2)*q;
            if (d < 0.24*radius**2) continue;
            const depth = (eye-Math.sqrt(d))/(1+q);
            let a = 0, b = 0;
            for (let i = 0; i < frames.length; i++) {
                const f = frames[i]!, scale = depth/(depth+heights[i]!-base);
                const u = cx+(x-cx)*scale, v = cy+(y-cy)*scale;
                const j = Math.floor(u)+width*Math.floor(v);
                const s = u%1, t = v%1;
                const c = (1-t)*((1-s)*f[j]!+s*f[j+1]!) + t*((1-s)*f[j+width]!+s*f[j+width+1]!);
                if (i > 1 && (b-a)*(b-c) > 0 && Math.min(Math.abs(b-a),Math.abs(b-c)) > 0.06) reversals++;
                if (c < 0.15) clear++;
                if (c > 0.7) thick++;
                count++;
                a = b;
                b = c;
            }
        }
        const detail = `${base} km, ${reversals} reversals, ${clear} clear, ${thick} thick`;
        must(clear > count*0.05 && thick > count*0.05 && reversals < count*0.0007,detail);
        answer.push(detail);
    }
    return answer.join(', ');
}
