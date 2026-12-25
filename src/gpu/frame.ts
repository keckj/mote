/**
 * WHY: the order of work in a frame. Each pass is one or two dispatches whose size the card decides, so
 * this file stays short whatever the world holds.
 */
import type { Camera, Vec3, View } from '../camera.ts';
import type { Scene } from '../scene/scene.ts';
import { Air, exposureFor, hazeRange } from './air.ts';
import { Charts } from './charts.ts';
import type { Gpu } from './device.ts';
import { iceStart } from '../world/satellites.ts';
import { Records, structLayout } from './layout.ts';
import { COMMON, bind, computeProgram, shaderModule } from './programs.ts';
import { PassTimer } from './timing.ts';
import { circuits, heading, leaves, lengths, species } from '../world/insects.ts';
import { drift, opening, pool } from '../world/school.ts';
import { Bloom, BLOOM } from '../world/pollen.ts';
import { LAKES, inMeadow, atCliff, axes, inValley, leafDepth, leafProfile, paths, family, wolfPack, WOLF_LAP, surface, immersion, type Mirror } from '../world/valley.ts';
import { names, ringEye, rocks, type Rock } from '../world/solar.ts';
import { MOON, centreOfMoon, otherBody } from '../world/moon.ts';
import { Wake } from './wake.ts';
import { Life } from './life.ts';
import { Neighbours } from './neighbours.ts';
import { dot, plus, unit as direction } from '../world/voyage.ts';
import { strike } from '../world/shots.ts';
import { Phenomena } from './phenomena.ts';
import { Thaw } from './thaw.ts';
import { Weather } from './weather.ts';
import { Upscaler } from './upscaler.ts';
import { MOST_FAMILIES, RADIUS, type Ground } from '../world/ground.ts';

// The outer patches carry the tallest trees above the general cover.
const OUTER_WOOD = 2.4;

// Other surfaces meet space directly. Never sample the previous world's
// cloud buffer there, including on the very first frame after a crossing.
const cloudy = new Set<Rock>(['venus','mars','jupiter','saturn','uranus','neptune','titan','triton','sun']);

/** What may be turned while looking. Every one has a console lever or a key, see src/main.ts. */
export interface Look {
    /** Footprint of a splat, in spacings. */
    radius: number;
    /** Pages are thinned until splats are this many pixels apart. */
    spacing: number;
    /** Splats with a larger radius, in pixels, are drawn by the triangle hardware. */
    widest: number;
    /** Reach of the filter that blends neighbouring splats, pixels. */
    blend: number;
    /** Towards the sun. */
    sun: Vec3;
    /** A sun that nothing hides, and no air: for the marbles, and for checks of shape and colour. */
    plain: boolean;
    shadows: boolean;
    /** Ground that rises around a place hides some of the sky. */
    skyline: boolean;
    /** Dust in the air, times what is usual. */
    haze: number;
    /** Cover, starlight and seconds of wind. Only the visitor's clock advances by itself. */
    clouds: number;
    cloudDetail: number;
    atmosphere: number;
    surfaceDetail: number;
    grit: number;
    stars: number;
    eruptions: number;
    ice: number;
    hexagon: number;
    terraform: number;
    streams: number;
    growth: number;
    lakeMirror: number;
    moon: number;
    moonRadius: number;
    softness: number;
    /** Metres of lake in one row of pixels beyond which its waves flatten. */
    glassy: number;
    grass: number;
    foliageRange: number;
    treeRange: number;
    treeLead: number;
    treeAA: boolean;
    canopy: number;
    farWood: number;
    flies: number;
    butterflies: number;
    ducks: boolean;
    biomes: number;
    fur: number;
    firefly: number;
    chitin: number;
    insects: boolean;
    pollen: number;
    fish: boolean;
    fishDetail: number;
    clarity: number;
    caustics: number;
    wildlife: boolean;
    bears: boolean;
    wolves: boolean;
    wind: number;
    wake: number;
    water: boolean;
    cascade: number;
    mushrooms: number;
    capDetail: number;
    faces: number;
    earth: number;
    ocean: number;
    craters: number;
    craterContrast: number;
    woods: number;
    snow: number;
    snowReach: number;
    migration: boolean;
    birdDetail: number;
    flowers: number;
    /** Light thrown back by the ground, times what is true. */
    bounce: number;
    /** Brightness of the picture, on top of what the eye gets used to. */
    exposure: number;
    /** Fraction of light kept at night and fraction of coat colour lost. */
    dark: number;
    pale: number;
    /** Draw every page and every splat, whatever the pixels can use. */
    everything: boolean;
    showPages: boolean;
    /** A sky that cannot be mistaken for ground. */
    magenta: boolean;
    closing: boolean;
    filter: boolean;
    /** Detail slides in. Off: it switches at once. */
    slide: boolean;
    /** Ground cells may look this many pixels wide. */
    detail: number;
    /** Families of bricks made in a frame, at most. */
    build: number;
    /** Count what each change of detail does to the picture. Draws everything twice. */
    pops: boolean;
    /** Smoothing over time: anti-aliasing, and the upscaler when fewer lines are drawn than shown. Off: a plain stretch. */
    upscale: boolean;
    /** 0 to 1: how far ground and splats are made for the pixels shown rather than the fewer drawn, while upscaling. At 1
     * the ground is the same whatever is drawn, and the upscaler gathers its detail over a few frames; at 0 it is made for
     * the pixels drawn, cheaper and as soft as a stretch. */
    shownDetail: number;
}

export const DEFAULT_LOOK: Readonly<Look> = {
    atmosphere: 1, surfaceDetail: 1, grit: 1,
    radius: 1.1, spacing: 1, widest: 96, blend: 0.35, sun: [-0.52, 0.66, -0.54],
    everything: false, showPages: false, magenta: false, closing: true, filter: true,
    slide: true, detail: 1.5, build: 384, pops: false, upscale: true, shownDetail: 1,
    plain: false, shadows: true, skyline: true, clouds: 0.43, cloudDetail: 1, stars: 1, eruptions: 1, moon: 1, moonRadius: 2, softness: 0.62, glassy: 0.08, grass: 1, flies: 1, butterflies: 1, ducks: true, biomes: 1, fur: 1, chitin: 1, firefly: 1, insects: true, wildlife: true, bears: true, wolves: true, wind: 0, wake: 1,
    water: true, cascade: 1, mushrooms: 1, foliageRange: 1, earth: 1, ocean: 0.58, craters: 1, craterContrast: 1, woods: 1, snow: 1, snowReach: 768, migration: true, birdDetail: 1, flowers: 1, pollen: 1, fish: true, haze: 1, bounce: 1, exposure: 1,
    dark: 0.36, pale: 0.6, capDetail: 1, faces: 1, fishDetail: 1, treeRange: 3600, treeLead: 1, treeAA: true, canopy: 1, farWood: 1, clarity: 1, caustics: 0.32, ice: 1, hexagon: 1,
    terraform: 0, streams: 1, growth: 1, lakeMirror: 1,
};

