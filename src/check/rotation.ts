/** WHY: a fixed camera can miss a patch of ice staying behind as the
 * craters turn. Ride with the surface, taking the light along too. */
import type { Vec3 } from '../camera.ts';
import type { Gpu } from '../gpu/device.ts';
import type { Renderer } from '../gpu/frame.ts';
import { makeSky } from '../gpu/solar.ts';
import { names, Orrery } from '../world/solar.ts';
import { cross, dot, plus, times, unit } from '../world/voyage.ts';

export async function rotation(gpu: Gpu, renderer: Renderer): Promise<string> {
    const { device } = gpu;
    const size = 128, bytesPerRow = size*4, bytes = size*bytesPerRow;
    const format = 'rgba8unorm';
    const draw = await makeSky(gpu,renderer.weather,renderer.thaw.basins,format);
    await renderer.thaw.load();
    const image = device.createTexture({size:[size,size], format,
        usage:GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC});
    const target = image.createView();
    const read = device.createBuffer({size:bytes*4,usage:GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ});
    const map = new Orrery();
    const light = unit([0.38,0.28,1]);
    let worst = 0, least = Infinity, ice = 0;
    try {
        for (const close of [false,true]) for (const [id,name] of names.entries()) {
            map.select(name,true);
            const chart = map.step(0,size,size);
            const body = chart.bodies[id]!;
            // Isolate this globe from eclipses. Parallel rays let us turn
            // the observer about the centre without changing the footprint.
            for (const b of chart.bodies) b.strength = Number(b === body);
            body.bounds = [size/2,size/2,size/2,size/2];
            body.offset = [0,0,0];
            chart.scale = (close ? 7 : 0.48)*size/body.radius;
            chart.convergence = 0;
            const gas = id>=5 && id<=8;
            const axis: Vec3 = id===3 ? unit([0.52,0.74,-0.44]) : [0,-1,0];
            const checkIce = name==='tethys' && !close;
            const shot = (index: number, spin: number, follow: number, biomes = 1) => {
                const c = Math.cos(follow);
                const orbit = (v: Vec3) => plus(plus(times(v,c),cross(v,axis),Math.sin(follow)),axis,dot(v,axis)*(1-c));
                chart.eye = orbit([0,0,1]);
                chart.right = orbit([1,0,0]);
                chart.up = orbit([0,1,0]);
                body.centre = times(orbit(light),-1);
                body.spin = spin;
                draw(chart,{...renderer.look,wind:91,stars:0,terraform:close ? 0 : 1,biomes},target);
                const copy = device.createCommandEncoder();
                copy.copyTextureToBuffer({texture:image},{buffer:read,bytesPerRow,offset:index*bytes},[size,size]);
                device.queue.submit([copy.finish()]);
            };
            shot(0,0,0);
            shot(1,1.13,0);
            // The giants take their axes from the Sun and the ring plane.
            // Keep both fixed and check a complete turn of their bands.
            if (gas) shot(2,2*Math.PI,0);
            else shot(2,1.13,1.13);
            if (checkIce) shot(3,0,0,0);
            await read.mapAsync(GPUMapMode.READ);
            const pixels = new Uint8Array(read.getMappedRange());
            let moved = 0, error = 0, count = 0, tint = 0;
            for (let i=0; i<bytes; i+=4) {
                const x = (i/4)%size+0.5-size/2, y = Math.floor(i/bytesPerRow)+0.5-size/2;
                if (Math.hypot(x,y)>0.44*size) continue;
                for (let k=i; k<i+3; k++) {
                    moved += Math.abs(pixels[k]!-pixels[k+bytes]!);
                    error += Math.abs(pixels[k]!-pixels[k+bytes*2]!);
                    if (checkIce) tint += Math.abs(pixels[k]!-pixels[k+bytes*3]!);
                    count++;
                }
            }
            read.unmap();
            moved /= count;
            error /= count;
            if (checkIce) ice = tint/count;
            if (error>0.1 || (!close && moved<0.5)) {
                throw new Error(`${name} ${close ? 'near' : 'far'} changed by ${moved.toFixed(3)} from space, ${error.toFixed(3)} following the surface`);
            }
            worst = Math.max(worst,error);
            if (!close) least = Math.min(least,moved);
        }
        if (ice<5) throw new Error(`Tethys lost its ice, removing the deposits changed only ${ice.toFixed(2)} of 255`);
        return `${names.length} globes at two scales, ice ${ice.toFixed(2)}, at least ${least.toFixed(2)} of 255 in motion, at most ${worst.toFixed(3)} following the surface`;
    } finally {
        read.destroy();
        image.destroy();
    }
}
