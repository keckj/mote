/** WHY: scrubbing or playing the thaw has to set exactly the same world,
 * including after visiting another planet. Keep one date for the session. */
import type { Renderer } from './gpu/frame.ts';
import { byId } from './panel.ts';
import './terraform.css';

export class Terraform {
    private readonly renderer: Renderer;
    private readonly bar = byId('terraform');
    private readonly open = byId('terraform-open');
    private readonly hint = byId('terra-hint');
    private readonly date = byId<HTMLInputElement>('terra-date');
    private readonly play = byId<HTMLButtonElement>('terra-play');
    private readonly orbit = byId('terra-orbit');
    private readonly shore = byId('terra-shore');
    private readonly label = byId('terra-state');
    private readonly stages = this.bar.querySelectorAll<HTMLButtonElement>('button[data-stage]');
    private playing = false;
    private failed = false;
    private requested = 0;
    private last = '';

    constructor(renderer: Renderer, orbit: () => void, land: () => void) {
        this.renderer = renderer;
        this.open.onclick = () => this.show(false);
        byId('terra-close').onclick = () => this.close();
        this.orbit.onclick = orbit;
        this.shore.onclick = land;
        this.play.onclick = () => {
            if (this.failed) { this.show(false); return; }
            if (this.requested >= 1) this.seek(0);
            this.playing = !this.playing;
            this.refresh();
        };
        for (const stage of this.stages) stage.onclick = () => this.set(Number(stage.dataset.stage));
        this.date.oninput = () => this.set(this.date.valueAsNumber/1000);
        this.date.onkeydown = e => {
            if (e.code.startsWith('Arrow') || ['Home','End','PageUp','PageDown'].includes(e.code)) e.stopPropagation();
        };
        this.date.onpointerup = () => this.date.blur();
        this.bar.onclick = e => { if (e.target instanceof HTMLButtonElement) e.target.blur(); };
    }

    get active(): boolean { return !this.bar.hidden; }

    private load(): void {
        const { thaw } = this.renderer;
        if (thaw.ready) return;
        this.failed = false;
        void thaw.load().then(() => this.seek(this.requested)).catch(() => {
            this.failed = true;
            this.playing = false;
            this.refresh();
        });
    }

    show(auto: boolean): void {
        if (document.pointerLockElement) document.exitPointerLock();
        this.bar.hidden = false;
        this.playing = auto && this.requested === 0;
        this.load();
        this.refresh();
    }

    close(): void {
        this.bar.hidden = true;
        this.playing = false;
    }

    set(value?: number): number {
        if (value !== undefined && Number.isFinite(value)) {
            this.playing = false;
            this.load();
            this.seek(Math.min(1,Math.max(0,value)));
        }
        return this.requested;
    }

    private seek(value: number): void {
        this.requested = value;
        const { look, thaw, upscaler } = this.renderer;
        if (thaw.ready) {
            if (Math.abs(value-look.terraform)>0.025) upscaler.forget();
            look.terraform = value;
        }
        if (value >= 1) this.playing = false;
        this.refresh();
    }

    private refresh(): void {
        const ready = this.renderer.thaw.ready;
        const x = this.requested;
        const percent = x >= 1 ? 100 : Math.min(99,Math.round(x*100));
        const position = Math.round(x*1000);
        if (this.date.valueAsNumber !== position) this.date.valueAsNumber = position;
        const phase = x<0.025 ? 'Red Mars' : x<0.27 ? 'Polar thaw' : x<0.55 ? 'Filling lakes'
            : x<0.7 ? 'Seeding' : x<1 ? 'First growth' : 'Living Mars';
        const caption = ready ? phase+' · '+percent+'%' : this.failed ? 'Survey unavailable' : 'Reading basins…';
        const action = this.failed ? 'Retry' : this.playing ? 'Pause' : x>=1 ? 'Replay' : 'Play';
        const key = this.playing ? caption+action : caption+action+x;
        if (key === this.last) return;
        this.last = key;
        this.label.textContent = caption;
        this.date.setAttribute('aria-valuetext',caption);
        this.date.disabled = !ready;
        this.play.textContent = action;
        this.play.disabled = !ready && !this.failed;
        for (const stage of this.stages) {
            stage.disabled = !ready;
            stage.ariaPressed = String(!this.playing && x === Number(stage.dataset.stage));
        }
    }

    step(mars: boolean, space: boolean, dt: number): void {
        if (!mars && !this.bar.hidden) this.close();
        if (!this.bar.hidden) {
            const hint = space ? 'Drag to rotate' : 'Drag to look';
            if (this.orbit.ariaPressed !== String(space)) {
                this.hint.textContent = hint;
                this.orbit.ariaPressed = String(space);
                this.shore.ariaPressed = String(!space);
            }
        }
        if (this.open.hidden !== !mars) this.open.hidden = !mars;
        if (this.playing && this.renderer.thaw.ready && document.documentElement.dataset.ready && !document.hidden) {
            this.seek(Math.min(1,this.requested+Math.min(dt,0.1)/24));
        }
    }
}
