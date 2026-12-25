/** WHY: wind moves these splats independently of the eye. Draw them at screen size, after the ground's
 * history, asking for depth from the finished ground. No moving splat leaves a trail in the next frame. */
import type { Mirror } from '../world/valley.ts';
import type { Scene } from '../scene/scene.ts';
import type { Charts } from './charts.ts';
import type { Gpu } from './device.ts';
import { Records, structLayout } from './layout.ts';
import { bind, computeProgram, shaderModule, shaderText } from './programs.ts';
import { painter, use, type Brush } from './moving.ts';
import { Flights } from './flights.ts';
import { Fish } from './fish.ts';
import { Wildlife } from './wildlife.ts';
import { Wood } from './wood.ts';
import { Water } from './water.ts';
import type { Weather } from './weather.ts';

const DRAW = structLayout(shaderText('meadow'), 'Draw');
const COUNT = DRAW.fields.count!.offset;
const CASCADE = shaderText('cascade');
const MAIN = Number(/MAIN = (\d+)u/.exec(CASCADE)![1]);
const TRIBUTARY = Number(/TRIBUTARY = (\d+)u/.exec(CASCADE)![1]);

const WINGS = Number(/PARTS = (\d+)u/.exec(shaderText('butterfly'))![1]);

interface Layers {
    pollen: boolean;
    basin: { wet: number; fish: boolean } | null;
    herbs: boolean;
    close: boolean;
    insects: boolean;
    ducks: boolean;
    wildlife: boolean;
    meadow: boolean;
    flock: boolean;
    water: boolean;
    reflection: Mirror | null;
    trees: boolean;
    shade: boolean;
    falls: boolean;
    snow: boolean;
    migration: boolean;
}

export class Life {
    private readonly gpu: Gpu;
    private readonly format: GPUTextureFormat;
    readonly wood: Wood;
    private readonly water: Water;
    readonly grass: GPUBuffer;
    private readonly extra: Brush[] = [];
    private cluster!: GPURenderPipeline;
    private silhouette!: GPURenderPipeline;
    private readonly picked: GPUBuffer;
    private readonly groups: GPUBuffer;
    private seed: GPUComputePipeline | null = null;
    private pick: GPUBindGroup | null = null;
    readonly order: GPUBuffer;     // only checks read back the number of caps
    private depth: GPUTexture | null = null;
    private meadow: GPUComputePipeline | null = null;
    private seeds: GPUBindGroup | null = null;
    private shade: GPURenderPipeline | null = null;
    private fires: GPURenderPipeline | null = null;
    private foot: GPUBindGroup | null = null;
    private flies: GPUBindGroup | null = null;
    private cover: GPURenderPipeline | null = null;
    private nearest: GPUBindGroup | null = null;
    private fungi!: GPURenderPipeline;
    private caps!: GPUBindGroup;
    private blades: GPURenderPipeline | null = null;
    private steer: GPUComputePipeline | null = null;
    private journey: GPUBindGroup | null = null;
    private readonly fish: Fish;
    readonly wildlife: Wildlife;
    readonly flights: Flights;
    private readonly air: GPURenderPipeline[] = [];
    private drifting: Brush[] = [];
    private visiting!: GPURenderPipeline;
    private pollinators!: Brush;
    private readonly flight: GPURenderPipeline[] = [];
    private wings: GPUBindGroup[] = [];
    private stems: GPUBindGroup | null = null;

    constructor(gpu: Gpu, format: GPUTextureFormat) {
        this.gpu = gpu;
        this.format = format;
        this.water = new Water(gpu);
        this.wood = new Wood(gpu);
        this.wildlife = new Wildlife(gpu);
        this.fish = new Fish(gpu);
        const { STORAGE, INDIRECT, COPY_DST } = GPUBufferUsage;
        const tuft = shaderText('tuft');
        const extra = ['EXTRA','CAPS','VISITS'].reduce((sum,key) => sum + Number(new RegExp(key+' = ([0-9]+)u').exec(tuft)![1]),0);
        const size = structLayout(tuft,'Tuft').size*(131072+extra);
        this.flights = new Flights(gpu);
        this.grass = gpu.device.createBuffer({ label: 'tufts', size, usage: STORAGE | GPUBufferUsage.COPY_SRC });
        this.picked = gpu.device.createBuffer({ label: 'nearby pages', size: 65535 * structLayout(shaderText('tuft'), 'SeedPage').size, usage: STORAGE });
        this.groups = gpu.device.createBuffer({ label: 'seed count', size: 12, usage: STORAGE | INDIRECT | COPY_DST });
        gpu.device.queue.writeBuffer(this.groups, 0, new Uint32Array([0, 1, 1]));
        const orders = new Records(DRAW, 5);
        orders.set('vertices', WINGS * 6, 4);
        orders.set('vertices', 3 * 6); // permanent blades
        orders.set('vertices', 10 * 6, 3); // extra blades or petals
        orders.set('vertices', 6, 1);   // one shadow and at most one firefly per clump
        orders.set('vertices', 4 * 6, 2); // foot, stalk, cap and ring
        this.order = gpu.device.createBuffer({ label: 'stems', size: orders.bytes.byteLength, usage: STORAGE | INDIRECT | COPY_DST | GPUBufferUsage.COPY_SRC });
        gpu.device.queue.writeBuffer(this.order, 0, orders.bytes);
    }