/** Where rays look for the ground: down from `at`, and down along the way. */
export interface Feet {
    at: Vec3; down: Vec3;
    /** A descent from orbit seeks the first surface, even if it is above the eye. */
    landing?: boolean;
    /** Metres between the rays down, where not a quarter: a look round before a landing (scout.ts). */
    spread?: number;
    /** Level direction of travel, and how fast that goes round the world, radians a second. */
    course?: Vec3; arc?: number;
    /** How fast the eye climbs, and whatever the one who asks wants back with the answer. */
    rise?: number; way?: { r: number; up: Vec3; rise: number; level: number; course: Vec3 };
}

export interface Drawn {
    splats: number; pages: number; blocks: number;
    /** Splats so wide that the triangle hardware drew them. */
    wide: number;
    /** Pages on screen whose cells look too large, and how many times too large the worst is. */
    late: number; worst: number;
}
export interface Meter {
    /** Pixels filled from a neighbour, and pixels where none was found, in one frame. */
    gaps: number; open: number;
}
/**
 * What the last change of detail did to the picture, in steps of 255: all but one in a thousand changed less than
 * `patch` (means of 4 x 4 pixels) and `p999` (single pixels). `largest` is the worst patch.
 */
export interface Pops { patch: number; p999: number; largest: number }

const WORK_BYTES = 48;
const METER_BYTES = 8;
const RAYS = 25;                    // answers of feet.wgsl, four numbers each: rays down, then probes along the way
const HEIGHTS = 64 * 4;
const STEPS_BYTES = 2048;
const WIDE_BYTES = 16;
const BACK_BYTES = WORK_BYTES + METER_BYTES + HEIGHTS * 4 + STEPS_BYTES + WIDE_BYTES;
const READBACKS = 6;
const MOST_BLOCKS = 1 << 20;
const MOST_WIDE = 1 << 18;    // room for the enlarged ground discs under the macro lens

interface Back { readonly buffer: GPUBuffer; busy: boolean }
interface Groups {
    cut: GPUBindGroup; finish: GPUBindGroup; hull: GPUBindGroup; splat: GPUBindGroup; wide: GPUBindGroup; shade: GPUBindGroup; filter: GPUBindGroup;
    /** The scene's own cut, if it has one. */
    show: { program: GPUComputePipeline; group: GPUBindGroup } | null;
    feet?: GPUBindGroup;
}

const SIGHT_START = 64;     // the sight clock's first tick: see `clock`

export class Renderer {
    readonly timer: PassTimer;
    readonly look: Look = { ...DEFAULT_LOOK, sun: [...DEFAULT_LOOK.sun] };
    width = 0;
    height = 0;
    /** The size shown, at least the size drawn. */
    shownWidth = 0;
    shownHeight = 0;
    /** Smoothing over time and the upscaler, step 7. */
    readonly upscaler: Upscaler;
    /** What the eye is used to, times the lever: as the last frame was drawn. */
    exposure = 1;
    /** What the card chose to draw, and what it found, a few frames ago. Kept up to date while `watch` is on. */
    drawn: Drawn = { splats: 0, pages: 0, blocks: 0, wide: 0, late: 0, worst: 0 };
    meter: Meter = { gaps: 0, open: 0 };
    popped: Pops = { patch: 0, p999: 0, largest: 0 };
    onPops: ((pops: Pops) => void) | null = null;
    watch = true;
    /** Where to look for the ground, and who hears the 25 heights and 39 probes found: see feet.wgsl. */
    feet: Feet | null = null;
    onFeet: ((from: Feet, heights: Float32Array, probes: Float32Array) => void) | null = null;
    /** Where the eye is about to be and to look. Without it the ground is chosen for where it is. */
    soon: { eye: Vec3; ahead: Vec3 } | null = null;
    /** The eye moves or turns, or did a moment ago. While it is still, detail must not go back and forth. */
    moving = true;
    /** What the governor allows: this share of the new ground. */
    share = 1;
    /** The scene is a round world with its middle at the origin. */
    round = false;
    /** About how far the nearest thing is, metres. Depth in the finished picture is kept relative to it. */
    deep = 1;
    /** Of the eye, metres a second. Ground that streams past is made less fine. */
    speed: Vec3 = [0, 0, 0];

    /** Nearness and splat number for each pixel. */
    seen: GPUBuffer | null = null;
    /** Light, and nearness in the fourth channel: as shaded, and after the filter. */
    picture: GPUTexture | null = null;
    smoothed: GPUTexture | null = null;

    private readonly gpu: Gpu;
    private readonly format: GPUTextureFormat;
    private readonly record = new Records(structLayout(COMMON, 'Frame'));
    readonly uniform: GPUBuffer;
    private readonly meterBuffer: GPUBuffer;
    private readonly heights: GPUBuffer;
    private readonly steps: GPUBuffer;
    private before: GPUTexture | null = null;
    private popGroup: GPUBindGroup | null = null;
    private readonly began = performance.now();
    private readonly blocks: GPUBuffer;
    private readonly wide: GPUBuffer;
    private readonly noneWide: GPUBuffer;
    private readonly backs: Back[];
    private readonly sampler: GPUSampler;
    private programs: Programs | null = null;
    private scene: Scene | null = null;
    /** While visiting, the direction home stays fixed and the sun can still be moved. */
    lunarCentre: Vec3 | null = null;
    rock: Rock | null = null;
    get away(): boolean { return !!this.lunarCentre || !!this.rock; }
    get bodyRadius(): number { return this.rock ? rocks[this.rock] : this.lunarCentre ? MOON : RADIUS; }
    private generation = 0;
    private dunes = 0;
    private keepFloorUntil = 0;
    private floorView?: View;

