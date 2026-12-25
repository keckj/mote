/** WHY: a pocket solar system can show eight planets at once. Only the chart uses
 * these short distances. On landing the engine starts again in local metres. */
import type { Camera, Vec3, View } from '../camera.ts';

import { companions, satellites, type Globe } from './satellites.ts';

export const primary = ['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'] as const;
export interface Entry { radial: Vec3; gaze: Vec3; right: Vec3; radii: number; fov: number; seconds: number; rings: boolean }
export type Body = typeof primary[number] | typeof satellites[number][0];
export const names: Body[] = [...primary, ...satellites.map(m => m[0])];
export function parentOf(name: Body): Body {
    const moon = satellites.find(m => m[0] === name);
    return moon ? primary[moon[1]] : name;
}
export const moonsOf = (name: Body) => satellites.filter(m => primary[m[1]] === name).map(m => m[0]);
// Local fields fit in the engine's 16,777 km box. Give tiny moons enough
// room for a horizon and compress giant planets to fit that same store.
export const rocks = {
    mercury: 2439700, venus: 6051800, mars: 3389500,
    sun: 8020000, jupiter: 7630000, saturn: 7280000, uranus: 6590000, neptune: 6510000,
    phobos: 934000, deimos: 849000, io: 1821600, europa: 1560800, ganymede: 2634100, callisto: 2410300,
    mimas: 998000, enceladus: 1082000, tethys: 1161000, dione: 1221000, rhea: 1378000,
    titan: 2574700, iapetus: 1381000, miranda: 1045000, ariel: 1255000, umbriel: 1278000,
    titania: 1432000, oberon: 1397000, proteus: 1012000, triton: 1353400, nereid: 973000,
} satisfies Record<Exclude<Body,'earth'|'moon'>,number>;
export type Rock = keyof typeof rocks;
export type Surface = Exclude<Body,'sun'|'jupiter'|'saturn'|'uranus'|'neptune'>;
export const canLand = (body: Body): body is Surface => !['sun','jupiter','saturn','uranus','neptune'].includes(body);
export const title = (body: Body): string => body[0]!.toUpperCase() + body.slice(1);

// Radius, distance from the parent, starting longitude, angular speed and spin.
// The innermost orbits move fastest.
const paths = [
    [2.78, 0, 0, 0, 0.023],
    [0.51, 4.93, 2.66, 0.060, 0.016],
    [0.81, 7.16, -2.29, 0.037, -0.019],
    [0.96, 9.5, 0.05, 0.027, 0.045],
    [0.68, 12.35, 2.55, 0.021, 0.043],
    [2.15, 18.5, -0.87, 0.011, 0.063],
    [1.84, 25, -2.63, 0.007, 0.051],
    [1.40, 31.7, 0.26, 0.005, -0.036],
    [1.34, 36.2, 2.88, 0.004, 0.042],
] as const;

const dot = (a: Vec3, b: Vec3): number => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const mix = (x: number, y: number, f: number): number => x + (y - x) * f;
const clamp = (x: number, min: number, max: number): number => Math.min(max, Math.max(min, x));
const delta = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const unit = (v: Vec3): Vec3 => {
    const length = Math.hypot(...v) || 1;
    return v.map(x => x / length) as Vec3;
};
const add = (a: Vec3, b: Vec3, k: number): Vec3 => a.map((v,i) => v + k*b[i]!) as Vec3;

/** Match axis(6, sun) in planets.wgsl. The map turns with the sun. */
function saturnPole(sun: Vec3): Vec3 {
    const side: Vec3 = [sun[2],0,-sun[0]];
    return unit(add([0,Math.cos(0.47),0],add(side,sun,0.38/0.925),0.925*Math.sin(0.47)));
}

// Brake for ice on a pass through the rings. When the course leads
// to the globe, following the height above its equator would strand
// the pilot in the ring plane for thousands of kilometres.
export function ringCruise(camera: Camera, sun: Vec3): void {
    const { eye, ahead } = camera.view();
    const radius = rocks.saturn;
    const h = dot(eye,saturnPole(sun));
    const r = Math.sqrt(Math.max(0,dot(eye,eye)-h*h));
    const edge = Math.max(0,1.21*radius-r,r-2.31*radius);
    const gap = Math.hypot(h,edge);
    if (gap >= 0.4*radius) return;
    const miss = Math.hypot(...add(eye,ahead,-Math.min(0,dot(eye,ahead))));
    const t = clamp(Math.min((miss/radius-1.04)/0.28,(0.4-gap/radius)/0.2),0,1);
    const slow = t*t*(3-2*t);
    camera.pace = mix(camera.pace,Math.min(camera.pace,1+1.55*gap/camera.speed),slow);
    camera.climb *= 1-slow;
    camera.descent *= 1-slow;
}

