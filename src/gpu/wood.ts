/** WHY: the trees and their shadows need one list. The card builds it from the stored ground
 * before the colour pass and draws it again upside down wherever there is water. */
import type { Scene } from '../scene/scene.ts';
import type { Charts } from './charts.ts';
import type { Gpu } from './device.ts';
import { Records, structLayout } from './layout.ts';
import { painter, use, type Brush } from './moving.ts';
import { bind, computeProgram, shaderModule, shaderText } from './programs.ts';
import type { Weather } from './weather.ts';

const PINE = shaderText('pine');
const STEMS = structLayout(PINE, 'Stems');
const COUNT = STEMS.fields.count!.offset;
const TREES = 32768;    // close trees alone filled 15,959 places in a wide view over the jungle
const DRAWS = Number(/draws : array<Stems, (\d+)>/.exec(PINE)![1]);
const HOSTS = Number(/HOSTS = (\d+)u/.exec(PINE)![1]);
const CANOPIES = Number(/CANOPIES = (\d+)u/.exec(PINE)![1]);
const SPRAYS = Number(/SPRAYS = (\d+)u/.exec(PINE)![1]);

export class Wood {
    private readonly gpu: Gpu;
    readonly trees: GPUBuffer;     // nearby trunks also determine where woodland fungi grow
    readonly order: GPUBuffer;     // only checks read back the number of host trees
    private fungus!: GPURenderPipeline;
    private shelves!: Brush;
    private grow!: GPUComputePipeline;
    private crown!: GPURenderPipeline;
    private needles!: GPURenderPipeline;
    private resolve!: GPURenderPipeline;
    private samples?: { colour: GPUTexture; depth: GPUTexture; layer: Brush };
    private shade!: GPURenderPipeline;
    private mirror!: GPURenderPipeline;
    private group!: GPUBindGroup;
    private boughs!: Brush;
    private leaves!: Brush;
    private shadows!: Brush;
    private reflection!: Brush;

    constructor(gpu: Gpu) {
        this.gpu = gpu;
        const { STORAGE, INDIRECT, COPY_DST } = GPUBufferUsage;
        const size = structLayout(PINE, 'Pine').size * (TREES + CANOPIES + HOSTS);
        this.trees = gpu.device.createBuffer({ label: 'pines', size, usage: STORAGE | GPUBufferUsage.COPY_SRC });
        const orders = new Records(STEMS, DRAWS);
        orders.set('vertices', 6 * SPRAYS);
        orders.set('vertices', 6, 1);
        orders.set('vertices', 6 * 6, 2); // up to six bracket shelves per trunk
        orders.set('vertices', 6, 3);
        orders.set('first', 6 * SPRAYS, 3); // one splat per distant crown
        // The seed pass reads the number and indices of nearby trunks after the indirect draws.
        this.order = gpu.device.createBuffer({
            label: 'wood', size: orders.bytes.byteLength + (1 + TREES) * Uint32Array.BYTES_PER_ELEMENT,
            usage: STORAGE | INDIRECT | COPY_DST | GPUBufferUsage.COPY_SRC,
        });
        gpu.device.queue.writeBuffer(this.order, 0, orders.bytes);
    }

    async load(format: GPUTextureFormat): Promise<void> {
        const render = painter(this.gpu, format);
        const [b, mushrooms] = await Promise.all([shaderModule(this.gpu, 'branch'), shaderModule(this.gpu, 'bracket')]);
        [this.grow, this.crown, this.shade, this.mirror, this.fungus, this.needles, this.resolve] = await Promise.all([
            computeProgram(this.gpu, 'grove'), render(b, 'bough', 'fir', 'solid'),
            render(b, 'cast_tree', 'under', 'soft'), painter(this.gpu, 'rgba8unorm')(b, 'below', 'reflection', 'reflection'),
            render(mushrooms, 'shelf', 'rind', 'solid'),
            painter(this.gpu, 'rgba8unorm')(b, 'bough', 'leaf', 'wood'), render(b, 'corner', 'forest', 'solid'),
        ]);
    }

