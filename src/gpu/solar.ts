/** WHY: the chart only needs one splat per globe and a belt of grains. It borrows
 * the clouds' volume and runs in place of all terrain passes until landing. */
import type { Gpu } from './device.ts';
import { iceStart } from '../world/satellites.ts';
import type { Look } from './frame.ts';
import { Records, structLayout } from './layout.ts';
import { bind, shaderModule, shaderText } from './programs.ts';
import type { Weather } from './weather.ts';
import { names, ringEye, type Chart } from '../world/solar.ts';
import type { Vec3 } from '../camera.ts';

export async function makeSky(gpu: Gpu, weather: Weather, basins: GPUTextureView, format: GPUTextureFormat) {
    const { device } = gpu;
    const module = await shaderModule(gpu, 'solar');
    const over: GPUBlendComponent = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' };
    const pipeline = await device.createRenderPipelineAsync({
        label: 'solar system', layout: 'auto', vertex: { module, entryPoint: 'place' },
        fragment: { module, entryPoint: 'paint', targets: [{ format, blend: { color: over, alpha: over } }] },
    });
    const handover = await device.createRenderPipelineAsync({
        label: 'map to ground', layout: 'auto', vertex: { module, entryPoint: 'cover' },
        fragment: { module, entryPoint: 'handover', targets: [{ format, blend: { color: over, alpha: over } }] },
    });
    let image: GPUTexture | undefined;
    let overlay: GPUBindGroup;
    const data = (name: string, count = 1) => {
        const records = new Records(structLayout(shaderText('solar'), name), count);
        const buffer = device.createBuffer({ label: name, size: records.bytes.byteLength, usage: (count > 1 ? GPUBufferUsage.STORAGE : GPUBufferUsage.UNIFORM) | GPUBufferUsage.COPY_DST });
        return { records, buffer, write: () => device.queue.writeBuffer(buffer, 0, records.bytes) };
    };
    const view = data('MapView'), bodies = data('Globe', names.length);
    const group = bind(gpu, pipeline, view.buffer, bodies.buffer, weather.mist, weather.repeat, null, weather.fronts, basins);
    return (chart: Chart, look: Look, target: GPUTextureView, opacity?: number): void => {
        const { width, height, bodies: globes, lines, seconds } = chart;
        const r = view.records;
        r.set('opacity', opacity ?? 1);
        r.set('pixels', [width, height]);
        r.set('focal', chart.focal);
        r.set('convergence', chart.convergence);
        r.set('scale', chart.scale);
        r.set('right', chart.right);
        r.set('up', chart.up);
        r.set('eye', chart.eye);
        r.set('centre', chart.centre);
        r.set('wind', seconds);
        r.set('ice_phase',iceStart + globes[17]!.spin);
        r.set('weather_time',look.wind);
        r.set('biomes',look.biomes);
        r.set('craters',look.craters);
        r.set('crater_contrast',look.craterContrast);
        r.set('cloud_cover',look.clouds);
        r.set('lines', lines);
        r.set('stars', look.stars);
        r.set('eruptions', look.eruptions);
        r.set('ice', look.ice);
        r.set('hexagon', look.hexagon);
        r.set('terra',[look.terraform,0,0,look.growth]);
        if (chart.focus === 6 && chart.convergence > 0) {
            const b = globes[6]!;
            const eye = chart.eye.map((v,k) => v/chart.convergence - b.offset[k]!) as Vec3;
            const ring = ringEye(eye,[-Math.cos(b.angle),0,-Math.sin(b.angle)],b.radius);
            r.set('ring_eye',ring.origin);
            r.set('ring_height',ring.height);
        }
        r.set('ocean', look.ocean);
        r.set('sky_axis', globes[3]!.centre.map(x => -x / globes[3]!.path));
        r.set('exposure', look.exposure);
        // Back to front so the foreground covers the orbits and the far limbs.
        const sorted = globes.slice().sort((a, b) => a.depth - b.depth);
        for (const b of globes) {
            bodies.records.set('bounds', b.bounds, b.id);
            bodies.records.set('offset', b.offset, b.id);
            bodies.records.set('radius', b.radius, b.id);
            bodies.records.set('path', b.path, b.id);
            bodies.records.set('order', sorted[b.id]!.id, b.id);
            bodies.records.set('strength', b.strength, b.id);
            bodies.records.set('turn', b.spin, b.id);
            const distance = Math.hypot(...b.centre);
            bodies.records.set('sun', b.id === 0 ? [0,1,0] : b.centre.map(v => -v/distance), b.id);
        }
        view.write();
        bodies.write();
        if (opacity !== undefined && (image?.width !== width || image.height !== height)) {
            image?.destroy();
            image = device.createTexture({ label: 'approaching globe', format, size: [width,height],
                usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
            overlay = bind(gpu, handover, view.buffer, null, null, null, image.createView());
        }
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({
            label: 'solar system', colorAttachments: [{ view: opacity === undefined ? target : image!.createView(), loadOp: 'clear', storeOp: 'store' }],
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, group);
        pass.draw(6, 1 + names.length + (lines > 0 ? 3400 : 0));
        pass.end();
        if (opacity !== undefined) {
            const blend = encoder.beginRenderPass({
                label: 'approach', colorAttachments: [{ view: target, loadOp: 'load', storeOp: 'store' }],
            });
            blend.setPipeline(handover);
            blend.setBindGroup(0, overlay);
            blend.draw(3);
            blend.end();
        }
        device.queue.submit([encoder.finish()]);
        if (opacity === 0 || opacity === undefined) {
            image?.destroy();
            image = undefined;
        }
    };
}