// Keep a point picked with the mouse fixed in the plane of the rings.
export function ringAxes(sun: Vec3) {
    const pole = saturnPole(sun);
    const z = unit(add(sun,pole,-dot(pole,sun)));
    const x: Vec3 = [pole[1]*z[2]-pole[2]*z[1],pole[2]*z[0]-pole[0]*z[2],pole[0]*z[1]-pole[1]*z[0]];
    return { pole, x, z };
}
const lightAt = (angle: number): Vec3 => [-Math.cos(angle),0,-Math.sin(angle)];

// Keep the low digits of the eye in the ring plane. In a close view
// one pixel can be smaller than the rounding of one planet radius.
export function ringEye(eye: Vec3, sun: Vec3, radius: number) {
    const { pole, x, z } = ringAxes(sun);
    const u = dot(eye,x)/radius, v = dot(eye,z)/radius;
    const a = Math.round(u*256)/256, b = Math.round(v*256)/256;
    return { origin: [a,b,u-a,v-b], height: dot(eye,pole)/radius };
}

export function ringAt(chart: Chart, u: number, v: number): [number, number] | null {
    if (chart.focus !== 6 || chart.travel < 1) return null;
    const { pole, x, z } = ringAxes(lightAt(chart.bodies[6]!.angle));
    const from = chart.entry.radial.map(c => c*chart.entry.radii) as Vec3;
    const ray = unit(add(add(chart.entry.gaze,chart.right,u*chart.width/chart.focal),chart.up,-v*chart.height/chart.focal));
    const slope = dot(ray,pole);
    if (Math.abs(slope) < 0.02) return null;
    const d = -dot(from,pole)/slope;
    if (d <= 0 || Math.hypot(...add(from,ray,clamp(-dot(from,ray),0,d))) < 1) return null;
    const hit = add(from,ray,d);
    const r = Math.hypot(...hit);
    if (r < 1.26 || r > 2.31 || (r > 1.94 && r < 2)) return null;
    return [dot(hit,x), dot(hit,z)];
}

export function positions(seconds: number) {
    const globes: Globe[] = paths.map(([radius, path, start, speed, spin], id) => {
        const angle = start + speed * seconds;
        const centre: Vec3 = [path * Math.cos(angle), 0, path * Math.sin(angle)];
        return { id, parent: id, radius, path, angle, spin: seconds * spin, centre };
    });
    companions(globes,seconds);
    return globes;
}

interface Pose {
    yaw: number; pitch: number; wide: number; centre: Vec3;
    lines: number; tilt: number;
}
const whole = (): Pose => ({ yaw: 0, pitch: 0.49, wide: 45, centre: [0,0,0], lines: 1, tilt: 0 });
const lens = 1.22;
const lowest = 0.008;

function distance(id: number, aspect: number): number {
    const rings = id === 6;
    const moons = id >= 4 && id <= 8;
    const span = Math.max(rings ? 5.2 : moons ? 4.35 : 3.32, (rings ? 8.6 : moons ? 6.4 : 2.85) / aspect);
    return Math.hypot(1, lens*span)-1;
}

/** Start with parallel rays to see the whole system. Bring the eye into
 * perspective on the way in, then lift the gaze towards the horizon. */
export class Orrery {
    focus: Body | null = null;
    feature: 'pole' | 'rings' | null = null;
    private anchor: [number, number] = [0,1.79];
    seconds = 0;
    rate = 1;
    private pose = whole();
    private from = whole();
    private travel = 1;
    private strength: number[] = names.map((_,i) => Number(i < 10));
    private start = this.strength;
    private yaw = 0;
    private pitch = 0;
    private zoom = 1;
    private goal = 1;
    private far = 3;
    private aspect = 16/9;
    private latitude = 0;
    private pace = 1;
    private startPace = 1;

    select(focus: Body | null, instant: boolean): void {
        this.start = this.strength;
        this.startPace = this.pace;
        this.focus = focus;
        this.feature = null;
        this.far = distance(focus ? names.indexOf(focus) : -1,this.aspect);
        this.from = this.pose;
        this.travel = instant ? 1 : 0;
        this.yaw = this.pitch = 0;
        this.zoom = this.goal = 1;
    }

