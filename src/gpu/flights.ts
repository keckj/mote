/** WHY: the points were paired once, before the game runs. Keep the much larger second flight off the wire and the
 * card until someone asks for it. A switch changes both the paths and the moving lights together. */
import type { Gpu } from './device.ts';
import { structLayout } from './layout.ts';
import { shaderText } from './programs.ts';

const FLIGHT = new URL('../world/flight.bin', import.meta.url);
const SHOAL = new URL('../world/shoal.bin', import.meta.url);
const LIGHTS = 8192;
const MANY = 262144;

interface School { paths: GPUBuffer; swarm: GPUBuffer; count: number }

export class Flights {
    private readonly gpu: Gpu;
    private small!: School;
    private large?: Promise<School>;
    private wanted = false;
    current!: School;

    constructor(gpu: Gpu) { this.gpu = gpu; }

    private async fetch(url: URL, count: number): Promise<School> {
        const response = await fetch(url);
        const data = await response.arrayBuffer();
        if (!response.ok || data.byteLength !== count * structLayout(shaderText('flock'), 'Flight').size) {
            throw new Error('The flight paths could not be read.');
        }
        const { device } = this.gpu;
        const { STORAGE, COPY_DST, COPY_SRC } = GPUBufferUsage;
        const paths = device.createBuffer({ label: 'flight', size: data.byteLength, usage: STORAGE | COPY_DST });
        device.queue.writeBuffer(paths, 0, data);
        const size = count * structLayout(shaderText('flock'), 'Mote').size;
        const swarm = device.createBuffer({ label: 'swarm', size, usage: STORAGE | COPY_SRC });
        return { count, paths, swarm };
    }

    async load(): Promise<void> {
        this.current = this.small = await this.fetch(FLIGHT, LIGHTS);
    }

    get dense(): boolean { return this.current !== this.small; }

    async select(on: boolean): Promise<void> {
        this.wanted = on;
        if (!on) { this.current = this.small; return; }
        try {
            const school = await (this.large ??= this.fetch(SHOAL, MANY));
            if (this.wanted) this.current = school;
        } catch (error) {
            this.large = undefined;
            throw error;
        }
    }
}