    changeBody(scene: Ground, centre: Vec3 | null, rock: Rock | null = null): void {
        if (!centre && !rock && !this.away) return;
        // Each brick made during one visit must inherit the same
        // crests. Advance them only when a new field replaces the old.
        if (rock==='mars' && this.rock!==rock) this.dunes = .37*Math.sin(this.look.wind/155);
        // The impact changes the field underneath a stationary view. Keep
        // its last colour and depth while the first new bricks are made.
        // A turn towards empty sky must still be able to end the hold.
        this.keepFloorUntil = centre && this.lunarCentre && this.events.name==='impact'
            && (this.drawn.pages || this.keepFloorUntil) ? this.turn+48 : 0;
        this.floorView = undefined;
        this.rock = rock;
        this.generation++;
        this.lunarCentre = centre;
        scene.restart();
        this.charts.forget();
        this.charts.attach(scene, this.uniform);
        this.upscaler.forget();
        this.wake.forget();
        this.flock = null;
        this.feet = null;
        const encoder = this.gpu.device.createCommandEncoder();
        encoder.clearBuffer(this.sight!);
        this.gpu.device.queue.submit([encoder.finish()]);
    }
    /** The Work of the frame, then the pages drawn, then the batches of chunks: `Drawing`, common.wgsl. One store, so that
     * no pass binds more than eight; the dispatches and draws it sizes read their numbers from its head. */
    private drawing: GPUBuffer | null = null;
    private sight: GPUBuffer | null = null;
    /** Ticks while the eye moves; each brick on screen notes it (shade.wgsl), and one unseen for 40 ticks may be hidden.
     * It starts well past 40: started at 1, beside notes of 0, no brick had been out of sight long enough, the skyline
     * hid nothing until the eye first moved, and a cold start made every hidden hillside at full detail. */
    private clock = SIGHT_START;
    /** Where each pixel's splat truly is, and which way it faces. */
    offsets: GPUTexture | null = null;
    private hullDepth: GPUTexture | null = null;
    private groups: Groups | null = null;
    private shown: GPUBindGroup | null = null;
    private turn = 0;
    /** The last frame shown was smoothed over time: if not, the next starts a new history. */
    private upscaling = false;
    readonly air: Air;
    readonly weather: Weather;
    readonly thaw: Thaw;
    readonly events: Phenomena;
    readonly neighbours: Neighbours;
    readonly life: Life;
    private readonly wake = new Wake();
    flock: { centre: Vec3; right: Vec3; up: Vec3; start: number } | null = null;
    /** Made when a scene first stands in real light. Until then, empty ones. */
    charts: Charts;
    private charted = false;

    constructor(gpu: Gpu, format: GPUTextureFormat) {
        const { device } = gpu;
        this.gpu = gpu;
        this.format = format;
        this.timer = new PassTimer(gpu);
        const own = (label: string, size: number, usage: number): GPUBuffer => device.createBuffer({ label, size, usage });
        const { STORAGE, COPY_DST, COPY_SRC, INDIRECT, UNIFORM, MAP_READ } = GPUBufferUsage;
        this.uniform = own('frame', this.record.layout.size, UNIFORM | COPY_DST);
        this.meterBuffer = own('meter', METER_BYTES, STORAGE | COPY_DST | COPY_SRC);
        this.heights = own('heights', HEIGHTS * 4, STORAGE | COPY_SRC);
        this.steps = own('steps', STEPS_BYTES, STORAGE | COPY_DST | COPY_SRC);
        this.blocks = own('blocks', MOST_BLOCKS * 4, STORAGE);
        this.wide = own('wide', WIDE_BYTES + MOST_WIDE * 4, STORAGE | INDIRECT | COPY_DST | COPY_SRC);
        this.noneWide = own('none wide', WIDE_BYTES, COPY_SRC | COPY_DST);
        device.queue.writeBuffer(this.noneWide, 0, new Uint32Array([6, 0, 0, 0]));
        this.backs = Array.from({ length: READBACKS }, () => ({ buffer: own('back', BACK_BYTES, MAP_READ | COPY_DST), busy: false }));
        this.sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
        this.air = new Air(gpu);
        this.weather = new Weather(gpu);
        this.thaw = new Thaw(gpu,format);
        this.events = new Phenomena(gpu,format);
        this.neighbours = new Neighbours(device);
        this.life = new Life(gpu, format);
        this.charts = new Charts(gpu, false);
        this.upscaler = new Upscaler(gpu, format);
    }

    /** A macro lens focuses on a leaf. Ground behind it keeps the
     * detail of the ordinary flight lens, including outside the frame. */
    magnifying = false;
    readonly bloom = new Bloom();
    private lastSwim = -Infinity;
    private parted = 0;
    private surge = 0;

    /** The school stays by the shelf. The water extends to every shore. */
    private basin(view: View, valley: Vec3) {
        const lake = immersion(valley, atCliff(view.eye));
        const wet = lake?.wet ?? 0;
        if (lake) {
            this.record.set('basin',lake.index);
            this.record.set('waterline',lake.depth);
        }
        const centre = plus(inMeadow(pool),view.eye,-1);
        const distance = Math.hypot(...centre);
        if (distance>=24) return wet>0 ? { wet, fish: false } : null;
        const t = this.look.wind;
        const water = dot(centre,axes.up)+LAKES[0]![1]-pool[1];
        if (!lake) this.record.set('waterline',water);
        const amount = opening(distance)*Math.max(0,Math.min(1,water+0.12));
        const dt = t-this.lastSwim;
        if (dt>0 && dt<0.25) {
            const rate = Math.max(-1,Math.min(1,(amount-this.parted)/dt));
            this.surge += (rate-this.surge)*(1-Math.exp(-11*dt));
        } else if (dt!==0 || this.parted!==amount) this.surge = 0;
        this.lastSwim = t;
        this.parted = amount;
        const flow = drift(t);
        const offset = pool.map((x,i) => x+flow[i]!) as Vec3;
        const moving = plus(inMeadow(offset),view.eye,-1);
        this.record.set('school',[...moving,amount]);
        const velocity = plus(drift(t+0.01),drift(t-0.01),-1).map(v => 50*v);
        this.record.set('current',[...velocity,this.surge]);
        return { wet, fish: this.look.fish && distance<21 };
    }
    /** A leaf can hide every page of ground, including during loading. */
    covered = false;

    /** The flock stays here in the valley. The eye can fly up to it, past it or behind a ridge. */
    callFlock(camera: Camera, phase = 0): void {
        this.wake.forget();
        const { eye, up, heading } = camera;
        const centre = eye.map((v, k) => v + heading[k]! * 79 + up[k]! * 21) as Vec3;
        this.flock = { centre, right: camera.view().right, up: [...up], start: this.look.wind - phase };
    }

    async shoal(on: boolean): Promise<void> {
        await this.life.flights.select(on);
        this.groups = null;
        this.wake.forget();
    }

