/** WHY: lay the pools and the current against the finished ground, then reflect the lights only
 * where the water passed its depth test. The channel also tells the wood where trees cannot grow. */
import { reaches } from '../world/streams.ts';
import type { Mirror } from '../world/valley.ts';
import type { Gpu } from './device.ts';
import { painter, use, type Brush } from './moving.ts';
import { bind, shaderModule, shaderText } from './programs.ts';
import type { Weather } from './weather.ts';

export class Water {
    private readonly count = reaches + Number(/STATIONS = (\d+)u/.exec(shaderText('creek'))![1]) - 1;
    private readonly gpu: Gpu;
    private readonly smooth: GPUSampler;
    private submerged!: GPURenderPipeline;
    private blue!: Brush;
    private water!: GPURenderPipeline;
    private shine!: GPURenderPipeline;
    private river!: Brush;
    private whale!: Brush;
    private reflected?: GPUTexture;
    private distance?: GPUTexture;
    mirror!: GPURenderPassDescriptor;

    constructor(gpu: Gpu) {
        this.gpu = gpu;
        this.smooth = gpu.device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
    }

    async load(format: GPUTextureFormat, flight: GPUShaderModule): Promise<void> {
        const render = painter(this.gpu, format);
        const water = await shaderModule(this.gpu, 'water');
        [this.water, this.shine, this.submerged] = await Promise.all([
            render(water, 'sheet', 'water', 'solid'), render(flight, 'reflected', 'streak', 'glint'),
            render(water, 'basin', 'submerged', 'soft'),
        ]);
    }

    attach(frame: GPUBuffer, view: GPUTextureView, streams: GPUBuffer, weather: Weather, swarm: GPUBuffer,
        seen: GPUBuffer, air: GPUTextureView[], banks: GPUTextureView, depth: GPUTextureView, picture: GPUTexture): void {
        const { gpu, water, shine } = this;
        // Resolve overlapping branches against one another before the water bends
        // their image. The lake keeps its own depth for the flock and the shore.
        const size = [picture.width, picture.height];
        if (this.reflected?.width !== picture.width || this.reflected.height !== picture.height) {
            this.reflected?.destroy();
            this.distance?.destroy();
            const usage = GPUTextureUsage.RENDER_ATTACHMENT;
            this.reflected = gpu.device.createTexture({ label: 'reflected wood', size, format: 'rgba8unorm',
                usage: usage | GPUTextureUsage.TEXTURE_BINDING });
            this.distance = gpu.device.createTexture({ label: 'reflected depth', size, format: 'depth32float', usage });
        }
        const trees = this.reflected.createView();
        this.mirror = {
            label: 'wood in the lake',
            colorAttachments: [{ view: trees, clearValue: [0,0,0,0], loadOp: 'clear', storeOp: 'store' }],
            depthStencilAttachment: { view: this.distance!.createView(), depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'discard' },
        };
        this.river = { program: water, group: bind(gpu, water, frame, view, streams, weather.mist, weather.repeat, this.smooth,
            seen, air[3]!, air[4]!, banks, depth, trees, air[0]!, air[1]!) };
        this.blue = { program: this.submerged, group: bind(gpu, this.submerged, frame, view, null, weather.mist,
            weather.repeat, this.smooth, null, null, null, null, null, null, air[0]!, air[1]!) };
        this.whale = { program: shine, group: bind(gpu, shine, frame, null, swarm) };
    }

    below(pass: GPURenderPassEncoder): void {
        use(pass, this.blue);
        pass.draw(6);
    }

    lake(pass: GPURenderPassEncoder, { first, end }: Mirror, lights: number): void {
        use(pass, this.river);
        pass.draw(6, end - first, 0, first);
        if (lights) {
            use(pass, this.whale);
            pass.draw(6, lights);
        }
    }

    rest(pass: GPURenderPassEncoder, lake: Mirror | null): void {
        use(pass, this.river);
        const start = lake?.end ?? 0;
        if (lake?.first) pass.draw(6, lake.first);
        pass.draw(6, this.count - start, 0, start);
    }
}
