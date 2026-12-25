/** WHY: a film of the game as a visitor plays it, in order of size. Each take holds keys, turns the gaze,
 * rolls the lens wheel and drags round the subject as a hand would, at the pace of the screen, and carries
 * the game's own readings: the corner counter, and the lens ruler where there is one. No title, no caption.
 * `npm run bench -- explore` flies every take and cuts the film. Add `edit` to cut the takes again
 * without flying, the names of takes to fly only those and leave the film as it is, or `bare` to leave
 * the ruler out. Add `dive` for the other film: one take from the Sun to a facet of a beetle's eye and
 * round the valley (`dive.ts`), then three more from pebbles to planets (`voyage.ts`). A take may ask
 * for stills of the Tab menu laid over it (`menu.ts`; `menus` photographs them again). None does now:
 * the owner found the menu old in the picture. */
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { openPage, ready } from '../chrome.ts';
import type { Page } from '../chrome.ts';
import { DIVE, TRIAL, direct } from './dive.ts';
import { TAKES } from './takes.ts';
import { laid, photograph, shown, taken } from './menu.ts';
import { EVENING, VOYAGE, abroad } from './voyage.ts';
import { guide, LEFT, TOUR } from './tour.ts';
import { transfer } from './transfer.ts';
import type { Plan, Take } from './takes.ts';

const RATE = 60;
const DISSOLVE = 0.4;
const FRESH = 6;
const SCORE = 'assets/media/le-premier-lac.m4a';
/** Bits a second of a take as it is flown, some three times what the film keeps of it. */
const BITS = 120e6;
/** `dive` asks for the other film: one take from the Sun to a facet of a beetle's eye. */
const FILM = process.argv.includes('dive') ? { takes: [DIVE, ...VOYAGE], name: 'mote-gs-dive' } : { takes: TAKES, name: 'mote-gs-exploration' };

