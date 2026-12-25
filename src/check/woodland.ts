/** WHY: a pine, its shade and a bear's planted paw should stay put
 * in the world even when the eye or the shoulders move quickly. */
import { Camera, type Vec3 } from '../camera.ts';
import { structLayout } from '../gpu/layout.ts';
import { shaderText } from '../gpu/programs.ts';
import { axes, family, inMeadow } from '../world/valley.ts';
import { dot, plus, times, unit } from '../world/voyage.ts';
import type { Tools } from './light.ts';

// At 15:30 the shadow of the pine with the brackets runs across this
// patch. Walk both ways. A few pebbles cross the picture as we go.
export async function crossShade({renderer, camera, settle, must}: Tools, picture: () => Promise<Uint8Array>): Promise<string> {
    const { look } = renderer;
    const saved = { ...look };
    const middle = inMeadow([-65.878, 3.248, 116.930]);
    const along = unit(plus(axes.right, axes.ahead, -1.0455));
    const green = async () => {
        const frame = await picture();
        let sum = 0;
        for (let i=1; i<frame.length; i+=4) sum += frame[i]!;
        return sum * 4 / frame.length;
    };
    let jump = 0, shade = Infinity;
    try {
        Object.assign(look, { wind: 0, woods: 1, wildlife: false, mushrooms: 0 });
        for (const sign of [-1, 1]) {
            look.shadows = true;
            const eye = plus(plus(middle, axes.up, 1.6), along, sign*1.2);
            camera.aim(eye, plus(times(axes.up, -0.75), along, sign));
            await settle();
            let last = 0;
            for (let step=-5; step<=5; step++) {
                camera.eye = plus(eye, along, sign*step*0.01);
                const next = await green();
                if (step > -5) jump = Math.max(jump, Math.abs(next-last));
                last = next;
            }
            look.shadows = false;
            shade = Math.min(shade, (await green())-last);
        }
        const detail = `largest step ${jump.toFixed(2)}, lifting the shade added at least ${shade.toFixed(2)} green of 255`;
        // Ground shadows alone still darken the pebbles. The shade
        // of the pines accounts for most of the change here.
        must(jump < 2 && shade > 35, detail);
        return detail;
    } finally { Object.assign(look, saved); }
}

export async function approachPines({renderer, camera, read, settle, must}: Tools, screen: GPUTexture): Promise<string> {
    const { wood } = renderer.life;
    const pine = structLayout(shaderText('pine'),'Pine');
    const order = structLayout(shaderText('pine'),'Stems');
    const target = inMeadow([-69,9,123]);
    const fly = (d: number) => camera.look(inMeadow([-69+0.6*d,26+0.13*d,123-0.8*d]),target);
    renderer.look.woods = 1;
    fly(550);
    await settle();
    const seen = new Map<number, { height: number; first: number; last: number }>();
    let span = 0, growth = 0, step = 0;
    for (let d=550; d>=250; d-=10) {
        fly(d);
        renderer.frame(camera.view(),screen.createView());
        const n = new DataView(await read(wood.order,order.size)).getUint32(order.fields.count!.offset,true);
        const trees = new DataView(await read(wood.trees, Math.max(1, n)*pine.size));
        const centre = plus(target,camera.eye,-1);
        for (let i=0; i<n; i++) {
            const field = (name: string) => i*pine.size+pine.fields[name]!.offset;
            const root = [0,1,2].map(k => trees.getFloat32(field('root')+4*k,true)) as Vec3;
            if (Math.hypot(...plus(root,centre,-1))>56) continue;
            const seed = trees.getUint32(field('seed'),true);
            const height = trees.getFloat32(field('height'),true);
            const fade = trees.getFloat32(field('fade'),true);
            const tree = seen.get(seed);
            if (tree) {
                growth = Math.max(growth,Math.abs(height-tree.height));
                if (d===250 && tree.first<0.24 && fade>0.95) span++;
                step = Math.max(step,Math.abs(fade-tree.last));
                tree.last = fade;
            } else seen.set(seed,{ height, first: fade, last: fade });
        }
    }
    const detail = `${seen.size} pines, ${span} came into view, height changed by ${growth.toFixed(4)} m, largest contrast step ${step.toFixed(3)}`;
    must(span>100 && growth<0.002 && step<0.18,detail);
    return detail;
}

