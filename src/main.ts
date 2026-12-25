/**
 * WHY: the page. It opens the card, builds the scene, and runs the loop, behind a start-up screen until the first
 * ground is in (loading.ts). `window.mote` holds the levers: every constant that shapes the look can be changed there
 * while the picture runs.
 *
 * Address options: ?fly=europa, ?solar, ?solar=europa, ?io, ?saturn, ?terraform, ?mars, ?mercury, ?venus, ?moon (walk on the moon), ?dive (fly through the lights), ?shoal (262,144 lights), ?lake, ?pond, ?bear, ?fish, ?swim, ?ant, ?beetle, ?ladybird, ?firefly, ?bloom, ?butterflies, ?river, ?falls, ?grove, ?snow, ?mushrooms, ?bark, ?torrents, ?night (start at dusk), ?scene=marbles (step 1), ?splats=20 (millions, marbles only), ?height=1440 (lines drawn
 * inside; the upscaler makes up the window's own, or with smoothing off a stretch; without it every pixel of the window is
 * drawn), ?room=2 (times 1.9 GB the ground may use: 2 unless asked, at most about 2.6 where a buffer stops at 2 GB).
 */
import { Magnifier } from './magnifier.ts';
import { Playback } from './phenomena.ts';
import { events, isEvent, details, type EventName } from './world/phenomena.ts';
import { crossRings, shot, watchCinder } from './world/shots.ts';
import { Terraform } from './terraform.ts';
import { Pilot } from './pilot.ts';
import { bearing, isLandmark, landmarks, sites, type Landmark } from './world/sites.ts';
import { Destinations } from './destinations.ts';
import { plus, times, dot, unit, cross, Voyage, Descent, type Destination } from './world/voyage.ts';
import { Solar } from './solar.ts';
import { makeSky } from './gpu/solar.ts';
import { names, rocks, ringCruise, title, canLand, parentOf, type Body, type Entry, type Rock } from './world/solar.ts';
import { Camera, type Vec3 } from './camera.ts';
import { NoGpu, openGpu, type Gpu } from './gpu/device.ts';
import { Renderer } from './gpu/frame.ts';
import { Governor } from './gpu/governor.ts';
import { Loading } from './loading.ts';
import { byId, Panel, showTrouble, type Control, type Slide } from './panel.ts';
import { buildMarbles, marbleField, type Marbles } from './scene/marbles.ts';
import { Swim, pool } from './world/school.ts';
import { Crossing } from './world/crossing.ts';
import { HOME as PLACE, STOPS, PLACES, type Stop, inMeadow, visit } from './world/valley.ts';
import { Transfer, approach, centreOfMoon } from './world/moon.ts';
import { Day, sunHeight } from './world/day.ts';
import { MOST_FAMILIES, RADIUS, ROOM_SHARE, buildGround, largestRoom, roomOf, type Ground } from './world/ground.ts';
import { Steady } from './steady.ts';
import { Walker } from './world/walker.ts';

// The engine's code has been read and runs: from here on it says itself what went wrong (index.html).
document.documentElement.dataset.running = 'true';

const options = new URLSearchParams(location.search);
const number = (name: string, fallback: number): number => {
    const value = Number(options.get(name) ?? fallback);
    return Number.isFinite(value) && value > 0 ? value : fallback;
};
const millions = (n: number): string => `${(n / 1e6).toFixed(2)} M`;
const count = (n: number): string => n.toLocaleString('en-GB');

/** What a scene adds to the page. */
interface Stage {
    readonly solar?: Solar;
    readonly controls: readonly Control[];
    readonly slides?: readonly Slide[];
    readonly levers: Readonly<Record<string, unknown>>;
    home(): void;
    /** How much of the first ground is in, 0 to 1, a few frames late. 1: the start-up screen may go. */
    settled(): number;
    /** Before each frame. */
    step(seconds: number, gap: number): void;
    rows(panel: Panel): void;
}

async function marbles(gpu: Gpu, renderer: Renderer, camera: Camera): Promise<Stage> {
    let scene: Marbles | null = null;
    const home = (): void => {
        const away = scene!.extent;
        camera.look([away * 0.18, away * 0.34, -away * 1.06], [0, 0.6, away * 0.04]);
    };
    const build = async (wanted: number): Promise<string> => {
        const next = await buildMarbles(gpu, marbleField(wanted * 1e6));
        await renderer.setScene(next);
        scene?.destroy();
        scene = next;
        home();
        return `${(next.splatCount / 1e6).toFixed(1)} million splats in ${next.spheres.length} marbles`;
    };
    await build(number('splats', 10.5));
    return {
        controls: [], levers: { splats: build }, home, step: () => undefined, settled: () => 1,
        rows: (panel) => {
            panel.row('Splats in scene', millions(scene!.splatCount), true);
            panel.row('Splats drawn', millions(renderer.drawn.splats));
            panel.row('Pages drawn', `${count(renderer.drawn.pages)} of ${count(scene!.pageCount)}`);
        },
    };
}

const HOURS = 15.5;                         // and when
const REACH = 1200;                         // metres between the 25 places a landing on a moon looks at, at most
const LEAN_OVER = 4;                        // a descent closes on higher ground at this rate, per second
const STAND = 8;                            // seconds on the ground before taking off, at most
const DRAG = 0.008;                         // hours for each pixel of mouse travel, with L held

