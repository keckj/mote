/** WHY: at this scale a flight key can cross the whole subject in a
 * single frame. Give the lens its own mouse controls until take-off. */
import type { Camera } from './camera.ts';
import { byId } from './panel.ts';
import { insects, species, type Specimen, type Macro } from './world/insects.ts';
import type { Bloom } from './world/pollen.ts';
import './magnifier.css';

export class Magnifier {
    private readonly bar = byId('macro');
    private readonly ruler = byId('scale');
    private readonly view = byId<HTMLCanvasElement>('view');
    private lens: Macro | null = null;
    private previous = 0;

    private readonly phase = byId<HTMLInputElement>('bloom-phase');
    private readonly loop = byId('bloom-loop');
    private readonly slow = byId('bloom-slow');
    private readonly bloom: Bloom;

    constructor(leave: () => void, visit: (name: Specimen) => void, bloom: Bloom, wind: () => number, running: () => boolean) {
        this.bloom = bloom;
        const { view } = this;
        const switchTo = (step: number): void => {
            if (!this.lens || this.lens.name==='bloom') return;
            const i = species.indexOf(this.lens.name);
            visit(species[(i+step+species.length)%species.length]!);
        };
        byId('macro-prev').onclick = () => switchTo(-1);
        byId('macro-next').onclick = () => switchTo(1);
        byId('macro-shell').onclick = () => this.lens?.shell();
        byId('macro-eye').onclick = () => this.lens?.eye();
        byId('macro-body').onclick = () => this.lens?.body();
        byId('macro-exit').onclick = leave;
        byId('macro-pollen').onclick = () => visit('bloom');
        byId('bloom-flower').onclick = () => bloom.set(wind(),0,running());
        byId('bloom-fly').onclick = () => bloom.set(wind(),1,running());
        this.phase.oninput = () => bloom.set(wind(),this.phase.valueAsNumber/1000);
        this.phase.onkeydown = e => {
            if (e.key.startsWith('Arrow') || ['Home','End','PageUp','PageDown'].includes(e.key)) e.stopPropagation();
        };
        this.slow.onclick = () => bloom.speed(wind());
        this.loop.onclick = () => bloom.set(wind(),bloom.looping ? bloom.at(wind()) : -1);
        view.addEventListener('wheel', e => {
            if (!this.lens) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            this.lens.wheel(Math.max(-0.45,Math.min(0.45,e.deltaY*(e.deltaMode ? 0.06 : 0.002))));
        }, { capture: true, passive: false });
        view.addEventListener('pointerdown', e => {
            if (this.lens && e.isTrusted) view.setPointerCapture(e.pointerId);
        });
        view.addEventListener('pointermove', e => {
            if (!this.lens || !(e.buttons&3)) return;
            e.stopImmediatePropagation();
            this.lens.drag(e.movementX/view.clientHeight,e.movementY/view.clientHeight,!!(e.buttons&2) || e.shiftKey);
        },true);
        view.addEventListener('contextmenu', e => { if (this.lens) e.preventDefault(); });
        view.addEventListener('click', e => { if (this.lens) e.stopImmediatePropagation(); },true);
        view.addEventListener('dblclick', () => this.lens?.body());
    }

    get active(): boolean { return !!this.lens; }

    set(lens: Macro | null): void {
        this.lens = lens;
        this.previous = 0;
        this.bar.hidden = !lens;
        if (!lens) return;
        if (document.pointerLockElement) document.exitPointerLock();
        byId('macro-shell').textContent = lens.name==='firefly' ? 'Glow' : 'Shell';
        byId('macro-pollen').hidden = lens.name!=='firefly';
        byId('bloom-controls').hidden = lens.name!=='bloom';
        this.bar.classList.toggle('bloom',lens.name==='bloom');
        byId('specimen').textContent = lens.name==='bloom' ? 'Pollen flight' : insects[lens.name][0]!;
    }

    pollenMissing(): void {
        if (this.lens?.name==='bloom') byId('specimen').textContent = 'Pollen unavailable';
    }

    follow(camera: Camera, wind: number, dt: number): void {
        if (!this.lens) return;
        const h = Math.max(1,this.view.clientHeight);
        this.lens.follow(camera,wind,this.view.clientWidth/h,dt);
        if (this.lens.name==='bloom') {
            const value = Math.round(1000*this.bloom.at(wind));
            if (value!==this.phase.valueAsNumber) this.phase.valueAsNumber = value;
            if (this.loop.ariaPressed!==String(this.bloom.looping)) this.loop.ariaPressed = String(this.bloom.looping);
            if (this.slow.ariaPressed!==String(this.bloom.slow)) this.slow.ariaPressed = String(this.bloom.slow);
        }
        // Keep the ruler between about 40 and 100 CSS pixels at the focus.
        const mm = this.lens.span/h;
        if (mm === this.previous) return;
        this.previous = mm;
        const unit = 10**Math.floor(Math.log10(100*mm));
        const width = unit*(100*mm>=5*unit ? 5 : 100*mm>=2*unit ? 2 : 1);
        this.ruler.style.width = width/mm+'px';
        this.ruler.textContent = width >= 1 ? width+' mm' : Math.round(1000*width)+' µm';
    }
}
