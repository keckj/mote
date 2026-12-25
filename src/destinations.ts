/** WHY: find any world without cycling through the whole system, including
 * when the game has captured the mouse. Keep typing out of the flight controls. */
import { byId } from './panel.ts';
import { primary, moonsOf, title, type Body } from './world/solar.ts';
import { isLandmark, landmarks, sites, type Landmark } from './world/sites.ts';
import { animals, animalViews, type AnimalView } from './world/valley.ts';
import { events, isEvent, phenomena, type EventName } from './world/phenomena.ts';
import './destinations.css';

type Route = EventName | Body | 'terraform' | 'solar' | Landmark | AnimalView;
const simplify = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim();

export class Destinations {
    private readonly dialog = byId<HTMLDialogElement>('destinations');
    private readonly search = byId<HTMLInputElement>('find-world');
    private readonly buttons = new Map<Route, HTMLButtonElement>();
    private readonly show: () => void;
    private selected?: HTMLButtonElement;

    constructor(show: () => void, pick: (name: Route) => void) {
        this.show = show;
        const { dialog, search } = this;
        const register = (name: Route, button: HTMLButtonElement) => {
            button.onclick = () => { dialog.close(); pick(name); };
            this.buttons.set(name,button);
        };
        register('solar',byId('solar-overview'));
        for (const host of primary) {
            const row = document.createElement('div');
            row.dataset.host = host;
            for (const name of [host, ...moonsOf(host)]) {
                const button = document.createElement('button');
                button.textContent = title(name);
                register(name,button);
                row.append(button);
            }
            byId('routes').append(row);
        }
        const trips = (title: string, names: (EventName | Landmark | AnimalView | 'terraform')[]) => {
            const group = document.createElement('section');
            const heading = document.createElement('h3');
            heading.textContent = title;
            group.append(heading);
            for (const name of names) {
                const button = document.createElement('button');
                const [label,words] = name === 'terraform' ? ['Terraform Mars','terraformation terraformage climat rives']
                    : isLandmark(name) ? [sites[name].label,sites[name].words]
                    : isEvent(name) ? [phenomena[name].title,phenomena[name].words] : animals[name];
                button.textContent = label;
                button.dataset.search = simplify([name,label,words].join(' '));
                register(name,button);
                group.append(button);
            }
            byId('excursions').append(group);
        };
        trips('Wildlife on Earth',animalViews);
        trips('Regions',['terraform',...landmarks]);
        trips('Phenomena',events);
        byId('leave-routes').onclick = () => dialog.close();
        dialog.onclick = event => {
            if (event.target !== dialog) return;
            const r = dialog.getBoundingClientRect();
            if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
        };
        search.oninput = () => this.filter();
        window.addEventListener('keydown', e => {
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.code === 'Tab' && !e.shiftKey) {
                e.preventDefault();
                e.stopImmediatePropagation();
                if (!e.repeat) this.toggle();
                return;
            }
            if (!dialog.open) return;
            e.stopImmediatePropagation();
            if (e.code === 'Escape') dialog.close();
            else if (e.code === 'Enter' && e.target === search) this.selected?.click();
            else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
                const list = [...this.buttons.values()].filter(button => !button.hidden);
                const i = this.selected ? list.indexOf(this.selected) : 0;
                this.select(list[(i + (e.code === 'ArrowDown' ? 1 : -1) + list.length) % list.length]);
            } else return;
            e.preventDefault();
        }, true);
    }

    toggle(): void {
        if (this.dialog.open) this.dialog.close();
        else this.show();
    }

    open(onMap: boolean, current: Route): void {
        if (document.pointerLockElement) document.exitPointerLock();
        byId('route-title').textContent = onMap ? 'View on map' : 'Destinations';
        for (const [name, button] of this.buttons) button.classList.toggle('here', name === current);
        this.search.value = '';
        this.dialog.showModal();
        this.filter();
        this.search.focus();
    }

    private filter(): void {
        const part = simplify(this.search.value);
        let first: HTMLButtonElement | undefined;
        for (const [name, button] of this.buttons) {
            button.hidden = name === 'solar'
                ? !['solar system','systeme solaire','orbit map'].some(label => label.includes(part))
                : !(button.dataset.search ?? name).includes(part);
            if (!button.hidden) first ??= button;
            if (name === part) first = button;
        }
        byId('no-route').hidden = !!first;
        this.select(first);
    }

    private select(button?: HTMLButtonElement): void {
        this.selected?.removeAttribute('aria-current');
        this.selected = button;
        button?.setAttribute('aria-current', 'true');
        button?.scrollIntoView({ block: 'nearest' });
    }
}
