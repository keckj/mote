/** WHY: freeze, revisit or run through a phenomenon without trapping
 * the camera. The same clock drives the slider and the particles. */
import { events, details, type EventName } from './world/phenomena.ts';
import type { Phenomena } from './gpu/phenomena.ts';
import { byId } from './panel.ts';
import './phenomena.css';

export class Playback {
    private readonly fx: Phenomena;
    private readonly root = byId('phenomena');
    private readonly slider = byId<HTMLInputElement>('moment');
    private readonly play = byId<HTMLButtonElement>('event-play');
    private readonly pick = byId<HTMLSelectElement>('event-name');
    private playing = false;

    constructor(fx: Phenomena, visit: (name: EventName) => void) {
        this.fx = fx;
        for (const name of events) this.pick.append(new Option(details(name).title,name));
        this.pick.onchange = () => { visit(this.pick.value as EventName); this.pick.blur(); };
        this.play.onclick = () => {
            if (fx.error && fx.name) { visit(fx.name); return; }
            if (this.seek()>=1) this.seek(0);
            this.playing = !this.playing;
        };
        byId('event-next').onclick = () => visit(events[(this.pick.selectedIndex+1)%events.length]!);
        byId('event-reset').onclick = () => visit(this.pick.value as EventName);
        byId('event-close').onclick = () => this.close();
        const clean = () => document.documentElement.toggleAttribute('data-clean');
        byId('event-clean').onclick = clean;
        this.root.onclick = e => { if (e.target instanceof HTMLButtonElement) e.target.blur(); };
        this.slider.oninput = () => this.seek(this.slider.valueAsNumber/1000);
        this.slider.onpointerup = () => this.slider.blur();
        this.root.onkeydown = e => {
            if (e.code.startsWith('Arrow') || ['Home','End','PageUp','PageDown'].includes(e.code)) e.stopPropagation();
        };
        window.addEventListener('keydown',e => {
            if (!fx.name || e.repeat || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open], [data-solar]')) return;
            if (e.code==='Backquote') clean();
            if (e.code==='Escape') {
                if (document.documentElement.hasAttribute('data-clean')) clean();
                else this.close();
            }
        });
    }

    open(name: EventName, play: boolean): void {
        if (document.pointerLockElement) document.exitPointerLock();
        this.pick.value = name;
        this.root.hidden = false;
        this.playing = play;
        this.step(0);
    }

    close(): void {
        this.root.hidden = true;
        this.playing = false;
        this.fx.close();
        document.documentElement.removeAttribute('data-clean');
    }

    seek(to?: number): number {
        if (!this.fx.name) return 0;
        const duration = details(this.fx.name).duration;
        if (to !== undefined && Number.isFinite(to)) {
            this.fx.time = duration*Math.min(1,Math.max(0,to));
            this.playing = false;
        }
        return this.fx.time/duration;
    }

    step(dt: number): void {
        const { fx } = this;
        if (!fx.name) return;
        const duration = details(fx.name).duration;
        if (this.playing && fx.ready && document.documentElement.dataset.ready && !document.hidden) {
            fx.time += dt;
            if (fx.time>=duration) {
                if (fx.name==='impact') { this.playing = false; fx.time = duration; }
                else fx.time %= duration;
            }
        }
        const label = fx.error ? 'Retry' : !fx.ready ? 'Loading…' : this.playing ? 'Pause' : fx.time>=duration ? 'Replay' : 'Play';
        if (this.play.textContent!==label) {
            this.play.textContent = label;
            this.play.title = fx.error;
            this.play.disabled = !fx.ready && !fx.error;
        }
        const position = Math.round(fx.time*1000/duration);
        if (this.slider.valueAsNumber!==position) this.slider.valueAsNumber = position;
    }
}
