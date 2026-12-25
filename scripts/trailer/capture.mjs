/** WHY: film a real earlier build beside the working tree without ever checking it out.
 * Only one GPU context is alive at a time. Frames are numbered in edit order. */
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openPage, ready } from '../chrome.ts';
import { cameraRig } from './camera.mjs';

const original = '30d4bf3f0c1a02922ed5a49c8003cacb84ddb804';
const matches = ['lake','falls','grove'];
export const fps = 30;
const cuts = [
    ['drop',3,12], ['lake',12,18], ['falls',18,21], ['grove',21,24], ['wolves',24,27.5],
    ['ladybird',27.5,30.5], ['fish',30.5,34], ['starlings',34,38], ['icefield',38,42],
    ['terraform',42,48], ['shore',48,63],
];

export async function capture(out, height, selected = cuts.map(([name]) => name)) {
    const frames = join(out, 'frames');
    mkdirSync(frames, { recursive: true });
    const archive = mkdtempSync(join(out, 'archive-'));
    const places = {}, image = {};
    let server, page;
    const call = (method, ...args) => page.evaluate('rig.' + method + '(...' + JSON.stringify(args) + ')');
    try {
        const tar = execFileSync('git', ['archive', original, 'index.html', 'src', 'public'], { maxBuffer: 64 << 20 });
        execFileSync('tar', ['-xf', '-', '-C', archive], { input: tar });
        server = await createServer({ logLevel:'error', server:{ port:5290, strictPort:false, hmr:false, watch:null } });
        const { visit } = await server.ssrLoadModule('/src/world/valley.ts');
        for (const name of matches) visit({ look(from, to) { places[name] = { from, to }; } }, name);
        for (const before of [true,false]) {
            if (before && !selected.some(name => name === 'drop' || matches.includes(name))) continue;
            const host = before ? await createServer({ root:archive, configFile:false, logLevel:'error',
                server:{ port:5291, strictPort:false, hmr:false, watch:null } }) : server;
            try {
                await host.listen();
                page = await openPage(host.resolvedUrls.local[0] + '?still', { width:height*16/9, height });
                await ready(page,120);
                await page.evaluate('window.rig = (' + cameraRig + ')(' + JSON.stringify(places) + ');1');
                for (const [name,start,end] of cuts) {
                    if (!selected.includes(name)) continue;
                    if (before && name !== 'drop' && !matches.includes(name)) continue;
                    if (!before && name === 'drop') continue;
                    console.log(before ? '21 Dec' : 'Today', name);
                    const ref = await call('set', name, before, image[name]);
                    if (before && name !== 'drop') {
                        if (page.trouble.length) throw Error(page.trouble[0]);
                        image[name] = ref;
                        continue;
                    }
                    const count = (end - start) * fps;
                    for (let i = 0; i < count; i++) {
                        const frame = await call('frame',name,i/(count-1),i/fps);
                        // The three seconds after the end title open the film on the same shore.
                        const number = (start*fps + i) % (60*fps);
                        writeFileSync(join(frames, number + '.jpg'), Buffer.from(frame, 'base64'));
                    }
                    if (page.trouble.length) throw Error(page.trouble[0]);
                }
            } finally {
                await page?.close();
                page = null;
                if (before) await host.close();
            }
        }
    } finally {
        await server?.close();
        rmSync(archive, { recursive:true, force:true });
    }
}
