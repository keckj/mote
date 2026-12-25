/** WHY: the pilot can choose the next destination and interrupt a journey
 * without ever opening the orbit map or giving up the camera controls. */
import { byId } from './panel.ts';
import { names, parentOf, moonsOf, title, type Body } from './world/solar.ts';

export class Pilot {
    private readonly bar = byId('pilot');
    private readonly from = byId('from-world');
    private readonly select = byId('to-world') as HTMLSelectElement;
    private readonly command = byId('depart');
    private last?: Body;
    private quiet = false;
    private picked = false;
    private routing = false;

    constructor(fly: (target: Body) => void, stop: () => void) {
        for (const body of names.slice(0,9)) {
            const group = document.createElement('optgroup');
            group.label = title(body);
            for (const item of [body,...moonsOf(body)]) group.append(new Option(title(item),item));
            this.select.append(group);
        }
        this.select.onchange = () => { this.picked = true; this.select.blur(); };
        this.command.onclick = () => {
            this.command.blur();
            if (this.routing) stop();
            else fly(this.select.value as Body);
        };
        window.addEventListener('keydown', e => {
            if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || document.documentElement.hasAttribute('data-solar')) return;
            if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLButtonElement) return;
            if (e.code === 'KeyH') this.quiet = !this.quiet;
            if (e.code === 'Escape' && this.routing) stop();
            if (e.code === 'BracketLeft' || e.code === 'BracketRight') {
                const n = this.select.options.length;
                this.select.selectedIndex = (this.select.selectedIndex+n+(e.code === 'BracketLeft' ? -1 : 1))%n;
                this.quiet = false;
                this.picked = true;
            }
            if (e.code === 'Enter' && !this.bar.hidden) { e.preventDefault(); this.command.click(); }
        });
    }

    update(here: Body, target: Body | null, high: number, landing: boolean): void {
        if (here !== this.last) {
            this.last = here;
            this.from.textContent = title(here);
            if (!target && !this.picked) {
                this.select.value = here === 'earth' ? 'jupiter' : here === 'jupiter' ? 'europa'
                    : moonsOf(here)[0] ?? (parentOf(here) === here ? 'earth' : parentOf(here));
            }
        }
        if (!!target !== this.routing || (target && this.select.value !== target)) {
            this.routing = !!target;
            this.select.disabled = this.routing;
            this.command.textContent = target ? 'Take over' : 'Fly ↵';
            if (target) { this.select.value = target; this.picked = false; }
            else this.last = undefined;
        }
        const hide = this.quiet || landing || (!this.picked && !target && here === 'earth' && high < 40000);
        if (this.bar.hidden !== hide) this.bar.hidden = hide;
    }
}