    async load(): Promise<void> {
        const { gpu, format } = this;
        const [blade, habitat, flight, spray, cascade, mushroom, butterfly] = await Promise.all([
            shaderModule(gpu, 'blade'), shaderModule(gpu, 'habitat'), shaderModule(gpu, 'flight'), shaderModule(gpu, 'spray'),
            shaderModule(gpu, 'cascade'), shaderModule(gpu, 'mushroom'), shaderModule(gpu,'butterfly'), this.flights.load(),
        ]);
        const render = painter(gpu, format);
        const [steer, seed, meadow, cover, blades, shade, fires, birds, lights, passage, falls, snow, fungi, silhouette, cluster, visiting] = await Promise.all([
            computeProgram(gpu, 'swarm'), computeProgram(gpu, 'seed'), computeProgram(gpu, 'meadow'),
            render(blade, 'corner', 'show', 'depth'), render(blade, 'corner', 'show', 'stems'),
            render(habitat, 'base', 'shade', 'soft'), render(habitat, 'firefly', 'flash', 'light'),
            render(flight, 'birds', 'bird', 'soft'), render(flight, 'lights', 'glow', 'light'),
            render(flight, 'passage', 'silhouette', 'soft'), render(cascade, 'falls', 'torrent', 'soft'), render(spray, 'flurry', 'misty', 'soft'),
            render(mushroom, 'cap', 'fruit', 'solid'),
            render(blade, 'cluster', 'show', 'depth'), render(blade, 'cluster', 'show', 'stems'),
            render(butterfly,'flutter','coat','solid'),
            this.water.load(format, flight), this.wood.load(format), this.wildlife.load(format), this.fish.load(format),
        ]);
        this.visiting = visiting;
        this.steer = steer;
        this.seed = seed;
        this.shade = shade;
        this.fires = fires;
        this.cover = cover;
        this.meadow = meadow;
        this.blades = blades;
        this.fungi = fungi;
        this.cluster = cluster;
        this.silhouette = silhouette;
        this.flight.push(birds, lights);
        this.air.push(passage, falls, snow);
    }

    attach(frame: GPUBuffer, scene: Scene, picture: GPUTexture, charts: Charts, air: GPUTextureView[], weather: Weather,
        seen: GPUBuffer, banks: GPUTextureView, depth: GPUTextureView, basins: GPUTextureView): void {
        const { gpu, grass, order } = this;
        const [sun, depths, tiles, , , level, nearer] = charts.looks;
        const view = picture.createView();
        const { paths, swarm } = this.flights.current;
        this.wildlife.attach(frame,scene,view,charts);
        this.fish.attach(frame,view);
        this.wood.attach(frame, scene, view, charts, air, weather, scene.ground!.streams, banks, depth);
        this.water.attach(frame, view, scene.ground!.streams, weather, swarm, seen, air, banks, depth, picture);
        this.pick = bind(gpu, this.seed!, frame, scene.ground!.nodes, scene.pages, this.picked, this.groups,
            this.wood.trees, this.wood.order);
        this.foot = bind(gpu, this.shade!, frame, view, grass);
        this.flies = bind(gpu, this.fires!, frame, view, grass);
        this.nearest = bind(gpu, this.cover!, frame, view, grass);
        this.seeds = bind(gpu, this.meadow!, frame, scene.ground!.streams, scene.pages, scene.table, scene.place, scene.look, grass,
            order, sun!, depths!, tiles!, level!, nearer!, air[0]!, air[2]!, weather.mist, weather.repeat, null, this.picked, basins);
        this.journey = bind(gpu, this.steer!, frame, paths, swarm);
        this.drifting = this.air.map((program, i) => ({
            program, group: i === 1 ? bind(gpu, program, frame, view, weather.mist, weather.repeat) : bind(gpu, program, frame, view),
        }));
        this.wings = this.flight.map((p) => bind(gpu, p, frame, view, swarm));
        this.caps = bind(gpu, this.fungi, frame, view, grass);
        this.pollinators = { program: this.visiting, group: bind(gpu,this.visiting,frame,view,grass) };
        this.stems = bind(gpu, this.blades!, frame, view, grass);
        this.extra.length = 0;
        for (const program of [this.silhouette, this.cluster]) {
            this.extra.push({ program, group: bind(gpu, program, frame, view, grass) });
        }
    }

