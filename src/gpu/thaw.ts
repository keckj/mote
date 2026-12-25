/** WHY: the chart and the ground share the same survey. A single optional
 * download includes the paths which gave each valley its arrival dates. */
import type { Gpu } from './device.ts';
import { bind, shaderModule, shaderText } from './programs.ts';
import { structLayout } from './layout.ts';

const DATA = new URL('../world/thaw.bin', import.meta.url);
const WIDTH = 1024, HEIGHT = 512, STREAMS = 8192;

export class Thaw {
    private readonly gpu: Gpu;
    private readonly format: GPUTextureFormat;
    private readonly survey: GPUTexture;
    readonly basins: GPUTextureView;
    private pending?: Promise<void>;
    private streams?: GPUBuffer;
    private program!: GPURenderPipeline;
    private picture?: GPUTexture;
    private group!: GPUBindGroup;

    constructor(gpu: Gpu, format: GPUTextureFormat) {
        this.gpu = gpu;
        this.format = format;
        this.survey = gpu.device.createTexture({
            label: 'Mars basins', size: [WIDTH,HEIGHT], format: 'rgba8unorm',
            usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
        });
        this.basins = this.survey.createView();
    }

    private async prepare(): Promise<void> {
        const { device } = this.gpu;
        const response = await fetch(DATA);
        const data = await response.arrayBuffer();
        const size = STREAMS*structLayout(shaderText('streams'),'Stream').size;
        const row = WIDTH*4;
        if (!response.ok || data.byteLength !== row*HEIGHT+size) throw new Error('Missing survey of Mars');
        const module = await shaderModule(this.gpu,'streams');
        // A whole front may cover one pixel at the limb. Keep its colour
        // bounded even where many of the paths cross.
        const over: GPUBlendComponent = { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' };
        this.program = await device.createRenderPipelineAsync({
            label: 'Polar streams', layout: 'auto', vertex: { module, entryPoint: 'place' },
            fragment: { module, entryPoint: 'shine', targets: [{ format: this.format, blend: { color: over, alpha: {srcFactor:'zero',dstFactor:'one'} } }] },
        });
        device.queue.writeTexture({texture:this.survey},data,{bytesPerRow:row},[WIDTH,HEIGHT]);
        this.streams = device.createBuffer({label:'Ice and seeds',size,usage: GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});
        device.queue.writeBuffer(this.streams,0,data,row*HEIGHT,size);
    }

    get ready(): boolean { return !!this.streams; }

    load(): Promise<void> {
        return this.pending ??= this.prepare().catch(error => {
            this.pending = undefined;
            throw error;
        });
    }

    draw(encoder: GPUCommandEncoder, times: GPURenderPassDescriptor['timestampWrites'],
         frame: GPUBuffer, picture: GPUTexture, target: GPUTextureView): void {
        if (picture !== this.picture) {
            this.picture = picture;
            this.group = bind(this.gpu,this.program,frame,picture.createView(),this.streams!);
        }
        const pass = encoder.beginRenderPass({
            label: 'Polar streams', timestampWrites: times,
            colorAttachments: [{ view:target, loadOp:'load', storeOp:'store' }],
        });
        pass.setPipeline(this.program);
        pass.setBindGroup(0,this.group);
        pass.draw(6,STREAMS*2);
        pass.end();
    }
}
