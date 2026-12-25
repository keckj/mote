/** WHY: a steady crater centre can hide both rows of impacts and dark
 * patches that turn bright further out. Measure the whole common view. */
import type { View } from '../camera.ts';
import { plus, times, unit } from '../world/voyage.ts';

type Surface = { light: Float32Array; width: number; height: number };

// Subtract a view without grain to leave the dust alone. Count the
// 512 m waves along the three axes and their diagonals in metres on
// the ground. Keep the contrast too, or removing all dust would pass.
export function dustPattern(view: View, fine: Uint8Array, bare: Uint8Array, ground: Surface, deep: number) {
    const { width, height, light } = ground;
    const focal = height/(2*Math.tan(view.fov/2));
    const peaks = Array.from({length:9},()=>({cos:0,sin:0}));
    let sum = 0, count = 0, square = 0;
    for (let y=0; y<height; y+=2) for (let x=0; x<width; x+=2) {
        const i = 4*(y*width+x)+1;
        if (!light[i+2]) continue;
        const grey = fine[i]!-bare[i]!;
        sum += grey;
        count++;
    }
    for (let y=0; y<height; y+=2) for (let x=0; x<width; x+=2) {
        const i = 4*(y*width+x)+1;
        if (!light[i+2]) continue;
        const grey = fine[i]!-bare[i]!-sum/count;
        square += grey*grey;
        const ray = plus(plus(view.ahead,view.right,(x+.5-width/2)/focal),view.up,(height/2-y-.5)/focal);
        const [u,v,w] = times(ray,2*Math.PI*deep/(512*light[i+2]!));
        const phase = [u,v,w,u+v,u-v,u+w,u-w,v+w,v-w];
        for (const [j,peak] of peaks.entries()) {
            peak.cos += grey*Math.cos(phase[j]!);
            peak.sin += grey*Math.sin(phase[j]!);
        }
    }
    const wave = 2*Math.max(...peaks.map(p=>Math.hypot(p.cos,p.sin)))/count;
    return { wave, contrast: Math.sqrt(square/count) };
}

// Project the nearer picture back up the same vertical line. Average
// the samples under each distant pixel before comparing brightness.
export function brightening(far: Uint8Array, near: Uint8Array, ground: Surface, deep: number, drop: number): number {
    const { width: w, height: h, light } = ground;
    const sums = new Float32Array(w*h), hits = new Uint32Array(w*h);
    for (let k=0; k<w*h; k++) {
        const depth = light[4*k+3]!;
        if (!depth) continue;
        const scale = deep/(deep+drop*depth);
        const x = Math.floor(w/2+(k%w+.5-w/2)*scale);
        const y = Math.floor(h/2+(Math.floor(k/w)+.5-h/2)*scale);
        sums[y*w+x] += near[4*k+1]!;
        hits[y*w+x]++;
    }
    const changes: number[] = [];
    for (let i=0; i<hits.length; i++) {
        if (hits[i]) changes.push(sums[i]!/hits[i]!-far[4*i+1]!);
    }
    // Let a few steep slopes reveal a different face on the way down.
    changes.sort((a,b)=>a-b);
    return changes.length>1000 ? changes[Math.floor(.99*changes.length)]! : Infinity;
}

// Look for a common phase at the two old spacings. If craters collect
// in the middle of every cell their edges add up at that frequency.
// Scattered rims cancel. The depth gives the direction on the globe.
export function gridStrength(view: View, marked: Uint8Array, plain: Uint8Array, ground: Surface, deep: number): number {
    const { width, height, light } = ground;
    const focal = height/(2*Math.tan(view.fov/2));
    const peaks = Array.from({length:6},()=>({cos:0,sin:0}));
    const mark = (i: number) => marked[i]!-plain[i]!;
    let total = 0;
    for (let y=4; y<height-4; y+=2) for (let x=4; x<width-4; x+=2) {
        const i = 4*(y*width+x)+1;
        const around = (mark(i-16)+mark(i+16)+mark(i-16*width)+mark(i+16*width))/4;
        const weight = Math.abs(mark(i)-around);
        if (weight<1 || !light[i+2]) continue;
        const ray = plus(plus(view.ahead,view.right,(x+.5-width/2)/focal),view.up,(height/2-y-.5)/focal);
        const up = unit(plus(view.eye,ray,deep/light[i+2]!));
        total += weight;
        for (const [j,peak] of peaks.entries()) {
            const phase = 2*Math.PI*(j<3 ? 102 : 364)*up[j%3]!;
            peak.cos += weight*Math.cos(phase);
            peak.sin += weight*Math.sin(phase);
        }
    }
    return total>5000 ? Math.max(...peaks.map(p=>Math.hypot(p.cos,p.sin)))/total : Infinity;
}
