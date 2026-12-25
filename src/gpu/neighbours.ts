/** WHY: only the nearest body needs a field. Give the sky directions and
 * angular radii for the other discs, computed before losing precision. */
import type { View } from '../camera.ts';
import { type Body, names } from '../world/solar.ts';
import { System, dot, plus, times } from '../world/voyage.ts';
import { Records, structLayout } from './layout.ts';
import { shaderText } from './programs.ts';

export class Neighbours {
    readonly buffer: GPUBuffer;
    readonly system = new System();
    enabled = false;
    private readonly data = new Records(structLayout(shaderText('neighbours'),'Neighbour'),names.length);
    private active = false;

    private readonly device: GPUDevice;
    constructor(device: GPUDevice) {
        this.device = device;
        this.buffer = device.createBuffer({label:'nearby worlds',size:this.data.bytes.byteLength,
            usage:GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST});
    }

    write(view: View, here: Body, high: number, aspect: number): void {
        const show = this.enabled && (here !== 'earth' || high > 16);
        if (!show && !this.active) return;
        this.active = show;
        const eye = plus(this.system.get(here).centre,view.eye);
        const corner = Math.atan(Math.tan(view.fov/2)*Math.hypot(aspect,1));
        const visible = [];
        if (show) for (const w of this.system.worlds) {
            if (w.name === here) continue;
            const localSun = w.id === 0 && (here === 'moon' || this.system.get(here).id < 5);
            if (localSun && high <= 850) continue;
            const rel = plus(w.centre,eye,-1);
            const d = Math.max(w.radius,Math.hypot(...rel));
            const direction = times(rel,1/d);
            const t = Math.min(1,Math.max(0,(high-850)/350));
            const disc = here === 'mercury' ? 0.012 : 0.0045;
            const radius = localSun ? disc + (w.radius/d-disc)*t*t*(3-2*t) : w.radius/d;
            const extent = Math.asin(Math.min(1,radius*(w.id===6 ? 3.03 : w.id===0 ? 5.2 : 1.18)));
            if (dot(direction,view.ahead) < Math.cos(corner+extent+0.02)) continue;
            visible.push({ w, d, direction, radius });
        }
        visible.sort((a,b) => b.d-a.d);
        const r = this.data;
        for (const [k,{w,direction,radius}] of visible.entries()) {
            r.set('direction',direction,k);
            r.set('radius',radius,k);
            r.set('order',w.id,k);
            r.set('sun',w.light,k);
            r.set('spin',w.spin,k);
        }
        r.set('radius',0,visible.length);
        this.device.queue.writeBuffer(this.buffer,0,r.bytes);
    }
}