    inspect(feature: 'pole' | 'rings', instant: boolean, hit?: [number, number]): void {
        this.select('saturn',instant);
        this.feature = feature;
        this.anchor = hit ?? [0,1.79];
        this.zoom = this.goal = (feature === 'pole' ? 0.94 : hit ? 0.32 : 0.0038)/this.far;
    }

    turn(x: number, y: number): void {
        this.yaw -= x;
        this.pitch = clamp(this.pitch + y, this.focus ? -1.54 - this.latitude : -0.36,
            this.focus ? 1.54 - this.latitude : 1.03);
    }

    zoomBy(factor: number): void {
        if (this.feature === 'rings') this.goal = clamp(this.goal*factor,0.00032/this.far,1.4/this.far);
        else this.goal = this.focus ? clamp(this.goal*factor, lowest/this.far, 2.6) : clamp(this.goal*factor,0.22,1.7);
    }

    get enter(): boolean {
        return !!this.focus && this.feature !== 'rings' && this.travel === 1 && this.goal*this.far < 0.011 && this.zoom*this.far < 0.015;
    }

    get close(): boolean { return !!this.feature || (!!this.focus && this.goal*this.far < 0.6); }
    approach(low: boolean, instant: boolean): void {
        if (this.feature) { this.select(this.focus,instant); return; }
        this.goal = low ? 0.016/this.far : 1;
        if (instant) this.zoom = this.goal;
    }

    step(seconds: number, width: number, height: number) {
        // Ease the whole clock near the surface. At the chart's rate a band
        // of cloud would cross the low view in a fraction of a second.
        const t = this.travel = Math.min(1, this.travel + seconds / 1.65);
        const rings = this.feature === 'rings';
        const smooth = t*t*(3-2*t);
        const f = rings ? 1-(1-smooth)**3 : smooth;
        const altitude = this.zoom*this.far;
        this.pace = mix(this.startPace,this.focus ? clamp(altitude*1.6,0.038,1) : 1,f);
        this.seconds += seconds * this.rate * this.pace;
        const bodies = positions(this.seconds);
        const focus = this.focus === null ? -1 : names.indexOf(this.focus);
        const body = bodies[focus];
        const to = whole();
        const aspect = this.aspect = width / height;
        this.zoom = Math.exp(mix(Math.log(this.zoom),Math.log(this.goal),1-Math.exp(-seconds*6)));
        if (Math.abs(this.zoom-this.goal) < 1e-5*this.goal) this.zoom = this.goal;
        to.wide = Math.max(45, 80 / aspect)*this.zoom;
        if (body) {
            to.centre = body.centre;
            to.lines = 0;
            this.far = distance(focus,aspect);
            const radii = 1 + Math.max(lowest,this.zoom*this.far);
            to.wide = body.radius*radii/lens;
            const longitude = Math.atan2(body.centre[2],body.centre[0]);
            to.yaw = focus === 0 ? 0 : -Math.PI/2 - longitude + 0.78;
            to.pitch = focus === 6 ? -0.035 : 0.16;
            // Keep the entire limb at normal viewing distance. As the disc
            // fills the frame, the top third of the picture opens onto space.
            const arc = Math.asin(1/radii);
            const high = clamp((arc-0.31)/0.82,0,1);
            const near = high*high*(3-2*high);
            to.tilt = Math.max(0,arc-0.31) + near*0.19;
            if (this.feature) {
                const { pole, x, z } = ringAxes(lightAt(body.angle));
                to.tilt = 0;
                if (rings) {
                    to.centre = add(add(body.centre,x,body.radius*this.anchor[0]),z,body.radius*this.anchor[1]);
                    to.wide = body.radius*this.zoom*this.far/lens;
                    to.yaw = -Math.PI/2 - body.angle + 1.10;
                    to.pitch = -0.215;
                } else {
                    to.yaw = Math.atan2(pole[0],pole[2]);
                    to.pitch = Math.asin(pole[1]);
                }
            }
        }
        this.latitude = to.pitch;
        to.yaw += this.yaw;
        to.pitch = clamp(to.pitch + this.pitch, -1.54, 1.54);
        const a = this.from;
        const length = Math.hypot(...a.centre.map((x, i) => x-to.centre[i]!));
        const between = 4*f*(1-f)*Math.min(1,length/14);
        this.pose = {
            yaw: a.yaw + delta(to.yaw - a.yaw)*f, pitch: mix(a.pitch,to.pitch,f),
            wide: mix(a.wide,to.wide,f) + 1.8*length*f*(1-f),
            centre: a.centre.map((x, i) => mix(x,to.centre[i]!,f)) as Vec3,
            lines: mix(a.lines,to.lines,f), tilt: mix(a.tilt,to.tilt,f),
        };
        const { yaw, pitch, centre, wide, lines, tilt } = this.pose;
        const c = Math.cos(yaw), s = Math.sin(yaw);
        const h = Math.cos(pitch-tilt), v = Math.sin(pitch-tilt);
        const right: Vec3 = [c,0,-s], up: Vec3 = [-s*v,h,-c*v], eye: Vec3 = [s*h,v,c*h];
        const radial: Vec3 = [s*Math.cos(pitch), Math.sin(pitch), c*Math.cos(pitch)];
        const plane = centre.map((x,i) => x + (radial[i]!-eye[i]!)*wide*lens) as Vec3;
        const scale = height / wide;
        const convergence = (1-lines)/(wide*lens);
        this.strength = bodies.map(b => {
            const visible = body ? b.parent === body.id || b.id === focus || b.id === body.parent : b.id < 10;
            return Math.max(b.id < 10 ? between : 0, mix(this.start[b.id]!,visible ? 1 : 0,f));
        });
        const projected = bodies.map(b => {
            const projected = project(b, plane, right, up, eye, scale, convergence, width, height);
            const { depth, offset } = projected;
            // If a satellite passes behind its parent, selecting it must still
            // take us there. Fade any intervening disc on the final approach.
            let strength = this.strength[b.id]!;
            if (projected.behind || (!body && this.travel === 1 && b.id >= 10)) strength = 0;
            if (body && b.id === body.parent && b.id !== focus && depth > 0) {
                const gap = Math.hypot(dot(offset,right),dot(offset,up))/b.radius;
                strength *= mix(1,clamp((gap-0.95)*2,0,1), f*(1-lines));
            }
            return { ...projected, strength };
        });
        // Keep the actual viewpoint when the map gives way to local terrain.
        const position = body ? add(add(centre,body.centre,-1),radial,wide*lens) : radial;
        const entry: Entry = {
            radial: body ? unit(position) : radial, right, fov: 2*Math.atan(0.5/lens), gaze: [-eye[0],-eye[1],-eye[2]],
            radii: body ? Math.hypot(...position)/body.radius : 1, seconds: this.seconds, rings,
        };
        return { right, up, eye, entry, centre: plane, scale, convergence, focal: lens*height,
            width, height, lines, bodies: projected, focus, seconds: this.seconds, travel: t };
    }
}

