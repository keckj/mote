/** WHY: the air has one small volume of noise, and the clouds need only a fraction of the pixels of the ground. */
import type { Gpu } from './device.ts';
import { bind, computeProgram } from './programs.ts';

const usage = (): number => GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING;
const FACE = 1024;
const LEVELS = 1 + Math.log2(FACE);

export class Weather {
    private readonly volume: GPUTexture;
    readonly mist: GPUTextureView;
    readonly fronts: GPUTextureView;
    private readonly globe: GPUTexture;
    readonly repeat: GPUSampler;
    private readonly gpu: Gpu;
    private readonly smooth: GPUSampler;
    private cloud: GPUTexture | null = null;
    private depth: GPUTexture | null = null;
    private clouds: GPUComputePipeline | null = null;
    private group: GPUBindGroup | null = null;

    constructor(gpu: Gpu) {
        this.gpu = gpu;
        this.smooth = gpu.device.createSampler({ minFilter: 'linear', magFilter: 'linear' });
        this.repeat = gpu.device.createSampler({
            minFilter: 'linear', magFilter: 'linear', mipmapFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat',
        });
        this.volume = gpu.device.createTexture({
            label: 'vapour', size: [128, 128, 128], dimension: '3d', mipLevelCount: 8, format: 'rgba8unorm', usage: usage(),
        });
        this.mist = this.volume.createView();
        this.globe = gpu.device.createTexture({
            label: 'weather fronts', size: [FACE,FACE,6], mipLevelCount: LEVELS, format: 'rgba8unorm', usage: usage(),
        });
        this.fronts = this.globe.createView({ dimension: 'cube' });
    }

    async load(): Promise<void> {
        const { gpu } = this;
        const [noise, reduce, clouds, map, average] = await Promise.all([
            computeProgram(gpu, 'vapour'), computeProgram(gpu, 'vapour-level'), computeProgram(gpu, 'clouds'),
            computeProgram(gpu, 'front-map'), computeProgram(gpu, 'front-level'),
        ]);
        const slice = (baseMipLevel: number) => this.volume.createView({ baseMipLevel, mipLevelCount: 1 });
        this.clouds = clouds;
        const encoder = gpu.device.createCommandEncoder();
        const pass = encoder.beginComputePass({ label: 'vapour' });
        pass.setPipeline(noise);
        pass.setBindGroup(0, bind(gpu, noise, slice(0)));
        pass.dispatchWorkgroups(32, 32, 32);
        pass.end();
        for (let i = 1; i < this.volume.mipLevelCount; i++) {
            const step = encoder.beginComputePass({ label: 'average vapour' });
            step.setPipeline(reduce);
            step.setBindGroup(0, bind(gpu, reduce, slice(i-1), this.smooth, slice(i)));
            const n = Math.ceil((this.volume.width >> i) / 4);
            step.dispatchWorkgroups(n, n, n);
            step.end();
        }
        // Work in cube faces only during construction. The sampler reads
        // across their edges and between levels throughout a flight.
        const faces = (baseMipLevel: number) => this.globe.createView({ dimension:'2d-array', baseMipLevel, mipLevelCount:1 });
        for (let i=0; i<LEVELS; i++) {
            const step = encoder.beginComputePass({ label: 'weather fronts' });
            step.setPipeline(i ? average : map);
            step.setBindGroup(0, i ? bind(gpu,average,faces(i-1),this.smooth,faces(i)) : bind(gpu,map,this.mist,this.repeat,faces(0)));
            const n = Math.ceil((FACE >> i)/8);
            step.dispatchWorkgroups(n,n,6);
            step.end();
        }
        gpu.device.queue.submit([encoder.finish()]);
    }

    /** The flight check follows the opacity before the ground is mixed in. */
    get layer(): GPUTexture { return this.cloud!; }

    /** Keep the full bank for open sky and two views cut at the
     * nearest and furthest ground under each cloud texel. */
    attach(frame: GPUBuffer, air: GPUTextureView[], width: number, height: number, seen: GPUBuffer) {
        const { gpu, mist, repeat, smooth } = this;
        const step = Math.max(2, height / 720);
        const size = [Math.ceil(width / step), Math.ceil(height / step)];
        this.cloud?.destroy();
        this.depth?.destroy();
        this.cloud = gpu.device.createTexture({ label: 'clouds', size: [...size, 3], format: 'rgba16float', usage: usage() | GPUTextureUsage.COPY_SRC });
        this.depth = gpu.device.createTexture({ label: 'cloud distance', size, format: 'rgba32float', usage: usage() });
        const banks = this.cloud.createView({ dimension: '2d-array' }), depth = this.depth.createView();
        this.group = bind(gpu, this.clouds!, frame, air[0]!, air[1]!, smooth, mist, repeat, banks, depth, this.fronts, seen);
        return { banks, depth, bindings: [mist, repeat, banks, depth] };
    }

    draw(encoder: GPUCommandEncoder, pass: GPUComputePassDescriptor): void {
        const { clouds, group, cloud } = this;
        if (!clouds || !group || !cloud) return;
        const compute = encoder.beginComputePass(pass);
        compute.setPipeline(clouds);
        compute.setBindGroup(0, group);
        compute.dispatchWorkgroups(Math.ceil(cloud.width / 8), Math.ceil(cloud.height / 8));
        compute.end();
    }
}