    attach(frame: GPUBuffer, scene: Scene, view: GPUTextureView, charts: Charts, air: GPUTextureView[], weather: Weather,
        streams: GPUBuffer, banks: GPUTextureView, depth: GPUTextureView): void {
        const { gpu, trees, crown, shade, mirror } = this;
        const [sun, depths, tiles, , , level, nearer] = charts.looks;
        this.group = bind(gpu, this.grow, frame, scene.ground!.nodes, scene.pages, scene.table, scene.place, scene.look,
            streams, trees, this.order, sun!, depths!, tiles!, level!, nearer!, air[0]!, null, weather.mist, weather.repeat,
            air[3]!, air[4]!, banks, depth);
        this.shelves = { program: this.fungus, group: bind(gpu, this.fungus, frame, view, trees) };
        this.boughs = { program: crown, group: bind(gpu, crown, frame, view, trees, weather.mist, weather.repeat) };
        this.leaves = { program: this.needles, group: bind(gpu, this.needles, frame, view, trees, weather.mist, weather.repeat) };
        this.shadows = { program: shade, group: bind(gpu, shade, frame, view, trees) };
        this.reflection = { program: mirror, group: bind(gpu, mirror, frame, view, trees) };
    }

    plant(encoder: GPUCommandEncoder, pages: number, pass: GPUComputePassDescriptor): void {
        for (let i = 0; i < DRAWS; i++) encoder.clearBuffer(this.order, i * STEMS.size + COUNT, Uint32Array.BYTES_PER_ELEMENT);
        encoder.clearBuffer(this.order, DRAWS * STEMS.size, Uint32Array.BYTES_PER_ELEMENT);
        const compute = encoder.beginComputePass(pass);
        compute.setPipeline(this.grow);
        compute.setBindGroup(0, this.group);
        compute.dispatchWorkgroups(Math.ceil(pages / 64));
        compute.end();
    }

    reflect(pass: GPURenderPassEncoder): void {
        use(pass, this.reflection);
        pass.drawIndirect(this.order, 0);
        pass.drawIndirect(this.order, 3 * STEMS.size);
    }

    releaseSamples(): void {
        this.samples?.colour.destroy();
        this.samples?.depth.destroy();
        this.samples = undefined;
    }

    // Sample the wind-blown branches at the size shown. Only the wood
    // needs four depths. The lake and wildlife still share the main one.
    sample(encoder: GPUCommandEncoder, width: number, height: number, timing: GPUComputePassDescriptor): void {
        if (this.samples?.colour.width !== width || this.samples.colour.height !== height) {
            this.releaseSamples();
            const texture = (format: GPUTextureFormat) => this.gpu.device.createTexture({
                label: 'wood', size: [width, height], format, sampleCount: 4,
                usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
            });
            const colour = texture('rgba8unorm'), depth = texture('depth32float');
            const group = bind(this.gpu, this.resolve, null, null, null, null, null, colour.createView(), depth.createView());
            this.samples = { colour, depth, layer: { program: this.resolve, group } };
        }
        const pass = encoder.beginRenderPass({
            ...timing, label: 'crowns',
            colorAttachments: [{ view: this.samples.colour.createView(), loadOp: 'clear', storeOp: 'store' }],
            depthStencilAttachment: { view: this.samples.depth.createView(), depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' },
        });
        use(pass, this.leaves);
        pass.drawIndirect(this.order, 0);
        pass.drawIndirect(this.order, 3 * STEMS.size);
        pass.end();
    }

    draw(pass: GPURenderPassEncoder, shade: boolean): void {
        if (shade) {
            use(pass, this.shadows);
            pass.drawIndirect(this.order, STEMS.size);
        }
        if (this.samples) {
            use(pass, this.samples.layer);
            pass.draw(3);
        } else {
            use(pass, this.boughs);
            pass.drawIndirect(this.order, 0);
            pass.drawIndirect(this.order, 3 * STEMS.size);
        }
        use(pass, this.shelves);
        pass.drawIndirect(this.order, 2 * STEMS.size);
    }
}