    grow(encoder: GPUCommandEncoder, pages: number, pass: GPUComputePassDescriptor): void {
        encoder.clearBuffer(this.order, COUNT, 4);
        encoder.clearBuffer(this.order, DRAW.size + COUNT, 4);
        encoder.clearBuffer(this.order, 2 * DRAW.size + COUNT, 4);
        encoder.clearBuffer(this.order, 3 * DRAW.size + COUNT, 4);
        encoder.clearBuffer(this.order, 4 * DRAW.size + COUNT, 4);
        encoder.clearBuffer(this.groups, 0, 4);
        const compute = encoder.beginComputePass(pass);
        compute.setPipeline(this.seed!);
        compute.setBindGroup(0, this.pick!);
        compute.dispatchWorkgroups(Math.ceil(pages / 64));
        compute.setPipeline(this.meadow!);
        compute.setBindGroup(0, this.seeds!);
        compute.dispatchWorkgroupsIndirect(this.groups, 0);
        compute.end();
    }

    fly(encoder: GPUCommandEncoder, pass: GPUComputePassDescriptor): void {
        const compute = encoder.beginComputePass(pass);
        compute.setPipeline(this.steer!);
        compute.setBindGroup(0, this.journey!);
        compute.dispatchWorkgroups(this.flights.current.count / 64);
        compute.end();
    }

    draw(encoder: GPUCommandEncoder, pass: GPUComputePassDescriptor, target: GPUTextureView, width: number, height: number, layers: Layers): void {
        const { count } = this.flights.current;
        const { meadow, flock, water, trees, reflection, shade } = layers;
        if (width !== this.depth?.width || height !== this.depth.height) {
            this.depth?.destroy();
            this.depth = this.gpu.device.createTexture({
                label: 'stems', size: [width, height], format: 'depth32float', usage: GPUTextureUsage.RENDER_ATTACHMENT,
            });
        }
        if (layers.wildlife || layers.ducks) this.wildlife.place(encoder,layers.wildlife);
        if (reflection && (trees || layers.ducks)) {
            const reflected = encoder.beginRenderPass(this.water.mirror);
            if (trees) this.wood.reflect(reflected);
            if (layers.ducks && reflection.first === 0) {
                this.wildlife.swim(reflected,true);
            }
            reflected.end();
        }
        const render = encoder.beginRenderPass({
            ...pass, colorAttachments: [{ view: target, loadOp: 'load', storeOp: 'store' }],
            depthStencilAttachment: { view: this.depth.createView(), depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'discard' },
        });
        if (reflection) {
            this.water.lake(render, reflection, flock ? count : 0);
        }
        if (water) this.water.rest(render, reflection);
        if (trees) this.wood.draw(render, shade);
        if (layers.wildlife) this.wildlife.draw(render,shade);
        if (meadow) {
            render.setPipeline(this.shade!);
            render.setBindGroup(0, this.foot!);
            render.drawIndirect(this.order, DRAW.size);
            render.setPipeline(this.fungi);
            render.setBindGroup(0, this.caps);
            render.drawIndirect(this.order, 2 * DRAW.size);
            // The order of the list changes. Find the nearest blade first so its soft edge never blends with
            // another blade just because the card happened to draw that one first this time.
            render.setPipeline(this.cover!);
            render.setBindGroup(0, this.nearest!);
            render.drawIndirect(this.order, 0);
            use(render, this.extra[0]!);
            render.drawIndirect(this.order, 3 * DRAW.size);
            render.setPipeline(this.blades!);
            render.setBindGroup(0, this.stems!);
            render.drawIndirect(this.order, 0);
            use(render, this.extra[1]!);
            render.drawIndirect(this.order, 3 * DRAW.size);
        }
        if (layers.herbs) this.wildlife.herbs(render,layers.insects,shade,layers.close);
        if (layers.pollen) this.wildlife.pollen.draw(render);
        if (layers.ducks) this.wildlife.swim(render,false);
        if (meadow) {
            use(render,this.pollinators);
            render.drawIndirect(this.order,4*DRAW.size);
        }
        if (layers.wildlife || layers.ducks) this.wildlife.comb(render);
        if (layers.migration) {
            const geese = 3 * 19;
            // The first transparent feathers must not hide the silhouette behind them.
            use(render, this.drifting[0]!);
            render.draw(6*6,geese);
            this.wildlife.migrate(render,geese);
        }
        if (flock) this.flight.forEach((p, i) => {
            render.setPipeline(p);
            render.setBindGroup(0, this.wings[i]!);
            render.draw(6, i ? count : 320);
        });
        if (meadow) {
            render.setPipeline(this.fires!);
            render.setBindGroup(0, this.flies!);
            render.drawIndirect(this.order, DRAW.size);
        }
        if (layers.falls) {
            use(render, this.drifting[1]!);
            render.draw(6, MAIN + 4 * TRIBUTARY);
        }
        if (layers.snow) {
            use(render, this.drifting[2]!);
            render.draw(6, 24576);
        }
        if (layers.basin?.wet) this.water.below(render);
        if (layers.basin) this.fish.draw(render,layers.basin.wet>0,layers.basin.fish);
        render.end();
    }
}
