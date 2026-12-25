/**
 * WHY: says what the passes cost, the same way every time. Frames run back to back, so the card keeps
 * its full speed, and each figure is the median of many frames.
 */
import { Camera, type Vec3 } from '../camera.ts';
import { openGpu, type Gpu } from '../gpu/device.ts';
import { DEFAULT_LOOK, Renderer } from '../gpu/frame.ts';
import { bind, computeProgram } from '../gpu/programs.ts';
import { PassTimer } from '../gpu/timing.ts';
import { buildMarbles, marbleField } from '../scene/marbles.ts';
import { axes, inMeadow, overPatch, visit, type Stop } from '../world/valley.ts';
import { plus } from '../world/voyage.ts';
import { Day } from '../world/day.ts';
import { RADIUS, buildGround } from '../world/ground.ts';

export interface Row { name: string; splats: number; cut: number; splat: number; shade: number }
export interface RayRow { name: string; rays: number; ms: number }
/** A pass may never run during the sample, e.g. when no chart needs drawing. */
type Times = Record<string, number | null>;
export interface GroundRow { name: string; splats: number; bricks: number; ms: Times }
/** A 4K screen, drawn whole or with fewer lines and the upscaler (step 7). `whole`: first pass to last, ms. */
export interface UpscaleRow { name: string; drawn: string; bricks: number; splats: number; whole: number; ms: Times }
export interface Report { card: string; size: string; rows: Row[]; ground: GroundRow[]; upscale: UpscaleRow[]; rays: RayRow[]; errors: string[] }

// Compare the same 4K view with and without one layer, keeping the sun, wind and detail fixed.
const search = new URLSearchParams(location.search);
const fungi = search.has('mushrooms'), canopy = search.has('canopy');
const clouds = search.has('clouds');
const focused = fungi || canopy || clouds;
const median = (values: number[]): number => values.sort((a, b) => a - b)[values.length >> 1] ?? NaN;

/** `each`: before every frame. */
async function frames(gpu: Gpu, renderer: Renderer, camera: Camera, count: number, each?: () => void): Promise<Map<string, number>> {
    const times = new Map<string, number[]>();
    renderer.timer.onFrame = (passes) => {
        for (const [name, ms] of passes) times.set(name, [...(times.get(name) ?? []), ms]);
    };
    for (let i = 0; i < count; i++) {
        each?.();
        renderer.frame(camera.view(), null);
        if (i % 4 === 3) await gpu.device.queue.onSubmittedWorkDone();
    }
    await gpu.device.queue.onSubmittedWorkDone();
    await new Promise((done) => { setTimeout(done, 50); });
    renderer.timer.onFrame = null;
    return new Map([...times].map(([name, values]) => [name, median(values)]));
}

async function rays(gpu: Gpu): Promise<RayRow[]> {
    const { device } = gpu;
    const volume = device.createTexture({
        label: 'distance', size: [256, 256, 256], dimension: '3d', format: 'r16float',
        usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING,
    });
    const answers = device.createBuffer({ size: 65536 * 64 * 4, usage: GPUBufferUsage.STORAGE });
    const sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
    const fill = await computeProgram(gpu, 'bench-rays', { entry: 'fill' });
    const kinds = [
        ['sun, through a distance volume', await computeProgram(gpu, 'bench-rays', { entry: 'march', constants: { CANOPY: 0 } })],
        ['canopy, 32 fixed steps', await computeProgram(gpu, 'bench-rays', { entry: 'march', constants: { CANOPY: 1 } })],
    ] as const;
    const first = device.createCommandEncoder();
    const pass = first.beginComputePass();
    pass.setPipeline(fill);
    pass.setBindGroup(0, bind(gpu, fill, volume.createView()));
    pass.dispatchWorkgroups(64, 64, 64);
    pass.end();
    device.queue.submit([first.finish()]);

    const rows: RayRow[] = [];
    for (const [name, program] of kinds) {
        const group = bind(gpu, program, null, volume.createView(), sampler, answers);
        for (const pages of [16384, 65536]) {
            const timer = new PassTimer(gpu, 1);
            const times: number[] = [];
            timer.onFrame = (t) => { times.push(t.get('rays')!); };
            for (let i = 0; i < 40; i++) {
                const encoder = device.createCommandEncoder();
                timer.begin(true);
                const march = encoder.beginComputePass(timer.pass('rays'));
                march.setPipeline(program);
                march.setBindGroup(0, group);
                march.dispatchWorkgroups(256, pages / 256);
                march.end();
                timer.end(encoder);
                device.queue.submit([encoder.finish()]);
                timer.collect();
                if (i % 4 === 3) await device.queue.onSubmittedWorkDone();
            }
            await new Promise((done) => { setTimeout(done, 50); });
            rows.push({ name, rays: pages * 64, ms: median(times) });
        }
    }
    volume.destroy();
    answers.destroy();
    return rows;
}

