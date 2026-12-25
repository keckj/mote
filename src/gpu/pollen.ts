/** WHY: a distant flower needs only the first few thousand pairs.
 * Fetch the rest with them once, on approaching the flower. */
import type { Gpu } from './device.ts';
import { bind, shaderText } from './programs.ts';
import { structLayout } from './layout.ts';

const POINTS = new URL('../world/pollen.bin',import.meta.url);
const COUNT = 32768;

export class Pollen {
    private readonly gpu: Gpu;
    private readonly program: GPURenderPipeline;
    private paths?: GPUBuffer;
    private loading?: Promise<void>;
    private frame!: GPUBuffer;
    private picture!: GPUTextureView;
    private group?: GPUBindGroup;
    private count = 0;
    failed = false;

    constructor(gpu: Gpu, program: GPURenderPipeline) {
        this.gpu = gpu;
        this.program = program;
    }

    attach(frame: GPUBuffer, picture: GPUTextureView): void {
        this.frame = frame;
        this.picture = picture;
        this.group = undefined;
    }

    private async fetch(): Promise<void> {
        const response = await fetch(POINTS);
        const data = await response.arrayBuffer();
        if (!response.ok || data.byteLength!==COUNT*structLayout(shaderText('pollen'),'Grain').size) {
            throw new Error('Could not load the pollen paths.');
        }
        const { device } = this.gpu;
        this.paths = device.createBuffer({ label:'pollen', size:data.byteLength, usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST });
        device.queue.writeBuffer(this.paths,0,data);
    }

    get ready(): boolean { return !!this.paths; }

    load(): Promise<void> {
        this.failed = false;
        return this.loading ??= this.fetch().catch(() => {
            this.loading = undefined;
            this.failed = true;
        });
    }

    /** Each prefix of half the length still samples both shapes.
     * Fade in just the newest half while moving between two sizes. */
    prepare(span: number): number {
        if (!this.paths) {
            if (!this.loading && !this.failed) void this.load();
            return 0;
        }
        const visible = COUNT*Math.max(1/16,Math.min(1,(span/440)**2));
        this.count = 2**Math.ceil(Math.log2(visible));
        return visible;
    }

    draw(pass: GPURenderPassEncoder): void {
        this.group ??= bind(this.gpu,this.program,this.frame,this.picture,this.paths!);
        pass.setPipeline(this.program);
        pass.setBindGroup(0,this.group);
        pass.draw(6,this.count);
    }
}
