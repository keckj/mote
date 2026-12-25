/** WHY: a hand on the map should never steer the walker underneath it.
 * The labels use the very same projection as the splats they point to. */
import { byId } from './panel.ts';
import type { View } from './camera.ts';
import { follow, canLand, names, parentOf, moonsOf, Orrery, ringAt, title, type Body, type Entry, type Chart } from './world/solar.ts';
import type { makeSky } from './gpu/solar.ts';
import type { Look } from './gpu/frame.ts';
import './solar.css';

const kinds = ['Star', 'Rocky planet', 'Rocky planet', 'Home planet', 'Rocky planet', 'Gas giant', 'Gas giant',
    'Ice giant', 'Ice giant', 'Natural satellite'];

export class Solar {
    private readonly root = byId('solar');
    private readonly nav = this.root.querySelector('nav')!;
    private readonly renderer: Awaited<ReturnType<typeof makeSky>>;
    private readonly reduced: boolean;
    private readonly launch: (map: Chart) => void;
    private readonly continueIn: () => void;
    private readonly buttons: HTMLButtonElement[];
    private readonly labels: HTMLButtonElement[];
    private chart?: Chart;
    private pending = false;
    private handover: { map: Chart; elapsed: number } | null = null;
    private readonly held = new Set<string>();
    readonly system = new Orrery();