/** Frames shown on a screen of `target`'s size, so that the upscaler runs as on the page. */
async function shownFrames(gpu: Gpu, renderer: Renderer, camera: Camera, target: GPUTexture, count: number, step?: () => void): Promise<{ whole: number; ms: Map<string, number> }> {
    const times = new Map<string, number[]>();
    const wholes: number[] = [];
    renderer.timer.onFrame = (passes) => {
        for (const [name, ms] of passes) times.set(name, [...(times.get(name) ?? []), ms]);
    };
    renderer.timer.onWhole = (ms) => { wholes.push(ms); };
    for (let i = 0; i < count; i++) {
        step?.();
        renderer.look.wind += 1 / 120;
        renderer.frame(camera.view(), target.createView());
        if (i % 4 === 3) await gpu.device.queue.onSubmittedWorkDone();
    }
    await gpu.device.queue.onSubmittedWorkDone();
    await new Promise((done) => { setTimeout(done, 50); });
    renderer.timer.onFrame = null;
    renderer.timer.onWhole = null;
    return { whole: median(wholes), ms: new Map([...times].map(([name, values]) => [name, median(values)])) };
}

async function ground(gpu: Gpu, renderer: Renderer, camera: Camera): Promise<{ rows: GroundRow[]; upscale: UpscaleRow[] }> {
    const scene = await buildGround(gpu);
    await renderer.setScene(scene);
    renderer.look.everything = false;
    renderer.look.radius = DEFAULT_LOOK.radius;
    const rows: GroundRow[] = [];
    const views: [string, number, number][] = [
        // Name, metres above the ground at the start of the walk, gaze up or down.
        ['standing at the start', 1.7, -0.05], ['looking at your feet', 1.7, -1.1], ['60 m up', 60, -0.5], ['2 km up', 2000, -0.25], ['from orbit', 12e6, -1.57],
    ];
    camera.round = true;
    const l = Math.hypot(0.2, 0.6, 0.8);
    const far = (away: number): Vec3 => [0.2 / l * away, 0.6 / l * away, -0.8 / l * away];
    let depth = 0;
    renderer.onFeet = (_, h) => { depth = h[12]!; };
    const settle = async (): Promise<number[]> => {
        const making: number[] = [];
        let made = -1;
        renderer.timer.onFrame = (t) => { if (t.has('build')) making.push(t.get('build')!); };
        for (let i = 0, quiet = 0; i < 900 && quiet < 20; i++) {
            renderer.frame(camera.view(), null);
            await gpu.device.queue.onSubmittedWorkDone();
            quiet = scene.stats.waiting === 0 && scene.stats.made === made ? quiet + 1 : 0;
            made = scene.stats.made;
        }
        renderer.timer.onFrame = null;
        return making;
    };
    // Down in steps: from far up the ground is known to a few metres only.
    let high = RADIUS + 15000;
    renderer.round = true;
    renderer.moving = false;
    for (const next of [2000, 150, 10]) {
        camera.look(far(high), [0, 0, 0]);
        renderer.feet = { at: far(high), down: far(-1) };
        await settle();
        high += depth + next;
    }
    renderer.feet = null;
    high -= 10;
    const day = new Day([0.2, 0.6, -0.8], 15.5);
    renderer.look.sun = day.sun;
    for (const [name, above, pitch] of focused ? [] : views) {
        camera.look(far(high + above), [0, 0, 0]);
        renderer.deep = above;
        camera.pitch = pitch;
        const making = await settle();
        // Still, and then with the sun dragged an hour a second: then charts are drawn in every frame.
        for (const dragged of [false, true]) {
            const t = await frames(gpu, renderer, camera, 80, dragged ? () => { day.set(day.hours + 1 / 120); renderer.look.sun = day.sun; } : undefined);
            rows.push({
                name: `${name}${dragged ? ', sun dragged' : ''}, ${(100 * scene.stats.full).toFixed(0)} % full`, splats: renderer.drawn.splats, bricks: renderer.drawn.pages,
                ms: {
                    ...Object.fromEntries(['choose', 'charts', 'air', 'clouds', 'cut', 'hull', 'splat', 'wide', 'shade', 'filter'].map((k) => [k, t.get(k) ?? null])),
                    'most to make': Math.max(...making),
                },
            });
        }
        day.set(15.5);
        renderer.look.sun = day.sun;
    }

    // A 4K screen: every pixel drawn, or 1440 lines and the upscaler, with the ground made for the pixels shown or for
    // those drawn (`shownDetail`).
    const upscale: UpscaleRow[] = [];
    const screen = gpu.device.createTexture({ size: [3840, 2160], format: navigator.gpu.getPreferredCanvasFormat(), usage: GPUTextureUsage.RENDER_ATTACHMENT });
    const ways: [how: string, lines: number, detail: number, hide?: boolean][] = clouds ? [
        ['every pixel', 2160, 1], ['1440 lines', 1440, 1],
    ] : focused ? [
        ['every pixel', 2160, 1], [canopy ? 'canopy off' : 'fungi off', 2160, 1, true], ['1440 lines', 1440, 1],
    ] : [
        ['every pixel', 2160, 1], ['1440 lines, ground for the pixels shown', 1440, 1], ['1440 lines, ground for the pixels drawn', 1440, 0],
    ];
    // Keep the old views for comparison. The close views use the same eye and aim as the keys.
    const scenes: [string, number, number | null, Stop?, boolean?][] = clouds ? [
        ['cloud horizon', 5300, 0, 'lake'],
    ] : canopy ? [
        ['pine wood', 12, 0, 'grove'], ['over the wood', 550, 0], ['high over the wood', 1200, 0], ['above the valley', 2300, 0],
    ] : fungi ? [
        ['mushrooms', 1, 0, 'mushrooms'], ['bark', 1, 0, 'bark'], ['glide', 1, 0, 'mushrooms', true],
    ] : [
        ['standing at the start', 1.7, -0.05], ['60 m up', 60, -0.5], ['night flight', 1.7, null],
        ['night lake', 6, null, 'lake'], ['brook', 1.7, 0, 'river'], ['waterfall', 135, 0, 'falls'],
        ['pine wood', 12, 0, 'grove'], ['snowstorm', 48, 0, 'snow'], ['night lake 262k', 6, null, 'lake'],
    ];
    for (const [name, above, pitch, stop, glide] of scenes) {
        const night = pitch === null;
        if (name === 'night lake 262k') await renderer.shoal(true);
        day.set(night ? 20.4 : 15.5);
        renderer.look.sun = day.sun;
        for (const [how, lines, shownDetail, hide] of ways) {
            document.querySelector('h1')!.textContent = `mote.gs · ${name}, ${how}`;
            renderer.resize(Math.round(lines * 16 / 9), lines, 3840, 2160);
            renderer.look.shownDetail = shownDetail;
            renderer.look.mushrooms = fungi && hide ? 0 : DEFAULT_LOOK.mushrooms;
            renderer.look.canopy = canopy && hide ? 0 : DEFAULT_LOOK.canopy;
            const eye = far(high + above);
            camera.look(eye, night ? [eye[0] + 30, eye[1] + 14, eye[2] + 20] : [0, 0, 0]);
            renderer.deep = above;
            if (stop) visit(camera, stop);
            else if (canopy) {
                const patch = inMeadow([-84,4,138]);
                camera.look(plus(plus(patch, axes.up, above), axes.ahead, -0.4*above), patch);
            } else if (pitch !== null) camera.pitch = pitch;
            if (clouds) {
                camera.aim(far(RADIUS+above),camera.heading);
                camera.pitch = 0;
                renderer.look.clouds = .55;
            }
            if (glide) overPatch(camera);
            renderer.look.wind = 0;
            renderer.callFlock(camera, night ? 5 : 0);
            await settle();
            await shownFrames(gpu, renderer, camera, screen, 30);
            // Fly straight through the patch from the same starting point at the same speed.
            if (glide) camera.held.add('KeyW');
            const t = await shownFrames(gpu, renderer, camera, screen, glide ? 180 : 80, glide || clouds ? () => {
                if (clouds) {
                    // Repeat the same straight flight at either resolution.
                    const ahead = camera.view().ahead;
                    camera.eye = plus(camera.eye,ahead,180);
                    for (let k=0; k<3; k++) camera.motion[k] = ahead[k]!*180*120;
                } else camera.step(1 / 120);
                renderer.moving = true;
                renderer.speed = [...camera.motion];
                renderer.soon = { eye: camera.eye.map((v, k) => v + 0.35 * camera.motion[k]!) as Vec3, ahead: camera.view().ahead };
            } : undefined);
            if (glide || clouds) {
                camera.held.delete('KeyW');
                renderer.speed = [0, 0, 0];
                renderer.soon = null;
                renderer.moving = false;
            }
            upscale.push({
                name: `${name}, ${how}`, drawn: `${renderer.width} x ${renderer.height}`, bricks: renderer.drawn.pages, splats: renderer.drawn.splats, whole: t.whole,
                ms: Object.fromEntries(['choose', 'build', 'charts', 'clouds', 'splat', 'wide', 'shade', 'filter', 'upscale', 'wood', 'swarm', 'meadow', 'life', 'present'].map((k) => [k, t.ms.get(k) ?? null])),
            });
        }
    }
    screen.destroy();
    day.set(15.5);
    renderer.look.sun = day.sun;
    renderer.flock = null;
    renderer.look.wind = 0;
    renderer.look.shownDetail = DEFAULT_LOOK.shownDetail;
    renderer.resize(2560, 1440);
    camera.round = false;
    renderer.round = false;
    renderer.deep = 1;
    scene.destroy();
    return { rows, upscale };
}

