/** WHY: the lens follows a living insect in the meadow. Keep its path and
 * the shader's in step even at a fraction of a millimetre per picture. */
import type { Camera, Vec3 } from '../camera.ts';
import { BLOOM } from './pollen.ts';

export const insects = {
    ant: ['Wood ant', 'fourmis rousses insectes ants macro'],
    beetle: ['Rose chafer', 'scarabées cétoine dorée beetles insectes macro'],
    ladybird: ['Ladybird', 'coccinelles sept points ladybug insectes macro'],
    firefly: ['Firefly', 'luciole lampyre ver luisant fluo phosphorescent glow insectes macro'],
};
export type Insect = keyof typeof insects;
export type Specimen = Insect | 'bloom';
export const species = Object.keys(insects) as Insect[];

// Leaf centre in the valley, circuit radius and body length in mm,
// angular speed and the nearer compound eye in body lengths.
const sites: Record<Specimen,{ leaf: Vec3; radius: number; size: number; rate: number; eye: Vec3 }> = {
    bloom: { leaf: BLOOM, radius: 0, size: 72, rate: 0, eye: [0,0,0] },
    firefly: { leaf: [-0.32,0.64,1.35], radius: 16, size: 13, rate: 0.172, eye: [0.105,0.14,0.387] },
    ant: { leaf: [-0.28,0.54,1.14], radius: 17, size: 9, rate: 0.34, eye: [0.105,0.205,0.328] },
    beetle: { leaf: [-0.09,0.585,1.27], radius: 15, size: 20, rate: 0.129, eye: [0.134,0.175,0.372] },
    ladybird: { leaf: [0.082,0.49,1.12], radius: 12, size: 7, rate: 0.265, eye: [0.124,0.132,0.399] },
};
export const leaves = species.map(name => sites[name].leaf);
export const lengths = species.map(name => sites[name].size);
export const circuits = species.map(name => sites[name].radius);
export function heading(name: Specimen, time: number): number {
    const stride = time * sites[name].rate;
    return (stride + 0.106*Math.sin(7*stride)) % (2*Math.PI);
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi,Math.max(lo,x));

export class Macro {
    readonly name: Specimen;
    private readonly place: (local: Vec3) => Vec3;
    private yaw = 0;
    private pitch = 0;
    private centre: Vec3 = [0,0,0];
    private height = 1;
    private wanted = 1;
    private aspect = 1;

    constructor(name: Specimen, place: (local: Vec3) => Vec3) {
        this.name = name;
        this.place = place;
        this.body();
    }

    /** Height at the point of focus in millimetres. */
    get span(): number { return this.height * sites[this.name].size * Math.max(1,1.45/this.aspect); }

    body(): void {
        if (this.name==='bloom') {
            this.yaw = Math.PI+0.12;
            this.pitch = 1.18;
            this.centre = [0,0.038,0];
            this.height = this.wanted = 1.19;
            return;
        }
        const ant = this.name === 'ant';
        this.yaw = this.name === 'firefly' ? 1.98 : ant ? 1.14 : 0.87;
        this.pitch = this.name === 'firefly' ? 0.34 : ant ? 0.42 : 0.68;
        this.centre = [0,ant ? 0.16 : 0.098,ant ? 0.07 : 0];
        this.height = this.wanted = ant ? 1.08 : 1.25;
    }

    shell(): void {
        if (this.name==='bloom') return;
        const points: Record<Insect,Vec3> = {
            ant: [0.092,0.278,-0.29], beetle: [0.15,0.31,-0.16],
            ladybird: [0.16,0.414,-0.182], firefly: [0.072,0.13,-0.37],
        };
        this.centre = points[this.name];
        this.yaw = 2.01;
        this.pitch = this.name==='firefly' ? 0.43 : 0.85;
        this.wanted = 0.36;
    }

    eye(): void {
        if (this.name==='bloom') return;
        this.centre = [...sites[this.name].eye];
        this.yaw = 1.09;
        this.pitch = 0.24;
        this.wanted = 0.24;
    }

    wheel(delta: number): void {
        this.wanted = clamp(this.wanted * Math.exp(delta),0.0125,23);
    }

    drag(x: number, y: number, pan: boolean): void {
        if (!pan) {
            this.yaw -= 4.5*x;
            this.pitch = clamp(this.pitch + 3.2*y,0.105,1.56);
            return;
        }
        const u = Math.sin(this.yaw), v = Math.cos(this.yaw), p = Math.sin(this.pitch);
        const scale = this.span / sites[this.name].size;
        const c = this.centre;
        c[0] = clamp(c[0] + scale*(-x*v-y*p*u),-0.8,0.8);
        c[1] = clamp(c[1] + scale*y*Math.cos(this.pitch),this.name==='bloom' ? -0.5 : 0,0.65);
        c[2] = clamp(c[2] + scale*(x*u-y*p*v),-0.9,1);
    }

    follow(camera: Camera, wind: number, aspect = 16/9, dt = Infinity): void {
        this.aspect = Math.max(0.25,aspect);
        this.height += (this.wanted-this.height)*(1-Math.exp(-16*dt));
        if (Math.abs(this.height-this.wanted)<1e-6) this.height = this.wanted;
        const { leaf, radius, size } = sites[this.name];
        const angle = heading(this.name,wind);
        const s = Math.sin(angle), c = Math.cos(angle);
        const [x,y,z] = this.centre.map(v => v*size) as Vec3;
        const point: Vec3 = [leaf[0]+0.001*((x-radius)*c+z*s), leaf[1]+0.001*y, leaf[2]+0.001*(z*c-(x-radius)*s)];
        // Optical magnification keeps even the tips of the antennae
        // clear of the 20 mm near plane. Pull back for the whole shoot.
        const distance = Math.max(this.name==='bloom' ? 110 : 76,this.span*0.94);
        const flat = 0.001 * distance * Math.cos(this.pitch);
        const a = angle+this.yaw;
        const from: Vec3 = [point[0]+flat*Math.sin(a),point[1]+0.001*distance*Math.sin(this.pitch),point[2]+flat*Math.cos(a)];
        camera.look(this.place(from),this.place(point));
        camera.fov = 2*Math.atan(this.span/(2*distance));
    }
}