export type Chart = ReturnType<Orrery['step']>;

// The final chart and the first local frames must agree on every ray,
// including the limb of a planet whose centre is well outside the picture.
function project(b: Globe, plane: Vec3, right: Vec3, up: Vec3, eye: Vec3,
    scale: number, convergence: number, width: number, height: number) {
    const offset = b.centre.map((x,i) => x-plane[i]!) as Vec3;
    const depth = dot(offset,eye);
    const z = 1-convergence*depth;
    const k = Math.max(z,0.0001);
    const x = dot(offset,right)*scale/k, y = -dot(offset,up)*scale/k;
    const size = b.radius*scale/k;
    // Bound the near side of the projected disc too. A close limb or
    // ring can cross the eye plane even when the centre is off screen.
    const reach = b.radius*(b.id === 0 ? 5.2 : b.id === 6 ? 3.03 : 1.28);
    const near = z - convergence*reach;
    const extent = near <= 0 ? width+height : reach*(scale+convergence*Math.hypot(x,y))/near;
    const full = near <= 0 || extent > width+height;
    return { ...b, x: x+width/2, y: y+height/2, size, offset, depth, behind: z + convergence*reach < 0,
        bounds: full ? [width/2,height/2,width/2,height/2] : [x+width/2,y+height/2,extent,extent] };
}

/** Carry the chart with the real camera during the handover. Distances
 * change units at the selected globe. The projection stays perspective. */
export function follow(chart: Chart, view: View, radius: number, width: number, height: number): Chart {
    const body = chart.bodies[chart.focus]!;
    const ratio = body.radius / radius;
    const eye = view.ahead.map(v => -v) as Vec3;
    const convergence = 1 / (ratio * Math.hypot(...view.eye));
    const focal = height / (2 * Math.tan(view.fov / 2));
    const scale = focal * convergence;
    const centre = body.centre.map((x, i) => x + view.eye[i]! * ratio - eye[i]! / convergence) as Vec3;
    const { right, up } = view;
    const bodies = chart.bodies.map(b => ({
        ...project(b, centre, right, up, eye, scale, convergence, width, height), strength: b.strength,
    }));
    return { ...chart, width, height, right, up, eye, scale, centre, convergence, focal, bodies };
}