    constructor(draw: Awaited<ReturnType<typeof makeSky>>, reduced: boolean, fly: (body: Body, entry: Entry) => void) {
        this.renderer = draw;
        this.reduced = reduced;
        const { root, system } = this;
        if (reduced) system.rate = 0;
        const button = (parent: HTMLElement, body: Body): HTMLButtonElement => {
            const b = document.createElement('button');
            b.textContent = title(body);
            b.onclick = e => {
                if (e.detail > 0) b.blur();
                this.open(body);
            };
            parent.append(b);
            return b;
        };
        this.buttons = names.slice(0,10).map(name => button(this.nav, name));
        for (const name of names.slice(3)) {
            const b = button(byId('companions'),name);
            b.dataset.body = name;
        }
        this.labels = names.map(name => button(byId('labels'), name));
        this.continueIn = () => {
            if (!system.focus) return;
            // Finish a turn to a newly selected world before using its
            // camera. The last displayed frame still belongs to the old one.
            this.pending = true;
        };
        byId('journey').onclick = this.continueIn;
        this.launch = map => {
            this.close();
            if (!reduced) this.handover = { map, elapsed: 0 };
            fly(names[map.focus]!, map.entry);
        };
        const pause = (): void => { this.rate(system.rate ? 0 : 1); };
        const back = (): void => {
            if (!system.focus) { this.close(); return; }
            if (system.feature) { this.open(system.focus); return; }
            const parent = parentOf(system.focus);
            this.open(parent === system.focus ? null : parent);
        };
        byId('approach').onclick = () => system.approach(!system.close,reduced);
        for (const id of ['rings','pole'] as const) {
            byId(id).onclick = () => system.inspect(id,reduced);
        }
        window.addEventListener('keyup', e => this.held.delete(e.code));
        window.addEventListener('blur', () => this.held.clear());
        byId('land').onclick = this.continueIn;
        byId('back-orbit').onclick = back;
        byId('pause-orbits').onclick = pause;
        window.addEventListener('keydown', e => {
            if (!this.active || e.ctrlKey || e.metaKey || e.altKey || e.code === 'Tab') return;
            if (/^(Digit[0-9]|Minus|Key[RZ])$/.test(e.code)) {
                if (!e.repeat) this.close();
                return;
            }
            e.stopImmediatePropagation();
            if ((e.code === 'Enter' || e.code === 'Space') && e.target instanceof HTMLButtonElement
                && root.contains(e.target) && e.target.matches(':focus-visible')) return;
            e.preventDefault();
            if (e.repeat) return;
            switch (e.code) {
                case 'Escape': back(); break;
                case 'Equal': this.close(); break;
                case 'KeyH': root.classList.toggle('quiet'); break;
                case 'Space': pause(); break;
                case 'Enter': this.continueIn(); break;
                case 'KeyW': case 'KeyS': case 'ArrowUp': case 'ArrowDown':
                    this.held.add(e.code); break;
                case 'ArrowLeft':
                case 'ArrowRight': {
                    const d = e.code === 'ArrowLeft' ? -1 : 1;
                    const family = system.focus && system.focus !== 'moon' && parentOf(system.focus) !== system.focus
                        ? moonsOf(parentOf(system.focus)) : names.slice(0,10);
                    const i = system.focus ? family.indexOf(system.focus) : (d > 0 ? -1 : 0);
                    this.open(family[(i+d+family.length)%family.length]!);
                    break;
                }
            }
        }, true);

        let drag: { x: number; y: number; moved: boolean } | null = null;
        root.oncontextmenu = e => e.preventDefault();
        root.onpointerdown = e => {
            if (e.target !== root && e.target !== byId('labels')) return;
            if (e.isTrusted) root.setPointerCapture(e.pointerId);
            drag = { x: e.clientX, y: e.clientY, moved: false };
        };
        root.onpointermove = e => {
            if (!drag) return;
            const x = e.clientX - drag.x, y = e.clientY - drag.y;
            if (!drag.moved && Math.hypot(x,y) < 4) return;
            // Grab the visible surface. At low altitude the same motion
            // across the window spans a much smaller arc on the globe.
            const chart = this.chart;
            const gain = system.feature === 'rings' ? 0.004 : chart && chart.focus >= 0
                ? Math.min(0.012, Math.max(0.00015, (chart.entry.radii - 1) * chart.height / (chart.focal * root.clientHeight)))
                : 0.006;
            system.turn(x * gain, y * gain);
            drag = { x: e.clientX, y: e.clientY, moved: true };
        };
        root.onlostpointercapture = () => { drag = null; };
        root.onpointerup = e => {
            if (drag && !drag.moved && this.chart) {
                const ratio = this.chart.width / root.clientWidth;
                const hits = this.chart.bodies.filter(b => b.strength > 0.62 && b.id !== this.chart!.focus &&
                    Math.hypot(e.clientX*ratio-b.x,e.clientY*ratio-b.y) < Math.max(12*ratio,b.size*(b.id === 6 ? 1.9 : 1.12)));
                if (hits.length) this.open(names[hits.sort((a,b) => b.depth-a.depth)[0]!.id]!);
            }
            drag = null;
        };
        root.addEventListener('wheel', e => {
            e.preventDefault();
            if (e.deltaY < 0 && system.focus === 'saturn' && !system.feature && this.chart) {
                const hit = ringAt(this.chart,e.clientX/root.clientWidth-0.5,e.clientY/root.clientHeight-0.5);
                if (hit) { system.inspect('rings',reduced,hit); return; }
            }
            system.zoomBy(Math.exp(Math.min(0.42,Math.max(-0.42,e.deltaY*0.003))));
        }, { passive: false });
    }

    get active(): boolean { return !this.root.hidden; }

    releaseKeys(): void { this.held.clear(); }

    rate(n?: number): number {
        if (n !== undefined && n >= 0 && n <= 20) this.system.rate = n;
        byId('pause-orbits').textContent = this.system.rate ? 'Pause' : 'Play';
        return this.system.rate;
    }

    /** Both pictures move with the eye. Give the first bricks time to
     * arrive under the map, then reveal them without a cut to black. */
    blend(dt: number, view: View, here: Body, radius: number, canvas: HTMLCanvasElement, look: Look, target: GPUTextureView): void {
        const flight = this.handover;
        if (!flight) return;
        flight.elapsed += dt;
        const t = names[flight.map.focus] === here ? Math.min(1, Math.max(0, (flight.elapsed - 0.18) / 0.92)) : 1;
        const map = follow(flight.map, view, radius, canvas.width, canvas.height);
        this.renderer(map, look, target, 1 - t*t*(3 - 2*t));
        if (t >= 1) this.handover = null;
    }

    close(): void {
        this.pending = false;
        this.held.clear();
        this.root.hidden = true;
        delete document.documentElement.dataset.solar;
    }

