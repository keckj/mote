/**
 * WHY: `npm run check`. Runs src/check/check.ts in real Chrome on the real card and prints what it found, then opens
 * the page a visitor opens and checks that it starts. Anything the browser said in its console fails the run too.
 * `npm run check -- flight` runs only the checks with that word in their name.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { checkPhenomena } from './phenomena.ts';
import { openPage, ready } from './chrome.ts';
import { serve } from './serve.ts';

interface Outcome { name: string; pass: boolean; detail: string }

const only = process.argv[2]?.toLowerCase();
const named = (name: string): boolean => !only || only.split('|').some((w) => name.toLowerCase().includes(w));

/** The page a visitor opens (index.html): behind its start-up screen until the ground is in, then the world and the panel,
 * which links to the source and the author and shuts to a circle by its title bar (a click or H) with the mark never
 * moving; the eye flies, on the ground; the frame rate in its corner has a switch; not a word in the console. */
const PAGE = 'The page starts flying, opens the solar system, visits moons and lands on rocky planets with a silent console';
const effects = 'Phenomena move, leave a crater and rewind';
async function checkPage(url: string): Promise<Outcome> {
    const began = Date.now();
    const page = await openPage(url);
    try {
        await ready(page, 120);
        const seconds = (Date.now() - began) / 1000;
        const { wrong, above } = await page.evaluate<{ wrong: string[]; above: number }>(`(async () => {
            const wrong = [];
            const at = (id) => document.getElementById(id);
            const seen = (id) => !at(id).hidden && getComputedStyle(at(id)).display !== 'none';
            const expect = (truth, words) => { if (!truth) wrong.push(words); };
            expect(!seen('loading'), 'the loading screen is still there');
            const button = at('toggle');
            const mark = button.querySelector('.mark');
            const place = () => { const r = mark.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].join(','); };
            const open = (yes) => seen('panel') && at('panel').classList.contains('shut') !== yes
                && button.getAttribute('aria-expanded') === String(yes) && at('panel-body').inert !== yes && at('links').inert !== yes;
            expect(open(true), 'the panel did not come with its button');
            expect(!seen('about') && !seen('trouble'), 'the page shows trouble: ' + at('why').textContent + at('trouble').textContent);
            const links = [...at('links').querySelectorAll('a')].filter((a) => a.getClientRects().length > 0).map((a) => a.href);
            expect(links.includes('https://github.com/3merillon/mote') && links.includes('https://x.com/3merillon'),
                'the panel does not show the links to the source and the author: ' + links.join(', '));
            expect(seen('rate') && /^[0-9]+ fps$/.test(at('rate').textContent), 'no frame rate in the corner: ' + at('rate').textContent);
            const before = place();
            button.click();
            expect(open(false), 'the title bar did not shut the panel');
            expect(place() === before, 'the mark moved when the panel shut: ' + before + ' to ' + place());
            button.click();
            expect(open(true), 'the circle did not open the panel again');
            expect(place() === before, 'the mark moved when the panel opened: ' + before + ' to ' + place());
            const key = (code) => window.dispatchEvent(new KeyboardEvent('keydown', { code }));
            key('KeyH');
            expect(open(false), 'H did not shut the panel');
            key('KeyH');
            expect(open(true), 'H did not open the panel again');
            // The eye walks down to the ground and takes off once the ground has held it still for a second, about half a
            // second after the start; the panel's rows and switches follow every quarter of a second.
            const walk = [...at('controls').querySelectorAll('button')].find((b) => b.textContent.startsWith('Walk'));
            let above = NaN;
            for (let i = 0; i < 60; i++) {
                above = Number(at('rows').textContent.match(/Above the ground([0-9.]+) m/)?.[1]);
                if (!window.mote.camera.walking && above > 0 && walk?.getAttribute('aria-pressed') === 'false') break;
                await new Promise((done) => setTimeout(done, 50));
            }
            expect(!window.mote.camera.walking && walk && walk.getAttribute('aria-pressed') === 'false', 'the eye does not fly at the start');
            expect(above > 1 && above < 3, 'the eye did not start near the ground: ' + above + ' m above it');
            const rate = [...at('controls').querySelectorAll('button')].find((b) => b.textContent.startsWith('Frame rate'));
            rate?.click();
            expect(rate && !seen('rate') && rate.getAttribute('aria-pressed') === 'false', 'the switch did not hide the frame rate');
            rate?.click();
            expect(rate && seen('rate') && rate.getAttribute('aria-pressed') === 'true', 'the switch did not show the frame rate again');
            const night = [...at('weather').querySelectorAll('button')].find((b) => b.textContent.startsWith('Night flight'));
            const initial = mote.time();
            for (const [name, start] of [['dark', 0.36], ['pale', 0.6], ['capDetail', 1], ['faces', 1], ['canopy', 1], ['farWood', 1], ['craterContrast', 1]]) {
                const set = mote[name];
                expect(set() === start && set(0) === 0 && set(-1) === 0 && set(1) === 1 && set(2) === 1
                    && set(0.5) === 0.5 && set() === 0.5, 'wrong range or default for mote.' + name);
                set(start);
            }
            for (const [name, low, high] of [['birdDetail', 0.5, 2], ['clarity', 0.25, 4]]) {
                const set = mote[name];
                expect(set() === 1 && set(low) === low && set(0) === low && set(high) === high && set(high+1) === high,
                    'wrong range or default for mote.' + name);
                set(1);
            }
            expect(mote.treeRange() === 3600 && mote.treeRange(1000) === 1000 && mote.treeRange(999) === 1000
                && mote.treeRange(4000) === 4000 && mote.treeRange(4001) === 4000, 'wrong range or default for mote.treeRange');
            mote.treeRange(3600);
            expect(mote.treeAA() === true && mote.treeAA(false) === false && mote.treeAA(1) === false, 'wrong default or type for mote.treeAA');
            await new Promise(resolve => requestAnimationFrame(resolve));
            expect(mote.treeAA(true) === true, 'could not restore tree smoothing');
            night?.click();
            expect(night?.getAttribute('aria-pressed') === 'true' && mote.flock() && Math.abs(mote.time() - 20.4) < 0.01,
                'the night switch did not call the lights at dusk');
            key('KeyE');
            expect(night?.getAttribute('aria-pressed') === 'false' && Math.abs(mote.time() - initial) < 1e-6, 'E did not bring the day back');
            key('KeyQ');
            expect(mote.grass() === 0, 'Q did not hide the meadow');
            key('KeyQ');
            const moving = [...at('weather').querySelectorAll('button')].find((b) => b.textContent.startsWith('Wind'));
            if (moving?.getAttribute('aria-pressed') === 'true') key('KeyY');
            const still = mote.wind();
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            expect(moving?.getAttribute('aria-pressed') === 'false' && still === mote.wind(), 'wind did not stop');
            key('KeyY');
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            expect(mote.wind() > still && mote.grass() > 0, 'the meadow did not start moving again');
            const height = () => Math.hypot(...mote.camera.eye) - 6371000;
            key('Digit0');
            expect(mote.camera.speed === 2 && height() < 1335, '0 did not reach the mushrooms');
            key('Minus');
            expect(mote.camera.speed === 2 && height() > 1336, 'the bark stop did not reach the pines');
            key('KeyZ');
            expect(height() > 4400 && height() < 4500, 'Z did not reach the torrents');
            key('Digit3');
            expect(height() > 4000, '3 did not reach the cataract');
            key('Digit7');
            const trip = [...at('weather').querySelectorAll('button')].find((b) => b.textContent.startsWith('Fly through'));
            expect(height() < 1500 && trip?.getAttribute('aria-pressed') === 'true' && mote.flock(), '7 did not start at the lake');
            key('Escape');
            expect(!mote.dive(), 'Escape did not release the camera');
            key('Digit1');
            expect(trip?.getAttribute('aria-pressed') === 'false', 'the camera stayed on the guided flight');
            key('Digit8');
            for (let i = 0; i < 80 && !mote.shoal(); i++) await new Promise((done) => setTimeout(done, 50));
            expect(mote.shoal(), '8 did not bring the larger flock');
            key('Digit8');
            await new Promise((done) => requestAnimationFrame(done));
            expect(!mote.shoal(), '8 did not bring the small flock back');
            mote.time(initial);
            key('Digit9');
            if (mote.transfer()) {
                // At the initial hour the Moon is below the horizon.
                // The flight must clear Earth without changing the hour.
                let low = Infinity, peak = 0;
                for (let k=0;k<200 && !mote.lunar();k++) {
                    low = Math.min(low,Math.hypot(...mote.camera.eye)-6371000);
                    if (height()>400000) peak = Math.max(peak,mote.renderer.exposure);
                    if (Math.abs(mote.time()-initial)>1e-6) { wrong.push('lunar departure moved the Sun'); break; }
                    await new Promise(done=>setTimeout(done,50));
                }
                expect(mote.lunar() && low>0, 'lunar departure crossed the ground at '+low+' m');
                expect(Math.abs(peak-1)<0.001, 'exposure over the night side reached '+peak);
                key('Digit9'); // skip the approach
            }
            expect(mote.lunar() && mote.camera.walking && !mote.flock(), '9 did not set the visitor on the moon');
            for (let i = 0; i < 240 && !at('passage').hidden; i++) await new Promise((done) => setTimeout(done, 50));
            const radius = Math.hypot(...mote.camera.eye);
            expect(at('passage').hidden && Math.abs(radius - 1737100) < 4000 && Math.abs(mote.walker.clearance - 1.7) < 0.25,
                'the visitor did not meet lunar ground ' + radius + ' at ' + mote.walker.clearance);
            key('KeyF');
            expect(!mote.camera.walking && mote.lunar(), 'F did not take off from the moon');
            key('Digit1');
            expect(!mote.lunar() && height() > 1200 && height() < 1400, '1 did not bring the visitor back to the lake');
            // Fly across the limb at a shallow angle. Keeping a fixed pitch
            // to the local horizon instead of a fixed bearing curves this path.
            key('KeyO');
            const camera = mote.camera;
            const start = [0,8871000,0];
            camera.look(start, [1,start[1]-0.12,0]);
            const sight = camera.view().ahead;
            const dot = (a,b) => a.reduce((s,v,k) => s+v*b[k],0);
            const distance = () => camera.eye.map((x,i) => x-start[i]);
            for (let n=0; n<12; n++) await new Promise(done => requestAnimationFrame(done));
            key('ArrowUp');
            for (let n=0; n<360 && Math.hypot(...distance())<3000000; n++) await new Promise(done => requestAnimationFrame(done));
            window.dispatchEvent(new KeyboardEvent('keyup', { code:'ArrowUp' }));
            const along = dot(distance(),sight);
            const drift = Math.hypot(...distance().map((x,i)=>x-along*sight[i]));
            expect(along > 1000000 && drift < 1 && dot(camera.view().ahead,sight) > 0.999999,
                'lost the bearing in space by ' + drift + ' m in ' + along + ' m');
            key('KeyO');
            const radiusBefore = Math.hypot(...camera.eye), beforeDrag = camera.view().ahead;
            const drag = (kind,x) => at('view').dispatchEvent(new PointerEvent(kind, {
                clientX:innerWidth/2+x, clientY:innerHeight/2, movementX:x, buttons:kind==='pointerup'?0:1, bubbles:true,
            }));
            drag('pointerdown',0);
            drag('pointermove',140);
            drag('pointerup',0);
            expect(Math.abs(Math.hypot(...camera.eye)-radiusBefore) < 0.01 && dot(beforeDrag,camera.view().ahead)<0.999 &&
                dot(camera.view().ahead,camera.up)<-0.999999, 'dragging the globe lost its centre or distance');
            // Aim straight at the Moon and follow the same ray after changing
            // origins. The collision probes used to steer around the far side.
            const worlds = mote.renderer.neighbours.system;
            const sunlight = () => {
                const sun = worlds.get('sun').centre;
                for (const body of worlds.worlds) {
                    if (body.name === 'sun') continue;
                    const ray = sun.map((x,i)=>x-body.centre[i]);
                    const direction = ray.map(x=>x/Math.hypot(...ray));
                    expect(dot(body.light,direction)>0.9999999, 'wrong phase on '+body.name);
                    if (body.name === mote.world()) {
                        expect(dot(mote.sun(),direction)>0.9999999, 'local sun moved on '+body.name);
                    }
                }
            };
            sunlight();
            const anchor = [...worlds.get('sun').centre];
            const moon = worlds.get('moon').centre;
            const length = Math.hypot(...moon);
            const towards = moon.map(x=>x/length);
            const view = at('view');
            const photoOfView = async () => {
                const photo = new Image();
                photo.src = await new Promise(done => requestAnimationFrame(() => done(view.toDataURL())));
                await photo.decode();
                return photo;
            };
            // Both origins can hold the same point in the overlap. Sample
            // the two discs from there in each frame of reference.
            const discs = async origin => {
                const cut = document.createElement('canvas');
                cut.width = cut.height = 64;
                const ctx = cut.getContext('2d',{willReadFrequently:true});
                const shots = [];
                for (const [name,span] of [['moon',0.15],['earth',0.5]]) {
                    const centre = worlds.get(origin).centre;
                    camera.look(moon.map((x,i)=>0.54*x-centre[i]),worlds.get(name).centre.map((x,i)=>x-centre[i]));
                    camera.keepHorizon([0,1,0]);
                    for (let k=0;k<16;k++) await new Promise(done=>requestAnimationFrame(done));
                    expect(mote.world()===origin,'lost the overlap from '+origin);
                    const photo = await photoOfView();
                    const side = span*photo.height;
                    ctx.drawImage(photo,(photo.width-side)/2,(photo.height-side)/2,side,side,0,0,64,64);
                    const rgb = ctx.getImageData(0,0,64,64).data.filter((_,k)=>k%4!==3);
                    expect(rgb.some(x=>x>90),'empty '+name+' from '+origin);
                    shots.push(rgb);
                }
                return shots;
            };
            const outward = await discs('earth');
            camera.look(moon.map(x=>0.425*x),moon);
            for (let n=0; n<12; n++) await new Promise(done=>requestAnimationFrame(done));
            let across = 0;
            key('ArrowUp');
            for (let n=0; n<300; n++) {
                await new Promise(done=>requestAnimationFrame(done));
                const centre = worlds.get(mote.world()).centre;
                const eye = camera.eye.map((x,k)=>x+centre[k]);
                const d = dot(eye,towards);
                across = Math.max(across,Math.hypot(...eye.map((x,k)=>x-d*towards[k])));
                if (d>0.765*length) break;
            }
            window.dispatchEvent(new KeyboardEvent('keyup', { code:'ArrowUp' }));
            expect(mote.lunar() && across<1, 'missed the line to the Moon by ' + across + ' m');
            sunlight();
            expect(Math.hypot(...anchor.map((x,i)=>x-worlds.get('sun').centre[i]))<1, 'crossing moved the Sun');
            const back = await discs('moon');
            outward.forEach((pixels,k) => {
                const change = pixels.reduce((sum,x,i)=>sum+Math.abs(x-back[k][i]),0)/pixels.length;
                expect(change<9, ['Moon','Earth'][k]+' changed by '+change.toFixed(2)+' of 255 at the crossing');
            });
            key('Digit1');
            key('Tab');
            const search = at('find-world');
            expect(at('destinations').open && document.activeElement===search && at('routes').querySelectorAll('button').length===31,
                'Tab did not offer every world');
            const confirm = () => search.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true}));
            expect(seen('solar-overview') && at('solar-overview').hasAttribute('aria-current'),
                'Tab did not offer the solar system first');
            confirm();
            expect(!at('destinations').open && seen('solar') && mote.world()==='solar' && !mote.destination(),
                'Tab and Enter did not open the whole system');
            mote.orbit('mars');
            key('Tab');
            search.value = 'système solaire';
            search.dispatchEvent(new Event('input'));
            confirm();
            expect(seen('solar') && mote.world()==='solar', 'the map could not return to the whole system');
            key('Escape');
            expect(!seen('solar') && height()>1200 && height()<1400, 'overview lost the original flight');
            key('Tab');
            search.value = 'tita';
            search.dispatchEvent(new Event('input'));
            search.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowDown',bubbles:true}));
            expect(!camera.held.size, 'choosing a moon also moved the camera');
            search.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true}));
            expect(!at('destinations').open && mote.destination()==='titania', 'the quick flight did not leave for Titania');
            key('Digit1');
            const chooseTrip = term => {
                key('Tab');
                search.value = term;
                search.dispatchEvent(new Event('input'));
                const choice = at('excursions').querySelector('[aria-current]');
                expect(choice && !choice.hidden, 'no destination for ' + term);
                confirm();
            };
            chooseTrip('calotte');
            expect(mote.destination() === 'mars', 'the ice cap did not lead to Mars');
            chooseTrip('renard');
            expect(!mote.destination() && !at('destinations').open && camera.speed === 2, 'the fox did not interrupt the flight');
            const fox = camera.eye.slice();
            chooseTrip('ours');
            const toBears = Math.hypot(...camera.eye.map((x,k)=>x-fox[k]));
            expect(!at('destinations').open && toBears>144 && toBears<168 && camera.speed===2, 'missing the bear clearing');
            chooseTrip('meute');
            const wolves = camera.eye.slice();
            const toPack = Math.hypot(...wolves.map((x,k)=>x-fox[k]));
            expect(!at('destinations').open && toPack>104 && toPack<124 && camera.speed===2 && mote.wolves(), 'missing the wolf pack');
            chooseTrip('wolf');
            expect(Math.hypot(...camera.eye.map((x,k)=>x-wolves[k]))<0.01, 'wolf and meute lead to different places');
            const beat = () => new Promise(done => requestAnimationFrame(done));
            for (const [term,name] of [['fourmi','Wood ant'],['scarabée','Rose chafer'],['coccinelle','Ladybird'],['luciole','Firefly']]) {
                chooseTrip(term);
                await beat();
                expect(seen('macro') && at('specimen').textContent===name && open(false), 'missing close view for '+term);
            }
            expect(mote.time()>20,'the firefly did not borrow dusk');
            at('macro-next').click();
            expect(at('specimen').textContent==='Wood ant','the last insect did not lead back to the first');
            expect(mote.time()<20,'did not return the daylight after the firefly');
            at('macro-prev').click();
            expect(at('specimen').textContent==='Firefly','could not return to the firefly');
            const wide = camera.fov, pace = camera.speed;
            at('macro-eye').click();
            for (let i=0;i<8;i++) at('view').dispatchEvent(new WheelEvent('wheel',{deltaY:-200}));
            for (let i=0;i<45 && camera.fov>wide*0.1;i++) await beat();
            expect(camera.fov<wide*0.13 && camera.speed===pace && at('scale').textContent.includes('µm'),
                'the lens did not zoom into the eye');
            const face = camera.view().ahead;
            at('view').dispatchEvent(new PointerEvent('pointermove',{buttons:1,movementX:150}));
            await beat();
            expect(dot(face,camera.view().ahead)<0.98,'dragging did not turn the lens');
            key('Escape');
            await beat();
            expect(!seen('macro') && open(true),'Escape did not leave the lens');
            chooseTrip('libellule');
            await beat();
            expect(seen('bloom-controls') && !seen('macro-eye') && mote.time()>20,'no pollen flight at dusk');
            const slider = at('bloom-phase');
            slider.value = '375';
            slider.dispatchEvent(new Event('input'));
            slider.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',key:'ArrowRight',bubbles:true}));
            expect(!camera.held.size && mote.bloom()===0.375,'dragging the grains moved the eye');
            at('bloom-slow').click();
            await beat();
            expect(at('bloom-slow').ariaPressed==='true' && at('bloom-loop').ariaPressed==='false' && mote.bloom()===0.375,
                'changing speed moved the grains');
            at('bloom-loop').click();
            await beat();
            expect(at('bloom-loop').ariaPressed==='true' && Math.abs(mote.bloom()-0.375)<0.05,'loop restarted at another pose');
            chooseTrip('fourmi');
            expect(!seen('bloom-controls') && seen('macro-eye') && mote.time()<20,'pollen controls or dusk outlived the flight');
            at('macro-prev').click();
            at('macro-pollen').click();
            expect(seen('bloom-controls') && mote.bloom()===0,'the firefly did not lead to the flower');
            key('Escape');
            await beat();
            expect(!seen('macro'),'Escape did not leave the pollen lens');
            chooseTrip('poissons');
            expect(seen('school') && !seen('macro') && !mote.swim(), 'no free swim at the school');
            at('swim-through').click();
            await beat();
            expect(mote.swim()==='wide','the school crossing never started');
            const underwater = camera.eye.slice();
            at('swim-gold').click();
            expect(mote.swim()==='gold' && !camera.eye.some((v,i)=>v!==underwater[i]),'following the fish moved the eye');
            key('ArrowUp');
            await beat();
            window.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowUp'}));
            expect(!mote.swim() && seen('school'),'the arrow did not release the guided swim');
            at('swim-gold').click();
            at('view').dispatchEvent(new PointerEvent('pointermove',{buttons:1,movementX:25,bubbles:true}));
            expect(!mote.swim(),'a drag did not release the swim');
            key('Escape');
            expect(!seen('school'),'Escape left the controls on screen');
            expect(mote.terraform() === 0,'Mars started wet');
            chooseTrip('terraformation');
            await mote.renderer.thaw.load();
            await beat();
            expect(mote.world()==='mars' && seen('terraform') && !seen('pilot') && !camera.walking,'no terraforming controls in orbit');
            expect(at('terra-orbit').ariaPressed==='true' && at('terra-shore').ariaPressed==='false','wrong starting view of Mars');
            expect(mote.growth()===1 && mote.lakeMirror()===1,'unexpected Martian growing season or lake reflection');
            const date = at('terra-date');
            date.value = '375';
            date.dispatchEvent(new Event('input'));
            await beat();
            expect(mote.terraform()===0.375,'dragging the timeline did not pause playback');
            at('terra-play').click();
            await beat();
            await beat();
            expect(mote.terraform()>0.375,'the thaw did not resume');
            key('Enter');
            expect(!mote.destination(),'Enter launched a hidden flight from the timeline');
            at('terra-shore').click();
            await beat();
            expect(camera.walking && mote.world()==='mars','the shore did not start a landing');
            expect(at('terra-shore').ariaPressed==='true','the shore was not selected');
            at('terra-orbit').click();
            expect(!camera.walking && mote.world()==='mars','orbit did not leave the shore');
            at('terraform').querySelector('[data-stage="1"]').click();
            mote.orbit('mars');
            await beat();
            expect(seen('terra-map') && !seen('terraform') && mote.terraform()===1,'the chart lost the thaw');
            at('terra-map').click();
            await beat();
            expect(!seen('solar') && seen('terraform') && mote.terraform()===1,'the map restarted Mars');
            at('terraform').querySelector('[data-stage="0"]').click();
            at('terra-close').click();
            await beat();
            expect(!seen('terraform') && mote.terraform()===0,'the thaw did not rewind');
            key('Digit1');
            key('Equal');
            expect(at('solar') && seen('solar') && !seen('panel'), 'the solar system did not open');
            if (at('solar') && seen('solar')) {
                const frames = async n => { while (n--) await new Promise(done => requestAnimationFrame(done)); };
                const upright = () => dot(camera.view().up,camera.eye)/Math.hypot(...camera.eye);
                const leaveMap = async () => {
                    for (let k=0; k<80 && seen('solar'); k++) await new Promise(done => setTimeout(done, 50));
                    await frames(2);
                };
                const stops = at('solar').querySelectorAll('nav button');
                expect(stops.length === 10, 'a stop is missing from the solar system');
                stops[6].click();
                await frames(4);
                expect(mote.world() === 'saturn' && !seen('land'), 'Saturn offered a landing');
                key('ArrowLeft');
                expect(mote.world() === 'jupiter', 'the arrow did not go to Jupiter');
                key('Escape');
                key('Escape');
                expect(!seen('solar') && seen('panel') && height() > 1200 && height() < 1400, 'lost the lake on closing the map');
                mote.orbits(0);
                mote.orbit('jupiter');
                const options = () => [...at('companions').querySelectorAll('button')].filter(b => !b.hidden);
                for (const [i, total] of [0,0,0,1,2,4,7,5,3].entries()) {
                    stops[i].click();
                    expect(options().length === total && seen('companions') === (total > 0),
                        'wrong moon count at ' + stops[i].textContent);
                }
                stops[5].click();
                expect(options().map(b => b.textContent).join() === 'Io,Europa,Ganymede,Callisto', 'wrong companions at Jupiter');
                options()[1]?.click();
                expect(mote.world() === 'europa' && seen('land') && seen('journey'), 'missed Europa');
                key('ArrowRight');
                expect(mote.world() === 'ganymede', 'the arrow did not stay with the moons of Jupiter');
                key('Escape');
                expect(mote.world() === 'jupiter', 'did not get back to Jupiter');
                at('journey').click();
                await leaveMap();
                expect(!seen('solar') && seen('pilot') && mote.destination() === 'jupiter', 'the map did not start a flight');
                sunlight();
                key('Escape');
                await frames(2);
                expect(!mote.destination(), 'Escape did not release the flight');
                mote.orbit('neptune');
                // The distant disc leaves the lower quarter in space. Flying
                // down should replace that strip of sky with blue clouds.
                const strip = async (side,top,rows) => {
                    const photo = await photoOfView();
                    const cut = document.createElement('canvas');
                    cut.width = cut.height = side;
                    const ctx = cut.getContext('2d');
                    ctx.drawImage(photo,0,0,side,side);
                    return ctx.getImageData(0,top,side,rows).data;
                };
                const blue = async () => {
                    const pixels = await strip(96,74,22);
                    let count = 0;
                    for (let i=0; i<pixels.length; i+=4) {
                        if (pixels[i+2] > 94 && pixels[i+2] > pixels[i]+32) count++;
                    }
                    return count;
                };
                await frames(3);
                const far = await blue();
                at('approach').click();
                await new Promise(done => setTimeout(done,1500));
                const near = await blue();
                expect(far < 320 && near > 1450, 'Neptune did not fill the low view ' + far + ' to ' + near);
                at('solar').dispatchEvent(new WheelEvent('wheel',{deltaY:-300}));
                at('solar').dispatchEvent(new WheelEvent('wheel',{deltaY:-300}));
                await new Promise(done => setTimeout(done,500));
                expect(!seen('solar') && mote.world() === 'neptune' && mote.destination() === 'neptune',
                    'the low view did not give way to the viewer');
                expect(Math.abs(mote.camera.pitch) < 0.6 && mote.camera.fov < 1 &&
                    !at('passage').classList.contains('landing'), 'lost the low view on entering Neptune');
                at('depart').click();
                await frames(2);
                expect(!mote.destination() && !mote.camera.walking,'could not take over above Neptune');
                mote.orbit('saturn');
                at('pole').click();
                await new Promise(done => setTimeout(done,2100));
                // Follow the transition from blue clouds to gold along 120
                // spokes. A round cap has no sixth harmonic in its radius.
                const cap = await strip(256,0,256);
                let sine = 0, cosine = 0, mean = 0;
                for (let i=0; i<120; i++) {
                    const a = i*Math.PI/60;
                    let r = 25;
                    for (; r<107; r++) {
                        const x = Math.round(127.5+r*Math.cos(a)*view.height/view.width);
                        const y = Math.round(127.5+r*Math.sin(a));
                        const j = (256*y+x)*4;
                        if (cap[j]>cap[j+2]+8) break;
                    }
                    mean += r/120;
                    sine += r*Math.sin(6*a)/60;
                    cosine += r*Math.cos(6*a)/60;
                }
                expect(mean>75 && mean<90 && Math.hypot(sine,cosine)>3,
                    'no six-sided jet on Saturn, radius ' + mean + ', sixth harmonic ' + Math.hypot(sine,cosine));
                at('rings').click();
                await new Promise(done => setTimeout(done,2100));
                for (let i=0; i<6; i++) at('solar').dispatchEvent(new WheelEvent('wheel',{deltaY:-240}));
                await new Promise(done => setTimeout(done,1200));
                const ice = await strip(384,192,160);
                let edges = 0;
                for (let i=0; i<ice.length-4; i+=4) if (Math.abs(ice[i]-ice[i+4])>48) edges++;
                expect(seen('solar') && edges>800, 'zooming into the rings lost the ice, ' + edges + ' edges');
                key('Enter');
                await leaveMap();
                const distanceToSaturn = Math.hypot(...camera.eye)/7280000;
                expect(!mote.destination() && mote.world()==='saturn' && Math.abs(distanceToSaturn-1.79)<0.002,
                    'lost the rings on taking control, distance ' + distanceToSaturn);
                // Come down from orbit with a tilted horizon and the slow
                // wheel setting used on a giant. Keep both screen axes.
                key('KeyO');
                camera.speed = 3;
                camera.pitch += 0.12;
                camera.keepHorizon(camera.view().up);
                await frames(12);
                const dive = camera.view(), from = [...camera.eye];
                key('KeyW');
                for (let i=0; i<600 && mote.walker.clearance>50; i++) await frames(1);
                const path = camera.eye.map((x,k)=>x-from[k]);
                const way = dot(dive.ahead,path);
                const off = Math.hypot(...path.map((x,k)=>x-way*dive.ahead[k]));
                expect(way>13000000 && off<1 && mote.walker.clearance<=50 &&
                    dot(dive.up,camera.view().up)>0.999999 && dot(dive.ahead,camera.view().ahead)>0.999999,
                    'Saturn approach ended ' + mote.walker.clearance + ' m high, ' + off + ' m off course, up ' + dot(dive.up,camera.view().up));
                for (let i=0; i<300 && mote.walker.clearance>2.1; i++) await frames(1);
                window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));
                expect(dot(dive.ahead,camera.view().ahead)>0.99999,'levelling pulled W off course');
                for (let i=0; i<200 && upright()<0.999999; i++) await frames(1);
                expect(mote.walker.clearance<3 && upright()>0.999999, 'free landing stayed tilted on Saturn at ' +
                    mote.walker.clearance + ' m, up ' + upright());
                view.dispatchEvent(new PointerEvent('pointermove',{buttons:1,movementY:-120}));
                const raised = camera.view().ahead;
                await frames(24);
                expect(upright()<0.99 && dot(raised,camera.view().ahead)>0.99999,'arrival fought the mouse');
                for (const [i, name, metres] of [[3, 'earth', 6371000], [4, 'mars', 3389500], [1, 'mercury', 2439700], [2, 'venus', 6051800]]) {
                    key('Equal');
                    stops[i].click();
                    key('Enter');
                    await leaveMap();
                    const c = mote.camera;
                    expect(!seen('solar') && mote.destination() === name && !c.walking &&
                        Math.hypot(...c.eye) > 1.5 * metres && !at('passage').classList.contains('landing'),
                        'skipped the descent from orbit on ' + name);
                    expect(c.up.reduce((s,x,k) => s + x*mote.renderer.look.sun[k],0) > 0.3,
                        'the sunlit side went dark on ' + name);
                    sunlight();
                    for (let k = 0; k < 320 && (mote.destination() || !at('passage').hidden); k++) await new Promise(done => setTimeout(done, 50));
                    await frames(5);
                    expect(at('passage').hidden && !seen('solar') && mote.world() === name && !mote.lunar() && mote.camera.walking &&
                        Math.abs(Math.hypot(...mote.camera.eye) - metres) < 8000 && Math.abs(mote.walker.clearance - 1.7) < 0.25,
                        'missed the ground on ' + name + ' at ' + mote.walker.clearance);
                    expect(upright()>0.999999, 'tilted arrival on ' + name + ', up ' + upright());
                    if (name==='earth') {
                        const before = worlds.get('moon').centre;
                        mote.time(mote.time()+0.001);
                        const after = worlds.get('moon').centre;
                        expect(Math.hypot(...after.map((x,i)=>x-before[i]))<30000, 'the clock replaced the Moon from the map');
                        sunlight();
                    }
                }
                // Start amongst the banks of Jupiter. Let the pilot cross
                // space and hand over on Europa, then cross back unaided.
                const settle = async () => {
                    for (let k=0; k<260 && !at('passage').hidden; k++) await new Promise(done => setTimeout(done,50));
                    await frames(5);
                };
                mote.go('jupiter');
                await settle();
                expect(!mote.camera.walking && Math.abs(mote.walker.clearance - 1.7) < 0.25, 'missed the cloud tops');
                at('to-world').value = 'europa';
                at('depart').click();
                let crossed = false;
                for (let k=0; k<700 && mote.destination(); k++) {
                    if (Math.hypot(...mote.camera.eye)>15500000) crossed = true;
                    await new Promise(done => setTimeout(done,50));
                }
                await settle();
                expect(crossed && !mote.destination() && mote.world() === 'europa' && mote.camera.walking &&
                    Math.abs(mote.walker.clearance-1.7)<0.25, 'missed Europa on the flight from Jupiter');
                expect(upright()>0.999999, 'tilted arrival on Europa');
                key('KeyF');
                const system = mote.renderer.neighbours.system;
                const jupiter = system.get('jupiter'), europa = system.get('europa');
                const centre = jupiter.centre.map((x,k) => x-europa.centre[k]);
                mote.camera.look([centre[0],centre[1]+12600000,centre[2]],centre);
                await frames(5);
                expect(mote.world() === 'jupiter' && Math.abs(mote.camera.eye[1]-12600000)<5,
                    'a free flight did not keep its place when the origin changed');
                // Mask the ground by inspecting only the upper sky. The
                // arches must both light up there and go out on demand.
                mote.wind(2.2);
                mote.go('sun');
                await settle();
                const arcs = async (strength) => {
                    mote.eruptions(strength);
                    await frames(12);
                    const pixels = await strip(128,0,58);
                    let count = 0;
                    for (let i=0; i<pixels.length; i+=4) if (pixels[i]>220 && pixels[i+1]>175) count++;
                    return count;
                };
                const quiet = await arcs(0), active = await arcs(1);
                expect(!mote.camera.walking && Math.abs(mote.walker.clearance - 1.7)<0.25 && active > quiet + 75,
                    'missed the solar prominences at eye height, ' + quiet + ' to ' + active);
                key('Digit1');
                expect(mote.world() === 'earth' && height() > 1200 && height() < 1400, 'lost the lake on returning from Venus');
            }
            for (let i = 0; i < 8; i++) await new Promise((done) => requestAnimationFrame(done));
            return { wrong, above };
        })()`,180_000);
        const trouble = page.trouble.map((text) => `the browser said: ${text}`);
        const all = [...wrong, ...trouble];
        return { name: PAGE, pass: all.length === 0, detail: all.length ? all.join('; ') : `ready in ${seconds.toFixed(1)} s, flying ${above} m above the ground` };
    } catch (error) {
        return { name: PAGE, pass: false, detail: error instanceof Error ? error.message : String(error) };
    } finally {
        await page.close();
    }
}

