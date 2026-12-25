/** WHY: look at actual screen pixels with and without each moving layer. A still frame must repeat,
 * the two shapes must be distinct, and lights behind solid ground must disappear completely. */
import type { Vec3 } from '../camera.ts';
import { structLayout } from '../gpu/layout.ts';
import { shaderText } from '../gpu/programs.ts';
import { Swim } from '../world/school.ts';
import { BLOOM } from '../world/pollen.ts';
import { axes, inMeadow, overPatch, visit, type Stop } from '../world/valley.ts';
import { centreOfMoon, approach } from '../world/moon.ts';
import { RADIUS } from '../world/ground.ts';
import { dot, plus, unit } from '../world/voyage.ts';
import { Day } from '../world/day.ts';
import { sites } from '../world/sites.ts';
import type { Tools } from './light.ts';
import { bearWalk, approachPines, crossShade, rushPines, brakePines, turnPines } from './woodland.ts';
import { packWalk } from './wolves.ts';
import { cloudWisps, crossWeather, fastClouds } from './altitude.ts';
import { layers } from './passage.ts';
import { craterFloors, lunarDust } from './craters.ts';
import { duskChecks } from './dusk.ts';
import { approachChecks } from './approach.ts';
import { brookChecks } from './brook.ts';

const PLACE: Vec3 = [0.2, 0.6, -0.8];
const WIDTH = 960, HEIGHT = 540;

function changed(a: Uint8Array, b: Uint8Array, limit: number, from = 0, to = HEIGHT): number {
    let count = 0;
    for (let i = from * WIDTH * 4; i < to * WIDTH * 4; i += 4) {
        if (Math.abs(a[i]! - b[i]!) > limit || Math.abs(a[i + 1]! - b[i + 1]!) > limit || Math.abs(a[i + 2]! - b[i + 2]!) > limit) count++;
    }
    return count;
}