    open(name: Body | null, instant = false): void {
        this.pending = false;
        this.handover = null;
        this.system.select(name, instant || this.reduced || !this.active);
        if (document.pointerLockElement) document.exitPointerLock();
        document.documentElement.dataset.solar = '';
        this.root.hidden = false;
        this.root.classList.remove('quiet');
        this.rate();
        const host = name && parentOf(name);
        const companions = byId('companions');
        companions.hidden = !host || moonsOf(host).length === 0;
        for (const button of companions.querySelectorAll('button')) {
            const body = button.dataset.body as Body;
            button.hidden = parentOf(body) !== host || body === name;
        }
        byId('kind').textContent = name && host
            ? host === name ? kinds[names.indexOf(name)]! : 'Moon of ' + title(host)
            : 'mote.gs  /  orbit map';
        byId('destination').textContent = name ? title(name) : 'Solar system';
        byId('land').hidden = !name || !canLand(name);
        byId('land').textContent = name ? 'Land on ' + title(name) + '  ↵' : '';
        byId('approach').hidden = !name;
        byId('terra-map').hidden = name !== 'mars';
        byId('rings').hidden = byId('pole').hidden = name !== 'saturn';
        byId('journey').hidden = !name;
        byId('back-orbit').textContent = name && host ? host === name ? 'Overview' : 'Back to ' + title(host) : 'Resume game';
        this.buttons.forEach((b, i) => {
            if (name === names[i]) b.setAttribute('aria-current','true');
            else b.removeAttribute('aria-current');
        });
        byId('labels').hidden = true;
    }

    frame(dt: number, canvas: HTMLCanvasElement, look: Look, target: GPUTextureView): void {
        const held = (a: string,b: string) => Number(this.held.has(a) || this.held.has(b));
        const direction = held('ArrowDown','KeyS') - held('ArrowUp','KeyW');
        if (direction) this.system.zoomBy(Math.exp(direction*dt*2.7));
        const c = this.chart = this.system.step(dt,canvas.width,canvas.height);
        this.renderer(c, look, target);
        const text = this.system.close ? 'Pull back' : 'Fly low';
        if (byId('approach').textContent !== text) byId('approach').textContent = text;
        if (this.system.focus === 'saturn') {
            for (const id of ['rings','pole'] as const) {
                const button = byId(id);
                if (button.hasAttribute('aria-current') !== (this.system.feature === id)) {
                    if (this.system.feature === id) button.setAttribute('aria-current','true');
                    else button.removeAttribute('aria-current');
                }
            }
            const back = this.system.feature ? 'Back to Saturn' : 'Overview';
            if (byId('back-orbit').textContent !== back) byId('back-orbit').textContent = back;
        }
        if (this.system.enter) this.continueIn();
        if (this.pending && c.travel === 1) { this.launch(c); return; }
        const show = c.travel > 0.94 && !this.system.close;
        byId('labels').hidden = !show;
        if (!show) return;
        const ratio = canvas.width / this.root.clientWidth;
        const drawn: [number, number][] = [];
        for (const b of c.bodies) {
            const label = this.labels[b.id]!;
            const x = b.x / ratio;
            // Small satellites have their own buttons. Try the other side of a
            // disc before dropping its label during a conjunction.
            const y = [(b.y+b.size)/ratio+5, (b.y-b.size)/ratio-28].find(v =>
                v >= 72 && v <= innerHeight-128 &&
                !drawn.some(([a,b]) => Math.abs(a-x) < 78 && Math.abs(b-v) < 24) &&
                !c.bodies.some(p => p.id !== b.id && p.strength > 0.6 && Math.hypot(p.x/ratio-x,p.y/ratio-v-10) < p.size/ratio + 11));
            const candidate = c.focus < 0 ? b.id < 9 : b.parent === c.focus && b.id !== c.focus;
            label.hidden = !candidate || b.strength < 0.85 || x < 42 || x > innerWidth-42 || y === undefined;
            if (!label.hidden && y !== undefined) {
                label.style.transform = 'translate(' + x + 'px,' + y + 'px)';
                drawn.push([x,y]);
            }
        }
    }
}
