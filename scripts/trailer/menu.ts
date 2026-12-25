/** WHY: the Tab menu is part of the page, and the film records only what the card draws. So the menu is
 * photographed by itself, as it opens and again with one row lit, and the cut lays those pictures over the
 * film where a take says the menu was opened. Nothing of it is drawn by the film: the pictures are the
 * page's own, and the row is lit by the menu's own arrow keys. The film never types into the search: the
 * whole list stays in the picture, since the list is what there is to visit.
 *
 * A picture of the page has no see-through part. So the menu is photographed twice with everything else
 * hidden, on black and on white: what differs between the two is how much shows through. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import type { Page } from '../chrome.ts';

/** Seconds: the menu before a row is lit, the row held, and the fade in and out. */
const OPEN = 0.5, HOLD = 0.75, FADE = 0.15;
/** The menus of the film by what they jump to: the row that lights up, the world the menu is opened on,
 * and the seconds before the row is lit where that is not `OPEN`. The first shows the list for a while. */
export const MENUS: Record<string, { row: string; on: string; open?: number }> = {
    moon: { row: 'Moon', on: 'earth', open: 2.6 },
    frost: { row: 'Mars ice cap', on: 'moon', open: 1 },
    lava: { row: 'Venus rifts', on: 'mars' },
    scarps: { row: 'Mercury cliffs', on: 'venus' },
    volcano: { row: 'Io · Lava fountains', on: 'mercury' },
    crevasse: { row: 'Europa ice', on: 'io' },
    geysers: { row: 'Enceladus · Ice jets', on: 'europa' },
    icefield: { row: 'Saturn · Ring crossing', on: 'enceladus' },
    aurora: { row: 'Jupiter · Northern lights', on: 'saturn' },
    tundra: { row: 'Tundra', on: 'jupiter' },
    savanna: { row: 'Savanna', on: 'earth' },
    canopy: { row: 'Canopy', on: 'earth' },
    solar: { row: 'Solar system', on: 'earth' },
};
/** How long a menu is in the picture, from the key to the choice. */
export const shown = (key: string): number => (MENUS[key]!.open ?? OPEN) + HOLD;
const still = (dir: string, key: string, lit: number): string => `${dir}/${key}-${lit}.png`;
/** Whether every picture the cut needs is there. */
export const taken = (dir: string, keys: string[]): boolean => keys.every(key => existsSync(still(dir, key, 1)));

/** Photographs the menus named, as opened and with the row lit, and fails if the arrows never reach the row. */
export async function photograph(page: Page, dir: string, keys: string[]): Promise<void> {
    mkdirSync(dir, { recursive: true });
    const alone = (ground: string): string => `body > :not(#destinations) { visibility: hidden !important } `
        + `html, body { background: ${ground} !important } #find-world { caret-color: transparent }`;
    const on = (ground: string): Promise<boolean> => page.evaluate<boolean>(`(async () => {
        const style = document.querySelector('#alone') ?? document.head.appendChild(Object.assign(document.createElement('style'), { id: 'alone' }));
        style.textContent = ${JSON.stringify(alone(ground))}; await film.wait(0.1); return true; })()`);
    const picture = async (file: string): Promise<void> => {
        const black = `${file}.black.png`, white = `${file}.white.png`;
        await on('#000');
        await page.screenshot(black);
        await on('#fff');
        await page.screenshot(white);
        // White less black is what shows through. The black picture is the menu's colour times its cover.
        execFileSync('ffmpeg', ['-hide_banner', '-nostdin', '-loglevel', 'error', '-y', '-i', black, '-i', white, '-filter_complex',
            '[0]format=gbrp,split[b][c];[1]format=gbrp[w];[w][b]blend=all_mode=difference,extractplanes=g,negate[a];'
            + '[c][a]alphamerge,unpremultiply=inplace=1,format=rgba', '-frames:v', '1', file], { stdio: 'inherit' });
        rmSync(black);
        rmSync(white);
    };
    let stands = '';
    for (const key of keys) {
        const menu = MENUS[key]!;
        if (menu.on !== stands) await page.evaluate(`(async () => { mote.go('${menu.on}'); await film.wait(2); return true; })()`, 60_000);
        stands = menu.on;
        const open = await page.evaluate<boolean>(`(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Tab' })); await film.wait(0.3);
            return document.querySelector('#destinations').open; })()`, 60_000);
        if (!open) throw Error(`the menu did not open on ${menu.on}`);
        await picture(still(dir, key, 0));
        const presses = await page.evaluate<number>(`(() => { const lit = () => document.querySelector('#destinations [aria-current]')?.textContent.trim().replace(/\\s+/g, ' ') ?? '';
            for (let i = 0; i < 200; i++) { if (lit().startsWith(${JSON.stringify(menu.row)})) return i;
                window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown' })); }
            return -1; })()`);
        if (presses < 0) throw Error(`the arrows never light "${menu.row}" in the menu`);
        await picture(still(dir, key, 1));
        console.log(`  menu: "${menu.row}" is lit after ${presses} presses of the arrow on ${menu.on}`);
        await page.evaluate(`(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Tab' })); await film.wait(0.2); return true; })()`);
    }
}

/** What lays one menu over the film from `at` seconds on: its two pictures as inputs, the first of them
 * numbered `first`, and the steps from the stream `under` to the stream `over`. */
export function laid(dir: string, key: string, at: number, first: number, under: string, over: string): { inputs: string[]; steps: string[] } {
    const open = MENUS[key]!.open ?? OPEN, menu = `m${first}`;
    return {
        inputs: [0, 1].flatMap(lit => ['-loop', '1', '-framerate', '60', '-t', (lit ? HOLD : open).toFixed(3), '-i', still(dir, key, lit)]),
        steps: [
            `[${first}:v][${first + 1}:v]concat=n=2:v=1:a=0,format=rgba,fade=t=in:st=0:d=${FADE}:alpha=1,`
            + `fade=t=out:st=${(open + HOLD - FADE).toFixed(3)}:d=${FADE}:alpha=1,scale=out_color_matrix=bt709:out_range=tv,format=yuva420p,`
            + `setpts=PTS+${at.toFixed(3)}/TB[${menu}]`,
            `[${under}][${menu}]overlay=eof_action=pass:format=yuv420[${over}]`,
        ],
    };
}
