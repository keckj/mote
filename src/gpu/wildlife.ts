/** WHY: animal poses stay on the card. One small pass finds the ground
 * under their feet before their shadows and coats are drawn at full size. */
import type { Scene } from '../scene/scene.ts';
import type { Gpu } from './device.ts';
import type { Charts } from './charts.ts';
import { structLayout } from './layout.ts';
import { bind, computeProgram, shaderModule, shaderText } from './programs.ts';
import { painter, use, type Brush } from './moving.ts';
import { Pollen } from './pollen.ts';

const herd = shaderText('herd');
const local = Number(/LOCAL = (\d+)u/.exec(herd)![1]);
const roaming = Number(/ROAMING = (\d+)u/.exec(herd)![1]);
const pelt = shaderText('pelt');
const batches = Number(/BATCHES = (\d+)u/.exec(pelt)![1]);
const parts = Number(/PARTS = (\d+)u/.exec(pelt)![1]);
const goose = Number(/GOOSE_PARTS = (\d+)u/.exec(shaderText('goose'))![1]);
const feathers = Number(/PARTS = (\d+)u/.exec(shaderText('kite'))![1]);
const BIRDS = Number(/BROOD = (\d+)u/.exec(shaderText('paddle'))![1]);
const DUCK = Number(/DUCK_PARTS = (\d+)u/.exec(shaderText('duck'))![1]);
const animals = local+roaming;
const insects = shaderText('insect');
const shoots = Number(/SHOOTS = (\d+)u/.exec(insects)![1]);
const pieces = Number(/PIECES = (\d+)u/.exec(insects)![1]);
const bristles = Number(/BRISTLES = (\d+)u/.exec(insects)![1]);
const visitors = Number(/VISITORS = (\d+)u/.exec(insects)![1]);

export class Wildlife {
    readonly poses: GPUBuffer;
    readonly lobes: GPUBuffer;
    private readonly locks: GPUBuffer;
    private readonly order: GPUBuffer;
    private arrange!: GPUComputePipeline;
    private tufts!: GPUBindGroup;
    private shape!: GPUComputePipeline;
    private parts!: GPUBindGroup;
    private below!: GPURenderPipeline;
    private reflected!: Brush;
    private fur!: GPURenderPipeline;
    private hairs!: Brush;
    private tracks!: GPUComputePipeline;
    private feet!: GPUBindGroup;
    private coat!: GPURenderPipeline;
    private shadow!: GPURenderPipeline;
    private walking!: Brush;
    private shade!: Brush;
    private geese!: GPURenderPipeline;
    private passing!: Brush;
    private kite!: GPURenderPipeline;
    private circling!: Brush;
    private leaf!: GPURenderPipeline;
    private crawl!: GPURenderPipeline;
    private cast!: GPURenderPipeline;
    private blades!: Brush;
    private creeping!: Brush;
    private shadows!: Brush;
    private halo!: GPURenderPipeline;
    private emitting!: Brush;
    pollen!: Pollen;