// Starting far beyond the last crowns rules out a warm grove. Advance
// the clock with the keys, even when a readback stalls the next frame.
export async function rushPines(tools: Tools, screen: GPUTexture): Promise<string> {
    const { renderer, ground, camera, read, settle, must, idle } = tools;
    const { wood } = renderer.life;
    const pine = structLayout(shaderText('pine'),'Pine');
    const order = structLayout(shaderText('pine'),'Stems');
    const { deep, moving, speed, soon, look } = renderer;
    const saved = { ...look };
    const flight = new Camera();
    flight.round = true;
    flight.bodyRadius = renderer.bodyRadius;
    flight.speed = 1920;
    flight.held.add('ShiftLeft');
    flight.held.add('KeyW');
    const goal = inMeadow([-69,9,123]);
    const line = unit(plus(plus(times(axes.right,.6),axes.ahead,-.8),axes.up,1.05));
    const start = plus(goal,line,6150);
    flight.look(start,goal);
    const trees = async () => {
        const n = new DataView(await read(wood.order,order.size)).getUint32(order.fields.count!.offset,true);
        const data = new DataView(await read(wood.trees,Math.max(1,n)*pine.size));
        const values = new Map<number,number>();
        for (let i=0; i<n; i++) {
            const field = (name: string) => i*pine.size+pine.fields[name]!.offset;
            const r = field('root');
            if (Math.hypot(...new Float32Array(data.buffer,r,3))>300) continue;
            values.set(data.getUint32(field('seed'),true),data.getFloat32(field('fade'),true));
        }
        return values;
    };
    const reset = () => {
        ground.restart();
        renderer.charts.forget();
        renderer.charts.attach(ground,renderer.uniform);
    };
    try {
        reset();
        Object.assign(look,{plain:false,upscale:false,woods:1,wind:0,clouds:0,water:false,grass:0,wildlife:false});
        camera.look(start,goal);
        renderer.deep = 100;
        await settle();
        const now = performance.now();
        const frame = (i: number) => renderer.frame(flight.view(),screen.createView(),now+i*1000/60);
        renderer.moving = true;
        let step = 0;
        while (Math.hypot(...plus(flight.eye,goal,-1))>260 && step<60) {
            flight.step(1/60);
            renderer.speed = flight.motion;
            renderer.soon = {eye:plus(flight.eye,flight.motion,.35),ahead:flight.view().ahead};
            frame(++step);
            if (step%4===0) await idle();
        }
        const arriving = await trees();
        renderer.speed = [0,0,0];
        renderer.soon = null;
        frame(++step);
        const stopped = await trees();
        for (let i=0; i<36; i++) {
            frame(++step);
            if (i%4===0) await idle();
        }
        const final = await trees();
        let ready = 0, dimmed = 0;
        for (const [seed,fade] of final) {
            const early = arriving.get(seed) ?? 0;
            if (early>=.9*fade) ready++;
            if (early>(stopped.get(seed) ?? 0)+.03) dimmed++;
        }
        const detail = `${ready} of ${final.size} near trees at 90% contrast on arrival, ${dimmed} dimmed on braking`;
        must(final.size>450 && ready>.90*final.size && dimmed<10,detail);
        return detail;
    } finally {
        Object.assign(renderer,{deep,moving,speed,soon});
        Object.assign(look,saved);
        reset();
    }
}