/** Runs in the page. Flies one take and records the canvas as it is drawn, with the counter's reading on it. */
async function record(plan: Plan, ruled: boolean, bits: number) {
    interface Eye { held: Set<string>; pitch: number; speed: number; space: number; turn(angle: number): void }
    const { camera } = (window as unknown as { mote: { camera: Eye } }).mote;
    const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
    const counter = document.querySelector<HTMLOutputElement>('#rate')!;
    const ruler = document.querySelector<HTMLElement>('#scale')!;
    const lens = document.querySelector<HTMLElement>('#macro')!;
    const gpu = canvas.getContext('webgpu')!;
    const config = gpu.getConfiguration()!;
    const { device } = config;
    gpu.configure({ ...config, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC });
    const { width, height } = canvas;
    const preview = document.createElement('canvas');
    preview.width = width;
    preview.height = height;
    const ctx = preview.getContext('2d', { alpha: false, willReadFrequently: true })!;
    // The film packs its own frames, and only the first stands alone. The browser's recorder put a whole new
    // picture wherever the view changed fast, and every hundred frames besides, and starved the frames after
    // it: grass pulsed several times a second in a zoom, and a still view twitched. Packing at one fixed
    // fineness would be better still, and this machine cannot do it sixty times a second.
    const parts: Uint8Array[] = [];
    let failed = '', queued = 0;
    // For a flight that never ends: what the recorder holds, asked from outside.
    Object.assign(window, { filming: () => ({ failed, frames, parts: parts.length, free: pool.length, lost, held }) });
    const packer = new VideoEncoder({
        output: chunk => {
            const bytes = new Uint8Array(chunk.byteLength);
            chunk.copyTo(bytes);
            parts.push(bytes);
        },
        error: fault => { failed = fault.message; },
    });
    packer.configure({ codec: 'avc1.640034', width, height, framerate: 60, bitrate: bits, bitrateMode: 'constant', latencyMode: 'realtime', avc: { format: 'annexb' } });
    const marks: [number, string][] = [];
    const pool = Array.from({ length: 32 }, () => device.createBuffer({ size: width * height * 4, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }));
    let lost = 0, frames = 0;
    // The film has a clock of its own, which the game reads while a take is flown: every frame comes one
    // sixtieth of a second after the last, whatever the screen took. Read from the screen's clock, a frame
    // that came 3 ms late moved a fifth further and the film showed it for as long as the others: the
    // picture trembled along every flight. A screen that owes pictures holds the game instead (`held`),
    // so no frame is missed either. The counter in the corner stays honest: it is worked out as the game
    // does, a quarter of a second at a time, from the beats of the screen in real time. A held beat counts:
    // the game had its picture ready and only the film's packer was behind, which is no fault of the
    // engine. On a processor busy with other work the counter read 17 fps while the card idled.
    const screen = window.requestAnimationFrame.bind(window), real = performance.now.bind(performance);
    let clock = real(), running = true, held = 0, slow = 0, reading = counter.value;
    let due: FrameRequestCallback[] = [];
    const page = window as unknown as { mote: { camera: { view(): { ahead: number[]; up: number[]; eye: number[]; fov: number } } }; film: { trace: number[][] } };
    const trace: number[][] = page.film.trace = [];
    window.requestAnimationFrame = callback => due.push(callback);
    performance.now = () => clock;
    let seen = real(), counted = seen, drawn = 0;
    const beat = (): void => {
        if (!running) return;
        screen(beat);
        const now = real();
        if (now - seen > 25) slow++;
        seen = now;
        drawn++;
        // A recording that has failed lets the clock run, so the take ends and says why.
        if (pool.length < 4 && !failed) { held++; return; }
        clock += 1000 / 60;
        if (now - counted >= 250) {
            reading = `${(drawn * 1000 / (now - counted)).toFixed(0)} fps`;
            drawn = 0;
            counted = now;
        }
        for (const callback of due.splice(0)) callback(clock);
        // Where the eye looked in this frame, for the review of the camera's own motion (`trace`).
        const v = page.mote.camera.view();
        trace.push([...v.ahead, ...v.up, v.fov, ...v.eye].map(n => +n.toPrecision(9)));
    };
    screen(beat);
    const next = () => new Promise<number>(resolve => requestAnimationFrame(resolve));
    // The game's own request, made before the film took the clock, comes back on the screen's time.
    await next();
    await next();
    // Pictures come back from the card out of step. Hand them to the film one at a time, in the order drawn.
    let line = Promise.resolve();
    const write = (text: string, x: number, y: number): void => {
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(0,0,0,.62)';
        ctx.strokeText(text, x, y);
        ctx.fillStyle = 'white';
        ctx.fillText(text, x, y);
    };
    const draw = (label: string, scale: string, bar: number): void => {
        const buffer = pool.pop();
        if (!buffer) { lost++; return; }
        const encoder = device.createCommandEncoder();
        encoder.copyTextureToBuffer({ texture: gpu.getCurrentTexture() }, { buffer, bytesPerRow: width * 4 }, [width, height]);
        device.queue.submit([encoder.finish()]);
        const mapped = buffer.mapAsync(GPUMapMode.READ);
        line = line.then(async () => {
            await mapped;
            const pixels = new Uint8ClampedArray(buffer.getMappedRange());
            if (config.format === 'bgra8unorm') {
                const u = new Uint32Array(pixels.buffer);
                for (let i = 0; i < u.length; i++) {
                    const v = u[i]!;
                    u[i] = (v & 0xff00ff00) | ((v & 255) << 16) | ((v >>> 16) & 255);
                }
            }
            ctx.putImageData(new ImageData(pixels, width, height), 0, 0);
            buffer.unmap();
            pool.push(buffer);
            ctx.font = '600 26px ui-monospace, monospace';
            ctx.textAlign = 'right';
            write(label, width - 30, height - 26);
            if (scale) {
                // The lens ruler as the game draws it: its reading over a bracket of that length.
                ctx.textAlign = 'center';
                write(scale, 34 + bar / 2, height - 42);
                for (const [wide, colour] of [[6, 'rgba(0,0,0,.62)'], [2, 'white']] as const) {
                    ctx.lineWidth = wide;
                    ctx.strokeStyle = colour;
                    ctx.beginPath();
                    ctx.moveTo(34, height - 34);
                    ctx.lineTo(34, height - 26);
                    ctx.lineTo(34 + bar, height - 26);
                    ctx.lineTo(34 + bar, height - 34);
                    ctx.stroke();
                }
            }
            const frame = new VideoFrame(preview, { timestamp: Math.round(frames * 1e6 / 60) });
            packer.encode(frame, { keyFrame: !frames });
            frame.close();
            queued = Math.max(queued, packer.encodeQueueSize);
            frames++;
        }).catch((fault: unknown) => { failed ||= String(fault); });
    };
    const rate = (keys: [number, number][] | undefined, t: number): number => {
        if (!keys?.length) return 0;
        let before = keys[0]!, after = keys[keys.length - 1]!;
        for (const key of keys) {
            if (key[0] <= t) before = key;
            if (key[0] >= t) { after = key; break; }
        }
        const span = after[0] - before[0];
        const f = span > 0 ? Math.min(1, Math.max(0, (t - before[0]) / span)) : 0;
        return before[1] + (after[1] - before[1]) * f * f * (3 - 2 * f);
    };
    if (plan.speed) camera.speed = plan.speed;
    const acts = [...plan.acts ?? []];
    const tall = canvas.clientHeight, shown = height / tall;
    // A take says where its menus open in beats of the recording, which are the film's frames.
    const film = (window as unknown as { film: { beat: number; cues: [string, number][] } }).film;
    film.cues = [];
    film.beat = 0;
    const start = await next();
    let last = start;
    slow = 0;
    for (let now = start; now - start < plan.seconds * 1000 - 0.5; now = await next()) {
        if (failed) break;
        const t = (now - start) / 1000, gap = Math.min(0.05, (now - last) / 1000);
        last = now;
        film.beat++;
        for (const [code, from, to] of plan.keys ?? []) {
            if (t >= from && t < to) camera.held.add(code);
            else camera.held.delete(code);
        }
        if (plan.yaw) camera.turn(rate(plan.yaw, t) * gap);
        // Only a take that tilts the eye is held short of straight down: one that looks at a globe from far out goes there.
        if (plan.pitch) camera.pitch = Math.max(-1.5, Math.min(1.5, camera.pitch + rate(plan.pitch, t) * gap));
        const roll = rate(plan.wheel, t) * gap, round = rate(plan.orbit, t) * gap, tilt = rate(plan.tilt, t) * gap;
        if (roll) canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: roll / 0.002, bubbles: true, cancelable: true }));
        if (round || tilt) canvas.dispatchEvent(new PointerEvent('pointermove', { buttons: 1, movementX: -round * tall / 4.5, movementY: tilt * tall / 3.2, bubbles: true }));
        for (let i = acts.length - 1; i >= 0; i--) if (t >= acts[i]![1]) new Function(acts.splice(i, 1)[0]![0])();
        if (marks.at(-1)?.[1] !== reading) marks.push([Math.round(now - start), reading]);
        const ruling = ruled && !lens.hidden && !(window as unknown as { film?: { away?: boolean } }).film?.away;
        draw(reading, ruling ? ruler.textContent ?? '' : '', ruling ? parseFloat(ruler.style.width) * shown : 0);
    }
    camera.held.clear();
    // The screen's clock again, and whatever waited for the film's next frame waits for the screen's.
    running = false;
    window.requestAnimationFrame = screen;
    performance.now = real;
    for (const callback of due.splice(0)) screen(callback);
    if (failed) throw Error(`recording failed after ${frames} frames and ${parts.reduce((sum, part) => sum + part.length, 0)} bytes: ${failed}`);
    await line;
    await packer.flush();
    packer.close();
    pool.forEach(buffer => buffer.destroy());
    gpu.configure(config);
    // The frames one after another are a file as they are.
    const clip = new Blob(parts as BlobPart[]);
    Object.assign(window, { clip });
    return { marks, size: clip.size, frames, packed: parts.length, queued, lost, slow, held };
}