    async setScene(scene: Scene): Promise<void> {
        const { device } = this.gpu;
        if (!this.programs) {
            this.programs = await loadPrograms(this.gpu, this.format);
            await Promise.all([this.air.load(this.uniform), this.weather.load()]);
            await this.upscaler.load();
        }
        this.upscaler.forget();
        if (scene.ground && !this.charted) {
            this.charted = true;
            this.charts.destroy();
            this.charts = new Charts(this.gpu, true);
            await Promise.all([this.charts.load(), this.life.load()]);
        }
        this.charts.forget();
        if (scene.ground) this.charts.attach(scene, this.uniform);
        this.scene = scene;
        this.drawing?.destroy();
        this.sight?.destroy();
        this.sight = device.createBuffer({ label: 'sight', size: scene.pageCount * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
        this.clock = SIGHT_START;
        const { STORAGE, INDIRECT, COPY_DST, COPY_SRC } = GPUBufferUsage;
        this.drawing = device.createBuffer({
            label: 'drawing', size: WORK_BYTES + (scene.pageCount + scene.chunkCount) * 8, usage: STORAGE | INDIRECT | COPY_DST | COPY_SRC,
        });
        this.groups = null;
        this.shown = null;
    }

    /** The size drawn, and the size shown when that is larger: the upscaler makes up the difference. */
    resize(width: number, height: number, shownWidth = width, shownHeight = height): void {
        this.shownWidth = Math.max(width, shownWidth);
        this.shownHeight = Math.max(height, shownHeight);
        this.keepFloorUntil = 0;
        if (width === this.width && height === this.height) return;
        const { device } = this.gpu;
        this.width = width;
        this.height = height;
        for (const old of [this.seen, this.picture, this.smoothed, this.offsets, this.hullDepth, this.before]) old?.destroy();
        this.seen = device.createBuffer({
            label: 'seen', size: width * height * 8,
            usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC,
        });
        const { STORAGE_BINDING, TEXTURE_BINDING, COPY_SRC, RENDER_ATTACHMENT } = GPUTextureUsage;
        const own = (label: string, format: GPUTextureFormat, usage: number): GPUTexture => device.createTexture({ label, size: [width, height], format, usage });
        this.picture = own('picture', 'rgba16float', STORAGE_BINDING | TEXTURE_BINDING | COPY_SRC);
        this.smoothed = own('smoothed', 'rgba16float', STORAGE_BINDING | TEXTURE_BINDING | COPY_SRC);
        this.offsets = own('offsets', 'rg32uint', STORAGE_BINDING | TEXTURE_BINDING);
        this.hullDepth = own('hull', 'depth32float', RENDER_ATTACHMENT | TEXTURE_BINDING);
        this.before = null;
        this.popGroup = null;
        this.groups = null;
        this.shown = null;
    }

    private bindScene(p: Programs, scene: Scene): Groups {
        const { gpu, uniform, drawing, sight, blocks, wide, seen, picture, smoothed, offsets, hullDepth, meterBuffer: meter, heights } = this;
        if (!drawing || !sight || !seen || !picture || !smoothed || !offsets || !hullDepth) throw new Error('set a size before drawing');
        const solid = hullDepth.createView();
        const weather = this.weather.attach(uniform, this.air.looks, this.width, this.height, seen);
        this.upscaler.weather(weather.banks,weather.depth);
        const groups: Groups = {
            show: scene.attach?.({ uniform, drawing, blocks, sight }) ?? null,
            cut: bind(gpu, p.cut, uniform, scene.pages, drawing),
            finish: bind(gpu, p.finish, null, null, drawing),
            hull: bind(gpu, p.hull, uniform, scene.pages, blocks),
            splat: bind(gpu, p.splat, uniform, scene.pages, drawing, scene.place, scene.look, seen, solid, wide),
            wide: bind(gpu, p.wide, uniform, scene.pages, drawing, scene.table, scene.place, scene.look, wide, seen, solid),
            shade: bind(gpu, p.shade, uniform, seen, scene.look, picture.createView(), offsets.createView(), scene.pages, scene.place, solid, meter,
                drawing, scene.table, sight, ...this.charts.looks, ...this.air.looks,
                ...weather.bindings, this.neighbours.buffer, this.weather.fronts, this.thaw.basins),
            filter: bind(gpu, p.filter, uniform, picture.createView(), offsets.createView(), smoothed.createView()),
        };
        if (scene.ground) {
            this.life.attach(uniform, scene, smoothed, this.charts, this.air.looks, this.weather, seen, weather.banks, weather.depth, this.thaw.basins);
            const { nodes, field } = scene.ground;
            groups.feet = bind(gpu, p.feet, uniform, nodes, field, heights);
        }
        this.groups = groups;
        return groups;
    }

    /** A few centimetres of luminous pollen need no work outside
     * the meadow or when the lens is looking at another shoot. */
    private pollen(view: View): boolean {
        const centre = plus(inMeadow(BLOOM),view.eye,-1);
        const z = dot(centre,view.ahead);
        const half = Math.tan(view.fov/2);
        const width = half*this.shownWidth/this.shownHeight;
        const distance = Math.hypot(...centre);
        if (distance>=2 || z< -0.05 || Math.abs(dot(centre,view.right))>z*width+0.06*(1+width)
            || Math.abs(dot(centre,view.up))>z*half+0.06*(1+half)) return false;
        const count = this.life.wildlife.pollen.prepare(0.036*this.shownHeight/(Math.max(0.02,z)*half));
        if (!count) return false;
        this.record.set('pollen',[...centre,this.look.pollen]);
        this.record.set('grains',count);
        this.record.set('pollen_time',this.bloom.time(this.look.wind));
        this.record.set('morph',this.bloom.at(this.look.wind));
        return true;
    }

    /** `finer`: how many times smaller cells and splat spacings are asked for than the pixels drawn would want. */
    private write(view: View, scene: Scene, shift: readonly [number, number], finer: number, mirror: Mirror | null, leavesShown: boolean): boolean {
        const { look, record: r } = this;
        const real = !!scene.ground && !look.plain;
        // The eye in whole steps and a rest. Further out than whole numbers reach, the rest takes it all: from there
        // nobody sees half a metre.
        const { unit } = scene;
        const whole = view.eye.map((v) => Math.max(-2e9, Math.min(2e9, Math.floor(v / unit))));
        r.set('eye_at', whole);
        r.set('eye_rest', view.eye.map((v, k) => v - whole[k]! * unit));
        r.set('unit', unit);
        r.set('middle', this.round ? view.eye.map((v) => -v) : [0, -1e7, 0]);
        r.set('deep', this.deep);
        const seen = (p: Vec3 | undefined): number[] => (p ? p.map((v, k) => v - view.eye[k]!) : [0, 0, 0]);
        r.set('right', view.right);
        r.set('up', view.up);
        r.set('ahead', view.ahead);
        r.set('focal', 0.5 * this.height / Math.tan(view.fov * 0.5));
        r.set('shift', shift);
        r.set('width', this.width);
        r.set('height', this.height);
        r.set('near', 0.02);
        const s = Math.hypot(...look.sun) || 1;
        const sun = look.sun.map((v) => v / s) as Vec3;
        r.set('sun', sun);
        const away = Math.hypot(...view.eye);
        const high = Math.max(0.001, (away - this.bodyRadius) / 1000);
        const [hazeNear, hazeFar] = hazeRange(high);
        if (real) this.charts.plan(view.eye, sun, this.deep, (this.scene as { stats?: { made: number } } | null)?.stats?.made ?? 0);
        r.set('high', high);
        r.set('haze', look.haze);
        const lunar = this.lunarCentre !== null;
        const { system, enabled } = this.neighbours;
        const current = system.get(this.rock ?? (lunar ? 'moon' : 'earth'));
        const partner = system.get(lunar ? 'earth' : 'moon');
        const centre = enabled ? system.get('moon').centre : this.lunarCentre ?? centreOfMoon(sun, look.moonRadius);
        const other = otherBody(view.eye, centre, lunar);
        const toSun = plus(system.get('sun').centre,current.centre,-1);
        r.set('other_sun', enabled ? partner.light : sun);
        r.set('other_spin', partner.spin);
        r.set('sky_axis', enabled ? system.get('earth').light : sun);
        r.set('disc_sun', enabled ? direction(plus(toSun,view.eye,-1)) : sun);
        r.set('spin',current.spin);
        // At a change of origin both bodies are distant. The same
        // exposure and the same globe must be visible from either side.
        const t = Math.min(1,Math.max(0,(high*1000/this.bodyRadius-0.18)/1.25));
        const orbital = t*t*(3-2*t);
        r.set('orbital',orbital);
        r.set('cloud_cover', look.clouds);
        const range = Math.max(1, Math.hypot(...other));
        r.set('body_radius', this.bodyRadius);
        this.neighbours.write(view,current.name,high,this.width/this.height);
        r.set('terrain', this.rock === 'sun' ? 31 : this.rock ? names.indexOf(this.rock) : lunar ? 9 : 0);
        const sky = !this.away || (this.rock && cloudy.has(this.rock) && look.atmosphere>0 && high<360);
        const cover = real && !look.magenta && sky ? look.clouds : 0;
        r.set('clouds',cover);
        r.set('atmosphere',look.atmosphere);
        r.set('surface_detail',look.surfaceDetail);
        r.set('grit',look.grit);
        r.set('cloud_detail', look.cloudDetail);
        r.set('stars', look.stars);
        r.set('eruptions', look.eruptions);
        r.set('ice', look.ice);
        r.set('ice_phase',iceStart + system.get('enceladus').spin);
        r.set('hexagon', look.hexagon);
        r.set('terra', [look.terraform,away-this.bodyRadius,look.streams,look.growth]);
        if (this.rock === 'saturn') {
            const ring = ringEye(view.eye,sun,this.bodyRadius);
            r.set('ring_eye',ring.origin);
            r.set('ring_height',ring.height);
        }
        r.set('moon', other.map(v => v / range));
        r.set('moonlight', look.moon);
        r.set('moon_radius', Math.asin(Math.min(1, (lunar ? RADIUS : MOON) / range)));
        r.set('softness', look.softness);
        r.set('glassy', look.glassy);
        r.set('wind', look.wind);
        r.set('paths', paths(look.wind));
        r.set('family', family(look.wind));
        r.set('bears', Number(look.bears));
        r.set('pack', wolfPack(look.wind));
        r.set('wolves', look.wolves ? look.wind % WOLF_LAP : -1);
        const here = inValley(view.eye);
        let depth = 0;
        if (!this.away && Math.hypot(...here) < 14) {
            for (const [i,name] of species.entries()) {
                const centre = plus(inMeadow(leaves[i]!),view.eye,-1);
                r.set(name,[...centre,heading(name,look.wind)]);
                if (leavesShown && !depth) depth = leafDepth(view,centre,this.shownWidth/this.shownHeight);
            }
            const mu = axes.up.reduce((sum,v,i) => sum+v*sun[i]!,0);
            const dusk = Math.min(1,Math.max(0,(0.025-mu)/0.155));
            const wave = 0.5+0.5*Math.cos(2.4*look.wind+0.55*Math.sin(1.7*look.wind));
            const pulse = 0.18+0.82*wave*wave;
            r.set('signal',look.insects ? look.firefly*dusk*dusk*(3-2*dusk)*pulse : 0);
            r.set('chitin',look.chitin);
            r.set('body_mm',lengths);
            r.set('trail_mm',circuits);
            r.set('leaf_profile',leafProfile);
        }
        if (this.covered && !depth) this.upscaler.forget();
        this.covered = depth>0;
        r.set('leaf_depth',depth);
        r.set('lakes', LAKES.length);
        r.set('clarity',look.clarity);
        r.set('caustics',look.caustics);
        r.set('fish_detail',look.fishDetail);
        r.set('bird_detail',look.birdDetail);
        r.set('valley', here);
        r.set('bank_x', axes.right);
        r.set('bank_up', axes.up);
        r.set('bank_z', axes.ahead);
        r.set('mirror', mirror?.height ?? 0);
        r.set('reflection', this.rock === 'mars' ? look.lakeMirror : mirror?.strength ?? 0);
        r.set('cliff', atCliff(view.eye));
        r.set('cascade', look.water ? look.cascade : 0);
        r.set('cliff_x', axes.across);
        r.set('cliff_up', axes.top);
        r.set('cliff_z', axes.side);
        r.set('woods', this.away ? 0 : look.woods);
        r.set('foliage_range', look.foliageRange);
        r.set('tree_range', look.treeRange);
        r.set('tree_lead', look.treeLead);
        r.set('canopy', look.canopy);
        r.set('far_wood', look.farWood);
        r.set('outer_wood', OUTER_WOOD);
        // Blowing snow belongs to the peaks. At cloud height over a valley
        // the eye can cross the entire 256 m mist volume in one frame.
        // Keep full strength for the first third of its reach from rock.
        const drift = Math.min(1, Math.max(0, 1.5 * (1 - this.deep / look.snowReach)));
        r.set('snow', look.snow * drift * drift * (3 - 2 * drift));
        r.set('flowers', look.flowers);
        r.set('mushrooms', look.mushrooms);
        r.set('cap_detail', look.capDetail);
        r.set('faces', look.faces);
        r.set('earthlight', look.earth);
        r.set('ocean', look.ocean);
        r.set('craters', look.craters);
        r.set('crater_contrast', look.craterContrast);
        r.set('dune_shift',this.rock==='mars' ? this.dunes : 0);
        r.set('scar',lunar && this.events.struck ? strike.map(x=>Math.round(x*256)) : [0,0,0]);
        r.set('biomes',look.biomes);
        r.set('fur',look.fur);
        r.set('alpine', Math.max(0, Math.min(1, (high - 2.3) / 1.15, (6.4 - high) / 1.5)));
        this.wake.write(r, view.eye, look.wind, look.wake);
        if (this.flock) {
            r.set('flight', seen(this.flock.centre));
            r.set('flight_up', this.flock.up);
            r.set('flight_right', this.flock.right);
            r.set('flight_time', look.wind - this.flock.start);
        }
        r.set('grass', look.grass);
        r.set('flies', this.away ? 0 : look.flies);
        r.set('butterflies',look.butterflies);
        r.set('ducks',Number(look.ducks && look.water));
        r.set('shown', [this.shownWidth, this.shownHeight]);
        r.set('haze_near', hazeNear);
        r.set('haze_far', hazeFar);
        r.set('bounce', look.bounce);
        this.exposure = look.exposure * (this.away ? 1.7-0.7*orbital : real ? exposureFor(view.eye.reduce((sum, v, k) => sum + v / away * sun[k]!, 0), high) : 1);
        r.set('exposure', this.exposure);
        r.set('dark', look.dark);
        r.set('pale', look.pale);
        r.set('charts_from', this.charts.from);
        r.set('sky_charts', this.charts.sky && look.skyline ? 1 : 0);
        r.set('radius', look.radius);
        r.set('spacing', look.spacing / finer);
        // Under the lens a whole hillside can be made of discs tens of
        // pixels wide. Give those pixels to the rasteriser in parallel.
        r.set('widest', this.magnifying ? Math.min(20,look.widest) : look.widest);
        r.set('blend', look.blend);
        r.set('pages', scene.pageCount);
        r.set('chunks', scene.chunkCount);
        r.set('flags', (look.everything ? 3 : 0) | (look.showPages ? 4 : 0) | (look.magenta ? 8 : 0)
            | (look.closing ? 0 : 16) | (look.filter ? 0 : 32) | (look.slide ? 0 : 64)
            | (this.magnifying ? 128 : 0) | (real ? 0 : 256) | (look.shadows ? 0 : 512));
        r.set('feet', seen(this.feet?.at));
        r.set('down', this.feet?.down ?? [0, -1, 0]);
        r.set('spread', this.feet?.spread ?? 0.25);
        r.set('course', this.feet?.course ?? [0, 0, 0]);
        r.set('arc', this.feet?.arc ?? 0);
        r.set('rise', this.feet?.rise ?? 0);
        r.set('speed', this.speed);
        if (this.moving) this.clock++;
        r.set('clock', this.clock);
        const terrain = this.magnifying ? Math.max(1,Math.tan(Math.PI/6)/Math.tan(view.fov/2)) : 1;
        r.set('detail', look.detail * terrain / finer);
        r.set('soon', seen(this.soon?.eye));
        r.set('soon_ahead', this.soon?.ahead ?? view.ahead);
        r.set('budget', Math.max(0, Math.min(MOST_FAMILIES, Math.round(look.build * this.share))));
        r.set('turn', this.turn);
        this.gpu.device.queue.writeBuffer(this.uniform, 0, r.bytes);
        return cover > 0;
    }

    /** With no target the picture is made but not shown. A replay can
     * supply its own frame timestamp so patch ages follow the flight. */
    frame(view: View, target: GPUTextureView | null, now = performance.now()): void {
        const { device } = this.gpu;
        const { scene, programs: p, timer, width, height } = this;
        if (!scene || !p) return;
        const groups = this.groups ?? this.bindScene(p, scene);
        this.turn++;
        if (this.keepFloorUntil) {
            const old = this.floorView ??= { ...view, eye: [...view.eye] };
            if (this.turn>=this.keepFloorUntil || this.events.name!=='impact' || !target ||
                this.upscaling!==this.look.upscale || old.fov!==view.fov || dot(old.ahead,view.ahead)<.999997 ||
                Math.hypot(...plus(view.eye,old.eye,-1))>1) this.keepFloorUntil = 0;
        }
        const keepFloor = this.keepFloorUntil>0;
        // Only a frame that is shown is shifted and kept: the checks' frames are drawn as they are.
        const upscale = !!target && this.look.upscale;
        if (upscale) {
            if (!this.upscaling) this.upscaler.forget();
            this.upscaler.size(width, height, this.shownWidth, this.shownHeight);
        }
        if (target) this.upscaling = upscale;
        // Ground made for the pixels drawn would be as soft shown larger as a stretch: no shift brings back a stone that was
        // never made. So it is made for the pixels shown, and each frame samples it at other places. Frames that are not
        // shown ask for the same, or the ground would change between them.
        const finer = this.look.upscale ? Math.max(1, this.shownHeight / height) ** Math.min(1, Math.max(0, this.look.shownDetail)) : 1;
        const valley = inValley(view.eye);
        const reflection = target && !this.away && this.look.water ? surface(valley) : null;
        const elevation = Math.hypot(...view.eye) - this.bodyRadius;
        const shores = this.rock === 'mars' && this.look.terraform > 0.55 && this.look.growth > 0 && elevation < 2500;
        const layers = (!this.away || shores) && !!target && !!scene.ground && !this.look.plain && !this.look.magenta && !this.look.showPages
            && !this.upscaler.showAge;
        const here = Math.hypot(...valley);
        const herbs = here < 14 && (this.look.insects || this.look.grass > 0);
        const basin = layers && !this.away && this.look.water ? this.basin(view,valley) : null;
        this.record.set('time', (now - this.began) / 1000);
        this.record.set('immersion',basin?.wet ?? 0);
        const pollen = layers && here<4 && this.look.pollen>0 && this.pollen(view);
        const banks = this.write(view, scene, upscale ? this.upscaler.shift() : [0, 0], finer, reflection,
            layers && herbs && this.magnifying && !this.look.everything && !this.look.pops);

        const encoder = device.createCommandEncoder({ label: 'frame' });
        timer.begin(this.watch);
        const named = (label: string): GPUComputePassDescriptor => ({ label, ...timer.pass(label) });
        const run = (label: string, program: GPUComputePipeline, group: GPUBindGroup, x: number, y = 1): void => {
            const pass = encoder.beginComputePass(named(label));
            pass.setPipeline(program);
            pass.setBindGroup(0, group);
            pass.dispatchWorkgroups(x, y);
            pass.end();
        };
        const tiles = [Math.ceil(width / 8), Math.ceil(height / 8)] as const;
        const draw = (timed: boolean): void => {
            const says = timed ? named : (label: string): GPUComputePassDescriptor => ({ label: `${label}, before` });
            const one = (label: string, program: GPUComputePipeline, group: GPUBindGroup, x: number, y = 1): void => {
                const pass = encoder.beginComputePass(says(label));
                pass.setPipeline(program);
                pass.setBindGroup(0, group);
                pass.dispatchWorkgroups(x, y);
                pass.end();
            };
            encoder.clearBuffer(this.meterBuffer);
            encoder.clearBuffer(this.drawing!, 0, WORK_BYTES);
            encoder.clearBuffer(this.seen!);
            encoder.copyBufferToBuffer(this.noneWide, 0, this.wide, 0, WIDE_BYTES);
            const cut = encoder.beginComputePass(says('cut'));
            cut.setPipeline(groups.show?.program ?? p.cut);
            cut.setBindGroup(0, groups.show?.group ?? groups.cut);
            cut.dispatchWorkgroups(Math.ceil(scene.pageCount / 64));
            cut.setPipeline(p.finish);
            cut.setBindGroup(0, groups.finish);
            cut.dispatchWorkgroups(1);
            cut.end();

            const hull = encoder.beginRenderPass({
                label: 'hull', ...(timed ? timer.pass('hull') : {}), colorAttachments: [],
                depthStencilAttachment: { view: this.hullDepth!.createView(), depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' },
            });
            hull.setPipeline(p.hull);
            hull.setBindGroup(0, groups.hull);
            hull.drawIndirect(this.drawing!, 24);
            hull.end();

            const splat = encoder.beginComputePass(says('splat'));
            splat.setPipeline(p.splat);
            splat.setBindGroup(0, groups.splat);
            splat.dispatchWorkgroupsIndirect(this.drawing!, 0);
            splat.end();

            const wide = encoder.beginRenderPass({
                label: 'wide', ...(timed ? timer.pass('wide') : {}), colorAttachments: [],
                depthStencilAttachment: { view: this.hullDepth!.createView(), depthReadOnly: true },
            });
            wide.setPipeline(p.wide);
            wide.setBindGroup(0, groups.wide);
            wide.drawIndirect(this.wide, 0);
            wide.end();
            // The cloud pass needs the mountains in this very drawing,
            // including the pop meter's view before a family opens.
            if (banks) this.weather.draw(encoder, says('clouds'));
            one('shade', p.shade, groups.shade, ...tiles);
            if (!keepFloor) one('filter', p.filter, groups.filter, ...tiles);
        };

        // Light first, from the ground as it was drawn last. The pop meter then sees changes of detail only.
        if (scene.ground && !this.look.plain) {
            this.charts.draw(encoder, scene.pageCount, named);
            if (!this.away) this.air.draw(encoder, this.look.haze, named);
        }
        // For the pop meter: the same camera, but still with the bricks and slides of the last frame.
        const pops = this.look.pops && !!scene.prepare && this.turn > 2;
        if (pops) {
            this.before ??= device.createTexture({
                label: 'before', size: [width, height], format: 'rgba16float', usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC | GPUTextureUsage.TEXTURE_BINDING,
            });
            this.popGroup ??= bind(this.gpu, p.pops, this.before.createView(), this.smoothed!.createView(), this.steps, this.uniform);
            draw(false);
            encoder.copyTextureToTexture({ texture: this.smoothed! }, { texture: this.before }, [width, height]);
        }
        scene.prepare?.(encoder, named, this.watch);
        draw(true);
        if (pops) {
            encoder.clearBuffer(this.steps);
            run('pop meter', p.pops, this.popGroup!, ...tiles);
        }
        if (upscale && !keepFloor) this.upscaler.gather(encoder, named('upscale'), this.uniform, this.smoothed!, view, 0.5 * height / Math.tan(view.fov * 0.5), this.exposure);
        const back = this.watch || this.feet ? this.backs.find((b) => !b.busy) : undefined;
        const feet = back && this.feet && groups.feet ? this.feet : null;
        if (feet) run('feet', p.feet, groups.feet!, 1);

        const flock = !!this.flock && Math.hypot(...this.flock.centre.map((x, i) => x - view.eye[i]!)) < 550;
        const water = this.look.water && (here < 45500 || Math.hypot(...atCliff(view.eye)) < 41000);
        const wildlife = !this.away && this.look.wildlife && elevation < 3300;
        const ducks = water && this.look.ducks && here < 320;
        const falls = this.look.water && this.look.cascade > 0 && Math.hypot(...atCliff(view.eye)) < 3700;
        const snow = !this.away && this.look.snow > 0 && elevation > 2300 && elevation < 6400 && this.deep < this.look.snowReach;
        const migration = this.look.migration && here < 1800;
        // Even the highest timber line lies below 2.8 km. Keep the wood
        // until its last crowns are out of range below the eye.
        const outer = this.look.farWood > 0 ? OUTER_WOOD : 1;
        const reach = this.look.canopy > 0 ? outer * this.look.treeRange * this.look.foliageRange : 0;
        const trees = !this.away && this.look.woods > 0 && elevation < 2800 + Math.max(700, reach);
        const meadow = this.look.grass > 0;
        const living = layers && (meadow || flock || water || trees || falls || snow || migration || wildlife || herbs || pollen);
        if (living && trees) this.life.wood.plant(encoder, scene.pageCount, named('wood'));
        if (!trees || !this.look.treeAA) this.life.wood.releaseSamples();
        else if (living) this.life.wood.sample(encoder, this.shownWidth, this.shownHeight, named('wood'));
        if (living && flock) this.life.fly(encoder, named('swarm'));
        if (living && meadow) this.life.grow(encoder, scene.pageCount, named('meadow'));
        const events = target && this.events.ready && this.events.strength>0;
        const streams = target && this.rock === 'mars' && this.thaw.ready && this.look.streams > 0
            && this.look.terraform > 0 && this.look.terraform < 0.96 && elevation > 120000;
        if (target && upscale) {
            this.upscaler.show(encoder, { label: 'present', ...timer.pass('present', !living && !streams && !events) }, this.uniform, target);
        } else if (target) {
            this.shown ??= bind(this.gpu, p.present, this.smoothed!.createView(), this.sampler, this.uniform);
            const present = encoder.beginRenderPass({
                label: 'present', ...timer.pass('present', !living && !streams && !events),
                colorAttachments: [{ view: target, loadOp: 'clear', storeOp: 'store' }],
            });
            present.setPipeline(p.present);
            present.setBindGroup(0, this.shown);
            present.draw(3);
            present.end();
        }

        if (living) this.life.draw(encoder, { label: 'life', ...timer.pass('life', !events && !streams) }, target, this.shownWidth, this.shownHeight, {
            meadow, flock, water, basin, ducks, herbs, pollen, close: here<2.8 && this.look.fur>0, insects: this.look.insects, wildlife, trees, reflection, shade: this.look.shadows, falls, snow, migration,
        });
        if (streams) this.thaw.draw(encoder,timer.pass('streams',!events).timestampWrites,this.uniform,this.smoothed!,target);
        if (events) this.events.draw(encoder,timer.pass('phenomena',true).timestampWrites,
            this.uniform,this.smoothed!,target,view,this.shownWidth,this.shownHeight);
        timer.end(encoder);
        if (back) {
            encoder.copyBufferToBuffer(this.drawing!, 0, back.buffer, 0, WORK_BYTES);
            encoder.copyBufferToBuffer(this.meterBuffer, 0, back.buffer, WORK_BYTES, METER_BYTES);
            encoder.copyBufferToBuffer(this.heights, 0, back.buffer, WORK_BYTES + METER_BYTES, HEIGHTS * 4);
            if (pops) encoder.copyBufferToBuffer(this.steps, 0, back.buffer, WORK_BYTES + METER_BYTES + HEIGHTS * 4, STEPS_BYTES);
            encoder.copyBufferToBuffer(this.wide, 0, back.buffer, BACK_BYTES - WIDE_BYTES, WIDE_BYTES);
        }
        device.queue.submit([encoder.finish()]);
        timer.collect();
        scene.submitted?.();
        if (back) this.readBack(back, feet, pops);
    }

    private readBack(back: Back, feet: Feet | null, pops: boolean): void {
        const generation = this.generation;
        back.busy = true;
        back.buffer.mapAsync(GPUMapMode.READ).then(() => {
            const copy = back.buffer.getMappedRange().slice(0);
            back.buffer.unmap();
            back.busy = false;
            const w = new Uint32Array(copy);
            this.drawn = { splats: w[4]!, pages: w[5]!, blocks: w[7]!, wide: w[(BACK_BYTES - WIDE_BYTES) / 4 + 1]!, late: w[10]!, worst: w[11]! / 100 };
            if (this.keepFloorUntil && generation===this.generation && this.drawn.pages && this.drawn.late<=this.drawn.pages*.002) {
                this.keepFloorUntil = 0;
            }
            this.meter = { gaps: w[WORK_BYTES / 4]!, open: w[WORK_BYTES / 4 + 1]! };
            if (feet && generation === this.generation) {
                const all = new Float32Array(copy, WORK_BYTES + METER_BYTES, HEIGHTS);
                this.onFeet?.(feet, Float32Array.from({ length: RAYS }, (_, i) => all[i * 4]!), all.slice(RAYS * 4));
            }
            if (pops) {
                const first = (WORK_BYTES + METER_BYTES) / 4 + HEIGHTS;
                // The value that all but one in a thousand stay below, and the largest.
                const read = (at: number): [number, number] => {
                    const steps = w.subarray(at, at + 256);
                    const all = steps.reduce((a, b) => a + b, 0);
                    let p999 = 0, largest = 0, above = all;
                    for (let v = 0; v < 256; v++) {
                        above -= steps[v]!;
                        if (steps[v]! > 0) largest = v;
                        if (above > all * 0.001) p999 = v + 1;
                    }
                    return [p999, largest];
                };
                const [p999] = read(first);
                const [patch, largest] = read(first + 256);
                this.popped = { patch, p999, largest };
                this.onPops?.(this.popped);
            }
        }, () => { back.busy = false; });
    }
}

interface Programs {
    readonly cut: GPUComputePipeline;
    readonly finish: GPUComputePipeline;
    readonly hull: GPURenderPipeline;
    readonly splat: GPUComputePipeline;
    readonly wide: GPURenderPipeline;
    readonly shade: GPUComputePipeline;
    readonly filter: GPUComputePipeline;
    readonly pops: GPUComputePipeline;
    readonly feet: GPUComputePipeline;
    readonly present: GPURenderPipeline;
}

async function loadPrograms(gpu: Gpu, format: GPUTextureFormat): Promise<Programs> {
    if (structLayout(COMMON, 'Work').size !== WORK_BYTES) throw new Error('the Work record changed size');
    const hull = async (): Promise<GPURenderPipeline> => gpu.device.createRenderPipelineAsync({
        label: 'hull', layout: 'auto',
        vertex: { module: await shaderModule(gpu, 'hull'), entryPoint: 'corner' },
        depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'greater' },
    });
    const wide = async (): Promise<GPURenderPipeline> => {
        const module = await shaderModule(gpu, 'wide', ['atomic_vec2u_min_max']);
        return gpu.device.createRenderPipelineAsync({
            label: 'wide', layout: 'auto',
            vertex: { module, entryPoint: 'corner' },
            fragment: { module, entryPoint: 'show', targets: [] },
            // No test: a disc leans, and its corner's depth says nothing. The shader asks the hull itself.
            depthStencil: { format: 'depth32float', depthWriteEnabled: false, depthCompare: 'always' },
        });
    };
    const present = async (): Promise<GPURenderPipeline> => {
        const module = await shaderModule(gpu, 'present');
        return gpu.device.createRenderPipelineAsync({
            label: 'present', layout: 'auto',
            vertex: { module, entryPoint: 'corner' },
            fragment: { module, entryPoint: 'show', targets: [{ format }] },
        });
    };
    const [cut, finish, hulls, splat, wides, shade, filter, pops, feet, shown] = await Promise.all([
        computeProgram(gpu, 'cut'),
        computeProgram(gpu, 'cut', { entry: 'finish' }),
        hull(),
        computeProgram(gpu, 'splat', { enable: ['atomic_vec2u_min_max'] }),
        wide(),
        computeProgram(gpu, 'shade'),
        computeProgram(gpu, 'filter'),
        computeProgram(gpu, 'pops'),
        computeProgram(gpu, 'feet'),
        present(),
    ]);
    return { cut, finish, hull: hulls, splat, wide: wides, shade, filter, pops, feet, present: shown };
}