// Compare two drawings from exactly the same place. Only the velocity
// used to estimate what the skyline hides changes between the two.
export async function brakePines(tools: Tools, screen: GPUTexture): Promise<string> {
    const { renderer, camera, read, settle, idle, must } = tools;
    const { look, moving, soon, speed, deep } = renderer;
    const saved = { ...look };
    const source = shaderText('pine');
    const order = structLayout(source,'Stems'), pine = structLayout(source,'Pine');
    const { wood } = renderer.life;
    const hosts = Number(/HOSTS = (\d+)u/.exec(source)![1]);
    const crowns = Number(/CANOPIES = (\d+)u/.exec(source)![1]);
    const start = wood.trees.size - (hosts+crowns)*pine.size;
    const patch = inMeadow([-84,4,138]);
    const trees = async (now: number) => {
        renderer.frame(camera.view(),screen.createView(),now);
        const draws = new DataView(await read(wood.order,order.size * 4));
        const n = draws.getUint32(3 * order.size + order.fields.count!.offset,true);
        const data = new DataView(await read(wood.trees,start+n*pine.size));
        const seen = new Set<string>();
        for (let i=0; i<n; i++) {
            const at = start+i*pine.size;
            if (data.getFloat32(at+pine.fields.fade!.offset,true)<0.2) continue;
            // Some 32 m patches share a seed. The eye is fixed, so the
            // root coordinate and the seed together identify the tree.
            seen.add(data.getUint32(at+pine.fields.root!.offset,true)+'/'+data.getUint32(at+pine.fields.seed!.offset,true));
        }
        return seen;
    };
    try {
        Object.assign(look,{ woods: 1, wind: 0, water: false, wildlife: false, shadows: false });
        camera.look(plus(plus(patch,axes.up,60),axes.ahead,-360),patch);
        renderer.deep = 60;
        await settle();
        const now = performance.now() + 500;
        renderer.moving = true;
        renderer.speed = times(axes.ahead,40);
        for (let k=1; k<=50; k++) {
            camera.eye = plus(camera.eye,renderer.speed,1/60);
            renderer.soon = { eye: plus(camera.eye,renderer.speed,0.35), ahead: camera.view().ahead };
            renderer.frame(camera.view(),screen.createView(),now + k*1000/60);
            if (k%4===0) await idle();
        }
        const flying = await trees(now+1000);
        renderer.speed = [0,0,0];
        renderer.soon = null;
        const stopped = await trees(now+1000);
        let lost = 0;
        for (const tree of flying) if (!stopped.has(tree)) lost++;
        const detail = `${flying.size} distant trees before braking, ${lost} disappeared at rest`;
        must(flying.size>25000 && lost<50, detail);
        return detail;
    } finally {
        Object.assign(renderer,{ moving, soon, speed, deep });
        Object.assign(look,saved);
    }
}

// Bare soil also moves. Compare the same tenth of a pixel with the
// wood off, then check for flashes as the eye moves sideways.
export async function turnPines({renderer,camera,settle,must}: Tools, picture: () => Promise<Uint8Array>,
    changed: (a: Uint8Array,b: Uint8Array,limit: number) => number): Promise<string> {
    const { look, deep } = renderer;
    const saved = { ...look };
    const patch = inMeadow([-84,4,138]);
    const notes: string[] = [];
    try {
        Object.assign(look,{ wind: 0, water: false, wildlife: false, shadows: false, upscale: true });
        for (const [above,back] of [[120,650],[390,2260]] as const) {
            camera.look(plus(plus(patch,axes.up,above),axes.ahead,-back),patch);
            renderer.deep = above;
            look.woods = 1;
            await settle();
            const pitch = camera.pitch;
            const step = 0.2 * Math.tan(camera.fov/2) / renderer.height;
            const turn = async (woods: number) => {
                look.woods = woods;
                camera.pitch = pitch;
                for (let k=0; k<16; k++) await picture();
                const start = await picture();
                camera.pitch += step;
                return { start, jumps: changed(start,await picture(),40) };
            };
            const wood = await turn(1), bare = await turn(0);
            const cover = changed(wood.start,bare.start,18);
            notes.push(`${above} m up, ${cover} wood pixels, ${wood.jumps} jumps against ${bare.jumps} on bare ground`);
            must(cover>30000 && wood.jumps-bare.jumps<(above===120 ? 1600 : 650),notes.join(', '));
            if (above===120) {
                look.woods = 1;
                const right = camera.view().right;
                let a = await picture(), b = await picture(), flashes = 0;
                for (let i=0; i<10; i++) {
                    camera.eye = plus(camera.eye,right,4/60);
                    const c = await picture();
                    for (let j=1; j<c.length; j+=4) {
                        const d = b[j]!-a[j]!, e = b[j]!-c[j]!;
                        if (d*e>0 && Math.min(Math.abs(d),Math.abs(e))>40) flashes++;
                    }
                    a = b;
                    b = c;
                }
                notes.push(`${flashes} flashes over ten sideways steps`);
                must(flashes<1200,notes.join(', '));
            }
        }
        return notes.join(', ');
    } finally {
        renderer.deep = deep;
        Object.assign(look,saved);
    }
}