/** Where a take's menus are kept: which menu, and the second of the take it opened at. */
const cues = (file: string): string => file.replace(/\.\w+$/, '.json');

/** Flies one take into a file and says what share of its frames the recorder missed. */
export async function fly(page: Page, take: Take, file: string): Promise<number> {
    await page.evaluate(`(async()=>{window.film.report = null; ${take.setup} return true})()`, 90_000);
    const shot = await page.evaluate<{ marks: [number, string][]; size: number; frames: number; packed: number; queued: number; lost: number; slow: number; held: number }>(`(${record})(${JSON.stringify(take)},${!process.argv.includes('bare')},${BITS})`, (take.seconds * 3 + 120) * 1000)
        .catch(async (fault: unknown) => {
            // What the page holds when a flight fails or never ends: the next one is not flown blind.
            const state = await page.evaluate<string>(`JSON.stringify({ filming: window.filming?.(), traced: window.film.trace?.length, report: window.film.report, crossed: window.film.crossed, flown: window.film.flown })`, 15_000).catch((silent: unknown) => `the page does not answer: ${String(silent)}`);
            console.log(`${take.name} failed: ${state}`);
            throw fault;
        });
    writeFileSync(file, '');
    for (let i = 0; i < shot.size; i += 2097152) {
        const part = await page.evaluate<string>(`(async()=>new Uint8Array(await window.clip.slice(${i},${i + 2097152}).arrayBuffer()).toBase64())()`);
        appendFileSync(file, Buffer.from(part, 'base64'));
    }
    const readings = shot.marks.map(m => parseInt(m[1])).filter(Number.isFinite);
    console.log(`${take.name}: ${shot.frames} frames in ${take.seconds} s, ${shot.lost} lost, ${shot.slow} late, ${shot.held} held, counter ${Math.min(...readings)} to ${Math.max(...readings)} fps, `
        + `${(shot.size * 8 / take.seconds / 1e6).toFixed(0)} Mbit/s, ${shot.frames - shot.packed} unpacked, at most ${shot.queued} waiting`);
    const report = await page.evaluate<string | null>('window.film.report ?? null');
    if (report) console.log(`  ${take.name}: ${report}`);
    writeFileSync(cues(file), await page.evaluate<string>('JSON.stringify(window.film.cues)'));
    writeFileSync(file.replace(/\.\w+$/, '.trace.json'), await page.evaluate<string>('JSON.stringify(window.film.trace)', 120_000));
    for (const text of page.trouble.splice(0)) console.log(`  ${take.name} said: ${text}`);
    return shot.lost / (shot.frames + shot.lost);
}

