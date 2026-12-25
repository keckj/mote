/** WHY: the navigator, playback and rendering agree on one set of visits.
 * Each visit runs in local metres. Every observer can leave the shot. */
import type { Body } from './solar.ts';
import type { Vec3 } from '../camera.ts';

interface Phenomenon {
    title: string; words: string; world: Body; count: number; duration: number;
    data?: URL; records?: number; solid?: boolean;
}

export const phenomena = {
    volcano: { title: 'Io · Lava fountains', words: 'volcan lave eruption', world: 'io', count: 65536, duration: 14 },
    duststorm: { title: 'Mars · Dust devils', words: 'tornades tempête sable', world: 'mars', count: 98304, duration: 24 },
    comet: { title: 'Twin tails', words: 'comète poussière ions', world: 'moon', count: 196608, duration: 24 },
    geysers: { title: 'Enceladus · Ice jets', words: 'encelade glace geyser', world: 'enceladus', count: 98304, duration: 26 },
    aurora: { title: 'Jupiter · Northern lights', words: 'aurores polaires éclairs orage', world: 'jupiter', count: 131072, duration: 18 },
    icefield: { title: 'Saturn · Ring crossing', words: 'saturne anneaux blocs', world: 'saturn', count: 65536, duration: 32, solid: true },
    impact: { title: 'Moon · Meteor strike', words: 'lune météorite cratère', world: 'moon', count: 65536, duration: 13 },
    starlings: { title: 'Starling murmuration', words: 'étourneaux nuée oiseaux', world: 'earth', count: 262144, duration: 23,
        data: new URL('./starlings.bin',import.meta.url), records: 262144 },
    medusae: { title: 'Luminous jellyfish', words: 'méduses bioluminescence', world: 'earth', count: 128*2048, duration: 17,
        data: new URL('./medusae.bin',import.meta.url), records: 128 },
    loops: { title: 'Sun · Magnetic arches', words: 'soleil plasma éruptions arches', world: 'sun', count: 8192*32, duration: 16,
        data: new URL('./loops.bin',import.meta.url), records: 8192 },
    shards: { title: 'Cinder · Break and reform', words: 'explosion destruction planète fragments', world: 'moon', count: 65536*32, duration: 18, solid: true,
        data: new URL('./shards.bin',import.meta.url), records: 2*65536 },
} satisfies Record<string,Phenomenon>;

export type EventName = keyof typeof phenomena;
export const events = Object.keys(phenomena) as EventName[];
export const isEvent = (name: string): name is EventName => Object.hasOwn(phenomena,name);
export const details = (name: EventName): Phenomenon => phenomena[name];

export interface Site {
    origin: Vec3; x: Vec3; y: Vec3; z: Vec3; scale: number;
}