export async function lifeChecks(tools: Tools): Promise<void> {
    const { gpu, renderer, ground, camera, stand, settle, check, must, idle, read } = tools;
    const { device } = gpu;
    const { look } = renderer;
    const before = { ...look };
    const screen = device.createTexture({
        size: [WIDTH, HEIGHT], format: navigator.gpu.getPreferredCanvasFormat(),
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
    });
    const back = device.createBuffer({ size: WIDTH * HEIGHT * 4, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
    const picture = async (): Promise<Uint8Array> => {
        renderer.frame(camera.view(), screen.createView());
        const encoder = device.createCommandEncoder();
        encoder.copyTextureToBuffer({ texture: screen }, { buffer: back, bytesPerRow: WIDTH * 4 }, [WIDTH, HEIGHT]);
        device.queue.submit([encoder.finish()]);
        await back.mapAsync(GPUMapMode.READ);
        const copy = new Uint8Array(back.getMappedRange().slice(0));
        back.unmap();
        return copy;
    };
    let ready = false;
    const here = async (hours: number): Promise<void> => {
        if (!ready) {
            renderer.resize(WIDTH, HEIGHT);
            camera.heading = [30, 14, 20];
            await stand(PLACE, 1.7, 0, -0.04);
            await settle();
            ready = true;
        }
        Object.assign(look, before, { plain: false, upscale: false, clouds: 0, grass: 0, sun: new Day(PLACE, hours).sun });
        camera.pitch = -0.04;
        for (let i = 0; i < 36; i++) {
            renderer.frame(camera.view(), null);
            if (i % 4 === 3) await idle();
        }
    };
    try {
        await check('Living meadow holds in still air and bends in a gust', async () => {
            await here(15.5);
            const bare = await picture();
            look.grass = 1;
            const plants = await picture();
            const repeat = await picture();
            look.wind = 0.9;
            const moved = await picture();
            const stems = changed(bare, plants, 12, 300);
            const sky = changed(bare, plants, 12, 0, 120);
            const crawl = changed(plants, repeat, 8);
            const gust = changed(plants, moved, 12, 300);
            const detail = `${stems} pixels of grass, ${sky} in the sky, ${crawl} changed at rest, ${gust} in wind`;
            must(stems > 14000 && sky < 5 && crawl < 80 && gust > 4000, detail);
            return detail;
        });
        await check('Living sky changes above the mountains and shades the meadow', async () => {
            await here(15.5);
            const clear = await picture();
            look.clouds = 0.43;
            const scattered = await picture();
            look.wind = 24;
            const moved = await picture();
            look.clouds = 0.90;
            const grey = await picture();
            const clouds = changed(clear, scattered, 15, 0, 120);
            const drift = changed(scattered, moved, 8, 0, 120);
            const shade = changed(clear, grey, 15, 390);
            const detail = `${clouds} cloudy pixels, ${drift} moved, ${shade} shaded on the ground`;
            must(clouds > 2500 && drift > 1200 && shade > 35000, detail);
            return detail;
        });
        await check('Living stars and fireflies light the sky and the meadow separately', async () => {
            await here(0);
            look.stars = 0;
            const dark = await picture();
            look.stars = 1;
            const stars = await picture();
            look.grass = 1;
            look.flies = 0;
            const quiet = await picture();
            look.flies = 1;
            const lights = await picture();
            // At midnight the ground and plants are dark. Only a firefly can shine yellow here.
            const sparks = (pixels: Uint8Array): number => {
                let n = 0;
                for (let i = 320 * WIDTH * 4; i < pixels.length; i += 4) {
                    if (pixels[i + 1]! > 140 && Math.max(pixels[i]!, pixels[i + 2]!) > 120) n++;
                }
                return n;
            };
            const high = changed(dark, stars, 10, 0, 120);
            const low = changed(dark, stars, 10, 360);
            const stray = sparks(quiet);
            const lit = sparks(lights);
            const detail = `${high} star pixels, ${low} on the soil, ${lit} firefly pixels, ${stray} when off`;
            must(high > 100 && low < 5 && lit > 5 && stray === 0, detail);
            return detail;
        });
        await check('Living lights change shape and disappear behind rock', async () => {
            await here(20.4);
            // The branches and brook move too. Keep them at the same instant in each pair.
            look.wind = 5;
            const sky = await picture();
            const { up, eye } = camera;
            renderer.callFlock(camera, 5);
            const whale = await picture();
            look.wind = 19;
            const butterfly = await picture();
            const bright = changed(whale, sky, 60);
            const turn = changed(whale, butterfly, 60);
            // Put the same lights well inside the hill. They still project into the middle of the picture.
            camera.pitch = -1.5;
            renderer.flock!.centre = eye.map((v, k) => v - up[k]! * 80) as Vec3;
            await settle();
            const buried = await picture();
            renderer.flock = null;
            const rock = await picture();
            const through = changed(buried, rock, 60);
            // Wings are drawn at the size shown. The same lights should occupy the same pixels even
            // when the land and sky have two thirds the lines and the upscaler shifts the frame.
            camera.pitch = -0.04;
            renderer.resize(640, 360, WIDTH, HEIGHT);
            look.upscale = true;
            look.wind = 5;
            await settle();
            for (let i = 0; i < 12; i++) {
                renderer.frame(camera.view(), screen.createView());
                if (i % 4 === 3) await idle();
            }
            const dim = await picture();
            renderer.callFlock(camera, 5);
            const scaled = changed(await picture(), dim, 60);
            const detail = `${bright} bright pixels, ${scaled} with upscaling, ${turn} changed shape, ${through} through rock`;
            must(bright > 2000 && turn > 3000 && through < 8 && Math.abs(scaled - bright) < bright * 0.03, detail);
            return detail;
        });
        await check('Living footsteps bend nearby grass and wildflowers open beyond', async () => {
            await here(15.5);
            look.grass = 1;
            look.wind = 0;
            const bloom = await picture();
            look.flowers = 0;
            const flowers = changed(bloom, await picture(), 24, 245);
            camera.pitch = -1.48;
            await settle();
            look.wake = 0;
            const grass = await picture();
            look.wake = 1;
            const bent = await picture();
            const stems = changed(grass, bent, 16);
            const repeat = changed(bent, await picture(), 16);
            const detail = `${flowers} flower pixels, ${stems} bent, ${repeat} still moving`;
            must(flowers > 500 && stems > 1000 && repeat < 100, detail);
            return detail;
        });
        // Visit each place directly. When a single check is selected it need not have run any other.
        const arrive = async (stop: Stop, hours = 15.5): Promise<void> => {
            renderer.resize(WIDTH, HEIGHT);
            ready = true;
            renderer.flock = null;
            Object.assign(look, before, {
                plain: false, upscale: false, clouds: 0, grass: 0, woods: 0, snow: 0, migration: false,
                sun: new Day(PLACE, hours).sun, wind: 6, water: true, wake: 1,
            });
            visit(camera, stop);
            await settle();
            for (let i = 0; i < 32; i++) {
                renderer.frame(camera.view(), null);
                if (i % 4 === 3) await idle();
            }
        };
        await approachChecks(tools, arrive, picture, changed);
        await duskChecks(tools, arrive, picture);
        await brookChecks(tools, arrive, picture);
        await check('Living dusk controls dim the fox and take the red out of its coat at night', async () => {
            try {
                await arrive('fox', 0);
                Object.assign(look, { wind: 0, build: 0, wake: 0, wildlife: true, pale: 0 });
                const coat = await picture();
                look.pale = 1;
                const grey = await picture();
                look.dark = 0;
                const unlit = await picture();
                const red = navigator.gpu.getPreferredCanvasFormat() === 'bgra8unorm' ? 2 : 0;
                let faded = 0, dimmed = 0;
                for (let i = 0; i < coat.length; i += 4) {
                    if (coat[i+red]! > grey[i+red]! + 10) faded++;
                    if (grey[i+1]! > unlit[i+1]! + 10) dimmed++;
                }
                const detail = `${faded} pixels lost red, ${dimmed} went dark`;
                must(faded > 5000 && dimmed > 10000, detail);
                return detail;
            } finally { Object.assign(look, before); }
        });
        const count = async (order: GPUBuffer, file: string, record: string, which = 2) => {
            const draw = structLayout(shaderText(file), record);
            return new DataView(await read(order)).getUint32(which * draw.size + draw.fields.count!.offset, true);
        };
        await check('Living insects keep a faceted eye in focus as they walk', async () => {
            const fov = camera.fov;
            const counts: string[] = [];
            try {
                renderer.magnifying = true;
                await arrive('ant');
                look.grass = 1;
                look.wildlife = false;
                for (const name of ['ant','beetle','ladybird'] as const) {
                    const lens = visit(camera,name,0)!;
                    look.wind = 0;
                    look.insects = false;
                    const bare = await picture();
                    look.insects = true;
                    const full = await picture();
                    const body = changed(full,bare,24);
                    const still = changed(full,await picture(),10);
                    look.wind = 0.19;
                    const moving = changed(full,await picture(),24);
                    lens.eye();
                    lens.wheel(Math.log(0.065/0.24));
                    let facets = Infinity;
                    for (const time of [0,6.7,32]) {
                        look.wind = time;
                        lens.follow(camera,time);
                        const eye = await picture();
                        // Count local changes of contrast in the middle.
                        // A smooth black bead also covers the whole screen.
                        let ridges = 0;
                        for (let y = 110; y < 430; y++) for (let x = 340; x < 620; x++) {
                            const i = 4*(y*WIDTH+x)+1;
                            if (Math.abs(eye[i-8]!+eye[i+8]!-2*eye[i]!)>7) ridges++;
                        }
                        facets = Math.min(facets,ridges);
                    }
                    counts.push(name+' '+[body,still,moving,facets].join('/'));
                    must(body>18000 && still<80 && moving>1500 && facets>1000,counts.join(', '));
                }
                return 'body/still/moved/facet pixels, '+counts.join(', ');
            } finally {
                camera.fov = fov;
                renderer.magnifying = false;
                Object.assign(look,before);
            }
        });
        await check('Living eye matches the full scene and releases the ground at the leaf edge', async () => {
            const fov = camera.fov;
            try {
                renderer.magnifying = true;
                await arrive('ladybird');
                const lens = visit(camera,'ladybird',0)!;
                look.wind = 0;
                look.build = 0;
                lens.eye();
                lens.follow(camera,0);
                const close = await picture();
                must(renderer.covered,'leaf missed the eye portrait');
                renderer.magnifying = false;
                const full = await picture();
                const errors = changed(close,full,0);
                must(!renderer.covered && errors===0,errors+' changed pixels in the portrait');
                renderer.magnifying = true;
                lens.wheel(Math.log(12/0.24));
                lens.follow(camera,0);
                await picture();
                must(!renderer.covered,'ground still cut off beyond the leaf');
                return errors+' changed pixels, ground restored on pulling back';
            } finally {
                renderer.magnifying = false;
                camera.fov = fov;
                Object.assign(look,before);
            }
        });
        await check('Living wing cases meet along an uneven groove', async () => {
            const fov = camera.fov;
            try {
                renderer.magnifying = true;
                await arrive('ladybird');
                const lens = visit(camera,'ladybird',0)!;
                look.wind = 0;
                // Look straight down with the wing cases fore and aft.
                lens.drag(0.87/4.5,1,false);
                lens.wheel(Math.log(0.79/1.25));
                lens.follow(camera,0);
                const back = await picture();
                const positions: number[] = [];
                for (let y = 130; y < 410; y++) {
                    const light = (x: number) => {
                        const i = 4*(y*WIDTH+WIDTH/2+x);
                        return back[i]!+back[i+1]!+back[i+2]!;
                    };
                    const sides = Math.min(light(-16),light(16));
                    if (sides<150) continue; // a black spot
                    let middle = -9;
                    for (let x = -8; x <= 9; x++) if (light(x)<light(middle)) middle=x;
                    if (light(middle)<0.6*sides) positions.push(middle);
                }
                positions.sort((a,b) => a-b);
                const spread = positions[Math.floor(positions.length*0.9)]!-positions[Math.floor(positions.length*0.1)]!;
                const result = positions.length+' dark rows, groove varies by '+spread+' pixels';
                must(positions.length>110 && spread>=3 && spread<=13,result);
                return result;
            } finally {
                renderer.magnifying = false;
                camera.fov = fov;
                Object.assign(look,before);
            }
        });
        await check('Living fish part around the eye and rejoin with their gold companion', async () => {
            const fov = camera.fov;
            try {
                await arrive('fish');
                Object.assign(look,{ wind: 0, ducks: false, wildlife: false, build: 0 });
                const middle = inMeadow([135,-30.6,-198]);
                const profile = async (z: number) => {
                    camera.look(inMeadow([135,-30.4,z]),middle);
                    look.fish = false;
                    const empty = await picture();
                    look.fish = true;
                    const full = await picture();
                    const counts = [0,0,0];
                    for (let y=0;y<HEIGHT;y++) for (let x=0;x<WIDTH;x++) {
                        const j = 4*(y*WIDTH+x);
                        if (Math.max(...[0,1,2].map(k => Math.abs(full[j+k]!-empty[j+k]!)))>25) {
                            const side = x<420 ? 0 : x>=540 ? 2 : 1;
                            counts[side] = counts[side]!+1;
                        }
                    }
                    return counts;
                };
                const first = await profile(-204.3);
                const split = await profile(-201.1);
                const other = await profile(-194.9);
                const last = await profile(-191.7);
                const rest = changed(await picture(),await picture(),10);
                const swim = new Swim(0,true);
                const red = navigator.gpu.getPreferredCanvasFormat()==='bgra8unorm' ? 2 : 0;
                let gold = Infinity;
                let markings = 0, eyes = 0, restored = 0;
                for (const t of [4,6,7.5,8,9,10,12]) {
                    swim.fly(camera,t,inMeadow,fov);
                    look.wind = t;
                    const fish = await picture();
                    let amber = 0;
                    for (let y=235;y<305;y++) for (let x=418;x<542;x++) {
                        const j = (y*WIDTH+x)*4;
                        if (fish[j+red]!>140 && fish[j+red]!>fish[j+2-red]!+72) amber++;
                    }
                    gold = Math.min(gold,amber);
                    if (t===7.5) {
                        // The eye and skin have independent controls. Keep the
                        // same school, clock and light while changing each one.
                        look.fishDetail = 0;
                        markings = changed(fish,await picture(),14);
                        look.fishDetail = 1;
                        look.faces = 0;
                        eyes = changed(fish,await picture(),14);
                        look.faces = 1;
                        restored = changed(fish,await picture(),10);
                    }
                }
                const passage = (v: number[]) => v[0]!>1500 && v[2]!>1500 && v[1]!<200;
                const detail = `first ${first}, split ${split}, reverse ${other}, rejoined ${last}, drift ${rest}, gold ${gold}, markings ${markings}, faces ${eyes}, restored ${restored}`;
                must(first[1]!>1000 && last[1]!>1000 && passage(split) && passage(other) && rest<100 && gold>40
                    && markings>100 && eyes>10 && restored<100,detail);
                return detail;
            } finally {
                camera.fov = fov;
                Object.assign(look,before);
            }
        });
        await check('Living pollen retraces a flower and unfolds four moving wings', async () => {
            const fov = camera.fov;
            const { bloom } = renderer;
            const pollen = renderer.life.wildlife.pollen;
            try {
                renderer.magnifying = true;
                await arrive('bloom',20.4);
                await pollen.load();
                must(pollen.ready,'missing pollen paths');
                Object.assign(look,{ wind: 0, flies: 0, wildlife: false, insects: false, pollen: 0 });
                const dark = await picture();
                look.pollen = 1;
                bloom.set(0,0);
                const flower = await picture();
                bloom.set(0,0.5);
                const flight = await picture();
                bloom.set(0,1);
                const insect = await picture();
                // The petals cover the lower half. At the end there
                // should be only a narrow tail below the four wings.
                const petals = changed(dark,flower,20,310);
                const tail = changed(dark,insect,20,310);
                const wings = changed(dark,insect,20,90,280);
                const airborne = Math.min(changed(flight,flower,20),changed(flight,insect,20));
                look.wind = 1.2;
                const beat = changed(insect,await picture(),24);
                look.wind = 0;
                bloom.set(0,0);
                const drift = changed(flower,await picture(),10);
                // Either side of each change in grain count, move
                // the projected edge by less than a hundredth of a pixel.
                look.build = 0;
                const z = dot(plus(inMeadow(BLOOM),camera.eye,-1),camera.view().ahead);
                const angle = (px: number) => 2*Math.atan(0.036*HEIGHT/(z*px));
                let pop = 0;
                for (const phase of [0,1]) {
                    bloom.set(0,phase);
                    for (let i=0;i<4;i++) {
                        const span = 110*2**(i/2);
                        // The ground behind the flower may still be
                        // settling after the large step from the last zoom.
                        camera.fov = angle(span-0.004);
                        look.pollen = 0;
                        const ground = await picture();
                        look.pollen = 1;
                        const far = await picture();
                        camera.fov = angle(span+0.004);
                        const near = await picture();
                        look.pollen = 0;
                        const back = await picture();
                        let jumps = 0;
                        for (let j=0;j<far.length;j+=4) {
                            for (let k=j;k<j+3;k++) {
                                const background = Math.abs(ground[k]!-back[k]!);
                                if (background<4 && Math.abs(near[k]!-far[k]!)>20) { jumps++; break; }
                            }
                        }
                        pop = Math.max(pop,jumps);
                    }
                }
                const detail = `petals ${petals}, tail ${tail}, wings ${wings}, airborne ${airborne}, flap ${beat}, drift ${drift}, pop ${pop}`;
                must(petals>4000 && tail>300 && petals>tail*3 && wings>7000 && airborne>18000 && beat>9000 && drift<100 && pop<150,detail);
                return detail;
            } finally {
                camera.fov = fov;
                renderer.magnifying = false;
                bloom.reset(before.wind);
                Object.assign(look,before);
            }
        });
        await check('Living firefly lights its leaf after sunset and the shell keeps its texture', async () => {
            const fov = camera.fov;
            const day = new Day(PLACE,15.5).sun;
            try {
                renderer.magnifying = true;
                await arrive('firefly',20.4);
                visit(camera,'firefly',0);
                Object.assign(look,{ grass: 1, wind: 0, firefly: 0, flies: 0 });
                const dark = await picture();
                look.firefly = 1;
                const lit = await picture();
                const rest = changed(lit,await picture(),10);
                const lamp = changed(dark,lit,45);
                // The lower strip lies below the tip of the abdomen.
                const glow = changed(dark,lit,25,389,507);
                look.sun = day;
                // The distant grass across the top of the frame can
                // still be changing shade after the jump from night.
                // Compare the abdomen and leaf below it in both views.
                await picture();
                const noon = await picture();
                look.firefly = 0;
                const daylight = changed(noon,await picture(),10,158,507);
                const shell = visit(camera,'beetle',0)!;
                shell.shell();
                shell.follow(camera,0);
                const metal = await picture();
                const drift = changed(metal,await picture(),10);
                look.chitin = 0;
                const relief = changed(metal,await picture(),16);
                const detail = `lamp ${lamp}, leaf ${glow}, noon ${daylight}, pits ${relief}, still ${rest+drift}`;
                must(lamp>22000 && glow>2000 && daylight<80 && relief>18000 && rest+drift<120,detail);
                return detail;
            } finally {
                camera.fov = fov;
                renderer.magnifying = false;
                Object.assign(look,before);
            }
        });
        await check('Living wildlife walks, bounds and glides over the same ground', async () => {
            const counts: number[] = [];
            const pose = structLayout(shaderText('herd'), 'Pose');
            let step = 0, paw = 0, still = 0;
            for (const stop of ['fox','deer','hares','kite','portrait'] as const) {
                await arrive(stop);
                Object.assign(look, { wind: 0, wake: 0, water: false, wildlife: true });
                const withCoats = await picture();
                if (stop === 'fox') {
                    // The fox walks a 1.07 m circle. Its four paws sample
                    // the slope separately even when its centre stands still.
                    const location = async () => {
                        const data = new DataView(await read(renderer.life.wildlife.poses));
                        const part = (field: string, k: number) =>
                            data.getFloat32(3 * pose.size + pose.fields[field]!.offset + k * 4, true);
                        for (let leg = 0; leg < 4; leg++) paw = Math.max(paw, Math.abs(part('floor_', leg)));
                        return [0,1,2].map(k => part('root', k));
                    };
                    const a = await location();
                    still = changed(withCoats, await picture(), 12);
                    look.wind = 2;
                    await picture();
                    const b = await location();
                    step = Math.hypot(...a.map((v,k) => v-b[k]!));
                    look.wind = 0;
                }
                look.wildlife = false;
                counts.push(changed(withCoats,await picture(),18));
            }
            const detail = `fox, deer, hares, kites, portrait cover ${counts.join(', ')} pixels, ${still} changed at rest, fox moved ${step.toFixed(2)} m, foot offset ${paw.toFixed(2)}`;
            must(counts.every(n => n > 600) && counts[4]!>25000 && still < 80 && step > 0.9 && step < 1.4 && paw > 0.001 && paw < 0.36,detail);
            return detail;
        });
        await check('Living fox keeps its footing, neck and fur through a full turn', async () => {
            await arrive('fox');
            Object.assign(look, { wind: 0, wake: 0, water: false, wildlife: true, fur: 1 });
            const dressed = await picture();
            const drift = changed(dressed,await picture(),10);
            look.fur = 0;
            const hair = changed(dressed,await picture(),10);
            const { poses, lobes } = renderer.life.wildlife;
            const pose = structLayout(shaderText('herd'),'Pose');
            const pelt = shaderText('pelt');
            const lobe = structLayout(pelt,'Lobe');
            const parts = Number(/PARTS = (\d+)u/.exec(pelt)![1]);
            // Include the stone edges where a paw used to miss the field.
            const times = Array.from({length: 81},(_,i) => i*2*Math.PI/(80*0.31));
            times.push(4.687,4.877,5.0675,5.384,6.271,6.334,6.398,7.601);
            let low = 1, overlap = Infinity, rise = 0;
            let previous: number | undefined;
            for (const t of times.sort((a,b) => a-b)) {
                look.wind = t;
                renderer.frame(camera.view(),screen.createView());
                const [body,coat] = await Promise.all([read(poses,4*pose.size),read(lobes,4*parts*lobe.size)]);
                const data = new DataView(body);
                const field = (name: string, k = 0) => data.getFloat32(3*pose.size + pose.fields[name]!.offset + 4*k,true);
                low = Math.min(low,field('fade'));
                const h = [0,1,2].reduce((v,k) => v+field('root',k)*field('up',k),0);
                rise = Math.max(rise,Math.abs(h-(previous ?? h)));
                previous = h;

                // Inscribed balls give a lower bound on the overlap of
                // the solid trunk, shoulder, neck and skull at any yaw.
                const solid = new DataView(coat);
                const vector = (k: number, name: string) => [0,1,2].map(j =>
                    solid.getFloat32((3*parts+k)*lobe.size+lobe.fields[name]!.offset+4*j,true));
                const radius = (k: number) => Math.min(...vector(k,'radii'));
                for (const [a,b] of [[0,48],[48,49],[49,24]] as const) {
                    const from = vector(a,'at'), to = vector(b,'at');
                    const gap = Math.hypot(...from.map((x,j) => x-to[j]!));
                    overlap = Math.min(overlap,radius(a)+radius(b)-gap);
                }
            }
            const detail = `${times.length} poses, opacity ≥ ${low.toFixed(3)}, rise ≤ ${rise.toFixed(3)} m, overlap ≥ ${(1000*overlap).toFixed(1)} mm, ${hair} fur pixels, ${drift} changed at rest`;
            must(low>0.999 && rise<0.09 && overlap>0.003 && hair>1000 && drift<80,detail);
            return detail;
        });
        await check('Living bears keep their paws planted through a turn', async () => {
            await arrive('bear');
            Object.assign(look, { wind: 0, water: false, wildlife: true, bears: true, fur: 1 });
            const coats = await picture();
            let drift = 0;
            for (let i=0; i<12; i++) drift = Math.max(drift,changed(coats,await picture(),10));
            look.fur = 0;
            const plain = await picture();
            const hairs = changed(coats,plain,10);
            look.bears = false;
            const area = changed(plain,await picture(),18);
            look.bears = true;
            const detail = `${area} pixels, ${hairs} of fur, ${drift} changed at rest`;
            must(area>22000 && hairs>1200 && drift<80,detail);
            return detail+', '+await bearWalk(tools,screen);
        });
        await check('Living wolves answer each other and keep their footing as a pack', async () => {
            await arrive('wolves');
            Object.assign(look, { wind: 0, water: false, wildlife: true, wolves: true, fur: 1, faces: 1 });
            const coats = await picture();
            const drift = changed(coats,await picture(),10);
            look.fur = 0;
            const plain = await picture();
            const hairs = changed(coats,plain,10);
            look.faces = 0;
            const faces = changed(plain,await picture(),10);
            look.wolves = false;
            const area = changed(plain,await picture(),18);
            const detail = `${area} pixels, ${hairs} of fur, ${faces} on faces, ${drift} changed at rest`;
            Object.assign(look, { wolves: true, faces: 1 });
            const walk = await packWalk(tools,screen);
            must(area>18000 && hairs>1200 && faces>60 && drift<80,detail);
            return detail+', '+walk;
        });
        await check('Living coats follow the ears, hooves and ducklings', async () => {
            const counts: number[] = [];
            let drift = 0;
            for (const stop of ['hares','deer','pond'] as const) {
                await arrive(stop);
                const lake = stop==='pond';
                Object.assign(look,{ wind: 0, wake: 0, water: lake, ducks: lake, wildlife: !lake, fur: 1 });
                const dressed = await picture();
                drift = Math.max(drift,changed(dressed,await picture(),14));
                look.fur = 0;
                counts.push(changed(dressed,await picture(),10));
            }
            const detail = `hare, deer and brood changed ${counts.join(', ')} pixels with fur, ${drift} at rest`;
            must(counts.every(n => n>180) && drift<120,detail);
            return detail;
        });
        await check('Living faces keep their markings at rest', async () => {
            const fov = camera.fov;
            const counts: number[] = [];
            let drift = 0;
            try {
                for (const stop of ['pond', 'geese', 'hares', 'deer'] as const) {
                    camera.fov = fov;
                    await arrive(stop);
                    Object.assign(look, { wind: 0, build: 0, wake: 0, water: stop === 'pond', migration: stop === 'geese',
                        wildlife: stop === 'hares' || stop === 'deer', ducks: stop === 'pond' });
                    camera.fov = fov * 0.35;
                    // Finish the change of lens before comparing the same eye.
                    for (let i=0; i<12; i++) renderer.frame(camera.view(), null);
                    const head = await picture();
                    look.faces = 0;
                    counts.push(changed(head, await picture(), 10));
                    look.faces = 1;
                    drift = Math.max(drift, changed(head, await picture(), 12));
                }
                const detail = `duck, goose, hare and deer changed ${counts.join(', ')} pixels, ${drift} on return`;
                must(counts.every(n => n > 100) && drift < 120, detail);
                return detail;
            } finally { camera.fov = fov; Object.assign(look, before); }
        });
        await check('Living geese stay in sight from the skein to a single bird', async () => {
            await arrive('geese');
            Object.assign(look,{ wind: 0, wake: 0, water: false, wildlife: false });
            const eye = [...camera.eye];
            const counts: number[] = [];
            for (const distance of [0,15,28,47,65]) {
                const { ahead } = camera.view();
                camera.eye = eye.map((v,k) => v-distance*ahead[k]!) as Vec3;
                look.migration = true;
                const visible = await picture();
                look.migration = false;
                counts.push(changed(visible,await picture(),14));
            }
            const detail = `near to far, ${counts.join(', ')} wing pixels`;
            must(counts[0]!>6000 && counts.every(n => n>200),detail);
            return detail;
        });
        await check('Living butterflies visit flowering stems in daylight', async () => {
            await arrive('mushrooms');
            Object.assign(look, { wind: 0, wake: 0, grass: 1, flowers: 1, butterflies: 1 });
            const wings = await picture();
            const visitors = () => count(renderer.life.order, 'meadow', 'Draw', 4);
            const day = await visitors();
            const repeat = changed(wings, await picture(), 12);
            look.butterflies = 0;
            const visible = changed(wings, await picture(), 12);
            look.butterflies = 1;
            look.flowers = 0;
            await picture();
            const bare = await visitors();
            look.flowers = 1;
            look.sun = new Day(PLACE, 0).sun;
            await picture();
            const night = await visitors();
            const detail = `${day} visits, ${visible} wing pixels, ${repeat} moving, ${bare} without flowers, ${night} at night`;
            must(day > 2 && day < 64 && visible > 24 && repeat < 100 && bare === 0 && night === 0, detail);
            return detail;
        });
        await check('Living ducklings cross the lake with their wakes', async () => {
            await arrive('lake');
            const brood = async (time: number) => {
                look.wind = time;
                look.ducks = false;
                const water = await picture();
                look.ducks = true;
                const birds = await picture();
                // Subtract the waves at the same instant, leaving each bird and its wake.
                return birds.map((value,i) => Math.abs(value-water[i]!));
            };
            const start = await brood(0);
            const still = changed(start, await brood(0), 12);
            const moved = changed(start, await brood(3), 24);
            const visible = changed(start, new Uint8Array(start.length), 24);
            const detail = `${visible} pixels, ${still} moving when still, ${moved} changed while swimming`;
            must(visible > 250 && still < 50 && moved > visible, detail);
            return detail;
        });
        const tuft = structLayout(shaderText('tuft'), 'Tuft');
        const root = (records: DataView, at: number) =>
            [0, 1, 2].map(k => records.getFloat32(at + k * Float32Array.BYTES_PER_ELEMENT, true));
        await check('Living mushrooms stand still in the meadow and grow on the bark', async () => {
            // Count the instances as well as the pixels. Grass can hide an overcrowded patch.
            await arrive('mushrooms');
            look.grass = 1;
            const closeUp = await picture();
            look.capDetail = 0;
            const ridges = changed(closeUp, await picture(), 10);
            look.capDetail = 1;
            overPatch(camera);
            await settle();
            const crop = await picture();
            const stems = await count(renderer.life.order, 'meadow', 'Draw');
            // Check the former eleven metre patch separately from the extended view.
            const records = new DataView(await read(renderer.life.grass));
            let close = 0, distant = 0;
            for (let i=1; i<=stems; i++) {
                const at = records.byteLength - i*tuft.size + tuft.fields.root!.offset;
                const d = Math.hypot(...root(records, at));
                if (d < 11) close++;
                if (d > 16) distant++;
            }
            const repeat = changed(crop, await picture(), 12);
            look.mushrooms = 0;
            const caps = changed(crop, await picture(), 24, 215);
            await arrive('bark');
            look.woods = 1;
            const pine = await picture();
            look.capDetail = 0;
            const rings = changed(pine, await picture(), 10);
            look.capDetail = 1;
            const hosts = await count(renderer.life.wood.order, 'pine', 'Stems');
            look.mushrooms = 0;
            const bark = await picture();
            // The bark above the shelves stays bare when fungi are switched on.
            const above = changed(pine, bark, 28, 0, 220);
            const shelves = changed(pine, bark, 28, 250);
            const detail = `${stems} fungi (${close} near, ${distant} beyond 16 m), ${hosts} trees, ${caps} on moss, ${above} above and ${shelves} below on the trunk, ${repeat} moved at rest, ${ridges} ridge and ${rings} ring pixels`;
            // A patch should be easy to spot, yet leave most of the grass clear.
            must(close > 0 && close <= 15 && distant > 0 && stems <= 90 && hosts > 0 && hosts <= 5 && caps > 1000 && caps < 6000
                && above < 50 && shelves > 1200 && repeat < 120 && ridges > 4000 && rings > 1000, detail);
            return detail;
        });
        await check('Living plants and pines are already in place on approach', async () => {
            await arrive('mushrooms');
            look.grass = look.woods = 1;
            const { eye, ahead } = camera.view();
            const approach = (back: number) => {
                camera.eye = eye.map((v, k) => v - back * ahead[k]! + 3 * camera.up[k]!) as Vec3;
            };
            approach(18);
            await settle();
            const { wood, grass, order } = renderer.life;
            const pine = structLayout(shaderText('pine'), 'Pine');
            // Look up the very same roots, including their heights. A new
            // patch can replace an old one without changing the total.
            const sample = async (margin: number) => {
                renderer.frame(camera.view(), screen.createView());
                const stems = await count(order, 'meadow', 'Draw', 0);
                const caps = await count(order, 'meadow', 'Draw');
                const trees = await count(wood.order, 'pine', 'Stems', 0);
                const plants = new DataView(await read(grass));
                const timber = new DataView(await read(wood.trees, Math.max(1, trees)*pine.size));
                const herbs = new Map<number, number>(), flowers = new Map<number, number>();
                const fungi = new Map<number, number>(), pines = new Map<number, number>();
                for (let i = -caps; i < stems; i++) {
                    const at = (i < 0 ? plants.byteLength : 0) + i * tuft.size;
                    const d = Math.hypot(...root(plants, at + tuft.fields.root!.offset));
                    if (d < 27 - margin || d > 52 + margin) continue;
                    const list = i < 0 ? fungi : plants.getFloat32(at + tuft.fields.flower!.offset, true) ? flowers : herbs;
                    list.set(plants.getUint32(at + tuft.fields.seed!.offset, true), plants.getFloat32(at + tuft.fields.height!.offset, true));
                }
                for (let i = 0; i < trees; i++) {
                    const at = i * pine.size;
                    const d = Math.hypot(...root(timber, at + pine.fields.root!.offset));
                    if (d >= 300 - margin && d <= 460 + margin) pines.set(timber.getUint32(at + pine.fields.seed!.offset, true),
                        timber.getFloat32(at + pine.fields.height!.offset, true));
                }
                return [herbs, flowers, fungi, pines];
            };
            // Look backwards from the second picture. A metre forward can
            // take stems out of the picture and across either distance limit.
            const first = await sample(1);
            approach(17);
            const next = await sample(0);
            let jumps = 0;
            const held = next.map((list, i) => {
                const min = [0.09, 0.12, 0.05, 5][i]!;
                let steady = 0;
                for (const [seed, h] of list) {
                    if (h <= min) continue;
                    if (Math.abs(h - (first[i]!.get(seed) ?? 0)) > min * 0.5) jumps++;
                    else steady++;
                }
                return steady;
            });
            const detail = `${held[0]} clumps, ${held[1]} flowers and ferns, ${held[2]} fungi beyond 27 m, ${held[3]} pines beyond 300 m, ${jumps} jumps`;
            must(held[0]! > 8500 && held[1]! > 1400 && held[2]! >= 10 && held[3]! > 400 && jumps === 0, detail);
            return detail;
        });
        await check('Living pine shade holds as the eye crosses it', async () => {
            await arrive('bark', 15.5);
            return crossShade(tools, picture);
        });
        await check('Living pines keep their height during fast flight', async () => {
            await arrive('grove');
            return approachPines(tools,screen);
        });
        await check('Living pines hold the ridge on braking', async () => {
            await arrive('grove');
            return brakePines(tools,screen);
        });
        await check('Living pines hold their edges in a slow turn', async () => {
            await arrive('grove');
            return turnPines(tools,picture,changed);
        });
        await check('Living pines cover the hillside on a climb and a descent', async () => {
            await arrive('grove');
            const patch = inMeadow([-84,4,138]);
            let drift = 0;
            try {
                // Isolate the first handover. Cover on the ground could
                // hide a missing patch of individual crowns.
                Object.assign(look, { wind: 0, woods: 1, farWood: 0, wildlife: false, water: false });
                const sample = async (h: number) => {
                    camera.look(plus(plus(patch, axes.up, h), axes.ahead, -0.4*h), patch);
                    await settle();
                    const wood = await picture();
                    drift = Math.max(drift, changed(wood, await picture(), 12));
                    if (h === 1200) look.treeRange = 1000;
                    else look.canopy = 0;
                    const pixels = changed(wood, await picture(), 12);
                    look.treeRange = before.treeRange;
                    look.canopy = before.canopy;
                    return pixels;
                };
                // Cross both the old 620 m cut and 3500 m above sea level.
                const cover: number[] = [];
                for (const h of [550, 700, 1200, 2300, 1200, 700, 550]) cover.push(await sample(h));
                // Give the ground the same budget of pixels as a 288 line
                // screen. The far wood must take over sooner here.
                look.detail = before.detail * HEIGHT / 288;
                const coarse = await sample(280);
                const detail = `canopy at 550, 700, 1200, 2300 m and back covered ${cover.join(', ')} pixels, `
                    + `${coarse} at 280 m on coarse ground, ${drift} changed at rest`;
                must(cover.every((n, k) => n > (k === 3 ? 1500 : 30000) &&
                    Math.abs(n - cover[cover.length-1-k]!) < 0.15*n) && coarse > 40000 && drift < 200, detail);
                return detail;
            } finally { Object.assign(look, before); }
        });
        await check('Living distant wood crosses the last crowns and stays below cloud', async () => {
            await arrive('grove');
            const patch = inMeadow([-84,4,138]);
            const deep = renderer.deep;
            const cover: number[] = [];
            let crowns = 0, drift = 0;
            try {
                Object.assign(look, { wind: 0, woods: 1, wildlife: false, water: false });
                for (const h of [2300, 3000, 4100, 6500, 11000, 3000, 4100]) {
                    camera.look(plus(plus(patch, axes.up, h), axes.ahead, -0.4*h), patch);
                    renderer.deep = h;
                    await settle();
                    const wood = await picture();
                    drift = Math.max(drift, changed(wood, await picture(), 12));
                    if (h === 4100) {
                        // Above the first canopy only the outer patches can
                        // supply actual silhouettes to the indirect draw.
                        crowns = await count(renderer.life.wood.order, 'pine', 'Stems', 3);
                    }
                    look.canopy = 0;
                    cover.push(changed(wood, await picture(), 12));
                    look.canopy = 1;
                }
                // At 11 km even the last silhouettes have gone. At 4.1 km
                // a full bank should hide both the crowns and the ground.
                look.clouds = 1;
                const cloud = await picture();
                look.canopy = 0;
                const leak = changed(cloud, await picture(), 12);
                const detail = `wood pixels ${cover.join(', ')}, ${crowns} crowns at 4100 m, ${drift} changed at rest, ${leak} through cloud`;
                must(cover.every(n => n > 25000) && Math.abs(cover[1]! - cover[5]!) < 3000 &&
                    Math.abs(cover[2]! - cover[6]!) < 3000 && crowns > 5000 && drift < 200 && leak < 100, detail);
                return detail;
            } finally {
                renderer.deep = deep;
                Object.assign(look, before);
            }
        });
        await check('Living dense wood holds still at full range', async () => {
            await arrive('grove');
            const deep = renderer.deep;
            const site = sites.canopy.directions[0]!;
            try {
                // In the jungle a full list used to take whichever trees
                // finished first. Only two pictures reveal the missing wood.
                Object.assign(look, { wind: 0, woods: 2, treeRange: 4000, detail: 1.1,
                    sun: unit(site), wildlife: false, water: false });
                camera.heading = [30, 14, 20];
                await stand(site, 600, 0, -0.32);
                await settle();
                const wood = await picture();
                const crowns = await count(renderer.life.wood.order, 'pine', 'Stems', 3);
                const drift = changed(wood, await picture(), 12);
                look.canopy = 0;
                const visible = changed(wood, await picture(), 12);
                const detail = `${crowns} crowns, ${visible} forest pixels, ${drift} changed at rest`;
                must(visible > 50000 && drift < 200, detail);
                return detail;
            } finally {
                renderer.deep = deep;
                Object.assign(look, before);
            }
        });
        await check('Living woodland mushrooms need a host and neighbouring trees', async () => {
            const { wood } = renderer.life;
            const pine = structLayout(shaderText('pine'), 'Pine');
            const kinds = new Set<number>();
            let stranded = 0, forest = 0, open = 0, bare = 0;
            const inspect = async () => {
                await picture();
                const stems = await count(renderer.life.order, 'meadow', 'Draw');
                const records = new DataView(await read(renderer.life.grass));
                const n = look.woods ? await count(wood.order, 'pine', 'Stems', 0) : 0;
                const trees = new DataView(await read(wood.trees, Math.max(1, n)*pine.size));
                const roots = Array.from({ length: n }, (_, k) => root(trees, k*pine.size + pine.fields.root!.offset));
                for (let i = 1; i <= stems; i++) {
                    const at = records.byteLength - i*tuft.size;
                    const kind = records.getFloat32(at + tuft.fields.flower!.offset, true);
                    if (kind >= 3) { if (!look.woods) open++; continue; }
                    if (!look.woods) { bare++; continue; }
                    kinds.add(kind);
                    forest++;
                    // Measure from the actual cap to the actual trunks. Allow for the
                    // diagonal of a metre patch around the point used to pick the colony.
                    const cap = root(records, at + tuft.fields.root!.offset);
                    let near = 0, grove = 0;
                    for (const tree of roots) {
                        const distance = Math.hypot(...tree.map((x, k) => x - cap[k]!));
                        if (distance < 6.8) near++;
                        if (distance < 11.8) grove++;
                    }
                    if (!near || grove < 3) stranded++;
                }
            };
            for (const stop of ['grove', 'bark', 'mushrooms'] as const) {
                await arrive(stop);
                look.grass = 1;
                look.mushrooms = 4;
                look.woods = 1;
                await inspect();
                look.woods = 0;
                await inspect();
            }
            const detail = `${forest} under trees, ${kinds.size} species, ${stranded} isolated, ${bare} without trees, ${open} other fungi in grass`;
            must(kinds.size === 3 && !stranded && !bare && open > 0, detail);
            return detail;
        });
        await check('Living mountain streams run below separate curtains of water', async () => {
            await arrive('torrents');
            const wet = await picture();
            look.cascade = 0;
            const rivers = await picture();
            const sheets = changed(wet, rivers, 24, 0, 210);
            look.wind += 0.41;
            const moved = changed(rivers, await picture(), 15, 255);
            look.water = false;
            const bed = changed(rivers, await picture(), 24, 255);
            const detail = `${sheets} spray pixels, ${bed} below with flowing water, ${moved} moved`;
            must(sheets > 12000 && bed > 14000 && moved > 2200, detail);
            return detail;
        });
        await check('Living lake and brook have no meadow on the bed', async () => {
            // Let the water itself mark the wet pixels. Lift it away to inspect what grew beneath.
            const bed = async (stop: 'lake' | 'river'): Promise<string> => {
                await arrive(stop);
                // Look straight down. From the bank blades in front of the current can hide its centre.
                if (stop === 'river') {
                    const eye = camera.eye.map((v, k) => v + 2.4 * axes.right[k]! + 7 * axes.ahead[k]! + axes.up[k]!) as Vec3;
                    camera.look(eye, eye.map((v, k) => v + axes.ahead[k]!) as Vec3);
                }
                camera.pitch = -1.52;
                await settle();
                const wet = await picture();
                look.water = false;
                const bare = await picture();
                look.grass = 1;
                look.flowers = 2;
                const plants = await picture();
                const difference = (image: Uint8Array, i: number): number => {
                    let largest = 0;
                    for (let k = 0; k < 3; k++) largest = Math.max(largest, Math.abs(image[i + k]! - bare[i + k]!));
                    return largest;
                };
                let water = 0, under = 0, bank = 0;
                // Stay well inside the banks. Dry blades seen edge-on can overlap a wet pixel.
                const gap = 10 * 4;
                for (let y = 10; y < HEIGHT - 10; y++) for (let x = 10; x < WIDTH - 10; x++) {
                    const i = (y * WIDTH + x) * 4;
                    const green = difference(plants, i) > 16;
                    if (difference(wet, i) > 15 && difference(wet, i + gap) > 15 && difference(wet, i - gap) > 15
                        && difference(wet, i + gap * WIDTH) > 15 && difference(wet, i - gap * WIDTH) > 15) {
                        water++;
                        if (green) under++;
                    } else if (green) bank++;
                }
                const detail = `${stop} ${under} of ${water} wet pixels planted, ${bank} on land`;
                must(water > 12000 && under < 0.001 * water && (stop === 'lake' || bank > 1500), detail);
                return detail;
            };
            return [await bed('lake'), await bed('river')].join(', ');
        });
        await check('Living lake stays whole across the bay and from high above', async () => {
            await arrive('lake');
            const local = (x: number, y: number, z: number): Vec3 => camera.eye.map((v, k) =>
                v + (x - 81) * axes.right[k]! + (y + 25.5) * axes.up[k]! + (z + 201) * axes.ahead[k]!) as Vec3;
            const bay = local(480, 610, 1370), centre = local(1910, -130, 2020);
            const high = local(1800, 6460, 1740), basin = local(2200, -130, 2150);
            camera.look(bay, centre);
            await settle();
            // The surveyed channel is deep all the way across this strip. A second
            // disc ending here used to cut an arc through the middle of the water.
            // Back away in small steps. The winning disc depended on depth rounding.
            let holes = 0;
            for (let j = 0; j < 8; j++) {
                camera.look(bay.map((v, k) => v + (v - centre[k]!) * (0.001 * j)) as Vec3, centre);
                look.water = true;
                const wet = await picture();
                look.water = false;
                const dry = await picture();
                for (let y = 232; y < 250; y++) for (let x = 440; x < 530; x++) {
                    const i = (y * WIDTH + x) * 4;
                    if (Math.max(Math.abs(wet[i]! - dry[i]!), Math.abs(wet[i+2]! - dry[i+2]!)) < 45) holes++;
                }
            }
            camera.look(high, basin);
            await settle();
            const hill = await picture();
            look.water = true;
            const lake = changed(hill, await picture(), 24);
            const detail = `${holes} holes in 12960 pixels of open water, ${lake} wet pixels from 6.6 km`;
            must(holes < 5 && lake > 7000, detail);
            return detail;
        });
        await check('Living moon shines in the sky and only reflects on water', async () => {
            await arrive('lake', 20.4);
            look.moon = 0;
            const dark = await picture();
            look.moon = 1;
            const silver = await picture();
            look.water = false;
            const bank = await picture();
            look.moon = 0;
            const bare = await picture();
            const sky = changed(silver, dark, 42, 0, 160);
            const mirror = changed(silver, dark, 18, 320);
            const land = changed(bank, bare, 18, 320);
            const detail = `${sky} moon pixels, ${mirror} reflected, ${land} on dry ground`;
            must(sky > 700 && mirror > 240 && land < 8, detail);
            return detail;
        });
        await check('Living whale keeps its light between pixel centres', async () => {
            await arrive('lake', 20.4);
            look.water = false;
            const sky = await picture();
            renderer.callFlock(camera, 6);
            try {
                await renderer.shoal(true);
                // Sweep the animal across one pixel, leaving the sky, the pose and the camera still.
                const { centre, right } = renderer.flock!;
                const pixel = 2 * 79 * Math.tan(camera.fov / 2) / HEIGHT;
                const sample = (step: number): Promise<Uint8Array> => {
                    renderer.flock!.centre = centre.map((v, k) => v + right[k]! * step * pixel) as Vec3;
                    return picture();
                };
                const a = await sample(0), b = await sample(0.5), c = await sample(1);
                let error = 0, light = 0;
                for (let i = 1; i < 235 * WIDTH * 4; i += 4) {
                    const energy = b[i]! - sky[i]!;
                    if (energy < 12) continue;
                    light += energy;
                    error += Math.abs(b[i]! - 0.5 * (a[i]! + c[i]!));
                }
                const detail = `${light} green light above the sky, ${(100 * error / light).toFixed(2)} % off halfway`;
                must(light > 700000 && error < 0.09 * light, detail);
                return detail;
            } finally {
                await renderer.shoal(false);
            }
        });
        await check('Living lake meets the bank without a line of sky', async () => {
            await arrive('lake');
            camera.pitch = -0.11;
            renderer.resize(640, 360, WIDTH, HEIGHT);
            look.upscale = true;
            await settle();
            look.water = false;
            const dry = await picture();
            look.water = true;
            let bright = 0, reflected = 0;
            // Under the bare hillside there is no blue sky to reflect.
            // Look for a single bright row between two dark rows as the water ripples.
            for (let wind = 0; wind < 16; wind++) {
                look.wind = wind;
                const wet = await picture();
                for (let y = 216; y < 250; y++) for (let x = 138; x < 684; x++) {
                    const i = 4 * (y * WIDTH + x) + 1;
                    const green = wet[i]!;
                    if (Math.abs(green - dry[i]!) > 12) reflected++;
                    if (green > 145 && green > dry[i]! + 38 &&
                        green > 38 + Math.max(wet[i - 4*WIDTH]!, wet[i + 4*WIDTH]!)) bright++;
                }
            }
            const detail = `${bright} bright pixels on the bank, ${reflected} changed by the lake`;
            must(bright < 5 && reflected > 10000, detail);
            return detail;
        });
        await check('Living tree reflections keep their depth as the eye moves', async () => {
            await arrive('lake');
            camera.pitch = -0.11;
            look.woods = 1;
            const start = [...camera.eye], right = camera.view().right;
            await settle();
            for (let i = 0; i < 8; i++) await picture();
            const forest = await picture();
            const still = changed(forest, await picture(), 8, 262, 380);
            look.woods = 0;
            const bare = await picture();
            const reflected = changed(forest, bare, 16, 262, 380);
            // The same strip is wholly under the far bank. Its colour should
            // not alternate on a very slow sideways flight in still weather.
            look.woods = 1;
            let a = forest, b = await picture(), jumps = 0;
            for (let step = 1; step <= 16; step++) {
                camera.eye = start.map((x, k) => x + right[k]! * step * 0.02) as Vec3;
                const c = await picture();
                for (let i = 4*WIDTH*262 + 1; i < 4*WIDTH*380; i += 4) {
                    const d = b[i]! - a[i]!, e = b[i]! - c[i]!;
                    if (d * e > 0 && Math.min(Math.abs(d), Math.abs(e)) > 16) jumps++;
                }
                a = b; b = c;
            }
            look.water = false;
            const dry = await picture();
            look.woods = 0;
            const leak = changed(dry, await picture(), 16, 262, 380);
            const detail = `${reflected} reflected, ${leak} on dry ground, ${still} changed at rest, ${jumps} reversals`;
            must(reflected > 2500 && leak < 30 && still < 50 && jumps < 1500, detail);
            return detail;
        });
        await check('Living lake reflects the animal only in water', async () => {
            await arrive('lake', 20.4);
            const water = await picture();
            renderer.callFlock(camera, 6);
            const shine = await picture();
            look.water = false;
            const dry = await picture();
            renderer.flock = null;
            const shore = await picture();
            const lake = changed(shore, water, 10, 300);
            const light = changed(water, shine, 24, 0, 230);
            const mirror = changed(water, shine, 24, 305);
            const leak = changed(shore, dry, 24, 305);
            const detail = `${lake} lake pixels, ${light} animal, ${mirror} reflected, ${leak} on dry land`;
            must(lake > 40000 && light > 2000 && mirror > 1000 && leak < 8, detail);
            return detail;
        });
        await check('Living dense flight reflects even when looking down', async () => {
            await arrive('lake', 20.4);
            camera.pitch = -0.46;
            await settle();
            const surface = await picture();
            renderer.callFlock(camera, 6);
            const small = await picture();
            try {
                await renderer.shoal(true);
                const large = await picture();
                const reflected = changed(surface, large, 16, 70);
                const finer = changed(small, large, 12, 70);
                const { count } = renderer.life.flights.current;
                const detail = `${count} lights above the picture, ${reflected} reflected pixels, ${finer} changed`;
                must(count === 262144 && reflected > 1200 && finer > 1000, detail);
                return detail;
            } finally {
                await renderer.shoal(false);
            }
        });
        await check('Living brook flows without the lake reflection', async () => {
            await arrive('river', 20.4);
            const river = await picture();
            renderer.callFlock(camera, 6);
            const lights = await picture();
            renderer.flock = null;
            look.wind = 7;
            const next = await picture();
            look.water = false;
            const dry = await picture();
            const stream = changed(next, dry, 6, 250);
            const current = changed(river, next, 4, 250);
            const leak = changed(river, lights, 12, 300);
            const detail = `${stream} wet pixels, ${current} in motion, ${leak} with a false reflection`;
            must(stream > 3000 && current > 1500 && leak < 8, detail);
            return detail;
        });
        await check('Living pines and migrating birds occupy different heights', async () => {
            await arrive('grove');
            const hill = await picture();
            look.woods = 1;
            const wood = await picture();
            const pines = changed(hill, wood, 18, 110);
            await arrive('river');
            const sky = await picture();
            look.migration = true;
            const wings = changed(sky, await picture(), 24, 0, 160);
            const detail = `${pines} pine pixels, ${wings} bird pixels`;
            must(pines > 60000 && wings > 25, detail);
            return detail;
        });
        await check('Living waterfall reaches from the lip to the spray below', async () => {
            await arrive('falls');
            const falls = await picture();
            look.wind += 0.32;
            const stream = await picture();
            const held = await picture();
            look.water = false;
            const cliff = await picture();
            const lip = changed(falls, cliff, 22, 0, 160);
            const mist = changed(falls, cliff, 22, 370);
            const moving = changed(falls, stream, 14, 150, 490);
            const shimmer = changed(stream, held, 14, 150, 490);
            const detail = `${lip} falling pixels at the lip, ${mist} below, ${moving} moved, ${shimmer} changed at rest`;
            must(lip > 1900 && mist > 2300 && moving > 3200 && shimmer < 70, detail);
            return detail;
        });
        await check('Living snow flurries on the summit and clears in the valley', async () => {
            const snow = async (): Promise<number> => {
                const clear = await picture();
                look.snow = 1;
                return changed(clear, await picture(), 12);
            };
            await arrive('snow');
            const peak = await snow();
            await arrive('river');
            const valley = await snow();
            const detail = `${peak} pixels of snow on the peak, ${valley} by the brook`;
            must(peak > 3000 && valley < 50, detail);
            return detail;
        });
        await check('Living snow near the peaks leaves distant clouds clear in level flight', async () => {
            const { deep, speed } = renderer;
            try {
                renderer.resize(WIDTH, HEIGHT);
                ready = true;
                Object.assign(look, before, { plain: false, upscale: false, clouds: 0.55, wind: 0,
                    grass: 0, woods: 0, water: false, migration: false, sun: new Day(PLACE, 14).sun });
                visit(camera, 'lake');
                const start = axes.up.map(x => x * (RADIUS + 5300)) as Vec3;
                camera.aim(start, camera.heading);
                camera.pitch = 0;
                const { ahead } = camera.view();
                renderer.speed = ahead.map(x => x * 180 * 120) as Vec3;
                // Look at the final sky. The snow comes after reconstruction,
                // so a check of the cloud texture alone misses its flashes.
                const counts = [];
                for (const distance of [120, 512, 3500]) {
                    renderer.deep = distance;
                    camera.eye = start;
                    look.snow = 0;
                    const clear = await picture();
                    look.snow = 1;
                    counts.push(changed(clear, await picture(), 3, 0, HEIGHT / 2));
                }
                const [near, midway, far] = counts;
                const detail = `${counts.join(', ')} sky pixels changed with snow at 120, 512 and 3500 m from rock`;
                must(near! > 1000 && midway! > 100 && midway! < near! && far! < 50, detail);
                return detail;
            } finally { Object.assign(renderer, { deep, speed }); Object.assign(look, before); }
        });
        await check('Living swarm scatters, follows and returns to its partners', async () => {
            await arrive('lake', 20.4);
            renderer.callFlock(camera, 6);
            const { centre, right } = renderer.flock!;
            const { heading } = camera;
            const step = (metres: number): void => {
                camera.eye = centre.map((v, k) => v + heading[k]! * metres + 9 * right[k]!) as Vec3;
                look.wind += 0.1;
                renderer.frame(camera.view(), screen.createView());
            };
            const { swarm } = renderer.life.flights.current;
            const layout = structLayout(shaderText('flock'), 'Mote');
            const count = async (field: string, threshold: number): Promise<number> => {
                const bytes = new DataView(await read(swarm));
                const { offset, words } = layout.fields[field]!;
                let n = 0;
                for (let start = offset; start < bytes.byteLength; start += layout.size) {
                    let sum = 0;
                    for (let j = 0; j < words; j++) sum += bytes.getFloat32(start + j * 4, true) ** 2;
                    must(Number.isFinite(sum), 'a light went out of range');
                    if (sum > threshold ** 2) n++;
                }
                return n;
            };
            step(-15);
            const start = await count('offset', 0.01);
            step(0);
            const burst = await count('offset', 1);
            for (let k = 0; k < 13; k++) step(0);
            const follow = await count('follow', 0.35);
            step(26);
            step(52);
            for (let k = 0; k < 60; k++) {
                step(52);
                if (k % 4 === 3) await idle();
            }
            const away = await count('offset', 0.01);
            const detail = `${start} displaced before, ${burst} in the wake, ${follow} following, ${away} still away after 6 s`;
            must(start === 0 && burst > 800 && follow > 25 && follow < 200 && away === 0, detail);
            return detail;
        });
        await check('Living clouds glide during a sideways flight with reconstruction', async () => {
            renderer.resize(640, 360, WIDTH, HEIGHT);
            Object.assign(look, before, { plain: false, upscale: true, clouds: 0.53, wind: 0,
                grass: 0, woods: 0, migration: false, snow: 0, water: false, sun: new Day(PLACE, 14).sun });
            visit(camera,'lake');
            camera.pitch = 0.38;
            const start = [...camera.eye];
            const right = camera.view().right;
            await settle();
            for (let n = 0; n < 20; n++) await picture();
            let a = await picture(), b = await picture();
            let flicker = 0, count = 0, cloud = 0, sum = 0;
            // A translation of 80 cm moves the nearest cloud less than a
            // quarter pixel. Look for an edge that reverses direction.
            for (let step = 1; step <= 20; step++) {
                camera.eye = start.map((x,k) => x + right[k]! * 0.8*step) as Vec3;
                const c = await picture();
                for (let i = 1; i < WIDTH*220*4; i+=4) {
                    const d = b[i]! - a[i]!, e = b[i]! - c[i]!;
                    if (d * e > 0) {
                        const jump = Math.min(Math.abs(d), Math.abs(e));
                        if (jump >= 4) flicker++;
                        sum += jump;
                    }
                    if (b[i]! > 174) cloud++;
                    count++;
                }
                a = b; b = c;
            }
            renderer.resize(WIDTH, HEIGHT);
            ready = false;
            const detail = flicker + ' reversals of 4 or more in ' + count + ', total ' + sum + ', ' + cloud + ' bright';
            must(flicker < 40 && cloud > 500000,detail);
            return detail;
        });
        await check('Living clouds keep their shape when flying through the layer', async () => {
            renderer.resize(WIDTH, HEIGHT);
            ready = true;
            Object.assign(look, before, { plain: false, upscale: false, clouds: 0.49, wind: 0,
                grass: 0, woods: 0, migration: false, snow: 0, water: false, sun: new Day(PLACE, 14).sun });
            visit(camera, 'lake');
            camera.look(camera.up.map(x => x * (RADIUS + 4600)) as Vec3, [0, 0, 0]);
            camera.pitch = -0.11;
            await settle();
            const start = [...camera.eye], forward = camera.view().ahead;
            let stripes = 0, across = 0, bright = 0, sky = 0, jumps = 0, samples = 0;
            let a = await picture();
            look.clouds = 0;
            const clear = await picture();
            look.clouds = 0.49;
            // A bright line among darker rows or a dark line among brighter ones.
            // Compare green three pixels away in either direction, then across frames.
            const reversal = (x: number, y: number, z: number, least: number) =>
                (x-y)*(z-y) > 0 && Math.min(Math.abs(x-y), Math.abs(z-y)) >= least;
            for (let y = 8; y < 170; y++) for (let x = 8; x < WIDTH-8; x++) {
                const k = 4*(y*WIDTH+x)+1;
                if (a[k]! - clear[k]! > 28) bright++;
                if (Math.abs(a[k]! - clear[k]!) < 4) sky++;
                if (reversal(a[k-12*WIDTH]!, a[k]!, a[k+12*WIDTH]!, 18)) stripes++;
                if (reversal(a[k-12]!, a[k]!, a[k+12]!, 18)) across++;
            }
            let b = a;
            for (let step = 1; step <= 20; step++) {
                camera.eye = start.map((x, k) => x + forward[k]! * step * 6) as Vec3;
                const c = await picture();
                if (step > 1) for (let i = 1; i < WIDTH*170*4; i += 4) {
                    if (reversal(a[i]!, b[i]!, c[i]!, 5)) jumps++;
                    samples++;
                }
                a = b; b = c;
            }
            const detail = `${stripes} vertical, ${across} horizontal reversals, ${bright} bright, ${sky} clear, ${jumps} jumps in ${samples}`;
            must(stripes < 80 && bright > 5000 && sky > 20000 && jumps < 32, detail);
            return detail;
        });
        await check('Living cloud edges hold in a turn above the lake', async () => {
            renderer.resize(WIDTH, HEIGHT);
            ready = true;
            Object.assign(look, before, { plain: false, upscale: true, clouds: 0.43, wind: 0,
                grass: 0, woods: 0, migration: false, snow: 0, water: false, sun: new Day(PLACE, 15.5).sun });
            visit(camera, 'lake');
            camera.turn(-1);
            camera.pitch = 0.19;
            await settle();
            for (let k = 0; k < 24; k++) await picture();
            const first = await picture();
            let rise = 0, across = 0, edges = 0, jumps = 0, samples = 0, sum = 0;
            const focal = 0.5 * HEIGHT / Math.tan(camera.fov / 2);
            // Follow the same directions in the sky as the eye tilts up by one mouse count per frame.
            for (let k = 1; k <= 12; k++) {
                const angle = 0.0021 * k;
                camera.pitch = 0.19 + angle;
                const frame = await picture();
                const c = Math.cos(angle), s = Math.sin(angle);
                for (let y = 28; y < 180; y++) {
                    const up = HEIGHT/2 - y - 0.5;
                    const z = c + s*up/focal;
                    const movedY = HEIGHT/2 - (up*c-focal*s)/z - 0.5;
                    const row = Math.floor(movedY), v = movedY - row;
                    for (let x = 16; x < WIDTH-16; x++) {
                        const i = 4*(y*WIDTH+x)+1;
                        if (k === 1) {
                            rise += Math.abs(first[i+4*WIDTH]! - first[i]!);
                            across += Math.abs(first[i+4]! - first[i]!);
                            if (Math.abs(first[i+16]! - first[i]!) > 24) edges++;
                        }
                        const movedX = WIDTH/2 + (x+0.5-WIDTH/2)/z - 0.5;
                        const col = Math.floor(movedX), u = movedX - col;
                        const j = 4*(row*WIDTH+col)+1, l = j+4*WIDTH;
                        const top = frame[j]!*(1-u)+frame[j+4]!*u;
                        const bottom = frame[l]!*(1-u)+frame[l+4]!*u;
                        const change = Math.abs(first[i]! - (top*(1-v)+bottom*v));
                        if (change > 8) jumps++;
                        sum += change;
                        samples++;
                    }
                }
            }
            const mean = (sum / samples).toFixed(3);
            const detail = `${rise} up, ${across} across, ${edges} edges, ${jumps} jumps in ${samples}, mean ${mean}`;
            // Require sharp cloud edges so a blank or blurred sky cannot pass.
            must(rise < 1.25*across && edges > 6000 && jumps < 100, detail);
            return detail;
        });
        await check('Living fast clouds stay together in level flight with Shift', async () => {
            Object.assign(look,before,{plain:false,upscale:false,wind:0,cloudDetail:1});
            try { return await fastClouds(tools); }
            finally {
                renderer.resize(WIDTH,HEIGHT);
                ready = true;
                Object.assign(look,before);
            }
        });
        await check('Living cloud wisps hold together above the horizon in level flight', async () => {
            renderer.resize(WIDTH, HEIGHT);
            ready = true;
            Object.assign(look, before, { plain: false, upscale: true, clouds: 0.55, cloudDetail: 1,
                sun: new Day(PLACE, 15.5).sun, grass: 0, woods: 0, water: false, migration: false });
            try { return await cloudWisps(tools, picture); }
            finally { Object.assign(look, before); }
        });
        await check('Living cloud over rock stops at the mountain in level flight', async () => {
            const { deep } = renderer;
            renderer.resize(WIDTH, HEIGHT);
            ready = true;
            try {
                Object.assign(look, before, { plain: false, upscale: false, clouds: 0.55, cloudDetail: 1,
                    wind: 46, sun: new Day(PLACE, 15.5).sun, grass: 0, woods: 0, water: false, snow: 0, migration: false });
                visit(camera, 'lake');
                const start = axes.up.map(x => x * (RADIUS + 5300)) as Vec3;
                camera.aim(start, camera.heading);
                camera.pitch = 0;
                const { ahead } = camera.view();
                const up = unit(plus(start, ahead, 19460));
                camera.aim(up.map(x => x * (RADIUS + 5300)) as Vec3, ahead);
                camera.pitch = -0.17;
                renderer.deep = 500;
                await settle();
                const frame = await picture();
                const green = (left: number, top: number): number => {
                    let sum = 0;
                    for (let y = top; y < top + 30; y++) for (let x = left; x < left + 40; x++) {
                        sum += frame[4 * (y * WIDTH + x) + 1]!;
                    }
                    return sum / 1200;
                };
                // A separate march per screen pixel ending at the winning
                // splat gave 224.4 and 229.1. A single mean distance washed
                // out one slope and exposed the other through thick cloud.
                const ridge = green(600, 390), hollow = green(840, 330);
                const detail = `mean green on the ridge ${ridge.toFixed(1)}, in the hollow ${hollow.toFixed(1)}`;
                must(Math.abs(ridge - 224.4) < 3 && Math.abs(hollow - 229.1) < 3, detail);
                return detail;
            } finally { renderer.deep = deep; Object.assign(look, before); }
        });
        await check('Living cloud fronts hold together on climb and descent', async () => {
            ready = true;
            Object.assign(look, before, { plain: false, upscale: false, clouds: 0.52, wind: 0 });
            return crossWeather(tools);
        });
        await check('Living distant clouds hold together in a turn', async () => {
            renderer.resize(WIDTH, HEIGHT);
            ready = true;
            Object.assign(look, before, { plain: false, upscale: false, clouds: 0.62, wind: 0,
                migration: false, sun: new Day(PLACE, 14).sun });
            camera.heading = [30, 14, 20];
            camera.look(axes.up.map(x => x*18371000) as Vec3, [0,0,0]);
            camera.pitch = -Math.PI / 2;
            await settle();
            const clear = await picture();
            // The same patch of cloud slides down by a pixel. Stay near the
            // axis where the perspective correction is less than a tenth.
            camera.pitch += Math.atan(2*Math.tan(camera.fov/2)/HEIGHT);
            const moved = await picture();
            look.clouds = 0;
            const bare = await picture();
            let jumps = 0, visible = 0;
            for (let y = -100; y < 100; y++) for (let x = -100; x < 100; x++) {
                const k = 4*((HEIGHT/2+y)*WIDTH + WIDTH/2+x), next = k + 4*WIDTH;
                if (Math.abs(clear[k+1]! - moved[next+1]!) > 28) jumps++;
                if (moved[next+1]! > bare[next+1]! + 32) visible++;
            }
            const detail = jumps + ' jumps over 28 of 255, ' + visible + ' bright cloud pixels of 40000';
            must(jumps < 300 && visible > 8500, detail);
            return detail;
        });
        await check('Living pines come into view before braking with Shift', async () => {
            renderer.resize(WIDTH,HEIGHT);
            ready = true;
            return rushPines(tools,screen);
        });
        await check('Living atmospheric layers end above and below the flight', () => layers(tools));
        await check('Living surface detail lights the ice, gas and granules', async () => {
            renderer.resize(WIDTH,HEIGHT);
            ready = true;
            const results: string[] = [];
            const deep = renderer.deep;
            renderer.deep = 1.7;
            Object.assign(look,before,{plain:false,upscale:false,wind:0,clouds:.43,atmosphere:1,grit:1});
            try {
                // Surveyed clearances. Reuse exactly the same view to
                // separate the material from changes to the field.
                for (const [body,eye] of [
                    ['sun',[0,0,8020727]],
                    ['jupiter',[-1932818.12,-1488621.47,-7230123.18]],
                    ['tethys',[-238522.84,507269.92,-1017182.01]],
                ] as const) {
                    const point: Vec3 = [...eye];
                    renderer.changeBody(ground,null,body);
                    look.sun = unit(point);
                    camera.heading = [0,1,0];
                    camera.look(point,[0,0,0]);
                    camera.pitch = -1.05;
                    await settle();
                    look.surfaceDetail = 0;
                    const plain = await picture();
                    look.surfaceDetail = 1;
                    const fine = await picture();
                    const drawn = changed(plain,fine,7);
                    const crawl = changed(fine,await picture(),8);
                    results.push(`${body} ${drawn} pixels, ${crawl} moved`);
                    must(drawn>5000 && crawl<500,results.join(', '));
                    if (body==='tethys') {
                        look.grit = 0;
                        renderer.changeBody(ground,null,body);
                        await settle();
                        const relief = changed(fine,await picture(),12);
                        camera.pitch = 1.2;
                        await settle();
                        const sky = await picture();
                        look.atmosphere = 0;
                        const air = changed(sky,await picture(),8);
                        results.push(`${air} in air, ${relief} in relief`);
                        must(air<500 && relief>3000,results.join(', '));
                    }
                }
                return results.join(', ');
            } finally { renderer.deep = deep; renderer.changeBody(ground,null); Object.assign(look,before); }
        });
        await check('Living Mars fills its lakes, grows plants and returns to dust', async () => {
            renderer.resize(WIDTH,HEIGHT);
            ready = true;
            Object.assign(look,before,{plain:false,upscale:false,clouds:0,wind:0,streams:1,terraform:0,
                sun:unit([-0.48544,-0.13912,0.86313])});
            try {
                await renderer.thaw.load();
                renderer.changeBody(ground,null,'mars');
                camera.heading = [0,1,0];
                camera.look([0,0,3*renderer.bodyRadius],[0,0,0]);
                await settle();
                const dry = await picture();
                const red = navigator.gpu.getPreferredCanvasFormat() === 'bgra8unorm' ? 2 : 0;
                // Count blue water and green leaves in the interior, away
                // from the changing colour of the atmosphere at the rim.
                const count = (image: Uint8Array, blue: boolean) => {
                    let n = 0;
                    for (let y=-132; y<=132; y++) for (let x=-132; x<=132; x++) {
                        if (x*x+y*y>132*132) continue;
                        const i = 4*((HEIGHT/2+y)*WIDTH+WIDTH/2+x);
                        const r = image[i+red]!, g = image[i+1]!, b = image[i+2-red]!;
                        if (blue ? b>r+44 : g>r+14 && g>b+14) n++;
                    }
                    return n;
                };
                const trails: number[] = [];
                // Seen from three radii the tangent is sqrt(8) radii
                // away. Allow three pixels for the air at the limb.
                const limb = HEIGHT/(2*Math.tan(camera.fov/2)*Math.sqrt(8))+3;
                let outside = 0;
                for (const date of [0.26,0.65]) {
                    look.terraform = date;
                    look.streams = 1;
                    const lit = await picture();
                    look.streams = 0;
                    const off = await picture();
                    trails.push(changed(lit,off,22));
                    for (let y=0; y<HEIGHT; y++) for (let x=0; x<WIDTH; x++) {
                        if ((x+0.5-WIDTH/2)**2+(y+0.5-HEIGHT/2)**2<=limb*limb) continue;
                        const i = 4*(y*WIDTH+x);
                        if (Math.abs(lit[i+1]!-off[i+1]!)>12) outside++;
                    }
                }
                look.terraform = 0.55;
                const lakes = await picture();
                look.terraform = 1;
                const life = await picture();
                look.terraform = 0;
                const back = changed(dry,await picture(),8);
                const blue = count(lakes,true)-count(dry,true);
                const green = count(life,false)-count(lakes,false);
                const detail = `${blue} blue, ${green} green, ${trails.join(' / ')} ice and seeds, ${outside} outside, ${back} after rewind`;
                must(blue>4500 && green>2500 && trails.every(x=>x>280) && outside<10 && back<140,detail);
                return detail;
            } finally { renderer.changeBody(ground,null); Object.assign(look,before); }
        });
        await check('Living Mars keeps roots on the beach above the water', async () => {
            renderer.resize(WIDTH,HEIGHT);
            ready = true;
            Object.assign(look,before,{plain:false,upscale:false,clouds:0,wind:0,terraform:0,
                grass:1,sun:unit([-0.48544,-0.13912,0.86313])});
            try {
                await renderer.thaw.load();
                renderer.changeBody(ground,null,'mars');
                // The rock was surveyed independently of the timeline.
                // Keep both the beach and the lake in this frame throughout.
                const up = unit([-0.882704238,0.040165788,0.468209289]);
                camera.aim(up.map(x=>x*(renderer.bodyRadius-324.62)) as Vec3,[-0.099362199,0.958045380,-0.268842341]);
                camera.pitch = -0.55;
                await settle();
                const dry = await picture();
                look.terraform = 0.46;
                const rising = await picture();
                look.terraform = 0.55;
                const water = await picture();
                look.terraform = 1;
                const life = await picture();
                look.grass = 0;
                const bare = await picture();
                const grass = changed(life,bare,14,350);
                const afloat = changed(life,bare,14,0,142);
                const red = navigator.gpu.getPreferredCanvasFormat() === 'bgra8unorm' ? 2 : 0;
                let filled = 0, early = 0;
                for (let i=0; i<142*WIDTH*4; i+=4) {
                    if (dry[i+red]!<=dry[i+2-red]!+15 || water[i+red]!+16>=water[i+2-red]!) continue;
                    filled++;
                    if (rising[i+red]!+16<rising[i+2-red]!) early++;
                }
                // Look back up to include the cliffs. The reflected
                // silhouette must appear in the lake alone.
                camera.pitch = -0.25;
                await settle();
                const bank = await picture();
                look.lakeMirror = 0;
                const sky = await picture();
                const reflected = changed(bank,sky,14,175,315);
                const above = changed(bank,sky,14,0,100);
                const detail = `${early} then ${filled} flooded pixels, ${reflected} reflected, ${above} above, ${grass} stem pixels on land, ${afloat} on water`;
                must(filled>50000 && early>0.1*filled && early<0.9*filled && reflected>1000 && above<100 && grass>6500 && afloat<100,detail);
                return detail;
            } finally { renderer.changeBody(ground,null); Object.assign(look,before); }
        });
        await check('Living regional deposits give Mars a polar cap and bare dune fields', async () => {
            renderer.resize(WIDTH, HEIGHT);
            ready = true;
            const coverage: number[] = [];
            Object.assign(look, before, { plain: false, upscale: false, wind: 0, haze: 0 });
            try {
                renderer.changeBody(ground, null, 'mars');
                for (const pole of [true,false]) {
                    const up = unit(pole ? [-0.31,-0.946,0.087] : [-0.117,-0.338,0.934]);
                    camera.look(up.map(n => n * (renderer.bodyRadius + 6000)) as Vec3, [0,0,0]);
                    camera.pitch = -Math.PI * 0.5;
                    look.sun = up;
                    look.biomes = 1;
                    await settle();
                    const terrain = await picture();
                    look.biomes = 0;
                    coverage.push(changed(terrain, await picture(), 14));
                    // Look for red dust or near-neutral ice, independently of
                    // the controls. Both views have the Sun directly overhead.
                    const red = navigator.gpu.getPreferredCanvasFormat() === 'bgra8unorm' ? 2 : 0;
                    let warm = 0;
                    for (let i = 0; i < terrain.length; i += 4) {
                        if (terrain[i + red]! - terrain[i + 2 - red]! > 48) warm++;
                    }
                    coverage.push(warm);
                }
                const detail = `changed, red pixels at pole and dunes: ${coverage.join(', ')}`;
                must(coverage[0]! > 50000 && coverage[1]! < 18000 && coverage[2]! > 18000 && coverage[3]! > 110000, detail);
                return detail;
            } finally { renderer.changeBody(ground, null); }
        });
        await check('Living lunar dust keeps its contrast without repeating', async () => {
            renderer.resize(WIDTH,HEIGHT);
            ready = true;
            Object.assign(look,before);
            return lunarDust(tools,picture);
        });
        await check('Living crater floors stay lit from orbit to the ground', async () => {
            renderer.resize(WIDTH,HEIGHT);
            ready = true;
            Object.assign(look,before);
            return craterFloors(tools,picture);
        });
        await check('Living oceans and lunar impacts survive a change of origin', async () => {
            renderer.resize(WIDTH, HEIGHT);
            ready = true;
            const centre = centreOfMoon(new Day(PLACE, 20.4).sun, 2);
            Object.assign(look, before, { plain: false, upscale: false, sun: new Day(PLACE, 10.6).sun });
            try {
                const fly = async (count: number): Promise<Uint8Array> => {
                    look.craters = count;
                    renderer.changeBody(ground, centre);
                    approach(camera, centre, 2000);
                    camera.pitch = -1.53;
                    await settle();
                    return picture();
                };
                const plain = await fly(0);
                const relief = changed(plain, await fly(1), 18);
                camera.look(camera.eye, centre.map(v => -v) as Vec3);
                await settle();
                const map = await picture();
                look.ocean = 1;
                const flooded = changed(map, await picture(), 24);
                look.ocean = before.ocean;
                look.earth = 0;
                const empty = await picture();
                const blue = navigator.gpu.getPreferredCanvasFormat() === 'bgra8unorm' ? 0 : 2;
                let sea = 0, land = 0;
                for (let k = 0; k < map.length; k += 4) {
                    const b = map[k + blue]!, r = map[k + 2 - blue]!;
                    if (b - r > 55 && b - empty[k + blue]! > 65) sea++;
                    if (r - b > 36 && r - empty[k + 2 - blue]! > 55) land++;
                }
                const detail = `${sea} blue pixels, ${land} warm pixels, ${flooded} flooded, impacts changed ${relief} ground pixels`;
                must(sea > 2200 && land > 180 && flooded > 1000 && relief > 18000, detail);
                return detail;
            } finally { renderer.changeBody(ground, null); }
        });
    } finally {
        screen.destroy();
        back.destroy();
        renderer.flock = null;
        Object.assign(look, before);
        if (ready) renderer.resize(800, 450);
    }
}