    private readonly gpu: Gpu;
    constructor(gpu: Gpu) {
        this.gpu = gpu;
        const storage = GPUBufferUsage.STORAGE;
        const buffer = (label: string, count: number, usage = storage) => gpu.device.createBuffer({
            label, size: count * structLayout(pelt,label).size, usage,
        });
        this.lobes = buffer('Lobe',(animals+BIRDS)*parts,storage | GPUBufferUsage.COPY_SRC);
        this.locks = buffer('Locks',(animals+BIRDS)*parts*batches);
        this.order = gpu.device.createBuffer({ label: 'fur order',
            size: structLayout(pelt,'BrushOrder').size+(animals+BIRDS)*Uint32Array.BYTES_PER_ELEMENT,
            usage: storage | GPUBufferUsage.INDIRECT | GPUBufferUsage.COPY_DST });
        this.poses = gpu.device.createBuffer({ label: 'herd', size: animals*structLayout(herd,'Pose').size,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
    }

    async load(format: GPUTextureFormat): Promise<void> {
        const render = painter(this.gpu,format);
        const [tracks, shape, arrange, coat, kite, bugs] = await Promise.all([
            computeProgram(this.gpu,'tracks'), computeProgram(this.gpu,'mammal'), computeProgram(this.gpu,'comb'),
            shaderModule(this.gpu,'coat'), shaderModule(this.gpu,'kite'), shaderModule(this.gpu,'insect'),
        ]);
        this.tracks = tracks;
        this.shape = shape;
        this.arrange = arrange;
        const pollen = render(bugs,'pollen','spark','light');
        [this.coat,this.shadow,this.kite,this.fur,this.geese,this.below,this.leaf,this.crawl,this.cast,this.halo,this.pollen] = await Promise.all([
            render(coat,'roam','coat','solid'),render(coat,'near_feet','underfoot','soft'),render(kite,'soar','coat','solid'),
            render(coat,'strand','fibre','soft'),render(kite,'goose','coat','solid'),
            painter(this.gpu,'rgba8unorm')(coat,'below','coat','reflection'),
            render(bugs,'shoot','blade','solid'), render(bugs,'crawl','chitin','solid'), render(bugs,'footprint','shade_leaf','soft'),
            render(bugs,'lantern','shine','light'),
            pollen.then(program => new Pollen(this.gpu,program)),
        ]);
    }

    attach(frame: GPUBuffer, scene: Scene, picture: GPUTextureView, charts: Charts): void {
        const { gpu, poses } = this;
        const { nodes, field, streams } = scene.ground!;
        const [sun, depths, tiles, , , level, nearer] = charts.looks;
        this.feet = bind(gpu,this.tracks,frame,nodes,field,streams,poses,sun!,depths!,nearer!,tiles!,level!);
        this.parts = bind(gpu,this.shape,frame,poses,this.lobes,this.order);
        this.tufts = bind(gpu,this.arrange,this.lobes,this.order,this.locks);
        this.reflected = { program: this.below, group: bind(gpu,this.below,frame,picture,null,this.lobes) };
        this.hairs = { program: this.fur, group: bind(gpu,this.fur,frame,picture,null,this.lobes,this.locks) };
        this.passing = { program: this.geese, group: bind(gpu,this.geese,frame,picture) };
        this.blades = { program: this.leaf, group: bind(gpu,this.leaf,frame,picture) };
        this.pollen.attach(frame,picture);
        this.creeping = { program: this.crawl, group: bind(gpu,this.crawl,frame,picture) };
        this.emitting = { program: this.halo, group: bind(gpu,this.halo,frame,picture) };
        this.shadows = { program: this.cast, group: bind(gpu,this.cast,frame,picture) };
        this.circling = { program: this.kite, group: bind(gpu,this.kite,frame,picture) };
        this.walking = { program: this.coat, group: bind(gpu,this.coat,frame,picture,null,this.lobes) };
        this.shade = { program: this.shadow, group: bind(gpu,this.shadow,frame,picture,poses) };
    }

    place(encoder: GPUCommandEncoder, land: boolean): void {
        encoder.clearBuffer(this.order);
        const pass = encoder.beginComputePass({ label: 'hooves and coats' });
        if (land) {
            pass.setPipeline(this.tracks);
            pass.setBindGroup(0,this.feet);
            pass.dispatchWorkgroups(animals);
        }
        pass.setPipeline(this.shape);
        pass.setBindGroup(0,this.parts);
        pass.dispatchWorkgroups(BIRDS+(land ? animals : 0));
        pass.setPipeline(this.arrange);
        pass.setBindGroup(0,this.tufts);
        pass.dispatchWorkgroups(animals+BIRDS);
        pass.end();
    }

    draw(pass: GPURenderPassEncoder, shadows: boolean): void {
        if (shadows) {
            use(pass,this.shade);
            pass.draw(6*5,animals); // trunk and four close contacts for bears and wolves
        }
        use(pass,this.circling);
        pass.draw(6*feathers,2);
        use(pass,this.walking);
        pass.draw(6*parts,animals);
    }

    herbs(pass: GPURenderPassEncoder, insects: boolean, shade: boolean, close: boolean): void {
        use(pass,this.blades);
        pass.draw(6,5*shoots);
        if (insects && shade) {
            use(pass,this.shadows);
            pass.draw(6*pieces,visitors);
        }
        use(pass,this.creeping);
        pass.draw(6*pieces,shoots+(insects ? visitors : 0));
        if (insects && close) pass.draw(6*bristles,visitors,6*pieces,shoots);
        if (insects) {
            use(pass,this.emitting);
            pass.draw(6);
        }
    }

    migrate(pass: GPURenderPassEncoder, count: number): void {
        use(pass,this.passing);
        pass.draw(6*goose,count);
    }

    swim(pass: GPURenderPassEncoder, mirror: boolean): void {
        use(pass,mirror ? this.reflected : this.walking);
        pass.draw(6*DUCK,BIRDS,0,animals);
    }

    comb(pass: GPURenderPassEncoder): void {
        use(pass,this.hairs);
        pass.drawIndirect(this.order,0);
    }
}