const server = await serve();
let failed = 0;
try {
    const page = await openPage(`${server.url}check.html${only ? `?only=${encodeURIComponent(only)}` : ''}`);
    try {
        // A full run on Linux can still be checking light after ten minutes.
        await ready(page, 1200);
        const outcomes = await page.evaluate<Outcome[]>('window.outcomes');
        for (const o of outcomes) {
            console.log(`${o.pass ? 'pass' : 'FAIL'}  ${o.name}: ${o.detail}`);
            if (!o.pass) failed++;
        }
        for (const { name, url } of await page.evaluate<{ name: string; url: string }[]>('window.pictures')) {
            mkdirSync('scratch', { recursive: true });
            const file = `scratch/fail-${name.replace(/\W+/g, '-')}.png`;
            writeFileSync(file, Buffer.from(url.split(',')[1]!, 'base64'));
            console.log(`      ${file}: the splats, the exact picture, and where they differ`);
        }
        if (outcomes.length === 0 && !named(PAGE) && !named(effects)) { console.log('FAIL  no check ran'); failed++; }
        for (const text of page.trouble) { console.log(`FAIL  the browser said: ${text}`); failed++; }
    } finally {
        await page.close();
    }
    if (named(effects)) {
        try { console.log('pass  '+effects+': '+await checkPhenomena(server.url)); }
        catch (error) { console.log('FAIL  '+effects+': '+String(error)); failed++; }
    }
    if (named(PAGE)) {
        const o = await checkPage(server.url);
        console.log(`${o.pass ? 'pass' : 'FAIL'}  ${o.name}: ${o.detail}`);
        if (!o.pass) failed++;
    }
} finally {
    await server.close();
}
console.log(failed === 0 ? '\nAll checks passed.' : `\n${failed} failed.`);
process.exit(failed === 0 ? 0 : 1);
