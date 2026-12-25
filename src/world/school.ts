/** WHY: the eye and the school share the same centre and the same
 * marked fish. Looking at it must never move the fish towards the eye. */
import type { Camera, Vec3 } from '../camera.ts';
import data from './school.csv?raw';

export const routes = data.trim().split('\n').map(line => line.split(',').map(n => Number(n)*0.001));
export const pool: Vec3 = [135,-30.6,-198];
export const approach: Vec3 = [135,-30.4,-204.3];
function smooth(x: number): number {
    const t = Math.max(0,Math.min(1,x));
    return t*t*(3-2*t);
}

/** Leave a clear channel through the middle. Both the guided swim
 * and ordinary flight use the actual distance from the eye. */
export function opening(distance: number): number { return smooth((5.95-distance)/3.72); }

export function drift(t: number): Vec3 {
    return [0.38*Math.sin(0.61*t),0.042*Math.sin(0.92*t),-0.47*Math.cos(0.61*t)];
}

export class Swim {
    private readonly start: number;
    gold: boolean;
    private focus = 0;
    private change: number;
    constructor(wind: number, gold: boolean) {
        this.start = wind;
        this.gold = gold;
        this.change = wind;
    }

    private weight(wind: number): number {
        return this.focus+(Number(this.gold)-this.focus)*smooth((wind-this.change)/1.7);
    }

    watch(gold: boolean, wind: number): void {
        this.focus = this.weight(wind);
        this.change = wind;
        this.gold = gold;
    }

    fly(camera: Camera, wind: number, place: (p: Vec3) => Vec3, lens: number): boolean {
        const t = wind-this.start;
        const z = 6.3*(2*smooth((t-1.6)/13)-1);
        const follow = this.weight(wind)*(1-smooth((t-13.1)/2.9));
        const height = approach[1]+0.72*follow;
        const eye = place([pool[0],height,pool[2]+z]);
        const path = routes[0]!;
        const amount = opening(Math.hypot(z,height-pool[1]));
        const current = drift(wind);
        const target = pool.map((x,k) => x+current[k]!+path[k]!+(path[k+3]!-path[k]!)*amount) as Vec3;
        // The marked fish passes to port. Give the visitor time to
        // turn with it, then watch the two groups close up behind.
        const turn = smooth((t-6.05)/4.1);
        const wide: Vec3 = [pool[0]-2.8*Math.sin(Math.PI*turn),pool[1],pool[2]];
        camera.fov = lens*(1-0.53*follow);
        const aim = wide.map((v,k) => v+follow*(target[k]!-v)) as Vec3;
        camera.look(eye,place(aim));
        return t < 16;
    }
}
