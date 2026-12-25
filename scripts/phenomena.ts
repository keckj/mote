/** WHY: the moving grains come after the static picture and its history.
 * Compare the actual canvas with the layer off, on and in a new pose.
 * For the cut in the Moon use the walker's independent ground probes. */
import { openPage, ready } from './chrome.ts';
import { events } from '../src/world/phenomena.ts';

export async function checkPhenomena(url: string): Promise<string> {
    // Face away from the Moon. With no visible ground, waiting for a
    // terrain page would leave the loading screen up until its timeout.
    const page = await openPage(url+'?shards',{width:960,height:540});
    try {
        await ready(page,120);
        const info = await page.evaluate<string>(`(async () => {
            const canvas = document.getElementById('view');
            const menu = document.getElementById('event-name');
            const wait = () => new Promise(resolve=>requestAnimationFrame(resolve));
            const event = mote.renderer.events;
            const expect = (ok,why) => { if (!ok) throw new Error(why); };
            const progress = document.querySelector('#steps [data-step="ground"] output').value;
            expect(event.name==='shards' && event.ready && progress==='100 %',
                'Cinder did not finish loading, '+progress);
            const hold = async n => { for (let i=0;i<n;i++) await wait(); };
            const picture = async () => {
                const picture = new Image();
                picture.src = await new Promise(resolve=>requestAnimationFrame(()=>resolve(canvas.toDataURL())));
                await picture.decode();
                const c = document.createElement('canvas');
                c.width = 480; c.height = 270;
                const g = c.getContext('2d');
                g.drawImage(picture,0,0,c.width,c.height);
                return g.getImageData(0,0,c.width,c.height).data;
            };
            const changed = (a,b) => {
                let n=0;
                for(let i=0;i<a.length;i+=4) if (Math.max(Math.abs(a[i]-b[i]),
                    Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>18) n++;
                return n;
            };
            mote.wind(0);
            const summary = [];
            for (const name of ${JSON.stringify(events)}) {
                if (menu.value!==name) {
                    menu.value = name;
                    menu.dispatchEvent(new Event('change'));
                }
                for(let i=0;i<600&&!event.ready&&!event.error;i++) await wait();
                expect(event.name===name && event.ready,event.error||'did not visit '+name);
                const date = document.getElementById('moment');
                if (name==='icefield') {
                    // Across the ring, the two extremes are 1.5 km apart.
                    // Seek immediately, including a real slider drag event.
                    mote.moment(0);
                    await hold(3);
                    const start = mote.camera.eye.slice();
                    date.dispatchEvent(new PointerEvent('pointermove',{buttons:1,bubbles:true}));
                    date.value = '500';
                    date.dispatchEvent(new Event('input'));
                    await hold(3);
                    const span = Math.hypot(...mote.camera.eye.map((x,i)=>x-start[i]));
                    expect(Math.abs(span-1500)<10,'ring camera left the path, '+span+' m');
                }
                date.value = '230';
                date.dispatchEvent(new Event('input'));
                await hold(135);
                expect(Math.abs(mote.moment()-.23)<.00001,'timeline drift on '+name);
                mote.phenomena(0);
                await hold(3);
                const bare = await picture();
                mote.phenomena(1);
                const first = await picture();
                mote.moment(name==='impact'?.295:.51);
                const next = await picture();
                const pixels = changed(first,bare);
                const motion = changed(first,next);
                expect(pixels>200 && motion>130,name+' missing or still, '+pixels+' / '+motion);
                if (name==='shards') {
                    // The old breakup moved plenty of pixels but the
                    // material filled the centre throughout the shot.
                    const centre = (image,sky) => {
                        let grains = 0, samples = 0;
                        for(let y=-27;y<=27;y++) for(let x=-27;x<=27;x++) {
                            if (x*x+y*y>27*27) continue;
                            const i = ((y+135)*480+x+240)*4;
                            samples++;
                            if (Math.max(...[0,1,2].map(j=>Math.abs(image[i+j]-sky[i+j])))>28) grains++;
                        }
                        return grains/samples;
                    };
                    const sample = async t => {
                        mote.moment(t);
                        await hold(7);
                        return picture();
                    };
                    const ring = await sample(.5);
                    mote.phenomena(0);
                    const sky = await sample(.5);
                    mote.phenomena(1);
                    const globe = await sample(0);
                    const joined = await sample(1);
                    const fill = centre(ring,sky);
                    expect(centre(globe,sky)>.55 && fill<.45 && changed(ring,sky)>7000,
                        'no clear sky inside the broken shell, centre coverage '+fill);
                    expect(changed(globe,joined)<700,'the coasts do not meet on reassembly');
                    summary.push('Cinder centre '+(100*fill).toFixed(1)+'%');
                }
                if (name==='impact') {
                    // A flash in the middle can hide an empty field. Look
                    // in the corners on the first frame across the strike.
                    const corners = image => {
                        let light = 0;
                        for(let y=0;y<270;y++) for(let x=0;x<480;x++) {
                            if ((x<64 || x>=416) && (y<42 || y>=228)) light+=image[4*(480*y+x)+1];
                        }
                        return light;
                    };
                    const floor = corners(next);
                    for (const t of [.31,.295]) {
                        mote.moment(t);
                        const ratio = corners(await picture())/floor;
                        expect(ratio>.82 && ratio<1.17,'lost the ground across the impact, '+ratio);
                        await hold(65);
                    }
                }
                summary.push(name+' '+pixels+'/'+motion);
            }
            const height = async date => {
                mote.moment(date);
                await hold(8);
                const { y,origin } = event.site;
                const eye = origin.map((x,i)=>x+1600*y[i]);
                mote.walker.forget();
                mote.camera.aim(eye,y.map(x=>-x));
                mote.camera.walking = true;
                for(let i=0;i<480;i++){
                    await wait();
                    if (i>140 && Math.abs(mote.walker.clearance-1.7)<.001) break;
                }
                expect(Math.abs(mote.walker.clearance-1.7)<.01,'missed the floor on '+date);
                mote.camera.walking = false;
                return Math.hypot(...mote.camera.eye);
            };
            mote.go('impact');
            const before = await height(0);
            const after = await height(1);
            const rewind = await height(0);
            const cut = (before-after).toFixed(2)+' m, rewind '+(rewind-before).toFixed(2)+' m';
            expect(before-after>55 && Math.abs(rewind-before)<.3,cut);
            mote.go('duststorm');
            const dune = await height(0);
            mote.go('moon');
            mote.wind(240);
            mote.go('duststorm');
            const shift = (await height(0))-dune;
            expect(Math.abs(shift)>.05,'no measurable drift at the dune, '+shift);
            summary.push('dune height change '+shift.toFixed(2)+' m');
            document.getElementById('event-clean').click();
            expect(document.documentElement.hasAttribute('data-clean'),'controls still visible');
            window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}));
            expect(!document.documentElement.hasAttribute('data-clean'),'lost controls');
            mote.go('lake');
            expect(!event.name && document.getElementById('phenomena').hidden,'stale event on Earth');
            expect(!mote.errors.length,mote.errors.join(', '));
            return cut+'. Visible / moving pixels '+summary.join(', ');
        })()`,180000);
        if (page.trouble.length) throw new Error(page.trouble.join(', '));
        return info;
    } finally { await page.close(); }
}