async function ground(gpu: Gpu, renderer: Renderer, camera: Camera): Promise<Stage> {
    const { look } = renderer;
    const sky = await makeSky(gpu, renderer.weather, renderer.thaw.basins, navigator.gpu.getPreferredCanvasFormat());
    // The store's size is a setting: more room on the card, more ground held at full detail. A buffer may be 2 GB at most.
    const share = Math.min(number('room', ROOM_SHARE), largestRoom(gpu.device.limits));
    const scene: Ground = await buildGround(gpu, roomOf(share));
    await renderer.setScene(scene);
    camera.round = true;
    camera.bodyRadius = renderer.bodyRadius;
    renderer.round = true;
    const walker = new Walker();
    const day = new Day(PLACE, HOURS);
    look.sun = day.sun;
    type Clock = { hours: number; running: boolean };
    let beforeNight: Clock | null = null;
    let meadowNight: Clock | null = null;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // A close portrait lasts a fraction of a stride. Start this one
    // link in the same still pose as Y. In flight keep the user's choice.
    let breeze = !reduced && !options.has('portrait') && !options.has('still');
    let crossing: Crossing | null = null;
    let swim: Swim | null = null;
    const schoolCentre = inMeadow(pool);
    const shoalBar = byId('school');
    const endSwim = (leave = false): void => {
        if (swim) {
            if (camera.fov!==lens) zoom = 0.42;
            byId('swim-gold').ariaPressed = 'false';
            byId('swim-through').ariaPressed = 'false';
            swim = null;
        }
        if (leave) shoalBar.hidden = true;
    };
    let transfer: Transfer | null = null;
    const { system } = renderer.neighbours;
    renderer.neighbours.enabled = true;
    const local = () => system.get(renderer.rock ?? (renderer.lunarCentre ? 'moon' : 'earth'));
    // At home the angular size is measured from the meadow. After a
    // map entry the clock must turn the Moon already in that orbit.
    let meadowMoon = true;
    // Only the clock or a deliberate edit of the Sun moves the system.
    // Changing the origin of a flight reads the light already there.
    const setSun = (direction: Vec3): void => {
        system.pointSun(local(),direction);
        look.sun = direction;
        if (renderer.lunarCentre) renderer.lunarCentre = system.get('moon').centre;
        else if (!renderer.rock && meadowMoon) system.setMoon(centreOfMoon(direction,look.moonRadius));
    };
    const editSun = (direction: Vec3): void => {
        // A guided route was plotted against the old positions.
        stopFlight();
        transfer = null;
        beforeNight = null;
        setSun(direction);
    };
    const at_ = (hours: number): void => { day.set(hours); editSun(day.sun); };
    setSun(day.sun);
    let journey: Voyage | Descent | null = null;
    // How fast a guided flight goes, as a share of its own pace (`mote.haste`).
    let haste = 1;
    const lens = camera.fov;
    let zoom = 0;
    const macro = new Magnifier(() => leaveLens(true),name => go(name),renderer.bloom,() => look.wind,() => breeze);
    const leaveLens = (ease = false): void => {
        if (!macro.active) return;
        macro.set(null);
        zoom = ease ? 0.34 : 0;
        if (!ease) camera.fov = lens;
    };
    const passage = document.getElementById('passage')!;
    let arriving = false, stable = 0, lastRadius = 0;
    let scouting = false, drift: Vec3 | null = null;
    const note = (text: string): void => {
        if (passage.textContent !== text) passage.textContent = text;
        passage.hidden = !text;
        passage.classList.toggle('landing', arriving);
    };
    let departure: { running: boolean; night: Clock | null; sun: Vec3 } | null = null;
    const remember = (): void => {
        departure ??= { running: day.running, night: beforeNight, sun: look.sun };
        day.running = false;
    };
    const clouds = (v?: number): number => {
        if (v !== undefined && v >= 0 && v <= 1) look.clouds = v;
        return look.clouds;
    };
    let dragging = false;
    window.addEventListener('keydown', (event) => { if (event.code === 'KeyL') dragging = true; });
    window.addEventListener('keyup', (event) => { if (event.code === 'KeyL') dragging = false; });
    window.addEventListener('blur', () => { dragging = false; });
    camera.grab = (x) => { if (dragging) at_(day.hours + x * DRAG); return dragging; };
    window.addEventListener('pointermove', (event) => {
        if (document.pointerLockElement || event.buttons & 1) { endSwim(); crossing = null; transfer = null; }
    });
    window.addEventListener('keydown', (event) => { if (event.code === 'Escape' && !solar.active) { leaveLens(true); endSwim(true); crossing = null; transfer = null; } });
    renderer.onFeet = (from, heights, probes) => walker.hear(from, heights, probes);
    camera.guide = (_, wish) => walker.guide(camera, wish);
    camera.halt = () => walker.halt(camera);
    // The ground on screen is fine enough once no more than 0.2 % of its bricks are too coarse: the mark the log
    // measured cold starts by (2026-12-18, "Ground that settles").
    const settled = (): number => {
        // The two outward views have only sky behind their splats.
        // There is no ground page to wait for. Let a failed load show Retry.
        const event = renderer.events;
        if (event.name==='shards' || event.name==='comet') return event.ready || event.error ? 1 : 0;
        const { pages, late } = renderer.drawn;
        if (pages === 0) return renderer.covered ? 1 : 0;
        return late <= pages * 0.002 ? 1 : Math.min(0.99, 1 - late / pages);
    };
    // Visitors expect to fly. The eye is set down on the ground first, by walking, and takes off once the screen has
    // settled and the ground under it has held it still for a second: taken off at the first touch, it hung 9.5 m up once
    // the coarse ground below grew fine, and with the screen settled alone, 3 m (the ground underfoot is out of view).
    // A card that never settles takes off after `STAND` seconds on the ground all the same.
    let landing = false;
    let perch: Stop | null = null;
    let held = 0;
    let framing = 0;
    let footing: Vec3 | null = null;
    let ride = false;
    let stood = 0;
    let still = 0;
    let height = 0;
    const call = (): void => renderer.callFlock(camera, !crossing && !breeze && beforeNight !== null ? 5 : 0);
    const night = (): void => {
        crossing = null;
        if (renderer.away || transfer) { go('lake'); if (beforeNight) return; }
        if (beforeNight !== null) {
            day.running = beforeNight.running;
            at_(beforeNight.hours);
            return;
        }
        const previous = { hours: day.hours, running: day.running };
        // The clock belongs to home. Put the sun below the visitor's horizon even on the far side.
        const longitude = Math.atan2(camera.eye[2], camera.eye[0]) - Math.atan2(PLACE[2], PLACE[0]);
        at_(20.4 + longitude * 12 / Math.PI);
        beforeNight = previous;
        day.running = false;
        if (!landing) call();
    };
    const walk = (on: boolean): void => {
        if (renderer.events.name) { playback.close(); camera.fov = lens; }
        leaveLens();
        endSwim(true);
        transfer = null;
        journey = null;
        arriving = false;
        note('');
        crossing = null;
        perch = null;
        if (landing) call();
        landing = false;
        camera.walking = on;
        camera.speed = on ? 3 : 40;
    };
    const length = Math.hypot(...PLACE);
    const at = (away: number): Vec3 => [PLACE[0] / length * away, PLACE[1] / length * away, PLACE[2] / length * away];
    const changeBody = (centre: Vec3 | null, rock: Rock | null = null): void => {
        footing = null;
        renderer.changeBody(scene, centre, rock);
        camera.bodyRadius = renderer.bodyRadius;
        walker.top = renderer.bodyRadius + 16000;
        walker.forget();
        camera.pace = 1;
        camera.climb = camera.descent = 0;
    };
    const earth = (): void => {
        if (renderer.away) changeBody(null);
        if (departure) {
            day.running = departure.running;
            day.face(departure.sun);
            meadowMoon = true;
            setSun(departure.sun);
            beforeNight = departure.night;
            departure = null;
        }
    };
    const moon = (guided: boolean): void => {
        const skip = !guided || reduced || renderer.away || !!transfer;
        remember();
        walk(false);
        walker.forget();
        renderer.flock = null;
        const centre = system.get('moon').centre;
        if (skip) {
            switchTo(system.get('moon'));
            approach(camera, centre, 15000);
            walk(true);
            arriving = true;
            stable = 0;
            note('Landing on the moon…');
            return;
        }
        breeze = true;
        transfer = new Transfer(camera, centre);
        note('Moon flight   ·   9 Land now   ·   Esc Take control');
    };
    const home = (): void => {
        earth();
        const eye = at(RADIUS + 15000);
        camera.look(eye, [eye[0] + 30, eye[1] + 14, eye[2] + 20]);
        walk(true);
        renderer.flock = null;
        landing = true;
        stood = still = height = 0;
        walker.forget();
    };
    const orbit = (): void => {
        walk(false);
        walker.forget();
        const height = 2.9 * renderer.bodyRadius;
        const eye = renderer.away ? camera.up.map(v => v * height) as Vec3 : at(height);
        camera.look(eye, [0, 0, 0]);
    };
    const land = (place: Body, entry?: Pick<Entry, 'radial' | 'gaze'>): void => {
        if (!entry && place === 'earth') { home(); camera.pitch = 0; return; }
        if (!entry && place === 'moon') { moon(false); return; }
        walk(true);
        const dest = system.get(place);
        switchTo(dest);
        const site = entry ? { up: entry.radial, ahead: entry.gaze } : system.arrival(dest);
        const eye = times(site.up,renderer.bodyRadius + 15000);
        camera.look(eye,plus(eye,site.ahead));
        camera.pitch = 0;
        arriving = true;
        stable = 0;
        if (!entry && wild(place)) lookRound();
        note((canLand(place) ? 'Landing on ' : 'Approaching ') + title(place) + '…');
    };
    // A moon's arrival is a direction worked out from the sky alone. The walker looks round it for a hole
    // (scout.ts). Planets, Earth's Moon and landmarks arrive where they were set by hand.
    const wild = (body: Body): boolean => body !== 'moon' && parentOf(body) !== body;
    const lookRound = (): void => walker.scout.start(Math.min(REACH, renderer.bodyRadius / 150));
    const switchTo = (w: Destination): void => {
        if (w.name !== 'earth') remember();
        day.running = false;
        beforeNight = null;
        if (w.name === 'earth') changeBody(null);
        else if (w.name === 'moon') changeBody(w.centre);
        else changeBody(null,w.name);
        day.face(w.light);
        look.sun = w.light;
    };
    // Higher ground beside the place of arrival. A guided descent leans over to it on its way
    // down. A direct visit is still 15 km up and is set above it at once.
    const aside = (gap: number): void => {
        if (camera.held.size) walker.scout.start(0);
        const better = walker.scout.take();
        // A guided flight hears of it on the last of its way in and keeps it for the way down.
        if (better && journey) drift = unit(better);
        else if (better && arriving) {
            const eye = times(unit(better),Math.hypot(...camera.eye));
            camera.look(eye,plus(eye,camera.view().ahead));
            camera.pitch = 0;
        }
        if (!journey) drift = null;
        if (!drift || !(journey instanceof Descent)) return;
        const r = Math.hypot(...camera.eye), f = 1 - Math.exp(-LEAN_OVER * gap);
        const next = unit(plus(times(unit(camera.eye),1 - f),drift,f));
        camera.eye = times(next,r);
        if (Math.hypot(...cross(next,drift)) * r < 0.05) drift = null;
    };
    const stopFlight = (): void => {
        if (journey) { journey = null; camera.speed = 40; }
    };
    // Move the eye to a new origin before asking for the next field. Keep
    // the same gaze in space, including on an unassisted crossing.
    const locate = (eye: Vec3, gaze: Vec3, guided: boolean): void => {
        const previous = local();
        const nearest = system.nearest(eye,previous);
        const body = guided && nearest !== journey?.to ? previous : nearest;
        if (previous !== body) switchTo(body);
        if (guided || previous !== body) {
            const here = plus(eye,body.centre,-1);
            const right = camera.view().right;
            camera.aim(here,gaze,!guided);
            camera.keepHorizon(right);
        }
    };
    const descend = (to: Destination) => new Descent(to,camera);
    const fly = (body: Body, entry?: Entry, region?: Pick<Entry, 'radial' | 'gaze'>): void => {
        if (entry) {
            remember();
            system.fromChart(entry.seconds);
            meadowMoon = false;
        }
        if (reduced) { land(body,entry ?? region); return; }
        if (!entry && body !== 'earth') remember();
        day.running = false;
        camera.held.clear();
        walk(false);
        renderer.flock = null;
        const target = system.get(body);
        if (entry) {
            switchTo(target);
            walker.forget();
            const eye = times(entry.radial,target.radius*entry.radii);
            camera.aim(eye,entry.gaze);
            camera.keepHorizon(entry.right);
            camera.fov = entry.fov;
            zoom = 1.8;
            if (entry.rings) {
                camera.speed = 12;
                return;
            }
            journey = descend(target);
            note('Approaching ' + title(body) + '…');
        } else {
            const { up, ahead } = system.arrival(target);
            const site = region ?? { radial: up, gaze: ahead };
            journey = new Voyage(system,local(),target,camera.eye,camera.view().ahead,site);
            scouting = !region && wild(body);
        }
    };
    const destinations = new Destinations(() => {
        camera.held.clear();
        solar.releaseKeys();
        destinations.open(solar.active, solar.active ? solar.system.focus ?? 'solar' : local().name);
    }, name => {
        if (name === 'solar') solar.open(null);
        else if (name === 'terraform' || isEvent(name)) go(name);
        else if (isLandmark(name)) {
            solar.close();
            fly(sites[name].world,undefined,bearing(name,system));
        } else if (PLACES.includes(name as Stop)) go(name as Stop);
        else if (solar.active) solar.open(name as Body);
        else fly(name as Body);
    });
    const solar = new Solar(sky, reduced, fly);
    const pilot = new Pilot(fly,stopFlight);
    // Dragging the time slider must not take the eye off its path.
    byId('view').addEventListener('pointermove', e => {
        if (!solar.active && (document.pointerLockElement || (e.buttons & 3))) { ride = false; stopFlight(); }
    });
    const explore = (name: Body | null = null): void => {
        camera.held.clear();
        solar.open(name);
    };
    const marsOrbit = (): void => {
        walk(false);
        const mars = system.get('mars');
        if (renderer.rock !== 'mars') switchTo(mars);
        walker.forget();
        zoom = 0;
        camera.fov = lens;
        const north: Vec3 = [0,1,0];
        // Light the chain of basins from the side so the first
        // lakes, the retreating cap and the dusk edge share the view.
        const from = unit(plus(plus(mars.light,cross(north,mars.light),-1.2),north,0.39));
        // Fit both poles above the timeline, including on narrow screens.
        const focal = 0.5*innerHeight/Math.tan(lens/2);
        const controls = innerWidth<=515 ? 120 : 100;
        const radius = Math.max(1,Math.min(0.44*innerWidth,Math.max(0.16*innerHeight,0.5*innerHeight-controls)));
        const distance = Math.max(2.86,Math.hypot(1,focal/radius));
        camera.look(times(from,distance*renderer.bodyRadius),[0,0,0]);
        camera.heading = unit(plus(north,from,-dot(from,north)));
    };
    const terraform = new Terraform(renderer,marsOrbit,() => {
        land('mars',{
            radial: [-0.882704238,0.040165788,0.468209289],
            gaze: [-0.099362199,0.958045380,-0.268842341],
        });
        camera.pitch = -0.25;
    });
    byId('terra-map').onclick = () => go('terraform');
    const playback = new Playback(renderer.events,name => go(name));
    const go = (stop: Stop | Body | Landmark | 'solar' | 'terraform' | EventName): void => {
        if (stop === 'solar') { explore(); return; }
        solar.close();
        if (isEvent(stop)) {
            walk(false);
            terraform.close();
            const world = details(stop).world;
            if (stop==='impact') renderer.events.struck = false;
            if (world==='earth') earth();
            else switchTo(system.get(world));
            camera.held.clear();
            walker.forget();
            zoom = 0;
            renderer.flock = null;
            const site = shot(stop,camera,look.sun,renderer.bodyRadius);
            renderer.events.show(stop,site);
            ride = stop==='icefield' || stop==='shards';
            // A guided shot supplies an eye position from the first
            // frame. Holding it for terrain here made the eye jump ahead.
            framing = ride ? 0 : 2;
            camera.speed = Math.min(80000,site.scale*.18);
            playback.open(stop,!reduced);
            return;
        }
        if (stop === 'terraform') {
            marsOrbit();
            terraform.show(!reduced);
            return;
        }
        if (isLandmark(stop)) {
            land(sites[stop].world,bearing(stop,system));
            return;
        }
        if (names.includes(stop as Body)) {
            land(stop as Body);
            return;
        }
        if (!PLACES.includes(stop as Stop)) return;
        earth();
        walk(false);
        walker.forget();
        perch = stop as Stop;
        held = 0;
        zoom = 0;
        camera.fov = lens;
        macro.set(visit(camera,stop as Stop,look.wind));
        if (stop==='fish') {
            if (document.pointerLockElement) document.exitPointerLock();
            shoalBar.hidden = false;
        }
        if (stop==='bloom') {
            renderer.bloom.reset(look.wind);
            const pollen = renderer.life.wildlife.pollen;
            void pollen.load().then(() => { if (pollen.failed) macro.pollenMissing(); });
        }
        const nocturnal = stop==='firefly' || stop==='bloom';
        // Both luminous subjects can borrow dusk. Honour any change
        // made to the clock by the visitor before leaving the leaf.
        if (nocturnal && !beforeNight && sunHeight(look.sun,camera.eye)>-5) {
            night();
            meadowNight = beforeNight;
        } else if (!nocturnal && meadowNight && beforeNight===meadowNight) {
            night();
            meadowNight = null;
        }
        call();
    };
    const swimThrough = (gold: boolean): void => {
        if (swim) swim.watch(gold,look.wind);
        else {
            go('fish');
            swim = new Swim(look.wind,gold);
        }
        breeze = true;
        look.fish = look.water = true;
        byId('swim-gold').ariaPressed = String(gold);
        byId('swim-through').ariaPressed = String(!gold);
    };
    byId('swim-through').onclick = () => swimThrough(false);
    byId('swim-gold').onclick = () => swimThrough(true);
    byId('swim-exit').onclick = () => endSwim(true);
    let dense = false;
    let missing = false;
    const shoal = async (on: boolean): Promise<boolean> => {
        dense = on;
        missing = false;
        try {
            await renderer.shoal(on);
        } catch {
            // The small flight is always resident, even if a separate download fails.
            missing = dense;
            dense = false;
        }
        return renderer.life.flights.dense;
    };
    if (options.has('shoal')) await shoal(true);
    const dive = (play = true): void => {
        if (!play) { crossing = null; return; }
        go('lake');
        if (!beforeNight) night();
        breeze = true;
        crossing = new Crossing(camera, look.wind);
    };
    const stop = [...PLACES,...landmarks].find(name => options.has(name));
    const rock = (Object.keys(rocks) as Rock[]).find(name => options.has(name));
    const event = events.find(name => options.has(name));
    if (event) go(event);
    else if (options.has('terraform')) go('terraform');
    else if (rock) land(rock);
    else if (options.has('moon')) moon(false);
    else if (options.has('swim') && !reduced) swimThrough(options.get('swim')!=='wide');
    else if (options.has('swim')) go('fish');
    else if (options.has('dive') && !reduced) dive();
    else {
        if (options.has('dive')) go('lake');
        else if (stop) go(stop);
        else home();
        if (!beforeNight && (options.has('night') || options.has('dive'))) night();
    }
    if (options.has('solar')) {
        explore(names.find(name => name === options.get('solar')) ?? null);
        if (solar.system.focus === 'saturn' && options.has('rings')) solar.system.inspect('rings',true);
        else if (solar.system.focus === 'saturn' && options.has('pole')) solar.system.inspect('pole',true);
        else if (options.has('low') && solar.system.focus) solar.system.approach(true,true);
    }
    const route = names.find(name => name === options.get('fly'));
    if (route) { solar.close(); fly(route); }
    // Paces the making of ground: see governor.ts. `mote.govern(false)` lets it rest, to see what it does.
    const governor = new Governor(MOST_FAMILIES);
    let governed = true;
    renderer.timer.onWhole = (ms) => {
        if (governed) governor.hear(ms, MOST_FAMILIES, scene.stats.waiting > 0, renderer.drawn.late / Math.max(1, renderer.drawn.pages), renderer.timer.mean.get('build'));
        renderer.share = governed ? governor.families / MOST_FAMILIES : 1;
        whole = Math.max(whole, ms);
    };
    let whole = 0;
    let lastMade = 0;
    let lastAt = performance.now();
    let worst = 0;
    return {
        solar,
        slides: [{ label: 'Cloud cover', least: 0, most: 1, step: 0.01, value: clouds, said: () => `${Math.round(look.clouds * 100)} %`, set: clouds },
            { label: 'Time of day', least: 0, most: 24, step: 0.02, value: () => day.hours, said: () => day.clock, set: at_ }],
        controls: [
            { label: 'Fly through', key: '7', primary: true, state: () => !!crossing, act: () => dive(!crossing) },
            { label: '262k lights', key: '8', primary: true, state: () => dense, act: () => { void shoal(!dense); } },
            { label: 'Solar system', key: '=', primary: true, act: () => explore() },
            { label: 'Destinations', key: 'Tab', primary: true, act: () => destinations.toggle() },
            { label: 'Moon', key: '9', primary: true, state: () => !!transfer || !!renderer.lunarCentre, act: () => moon(true) },
            { label: 'Night flight', key: 'E', primary: true, state: () => beforeNight !== null, act: night },
            { label: 'Meadow', key: 'Q', primary: true, state: () => look.grass > 0, act: () => { look.grass = look.grass > 0 ? 0 : 1; } },
            { label: 'Wind', key: 'Y', primary: true, state: () => breeze, act: () => { breeze = !breeze; } },
            { label: 'Run day', key: 'T', primary: true, state: () => day.running, act: () => { beforeNight = null; day.running = !day.running; } },
            ...STOPS.map((name, i) => ({
                label: ['Glacial lake', 'Brook', 'Falls', 'Pine wood', 'Snowstorm', 'Mushrooms', 'On the bark', 'Torrents'][i]!,
                key: ['1', '2', '3', '4', '5', '0', '-', 'Z'][i]!, primary: true, act: () => go(name),
            })),
            { label: 'Home', key: '6', primary: true, act: home },
            { label: 'Shadows', key: 'X', state: () => look.shadows, act: () => { look.shadows = !look.shadows; } },
            { label: 'Magenta sky', key: 'M', state: () => look.magenta, act: () => { look.magenta = !look.magenta; } },
            { label: 'Slide detail', key: 'N', state: () => look.slide, act: () => { look.slide = !look.slide; } },
            { label: 'Pop meter', key: 'K', state: () => look.pops, act: () => { look.pops = !look.pops; } },
            { label: 'Close gaps', key: 'G', state: () => look.closing, act: () => { look.closing = !look.closing; } },
            { label: 'Blend splats', key: 'J', state: () => look.filter, act: () => { look.filter = !look.filter; } },
            { label: 'Walk', key: 'F', state: () => camera.walking, act: () => walk(!camera.walking) },
            { label: 'Go to orbit', key: 'O', act: orbit },
        ],
        levers: {
            sun: (x?: number, y?: number, z?: number) => {
                if (x !== undefined && y !== undefined && z !== undefined) {
                    const length = Math.hypot(x,y,z);
                    if (length > 0 && Number.isFinite(length)) {
                        const direction: Vec3 = [x/length,y/length,z/length];
                        day.face(direction);
                        editSun(direction);
                    }
                }
                return look.sun;
            },
            time: (hours?: number) => { if (hours !== undefined) at_(hours); return day.hours; },
            clouds, ground: scene, walker, governor, go,
            terraform: (n?: number) => terraform.set(n),
            moment: (t?: number) => playback.seek(t),
            phenomena: (n?: number) => {
                if (n!==undefined && n>=0 && n<=1) renderer.events.strength = n;
                return renderer.events.strength;
            },
            streams: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 3) look.streams = n;
                return look.streams;
            },
            growth: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 1.5) look.growth = n;
                return look.growth;
            },
            lakeMirror: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 1) look.lakeMirror = n;
                return look.lakeMirror;
            },
            cloudDetail: (n?: number) => {
                if (n !== undefined && n >= 0.5 && n <= 1.5) look.cloudDetail = n;
                return look.cloudDetail;
            },
            lunar: () => !solar.active && !!renderer.lunarCentre,
            world: () => solar.active ? solar.system.focus ?? 'solar' : renderer.rock ?? (renderer.lunarCentre ? 'moon' : 'earth'),
            orbit: (body: Body) => { if (names.includes(body)) explore(body); },
            orbits: (n?: number) => solar.rate(n),
            epoch: (s?: number) => { if (s !== undefined && Number.isFinite(s)) solar.system.seconds = s; return solar.system.seconds; },
            flyTo: (name: Body) => { if (names.includes(name)) { solar.close(); fly(name); } },
            destination: () => journey?.to.name ?? null,
            haste: (pace?: number) => { if (pace !== undefined && pace > 0 && pace <= 16) haste = pace; return haste; },
            transfer: () => !!transfer,
            dive: (on?: boolean) => { if (on !== undefined) dive(on); return !!crossing; },
            shoal: (on?: boolean) => on === undefined ? renderer.life.flights.dense : shoal(on),
            birdDetail: (n?: number) => { if (typeof n === 'number' && n >= 0.5 && n <= 2) look.birdDetail = n; return look.birdDetail; },
            migration: (on?: boolean) => { look.migration = on ?? look.migration; return look.migration; },
            mushrooms: (n?: number) => { if (n !== undefined && n >= 0 && n <= 4) look.mushrooms = n; return look.mushrooms; },
            capDetail: (n?: number) => { if (n !== undefined && n >= 0 && n <= 1) look.capDetail = n; return look.capDetail; },
            faces: (n?: number) => { if (n !== undefined && n >= 0 && n <= 1) look.faces = n; return look.faces; },
            fish: (on?: boolean) => { look.fish = on ?? look.fish; return look.fish; },
            fishDetail: (n?: number) => {
                if (typeof n === 'number' && n >= 0 && n <= 1) look.fishDetail = n;
                return look.fishDetail;
            },
            caustics: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 1) look.caustics = n;
                return look.caustics;
            },
            clarity: (n?: number) => { if (typeof n === 'number' && n >= 0.25 && n <= 4) look.clarity = n; return look.clarity; },
            swim: (gold?: boolean) => {
                if (gold !== undefined) swimThrough(gold);
                return swim ? (swim.gold ? 'gold' : 'wide') : null;
            },
            pollen: (n?: number) => { if (n !== undefined && n>=0 && n<=3) look.pollen = n; return look.pollen; },
            bloom: (n?: number) => {
                if (n !== undefined && n>=-1 && n<=1) renderer.bloom.set(look.wind,n);
                return renderer.bloom.at(look.wind);
            },
            firefly: (n?: number) => { if (n !== undefined && n>=0 && n<=3) look.firefly = n; return look.firefly; },
            chitin: (n?: number) => { if (n !== undefined && n>=0 && n<=1) look.chitin = n; return look.chitin; },
            insects: (on?: boolean) => { look.insects = on ?? look.insects; return look.insects; },
            bears: (on?: boolean) => { look.bears = on ?? look.bears; return look.bears; },
            wolves: (on?: boolean) => { look.wolves = on ?? look.wolves; return look.wolves; },
            wildlife: (on?: boolean) => { look.wildlife = on ?? look.wildlife; return look.wildlife; },
            fur: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 1) look.fur = n;
                return look.fur;
            },
            biomes: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 1) look.biomes = n;
                return look.biomes;
            },
            surfaceDetail: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 1) look.surfaceDetail = n;
                return look.surfaceDetail;
            },
            atmosphere: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 1) look.atmosphere = n;
                return look.atmosphere;
            },
            grit: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 1 && n !== look.grit) {
                    look.grit = n;
                    if (renderer.away && canLand(local().name)) {
                        changeBody(renderer.lunarCentre,renderer.rock);
                        // As after an impact, the first coarse field can
                        // push a hovering eye well above its old place.
                        if (!arriving && !journey && !transfer && !camera.held.size) {
                            footing = [...camera.eye];
                            framing = 1.5;
                        }
                    }
                }
                return look.grit;
            },
            craterContrast: (n?: number) => {
                if (typeof n === 'number' && n >= 0 && n <= 1) look.craterContrast = n;
                return look.craterContrast;
            },
            craters: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 2 && n !== look.craters) {
                    look.craters = n;
                    if (renderer.away) land(renderer.rock ?? 'moon');
                }
                return look.craters;
            },
            ocean: (n?: number) => { if (n !== undefined && n >= 0 && n <= 1) look.ocean = n; return look.ocean; },
            earth: (n?: number) => { if (n !== undefined && n >= 0 && n <= 5) look.earth = n; return look.earth; },
            cascade: (n?: number) => { if (n !== undefined && n >= 0 && n <= 2) look.cascade = n; return look.cascade; },
            water: (on?: boolean) => { look.water = on ?? look.water; return look.water; },
            woods: (n?: number) => { if (n !== undefined && n >= 0 && n <= 2) look.woods = n; return look.woods; },
            treeAA: (on?: boolean) => { if (typeof on === 'boolean') look.treeAA = on; return look.treeAA; },
            foliageRange: (n?: number) => { if (n !== undefined && n >= 0.6 && n <= 1) look.foliageRange = n; return look.foliageRange; },
            treeLead: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 1) look.treeLead = n;
                return look.treeLead;
            },
            treeRange: (n?: number) => { if (typeof n === 'number' && n >= 1000 && n <= 4000) look.treeRange = n; return look.treeRange; },
            farWood: (n?: number) => { if (typeof n === 'number' && n >= 0 && n <= 1) look.farWood = n; return look.farWood; },
            canopy: (n?: number) => { if (typeof n === 'number' && n >= 0 && n <= 1) look.canopy = n; return look.canopy; },
            flowers: (n?: number) => { if (n !== undefined && n >= 0 && n <= 4) look.flowers = n; return look.flowers; },
            snow: (n?: number) => { if (n !== undefined && n >= 0 && n <= 2) look.snow = n; return look.snow; },
            snowReach: (n?: number) => { if (n !== undefined && n >= 128 && n <= 6400) look.snowReach = n; return look.snowReach; },
            flock: (on?: boolean) => { if (on) renderer.callFlock(camera); else if (on === false) renderer.flock = null; return !!renderer.flock; },
            wind: (s?: number) => {
                if (s !== undefined && Number.isFinite(s) && s >= 0) { look.wind = s; breeze = false; }
                return look.wind;
            },
            wake: (n?: number) => { if (n !== undefined && n >= 0 && n <= 2) look.wake = n; return look.wake; },
            butterflies: (n?: number) => {
                if (n !== undefined && n >= 0 && n <= 3) look.butterflies = n;
                return look.butterflies;
            },
            ducks: (on?: boolean) => { look.ducks = on ?? look.ducks; return look.ducks; },
            flies: (n?: number) => { if (n !== undefined && n >= 0 && n <= 4) look.flies = n; return look.flies; },
            grass: (n?: number) => { if (n !== undefined && n >= 0 && n <= 2) look.grass = n; return look.grass; },
            glassy: (m?: number) => { if (m !== undefined && m >= 0 && m <= 10) look.glassy = m; return look.glassy; },
            softness: (n?: number) => { if (n !== undefined && n >= 0 && n <= 2) look.softness = n; return look.softness; },
            moon: (n?: number) => { if (n !== undefined && n >= 0 && n <= 5) look.moon = n; return look.moon; },
            moonRadius: (n?: number) => {
                if (n !== undefined && n >= 0.1 && n <= 8) {
                    look.moonRadius = n;
                    if (!renderer.away) {
                        meadowMoon = true;
                        system.setMoon(centreOfMoon(look.sun,n));
                    }
                }
                return look.moonRadius;
            },
            eruptions: (n?: number) => { if (n !== undefined && n >= 0 && n <= 4) look.eruptions = n; return look.eruptions; },
            ice: (n?: number) => { if (n !== undefined && n >= 0 && n <= 1) look.ice = n; return look.ice; },
            hexagon: (n?: number) => { if (n !== undefined && n >= 0 && n <= 1) look.hexagon = n; return look.hexagon; },
            stars: (n?: number) => { if (n !== undefined && n >= 0 && n <= 5) look.stars = n; return look.stars; },
            govern: (on?: boolean) => { governed = on ?? governed; return governed; },
            making: (ms?: number) => { if (ms !== undefined && ms >= 0) governor.seenMs = ms; return governor.seenMs; },
            // A new size of store means a new store: the page starts again with it.
            room: (times?: number) => {
                if (times !== undefined && times > 0 && times !== share) {
                    const address = new URL(location.href);
                    address.searchParams.set('room', String(Math.min(times, largestRoom(gpu.device.limits))));
                    location.href = address.href;
                }
                return share;
            },
        },
        home,
        settled: () => journey ? 1 : settled(),
        step: (seconds, gap) => {
            // A coarse field at a new view can stand metres over its final height. Keep the surveyed
            // eye in place until the first detail arrives. Input always releases it immediately.
            if (macro.active && [...camera.held].some(key => !key.startsWith('Shift'))) leaveLens(true);
            if (camera.held.size) { endSwim(); crossing = null; transfer = null; stopFlight(); }
            if (zoom > 0) {
                const f = Math.min(1, gap / zoom);
                camera.fov += (lens - camera.fov) * f * (2 - f);
                zoom = Math.max(0, zoom - gap);
            }
            if (journey) {
                if (journey instanceof Voyage) {
                    const { eye, gaze, done } = journey.step(gap * haste);
                    locate(eye,gaze,true);
                    const align = journey.alignment(gap * haste);
                    if (align) {
                        const towards = journey.heading;
                        camera.turn(align*Math.atan2(dot(towards,camera.view().right),dot(towards,camera.heading)));
                    }
                    if (scouting && journey.overSite) { scouting = false; lookRound(); }
                    if (done) journey = descend(journey.to);
                    // The look round is over by now, unless the ground was late.
                } else if (!walker.scout.spread && journey.step(camera, walker.clearance, gap * haste, walker.nearest)) {
                    walk(true);
                    walker.arrive();
                    stable = 0;
                    arriving = true;
                }
            } else if (transfer) {
                const state = transfer.step(camera, breeze ? gap : 0, !!renderer.lunarCentre, walker.clearance);
                if (state === 'switch') {
                    switchTo(system.get('moon'));
                    transfer.step(camera, 0, true, Infinity);
                } else if (state === 'land') walk(true);
            } else if (!camera.walking && Math.hypot(...camera.eye) > renderer.bodyRadius+200000) {
                locate(plus(local().centre,camera.eye),camera.view().ahead,false);
            }
            if (perch && (camera.held.size || held > 2 || (held > 0.4 && settled() === 1))) {
                perch = null;
                call();
            }
            if (breeze && !landing && !perch) look.wind += seconds;
            if (crossing && !perch && !crossing.fly(camera, look.wind)) crossing = null;
            if (swim && !perch && !swim.fly(camera,look.wind,inMeadow,lens)) endSwim();
            if (!shoalBar.hidden && Math.hypot(...camera.eye.map((x,i) => x-schoolCentre[i]!))>17) endSwim(true);
            governor.tick(gap * 1000);
            renderer.magnifying = macro.active;
            macro.follow(camera,look.wind,gap);
            framing = camera.held.size || (!renderer.events.name && !footing) ? 0 : Math.max(0,framing-gap);
            if (!framing || journey || transfer) footing = null;
            const eye = footing ?? ((framing || perch || macro.active || swim) && [...camera.eye] as Vec3);
            aside(gap);
            // At a slow start the fine ground can close over an eye set down on the coarse. The start needs the
            // rays from clear air as much as a landing does, or it stays underground.
            walker.step(camera, renderer, seconds, arriving || landing);
            if (!transfer && !(journey instanceof Voyage)) camera.level(gap,walker.clearance,journey instanceof Descent);
            if (renderer.rock === 'saturn' && !camera.walking) ringCruise(camera,look.sun);
            if (arriving) {
                const radius = Math.hypot(...camera.eye);
                stable = Math.abs(walker.clearance - 1.7) < 0.1 && Math.abs(lastRadius - radius) < 0.02 ? stable + gap : 0;
                lastRadius = radius;
                if ((stable >= 0.5 && (settled() === 1 || stable >= STAND)) || camera.held.size) {
                    arriving = false;
                    if (!canLand(local().name)) {
                        camera.walking = false;
                        camera.speed = 3;
                    }
                }
            }
            if (!transfer && !arriving && !journey && !passage.hidden) note('');
            if (renderer.events.name && details(renderer.events.name).world!==local().name) playback.close();
            playback.step(gap);
            if (camera.held.size) ride = false;
            if (ride && renderer.events.name==='icefield') crossRings(renderer.events.site!,camera,playback.seek());
            if (ride && renderer.events.name==='shards') watchCinder(renderer.events.site!,camera,playback.seek());
            if (renderer.events.name==='impact') {
                const struck = renderer.events.time>=4;
                if (struck!==renderer.events.struck) {
                    renderer.events.struck = struck;
                    changeBody(renderer.lunarCentre);
                    framing = 1.5;
                }
            }
            renderer.events.follow(local().name,camera.eye,look.sun,renderer.bodyRadius,look.wind,look.terraform,look.ice);
            terraform.step(renderer.rock === 'mars' && !journey && !renderer.events.name,camera.space === 1,gap);
            pilot.update(local().name,journey?.to.name ?? null,Math.hypot(...camera.eye)-renderer.bodyRadius,arriving || !!transfer || terraform.active || !!renderer.events.name);
            if (eye) {
                camera.eye = [...eye];
                camera.motion.fill(0);
                held += seconds;
            }
            if (landing && walker.clearance < 3) {
                const r = Math.hypot(...camera.eye);
                still = Math.abs(r - height) < 0.01 ? still + seconds : 0;
                height = r;
                stood += seconds;
                if (stood > STAND || (still > 1 && settled() === 1 && Math.abs(walker.clearance - 1.7) < 0.1)) walk(false);
            }
            if (day.running && !journey && !transfer) { day.step(seconds); setSun(day.sun); }
            worst = Math.max(worst, renderer.drawn.worst);
        },
        rows: (panel) => {
            const now = performance.now();
            const { drawn, meter, popped } = renderer;
            const { stats } = scene;
            const rate = (stats.made - lastMade) / Math.max(1, now - lastAt) * 1000;
            lastMade = stats.made;
            lastAt = now;
            panel.row('Splats drawn', millions(drawn.splats), true);
            panel.row('Lights', missing ? 'Could not load 262k' : dense && !renderer.life.flights.dense
                ? 'Loading' : count(renderer.life.flights.current.count));
            panel.row('Bricks drawn', count(drawn.pages));
            panel.row('Store in use', `${(100 * stats.full).toFixed(0)} % of ${(scene.bytes / 2 ** 30).toFixed(1)} GB`);
            panel.row('Families made a second', count(Math.round(rate)));
            panel.row('Families waiting', count(stats.waiting));
            panel.row('Too coarse on screen', drawn.late === 0 ? 'none' : `${count(drawn.late)}, worst ${worst.toFixed(1)} x`);
            worst = 0;
            panel.row('Cells at most', `${(look.detail * stats.strain).toFixed(1)} px`);
            panel.row('Longest on the card', `${whole.toFixed(1)} ms`);
            whole = 0;
            panel.row('Gaps closed, left', `${count(meter.gaps - meter.open)}, ${count(meter.open)}`);
            panel.row('Pops, limit 3', look.pops ? `${popped.patch} of 255, single pixels ${popped.p999}` : 'off');
            panel.refresh();
            panel.row('Sun above the horizon', `${sunHeight(look.sun, camera.eye).toFixed(1)}\u00b0`);
            panel.row('Above the ground', Number.isFinite(walker.clearance) ? `${walker.clearance < 10 ? walker.clearance.toFixed(1) : count(Math.round(walker.clearance))} m` : '');
        },
    };
}