/** A page with the panel shut and the film's helpers, on a fresh browser. */
export async function stage(url: string): Promise<Page> {
    const page = await openPage(url, { width: 1920, height: 1080 });
    await ready(page, 120);
    await page.evaluate(`(async()=>{
        const tick = () => new Promise(resolve => requestAnimationFrame(resolve));
        window.film = {
            wait: async seconds => { for (const end = performance.now() + seconds * 1000; performance.now() < end;) await tick(); },
            until: async (done, seconds) => { for (const end = performance.now() + seconds * 1000; performance.now() < end && !done();) await tick(); },
            click: selector => document.querySelector(selector).click(),
            // Rolls the lens wheel off camera: so many natural logs of the span, spread over the seconds.
            zoom: async (logs, seconds) => {
                const view = document.querySelector('#view'), steps = Math.ceil(seconds * 60);
                for (let i = 0; i < steps; i++) {
                    view.dispatchEvent(new WheelEvent('wheel', { deltaY: logs / steps / 0.002, bubbles: true, cancelable: true }));
                    await tick();
                }
            },
        };
        document.querySelector('#toggle').click();
        return true;
    })()`);
    await page.evaluate(`(${direct})()`);
    await page.evaluate(`(${transfer})()`);
    await page.evaluate(`(${guide})()`);
    await page.evaluate(`(${abroad})()`);
    return page;
}

/** Where a take is kept: takes flown before the film packed its own frames are still `.mp4`. */
const kept = (dir: string, take: Take): string => existsSync(`${dir}/${take.name}.h264`) ? `${dir}/${take.name}.h264` : `${dir}/${take.name}.mp4`;

/** Cuts the takes into one film. Every frame was drawn a beat of the screen after the last, so each is given
 * one sixtieth of a second: the times the recorder stamped on them tremble with the read back from the card.
 * The menus a take opened are laid over it at the beats it gave (`menu.ts`). */
