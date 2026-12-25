/** WHY: the pack should stay together on the bend. Check the actual soles
 * and noses drawn on the card, independently of the stride calculation. */
import type { Vec3 } from '../camera.ts';
import { structLayout } from '../gpu/layout.ts';
import { shaderText } from '../gpu/programs.ts';
import { axes, inMeadow, wolfPack, WOLF_LAP } from '../world/valley.ts';
import { dot, plus } from '../world/voyage.ts';
import type { Tools } from './light.ts';

export async function packWalk({ renderer, camera, read, settle, must }: Tools, screen: GPUTexture): Promise<string> {
    const { poses, lobes } = renderer.life.wildlife;
    const herd = shaderText('herd'), coat = shaderText('pelt');
    const first = Number(/PACK = (\d+)u/.exec(herd)![1]);
    const parts = Number(/PARTS = (\d+)u/.exec(coat)![1]);
    const pose = structLayout(herd,'Pose'), lobe = structLayout(coat,'Lobe');
    const [x,y,z] = wolfPack(0);
    camera.look(inMeadow([x,y+15,z+0.1]),inMeadow([x,y,z]));
    await settle();
    let fade = 1, closest = Infinity, furthest = 0, highest = 0, jump = 0;
    const planted = [0,0,0,0,0];
    const sample = async (time: number) => {
        renderer.look.wind = time;
        renderer.frame(camera.view(),screen.createView());
        const [bodies, coats] = await Promise.all([read(poses),read(lobes,(first+5)*parts*lobe.size)]);
        const data = new DataView(bodies), fur = new DataView(coats);
        const roots: Vec3[] = [];
        const paws: Vec3[] = [];
        const noses: number[] = [];
        for (let j=0; j<5; j++) {
            const i = first+j;
            const field = (name: string, k=0) => data.getFloat32(i*pose.size+pose.fields[name]!.offset+4*k,true);
            const at = (part: number) => [0,1,2].map(k =>
                fur.getFloat32((i*parts+part)*lobe.size+lobe.fields.at!.offset+4*k,true)) as Vec3;
            fade = Math.min(fade,field('fade'));
            const root = [0,1,2].map(k => field('root',k)) as Vec3;
            for (const other of roots) {
                const gap = Math.hypot(...plus(root,other,-1));
                closest = Math.min(closest,gap);
                furthest = Math.max(furthest,gap);
            }
            roots.push(root);
            noses.push(dot(plus(at(26),at(24),-1),axes.up));
            for (let leg=0; leg<4; leg++) {
                highest = Math.max(highest,Math.abs(field('floor_',leg)));
                paws.push(at(11+4*leg));
            }
        }
        return { roots, paws, noses };
    };
    const rest = await sample(0);
    const firstCall = await sample(1.63), reply = await sample(3.83);
    const raised = (nose: number) => nose>0.1;
    must(!rest.noses.some(raised) && raised(firstCall.noses[0]!) && !raised(firstCall.noses[3]!)
        && !raised(reply.noses[0]!) && raised(reply.noses[3]!), 'the pack did not answer the leader in turn');
    const steps = 80;
    for (let i=0; i<steps; i++) {
        const t = 6+i*(WOLF_LAP-6)/steps;
        const a = await sample(t), b = await sample(t+0.045);
        for (let j=0; j<5; j++) {
            const delta = plus(b.roots[j]!,a.roots[j]!,-1);
            jump = Math.max(jump,Math.abs(dot(delta,axes.up)));
            for (let k=4*j; k<4*j+4; k++) {
                const d = plus(b.paws[k]!,a.paws[k]!,-1);
                if (Math.hypot(dot(d,axes.right),dot(d,axes.ahead))<0.0005) planted[j]!++;
            }
        }
    }
    const detail = `planted within 0.5 mm in ${planted.join(', ')} of ${steps*4} pairs, separation ${closest.toFixed(2)} to ${furthest.toFixed(2)} m, opacity ≥ ${fade.toFixed(2)}, rise ≤ ${jump.toFixed(3)} m, foot offset ≤ ${highest.toFixed(3)}`;
    must(planted.every(n=>n>125 && n<216) && closest>1.1 && furthest<6.2 && fade>0.99 && jump<0.09 && highest<0.29,detail);
    return detail;
}
