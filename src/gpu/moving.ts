/** WHY: all of the moving layers draw splats against the same depth. Only the reflected flock tests
 * against water already drawn. The mirrored wood writes a separate depth and coverage. */
import type { Gpu } from './device.ts';

type Kind = 'depth' | 'stems' | 'soft' | 'light' | 'solid' | 'reflection' | 'glint' | 'wood';
export function painter(gpu: Gpu, format: GPUTextureFormat) {
    const blend: GPUBlendState = {
        color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' },
        alpha: { srcFactor: 'zero', dstFactor: 'one' },
    };
    return (module: GPUShaderModule, vertex: string, fragment: string, kind: Kind): Promise<GPURenderPipeline> => {
        const mirror = kind === 'reflection';
        const bright = kind === 'light' || kind === 'glint';
        return gpu.device.createRenderPipelineAsync({
            label: vertex, layout: 'auto',
            vertex: { module, entryPoint: vertex },
            multisample: { count: kind === 'wood' ? 4 : 1 },
            fragment: { module, entryPoint: fragment, targets: [{
                format, writeMask: kind === 'depth' ? 0 : GPUColorWrite.ALL,
                blend: mirror || kind === 'wood' ? undefined : bright ? { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: blend.alpha } : blend,
            }] },
            depthStencil: {
                format: 'depth32float', depthCompare: kind === 'glint' ? 'less' : kind === 'stems' ? 'equal' : 'greater',
                depthWriteEnabled: mirror || kind === 'depth' || kind === 'solid' || kind === 'wood',
            },
        });
    };
}

export interface Brush { program: GPURenderPipeline; group: GPUBindGroup }

export function use(pass: GPURenderPassEncoder, brush: Brush): void {
    pass.setPipeline(brush.program);
    pass.setBindGroup(0, brush.group);
}
