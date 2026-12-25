/** WHY: only a visitor to an event needs its shader and particle paths.
 * Moving splats meet the depth of the land after temporal filtering. */
import type { View } from '../camera.ts';
import { details, type EventName, type Site } from '../world/phenomena.ts';
import type { Body } from '../world/solar.ts';
import { nearby, shot } from '../world/shots.ts';
import { dot, plus } from '../world/voyage.ts';
import type { Gpu } from './device.ts';
import { Records, structLayout } from './layout.ts';
import { bind, shaderModule, shaderText } from './programs.ts';

interface Drawing {
    pipeline: GPURenderPipeline; paths?: GPUBuffer;
    picture?: GPUTexture; group?: GPUBindGroup;
}

export class Phenomena {
    private readonly gpu: Gpu;
    private readonly format: GPUTextureFormat;
    private readonly record = new Records(structLayout(shaderText('event'),'Stage'));
    private readonly uniform: GPUBuffer;
    private readonly programs = new Map<EventName, Promise<Drawing>>();
    private depth?: GPUTexture;
    private drawing?: Drawing;
    site?: Site;
    private current?: EventName;
    private featured = false;
    private weight = 1;
    get name(): EventName | undefined { return this.featured ? this.current : undefined; }
    error = '';
    time = 0;
    strength = 1;
    struck = false;

    constructor(gpu: Gpu,format: GPUTextureFormat) {
        this.gpu = gpu;
        this.format = format;
        this.uniform = gpu.device.createBuffer({label:'Local stage',size:this.record.layout.size,
            usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
    }

    private async prepare(name: EventName): Promise<Drawing> {
        const { device } = this.gpu;
        const { data, records, solid } = details(name);
        const load = async () => {
            if (!data || !records) return;
            const response = await fetch(data);
            const bytes = await response.arrayBuffer();
            if (!response.ok || bytes.byteLength !== records*structLayout(shaderText('event'),'PackedPath').size) {
                throw new Error('Missing paths for '+name);
            }
            const paths = device.createBuffer({label:name,size:bytes.byteLength,usage: GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
            device.queue.writeBuffer(paths,0,bytes);
            return paths;
        };
        const module = await shaderModule(this.gpu,'event-'+name);
        const colour: GPUBlendComponent = {srcFactor:'one',dstFactor:'one-minus-src-alpha'};
        const [paths,pipeline] = await Promise.all([load(), device.createRenderPipelineAsync({
            label:name,layout:'auto',vertex:{module,entryPoint:'place'},
            fragment:{module,entryPoint:'shine',targets:[{format:this.format,blend:{color:colour,alpha:{}}}]},
            depthStencil: solid ? {format:'depth32float',depthCompare:'greater',depthWriteEnabled:true} : undefined,
        })]);
        return {pipeline,paths};
    }

    show(name: EventName,site: Site, featured = true): void {
        this.current = name;
        this.featured = featured;
        this.weight = 1;
        this.site = site;
        this.time = 0;
        this.error = '';
        this.drawing = undefined;
        const program = this.programs.get(name) ?? this.prepare(name);
        this.programs.set(name,program);
        void program.then(drawing => {
            if (this.current === name) this.drawing = drawing;
        }).catch((error: unknown) => {
            this.programs.delete(name);
            if (this.current === name) this.error = String(error);
        });
    }

    close(): void {
        this.current = undefined;
        this.drawing = undefined;
        this.site = undefined;
        this.depth?.destroy();
        this.depth = undefined;
    }

    // A passing observer sees the same sites. Use the wind clock for
    // these so that an orbit spent away advances the next eruption too.
    follow(world: Body,eye: View['eye'],sun: View['eye'],radius: number,wind: number,climate: number,ice: number): void {
        if (this.featured && this.current) return;
        const name = nearby(world,eye,sun,radius,climate,ice);
        if (!name) {
            if (this.current) this.close();
            return;
        }
        if (this.current!==name) this.show(name,shot(name,null,sun,radius),false);
        if (name==='icefield' || name==='aurora' || name==='comet') this.site = shot(name,null,sun,radius);
        const site = this.site!;
        const r = Math.hypot(...plus(eye,site.origin,-1))/site.scale;
        const h = Math.hypot(...eye)/radius;
        const fade = (x: number) => { const f = Math.max(0,Math.min(x,1)); return f*f*(3-2*f); };
        this.weight = name==='icefield' ? ice
            : name==='comet' ? fade((h-1.5)*2)*fade(6-h)
            : name==='loops' ? fade((h-1.04)*8)*fade(6-h)
            : name==='aurora' ? fade((h-1.06)*8)*fade(9-h)
            : fade((33-r)/14)*(name==='duststorm' ? fade(1-climate/.24) : 1);
        this.time = wind%details(name).duration;
    }

    get ready(): boolean { return !!this.drawing; }

    draw(encoder: GPUCommandEncoder, times: GPURenderPassDescriptor['timestampWrites'], frame: GPUBuffer,
        picture: GPUTexture, target: GPUTextureView, view: View, width: number, height: number): void {
        const { drawing, site, current: name, record } = this;
        if (!drawing || !site || !name) return;
        const { solid, count, duration } = details(name);
        const { device } = this.gpu;
        let origin = plus(site.origin,view.eye,-1);
        if (name==='icefield') {
            // Centre the grid on the nearest cell, leaving the low bits
            // in metres. Only the identity of a block needs the cell ID.
            const pitch = .058*site.scale;
            const x = Math.round(-dot(origin,site.x)/pitch);
            const z = Math.round(-dot(origin,site.z)/pitch);
            origin = plus(plus(origin,site.x,x*pitch),site.z,z*pitch);
            record.set('grid',[x,z]);
        }
        record.set('origin',origin);
        record.set('age',this.time);
        record.set('cycle',this.time/duration);
        record.set('strength',this.strength*this.weight);
        record.set('scale',site.scale);
        for (const k of ['x','y','z'] as const) record.set(k,site[k]);
        device.queue.writeBuffer(this.uniform,0,record.bytes);
        if (drawing.picture !== picture) {
            drawing.group = bind(this.gpu,drawing.pipeline,frame,picture.createView(),this.uniform,drawing.paths ?? null);
            drawing.picture = picture;
        }
        if (solid && (this.depth?.width !== width || this.depth.height !== height)) {
            this.depth?.destroy();
            this.depth = device.createTexture({label:'Ice and rock',size:[width,height],format:'depth32float',usage:GPUTextureUsage.RENDER_ATTACHMENT});
        }
        const pass = encoder.beginRenderPass({
            label:name,timestampWrites:times,
            colorAttachments:[{view:target,loadOp:'load',storeOp:'store'}],
            depthStencilAttachment: solid ? {view:this.depth!.createView(),depthLoadOp:'clear',depthClearValue:0,depthStoreOp:'discard'} : undefined,
        });
        pass.setPipeline(drawing.pipeline);
        pass.setBindGroup(0,drawing.group!);
        pass.draw(6,count);
        pass.end();
    }
}
