/** WHY: GPU timestamps end before Chrome presents the canvas. Check frame
 * cadence in the actual game window too. Called only after the load check. */
import { events } from '../src/world/phenomena.ts';
import { openPage, ready } from './chrome.ts';

export async function viewer(url: string): Promise<void> {
    if (process.platform !== 'linux' || !process.env.DISPLAY) throw new Error('The viewer benchmark needs a Linux X11 desktop.');
    const macro = process.argv.includes('macro');
    const pollen = process.argv.includes('pollen');
    const fish = process.argv.includes('fish');
    const mars = process.argv.includes('terraform');
    const tour = process.argv.includes('phenomena');
    const stops = tour ? events : mars ? ['dry','melt','seed','blue','beach','meadow'] : fish ? ['shoal','open','cross','join','gold'] : pollen ? ['flower','unfold','dragonfly','orbit','close'] : macro ? ['ant','beetle','firefly','ladybird','orbit','facets'] : ['fox','turn','move','grove','lake','bear','wolves'];
    const page = await openPage(url + '?fox&height=1440', { viewer: true });
    try {
        await ready(page, 90);
        const results = await page.evaluate<string[]>(`(async () => {
            const next = () => new Promise(resolve => requestAnimationFrame(resolve));
            const canvas = document.getElementById('view');
            const out = [mote.gpu.card + ', ' + canvas.width + ' x ' + canvas.height + ', window frame intervals'];
            const camera = mote.camera;
            const macro = ${macro};
            const pollen = ${pollen};
            const fish = ${fish};
            const mars = ${mars};
            const tour = ${tour};
            let departure = 0;
            if (mars) {
                mote.go('terraform');
                await mote.renderer.thaw.load();
                mote.terraform(0);
            }
            if (pollen) {
                mote.go('bloom');
                const paths = mote.renderer.life.wildlife.pollen;
                await paths.load();
                if (!paths.ready) throw new Error('Missing pollen paths.');
            }
            for (const name of ${JSON.stringify(stops)}) {
                if (tour) {
                    mote.go(name);
                    const event = mote.renderer.events;
                    for (let i=0;!event.ready;i++) {
                        if (i>600 || event.error) throw new Error(event.error||name+' unavailable');
                        await next();
                    }
                    mote.moment(name==='impact' ? .19 : name==='shards' ? .26 : .13);
                } else if (mars) {
                    if (name==='beach') document.getElementById('terra-shore').click();
                    mote.terraform({dry:0,melt:0.19,seed:0.58,blue:1,beach:0.55,meadow:1}[name]);
                    if (name==='beach') {
                        for (let i=0; i<480 && Math.abs(mote.walker.clearance-1.7)>0.1; i++) await next();
                    }
                } else if (fish) {
                    if (name==='shoal') mote.go('fish');
                    if (name==='open' || name==='gold') {
                        mote.go('fish');
                        mote.swim(name==='gold');
                        departure = mote.wind();
                    }
                    const elapsed = {shoal:0,open:3.5,cross:6.4,join:10.4,gold:6.4}[name];
                    for (let i=0; mote.wind()-departure<elapsed; i++) {
                        if (i>2400 || document.hidden) throw new Error('The guided swim stopped.');
                        await next();
                    }
                } else if (pollen) {
                    if (name==='flower') mote.bloom(0);
                    if (name==='unfold') document.getElementById('bloom-fly').click();
                    if (name==='dragonfly') mote.bloom(1);
                    if (name==='close') {
                        mote.go('bloom');
                        mote.bloom(1);
                        for (let i=0;i<4;i++) canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:-225}));
                    }
                } else if (macro) {
                    if (name !== 'orbit' && name !== 'facets') mote.go(name);
                    document.getElementById('macro-eye').click();
                    if (name === 'facets') {
                        for (let i = 0; i < 8; i++) canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:-225}));
                    }
                } else if (name !== 'turn') mote.go(name === 'move' ? 'fox' : name);
                if (!fish || name==='shoal') {
                    for (let i=0;i<((tour || mars || macro || fish || (pollen && name!=='unfold')) ? 120 : 60);i++) await next();
                }
                if (tour) document.getElementById('event-play').click();
                if (mars && (name==='melt' || name==='seed')) document.getElementById('terra-play').click();
                const gaps = [];
                if (name === 'move') camera.held.add('KeyW');
                let last = await next();
                const start = last;
                while (last - start < 2500) {
                    if (document.hidden) throw new Error('The viewer was hidden during the benchmark.');
                    if (name === 'turn') camera.turn(0.012);
                    if (name === 'orbit') canvas.dispatchEvent(new PointerEvent('pointermove',{buttons:1,movementX:4}));
                    const now = await next();
                    gaps.push(now - last);
                    last = now;
                }
                if (name==='unfold' && mote.bloom()<0.5) throw new Error('The flight did not start.');
                camera.held.delete('KeyW');
                gaps.sort((a,b) => a - b);
                const ms = q => gaps[Math.ceil(gaps.length*q)-1].toFixed(1);
                const fps = 1000*gaps.length/(last-start);
                out.push((tour ? 'phenomena ' : mars ? 'Mars ' : fish ? 'fish ' : pollen ? 'pollen ' : macro ? 'eye ' : '') + name + ' ' + fps.toFixed(1) + ' fps, median ' + ms(.5) + ' ms, p95 ' + ms(.95) + ' ms, worst ' + ms(1) + ' ms');
            }
            if (mote.errors.length) throw new Error(mote.errors.join(', '));
            return out;
        })()`,120_000);
        for (const row of results) console.log(row);
        if (page.trouble.length) throw new Error(page.trouble.join('\n'));
    } finally {
        await page.close();
    }
}
