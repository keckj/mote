/** WHY: keep one immutable route per fish. Only the school centre,
 * current and the opening between the two groups change each frame. */
import { routes } from '../world/school.ts';
import type { Gpu } from './device.ts';
import { Records, structLayout } from './layout.ts';
import { painter, use, type Brush } from './moving.ts';
import { bind, shaderModule, shaderText } from './programs.ts';

const source = shaderText('fish');
const parts = Number(/FISH_PARTS = (\d+)u/.exec(source)![1]);

export class Fish {
    private readonly gpu: Gpu;
    private readonly routes: GPUBuffer;
    private swim!: GPURenderPipeline;
    private plankton!: GPURenderPipeline;
    private school!: Brush;
    private dust!: Brush;

    constructor(gpu: Gpu) {
        this.gpu = gpu;
        const layout = new Records(structLayout(source,'FishPath'),routes.length);
        routes.forEach((v,i) => {
            layout.set('whole',v.slice(0,3),i);
            layout.set('apart',v.slice(3),i);
        });
        this.routes = gpu.device.createBuffer({ label:'fish', size:layout.bytes.byteLength,
            usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST });
        gpu.device.queue.writeBuffer(this.routes,0,layout.bytes);
    }

    async load(format: GPUTextureFormat): Promise<void> {
        const render = painter(this.gpu,format);
        const fish = await shaderModule(this.gpu,'fish');
        [this.swim,this.plankton] = await Promise.all([
            render(fish,'swim','scales','solid'),
            render(fish,'suspended','glimmer','light'),
        ]);
    }

    attach(frame: GPUBuffer, picture: GPUTextureView): void {
        this.school = { program:this.swim, group:bind(this.gpu,this.swim,frame,picture,this.routes) };
        this.dust = { program:this.plankton, group:bind(this.gpu,this.plankton,frame,picture) };
    }

    draw(pass: GPURenderPassEncoder, underwater: boolean, fish: boolean): void {
        if (fish) {
            use(pass,this.school);
            pass.draw(6*parts,routes.length);
        }
        if (underwater) {
            use(pass,this.dust);
            pass.draw(6,2304);
        }
    }
}