async function run(): Promise<Report> {
    const gpu = await openGpu(() => undefined);
    const renderer = new Renderer(gpu, navigator.gpu.getPreferredCanvasFormat());
    renderer.resize(2560, 1440);
    const camera = new Camera();
    const rows: Row[] = [];
    for (const millions of focused ? [] : [5.25, 10.5, 21]) {
        const scene = await buildMarbles(gpu, marbleField(millions * 1e6));
        await renderer.setScene(scene);
        const out = scene.extent;
        // The plan's test: nothing off screen, and every splat one pixel in radius, so it writes about 3 pixels.
        const all: Vec3 = [0, out * 1.5, -out * 1.9];
        const pixel = Math.hypot(...all) / (0.5 * renderer.height / Math.tan(camera.fov / 2));
        const views: [string, Vec3, Vec3, boolean, number?][] = [
            ['every splat on screen, 3 pixels each', all, [0, 0, 0], true, pixel / (0.26 * Math.PI / 32)],
            ['every splat, from the start view', [out * 0.18, out * 0.34, -out * 1.06], [0, 0.6, out * 0.04], true],
        ];
        if (millions === 10.5) {
            views.push(
                ['as drawn, from the start view', [out * 0.18, out * 0.34, -out * 1.06], [0, 0.6, out * 0.04], false],
                ['as drawn, among the marbles', [2, 9, -17], [0, 1, 4], false],
                ['as drawn, one marble fills the view', [1.1, 3.9, -6.2], [-0.2, 3.2, 0], false],
            );
        }
        for (const [name, from, to, everything, radius] of views) {
            camera.look(from, to);
            renderer.look.everything = everything;
            renderer.look.radius = radius ?? DEFAULT_LOOK.radius;
            await frames(gpu, renderer, camera, 60);
            const t = await frames(gpu, renderer, camera, 80);
            rows.push({
                name, splats: renderer.drawn.splats,
                cut: t.get('cut') ?? NaN, splat: t.get('splat') ?? NaN, shade: t.get('shade') ?? NaN,
            });
        }
        scene.destroy();
    }
    const { rows: groundRows, upscale } = await ground(gpu, renderer, camera);
    return { card: gpu.card, size: focused ? '3840 x 2160' : `${renderer.width} x ${renderer.height}`,
        rows, ground: groundRows, upscale, rays: focused ? [] : await rays(gpu), errors: gpu.errors };
}

run().then((report) => {
    (window as unknown as { report: Report }).report = report;
    document.documentElement.dataset.ready = 'true';
}, (error: unknown) => {
    document.getElementById('trouble')!.textContent = error instanceof Error ? error.stack ?? error.message : String(error);
    document.documentElement.dataset.ready = 'failed';
});