function edit(dir: string, score: boolean): string {
    const ffmpeg = (args: string[]): void => { execFileSync('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' }); };
    const inputs: string[] = [];
    const steps: string[] = [];
    const menus: [string, number][] = [];
    let length = 0;
    const { takes, name } = FILM;
    takes.forEach((take, i) => {
        inputs.push('-i', kept(dir, take));
        const opened: [string, number][] = existsSync(cues(kept(dir, take))) ? JSON.parse(readFileSync(cues(kept(dir, take)), 'utf8')) : [];
        const [from, most] = take.cut, join = i > 0 ? take.join ?? DISSOLVE : 0, shut = opened.at(-1);
        // A take that ends on a menu lasts until the menu has shut and the next take has come in over it.
        const lasts = take.shuts && shut ? Math.min(most, shut[1] + shown(shut[0]) + (takes[i + 1]?.join ?? DISSOLVE) - from) : most;
        steps.push(`[${i}:v]setpts=N/${RATE}/TB,fps=${RATE},trim=start=${from}:duration=${lasts.toFixed(3)},setpts=PTS-STARTPTS,format=yuv420p[v${i}]`);
        if (i > 0) steps.push(`[${i > 1 ? `x${i - 1}` : 'v0'}][v${i}]xfade=transition=fade:duration=${join}:offset=${(length - join).toFixed(3)}[x${i}]`);
        for (const [key, at] of opened) menus.push([key, length - join + at - from]);
        length += lasts - join;
    });
    let last = takes.length > 1 ? `x${takes.length - 1}` : 'v0', count = takes.length + (score ? 1 : 0);
    const pictures: string[] = [];
    for (const [key, at] of menus) {
        const menu = laid(`${dir}/../menus`, key, at, count, last, `o${count}`);
        pictures.push(...menu.inputs);
        steps.push(...menu.steps);
        last = `o${count}`;
        count += 2;
    }
    steps.push(`[${last}]fade=t=in:st=0:d=0.5,fade=t=out:st=${(length - 0.8).toFixed(3)}:d=0.8[v]`);
    const out = `${dir}/../${name}${score ? '' : '-muet'}.mp4`;
    // The piece starts and ends in near silence, so it is played round for a film longer than it is.
    const sound = score ? ['-stream_loop', '-1', '-i', SCORE] : [];
    ffmpeg([...inputs, ...sound, ...pictures, '-filter_complex', steps.join(';'), '-map', '[v]',
        ...(score ? ['-map', `${takes.length}:a`, '-af', `afade=t=out:st=${(length - 2).toFixed(3)}:d=2`, '-c:a', 'aac', '-b:a', '192k'] : []),
        '-c:v', 'libx264', '-threads', process.env.FILM_THREADS ?? '0', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(RATE),
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-metadata', 'title=mote.gs', '-movflags', '+faststart', '-t', length.toFixed(3), out]);
    console.log(`${out}: ${length.toFixed(1)} s${menus.length ? `, menus at ${menus.map(([key, at]) => `${at.toFixed(1)} s (${key})`).join(', ')}` : ''}`);
    return out;
}

export async function explore(url: string): Promise<void> {
    const dir = 'scratch/exploration/takes';
    mkdirSync(dir, { recursive: true });
    if (process.argv.includes('rehearse')) {
        // No film: the tour in steps, for the room under the eye.
        const page = await stage(url);
        try {
            await page.evaluate('(async () => { mote.time(15.5); mote.wake(0); await film.wait(1); })()');
            console.log(await page.evaluate<string>(`film.rehearse(${JSON.stringify(TOUR)}, ${JSON.stringify(LEFT)}, 0.25, 70)`, 400_000));
        } finally { await page.close(); }
        return;
    }
    if (process.env.FILM_PROBE) {
        // No film: one expression asked of the staged page, for laying out a move before it is flown.
        const page = await stage(url);
        try { console.log(await page.evaluate<string>(process.env.FILM_PROBE, 400_000)); } finally { await page.close(); }
        return;
    }
    const { takes } = FILM;
    const menus = takes.flatMap(take => take.menus ?? []);
    if (menus.length && (process.argv.includes('menus') || !taken(`${dir}/../menus`, menus))) {
        const page = await stage(url);
        try { await photograph(page, `${dir}/../menus`, menus); } finally { await page.close(); }
    }
    const named = [...takes, TRIAL, EVENING].filter(take => process.argv.includes(take.name));
    const wanted = (named.length ? named : takes).toSorted((a, b) => Number(!!a.last) - Number(!!b.last));
    if (named.length || !process.argv.includes('edit')) {
        // A browser that has recorded a dozen takes hands frames back too slowly and the film loses them,
        // though the game still draws sixty a second. So each few takes get a new one, and a take that
        // lost more than a fiftieth of its frames is flown once more on the next.
        let page: Page | null = null, flown = 0;
        try {
            for (const take of wanted) {
                for (let tries = 0; tries < 2; tries++) {
                    page ??= await stage(url);
                    const lost = await fly(page, take, `${dir}/${take.name}.h264`);
                    if (++flown < FRESH && lost <= 0.02) break;
                    await page.close();
                    page = null;
                    flown = 0;
                    if (lost <= 0.02) break;
                }
            }
        } finally { await page?.close(); }
    }
    if ((!named.length || process.argv.includes('edit')) && takes.every(take => existsSync(kept(dir, take)))) {
        // The music is the owner's and not in the repository: without it only the silent cut is made.
        if (existsSync(SCORE)) edit(dir, true);
        edit(dir, false);
    }
}