/** Longest the start-up screen waits for the first ground, ms. A slow card gets the world as it comes. */
const LONGEST_START = 30000;

async function start(loading: Loading): Promise<void> {
    const canvas = document.getElementById('view') as HTMLCanvasElement;
    const context = canvas.getContext('webgpu');
    const gpu = await openGpu(showTrouble);
    if (!context) throw new NoGpu('The browser would not draw WebGPU on this page.');
    loading.detail('card', gpu.card);
    loading.begin('shaders');
    const format = navigator.gpu.getPreferredCanvasFormat();
    context.configure({ device: gpu.device, format, alphaMode: 'opaque' });

    const renderer = new Renderer(gpu, format);
    const { look } = renderer;
    const camera = new Camera();
    camera.attach(canvas);
    const stage = await (options.get('scene') === 'marbles' ? marbles : ground)(gpu, renderer, camera);
    loading.begin('ground');

    // Every pixel of the window is drawn unless fewer lines are asked for: the owner times the real 4K picture, and a
    // picture drawn smaller and stretched hid what 4K costs. 0 means the window's own lines.
    let lines = options.has('height') ? Math.round(number('height', 0)) : 0;
    const fit = (): void => {
        const ratio = window.devicePixelRatio || 1;
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
        const drawn = lines > 0 ? Math.min(lines, canvas.height) : canvas.height;
        renderer.resize(Math.max(8, Math.round(drawn * canvas.width / canvas.height)), drawn, canvas.width, canvas.height);
    };
    new ResizeObserver(fit).observe(canvas);
    fit();

    const panel = new Panel([
        ...stage.controls,
        { label: 'Draw every splat', key: 'B', state: () => look.everything, act: () => { look.everything = !look.everything; } },
        { label: 'Show pages', key: 'P', state: () => look.showPages, act: () => { look.showPages = !look.showPages; } },
        { label: 'Smooth over time', key: 'U', state: () => look.upscale, act: () => { look.upscale = !look.upscale; } },
        { label: 'Draw two thirds of the lines', key: 'I', state: () => lines > 0, act: () => { lines = lines > 0 ? 0 : Math.round(canvas.height * 2 / 3); fit(); } },
        { label: 'Back to the start', key: 'R', act: stage.home },
    ], stage.slides);

    const lever = <K extends 'radius' | 'spacing' | 'widest' | 'blend' | 'detail' | 'build' | 'bounce' | 'exposure'>(name: K) => (value?: number): number => {
        if (value !== undefined && value > 0) look[name] = value;
        return look[name];
    };
    window.mote = {
        radius: lever('radius'),
        spacing: lever('spacing'),
        widest: lever('widest'),
        blend: lever('blend'),
        detail: lever('detail'),
        build: lever('build'),
        bounce: lever('bounce'),
        exposure: lever('exposure'),
        dark: (n?: number) => { if (typeof n === 'number' && n >= 0 && n <= 1) look.dark = n; return look.dark; },
        pale: (n?: number) => { if (typeof n === 'number' && n >= 0 && n <= 1) look.pale = n; return look.pale; },
        haze: (value?: number) => { if (value !== undefined && value >= 0) look.haze = value; return look.haze; },
        skyline: (on?: boolean) => { look.skyline = on ?? look.skyline; return look.skyline; },
        upscale: (on?: boolean) => { look.upscale = on ?? look.upscale; return look.upscale; },
        sharpen: (value?: number) => { if (value !== undefined && value >= 0 && value <= 1) renderer.upscaler.sharpness = value; return renderer.upscaler.sharpness; },
        history: (frames?: number) => { if (frames !== undefined && frames >= 1) renderer.upscaler.most = frames; return renderer.upscaler.most; },
        ages: (on?: boolean) => { renderer.upscaler.showAge = on ?? renderer.upscaler.showAge; return renderer.upscaler.showAge; },
        shownDetail: (share?: number) => { if (share !== undefined && share >= 0 && share <= 1) look.shownDetail = share; return look.shownDetail; },
        height: (value?: number) => { if (value === 0 || (value && value >= 90)) { lines = Math.round(value); fit(); } return lines || canvas.height; },
        sun: (x?: number, y?: number, z?: number) => {
            if (x !== undefined && y !== undefined && z !== undefined) look.sun = [x, y, z];
            return look.sun;
        },
        ...stage.levers,
        errors: gpu.errors,
        camera, renderer, gpu,
    };

    const terraform = byId('terraform');
    let wasClose = false, restorePanel = false;
    const steady = new Steady();
    let last = performance.now();
    let frames = 0;
    let counted = last;
    const began = last;
    let started = false;
    let settled = 0;
    const loop = (now: number): void => {
        const gap = Math.min(0.1, Math.max(0, (now - last) / 1000));
        const seconds = steady.next(gap);
        last = now;
        const space = stage.solar?.active;
        renderer.watch = !space && panel.visible;
        const target = context.getCurrentTexture().createView();
        if (stage.solar?.active) stage.solar.frame(gap, canvas, look, target);
        else {
            camera.step(seconds);
            stage.step(seconds, gap);
            const closePanel = renderer.magnifying || !!renderer.events.name || !terraform.hidden;
            if (closePanel !== wasClose) {
                wasClose = closePanel;
                if (closePanel) restorePanel = !started || panel.visible;
                if (restorePanel && (closePanel || !panel.visible)) panel.toggle();
            }
            const view = camera.view();
            renderer.frame(view, target);
            stage.solar?.blend(gap, view, renderer.rock ?? (renderer.lunarCentre ? 'moon' : 'earth'),
                renderer.bodyRadius, canvas, look, target);
        }

        frames++;
        if (!started) {
            // Readbacks come a few frames late and may go back a little as finer bricks are asked for: show the best yet.
            settled = space ? 1 : Math.max(settled, stage.settled());
            loading.share(settled);
            loading.detail('ground', `${Math.floor(100 * settled)} %`);
            if (settled >= 1 || now - began > LONGEST_START) {
                started = true;
                void loading.finish().then(() => {
                    panel.show();
                    document.documentElement.dataset.ready = 'true';
                });
            }
        }
        if (now - counted >= 250) {
            const rate = (frames * 1000 / (now - counted)).toFixed(0);
            panel.rate(`${rate} fps`);
            if (panel.visible && !space) {
                panel.row('Drawn inside', `${renderer.width} x ${renderer.height}`);
                panel.row('Shown at', `${canvas.width} x ${canvas.height}`);
                stage.rows(panel);
                const names = ['choose', 'build', 'charts', 'air', 'clouds', 'cut', 'hull', 'splat', 'wide', 'shade', 'filter', 'upscale', 'wood', 'swarm', 'meadow', 'life', 'present'];
                names.forEach((name, i) => {
                    const t = renderer.timer.mean.get(name);
                    if (t !== undefined) panel.row(name[0]!.toUpperCase() + name.slice(1), `${t.toFixed(2)} ms`, i === 0);
                });
                const moving = Math.hypot(...camera.motion);
                panel.row('Speed', `${count(Number((moving > 0.05 ? moving : 0).toPrecision(2)))} m/s`, true);
                panel.row('Wheel set to', `${count(Number(camera.speed.toPrecision(2)))} m/s`);
            }
            frames = 0;
            counted = now;
        }
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
}

declare global {
    interface Window { mote: Record<string, unknown> }
}

const loading = new Loading();
start(loading).catch((error: unknown) => {
    loading.fail(error);
    document.documentElement.dataset.ready = 'failed';
});
