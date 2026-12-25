/** WHY: turn the French shooting script into an editable, replayable one-minute film.
 * Pass --frames with the previous frames directory to change the edit without flying again. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { capture, fps } from './trailer/capture.mjs';

const { values } = parseArgs({ options: {
    frames: { type:'string' }, height: { type:'string', default:'1080' }, script: { type:'boolean' },
} });
const height = Number(values.height);
if (![720,1080].includes(height)) throw Error('Use --height 720 or 1080');
const script = readFileSync('docs/trailer.md','utf8');
const cues = script.split('\n').filter(line => /^\| \d/.test(line));
const stamp = seconds => new Date(seconds*1000).toISOString().slice(11,23).replace('.',',');
let previous = 0;
const captions = cues.map((line,i) => {
    const [,from,to,words] = line.split('|').map(s => s.trim());
    if (!(+from >= previous && +to > +from && +to <= 60 && words)) throw Error(line);
    previous = +to;
    return [i+1,stamp(+from)+' --> '+stamp(+to),words.replaceAll('<br>','\n'),''].join('\n');
});
if (!captions.length) throw Error('No timed lines in docs/trailer.md');
mkdirSync('scratch',{ recursive:true });
const out = mkdtempSync('scratch/premier-lac-');
const title = join(out,'Le-premier-lac');
console.log(out);
writeFileSync(title+'.md',script);
writeFileSync(title+'.srt',captions.join('\n'));
if (!values.script) {
    const ffmpeg = args => execFileSync('ffmpeg',['-hide_banner','-nostdin','-loglevel','error','-n',...args],{ stdio:'inherit' });
    execFileSync('ffmpeg',['-version'],{ stdio:'ignore' });
    if (!values.frames) await capture(out,height);
    const frames = values.frames ?? join(out,'frames');
    // The opening is shot last. A partial set could otherwise export a short film as a success.
    for (let i = 0; i < 60*fps; i++) {
        if (!statSync(join(frames,i+'.jpg')).size) throw Error('Empty frame ' + i);
    }
    const filter = [
        '[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,ass=scripts/trailer/titles.ass[film]',
        '[1:v]format=rgba,fade=t=in:st=0:d=0.32:alpha=1,fade=t=out:st=2.03:d=0.32:alpha=1,setpts=PTS+57.43/TB[mark]',
        '[film][mark]overlay=(W-w)/2:(H-h)/2-H*0.05:eof_action=pass[v]',
    ].join(';');
    ffmpeg([
        '-framerate',String(fps),'-i',join(frames,'%d.jpg'),
        '-framerate',String(fps),'-loop','1','-t','2.4','-i','assets/logo/mote-gs-logo.png',
        '-i','assets/media/le-premier-lac.m4a','-i',title+'.srt',
        '-filter_complex',filter,'-map','[v]','-map','2:a','-map','3:s',
        '-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
        '-c:a','copy','-c:s','mov_text','-metadata:s:s:0','language=fra','-disposition:s:0','0',
        '-metadata','title=mote.gs · Le premier lac','-movflags','+faststart','-t','60',title+'.mp4',
    ]);
    console.log(title+'.mp4');
}