export async function bearWalk({renderer, camera, read, settle, must}: Tools, screen: GPUTexture): Promise<string> {
    const { poses, lobes } = renderer.life.wildlife;
    const herd = shaderText('herd'), coat = shaderText('pelt');
    const first = Number(/FAMILY = (\d+)u/.exec(herd)![1]);
    const parts = Number(/PARTS = (\d+)u/.exec(coat)![1]);
    const pose = structLayout(herd,'Pose'), lobe = structLayout(coat,'Lobe');
    const [x,z] = family(0);
    camera.look(inMeadow([x,8,z+2]),inMeadow([x,-1,z]));
    await settle();
    let low = 1, high = 0, separation = Infinity;
    const placed = [0,0,0];
    const sample = async (time: number) => {
        renderer.look.wind = time;
        renderer.frame(camera.view(),screen.createView());
        const [body,coat] = await Promise.all([read(poses),read(lobes,(first+3)*parts*lobe.size)]);
        const data = new DataView(body), fur = new DataView(coat);
        const roots: Vec3[] = [];
        const paws: Vec3[] = [];
        for (let j=0; j<3; j++) {
            const animal = first+j;
            const field = (name: string, k=0) => data.getFloat32(animal*pose.size+pose.fields[name]!.offset+4*k,true);
            low = Math.min(low,field('fade'));
            const root = [0,1,2].map(k => field('root',k)) as Vec3;
            if (j>0) separation = Math.min(separation,Math.hypot(...plus(root,roots[0]!,-1)));
            roots.push(root);
            for (let leg=0; leg<4; leg++) {
                high = Math.max(high,Math.abs(field('floor_',leg)));
                const pad = (animal*parts+11+4*leg)*lobe.size;
                paws.push([0,1,2].map(k => fur.getFloat32(pad+lobe.fields.at!.offset+4*k,true)) as Vec3);
            }
        }
        return paws;
    };
    // Measure the actual rendered soles in the ground plane. Over a
    // short interval some must stay fixed while others swing forward.
    const steps = 48;
    for (let i=0; i<steps; i++) {
        const t = i*2*Math.PI/(0.12*steps);
        const a = await sample(t), b = await sample(t+0.045);
        for (let j=0; j<a.length; j++) {
            const d = plus(b[j]!,a[j]!,-1);
            if (Math.hypot(dot(d,axes.right),dot(d,axes.ahead))<0.0005) placed[j>>2]!++;
        }
    }
    const detail = `planted within 0.5 mm in ${placed.join(', ')} of ${steps*4} pairs, opacity ≥ ${low.toFixed(2)}, foot offset ≤ ${high.toFixed(3)}, nearest cub ${separation.toFixed(2)} m`;
    must(placed.every(n=>n>80 && n<145) && low>0.99 && high<0.26 && separation>0.99, detail);
    return detail;
}
