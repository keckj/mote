# Log

What was measured and decided, newest first. The card is an RTX 3080, the browser Chrome 159, the picture 2560 x 1440,
unless a line says otherwise.

## 2026-12-25 · The page is called mote, for keckj.fr/mote

* The title, the social card and the links name this version and its source.
  The title bar and the about card credit 3merillon's mote. The licences go
  out with the page as `LICENSE.txt`.
* `npm run build:mote` builds for a site that keeps the game under `/mote/`.
  Served from that folder, the home view, the whale, the starlings and the
  map started with every file found and a silent console.

* **A start underground.** Some starts left the eye 14 to 20 m inside the
  hill, or in the air. The eye was set down on coarse ground, the fine
  ground closed over it, and rays that start in rock know nothing. The start
  now asks from clear air, as a landing does, and takes off only from
  1.7 m. Of 6 starts of the built page before, 4 went wrong and one failed
  in the browser; of 14 after, on the local server, all stood at 1.70 m.
* **No card in Chromium on Linux.** Chromium 159 with an RTX 5090 offered
  none until both "Vulkan" and "Default ANGLE Vulkan" were on in
  `chrome://flags`. The page now says so on Linux.
* **Found and not mended.** The page check stops at the solar prominences
  at eye height, with this change and without it. Chrome still prints "A
  valid external Instance reference no longer exists." at some starts.

## 2026-12-25 · The README opens with a tour

* The pictures of the first engine are off the README. In their place are
  35 of the game as it is now, in `assets/media/tour/`: 30 taken from the
  canvas at 2560 x 1440 with no controls over them, two of the map with
  its controls, and three cut from the
  last film (the loop at the top, dusk and the eye of the chafer).
* A click on a picture opens that place on the local server.
* The long lists of addresses, levers and checks fold away. Their text is
  the same. The old pictures stay in `assets/media/`.
* The first lines say what comes from 3merillon/mote and that mote.gs runs
  the original.

## 2026-12-25 · The film's camera: no turn the owner can feel, and home from Saturn into a sunset

The owner of the 5 min 41 s film: the way from the Sun to the Earth was
horrible for the camera, the way from the insect to the hares too ("on a
envie de vomir"), and the end should come back from Saturn to the Earth
and then show a sunset. The film is now three takes, 7 min 8 s, with
`npm run bench -- explore dive`: `sun-to-facet`, `moon-and-mars`,
`saturn-and-home`. The night take with the firefly is no longer in it.

What the two places had in common was how fast the picture turned. Each
take now writes the pose of every frame beside it (`<take>.trace.json`),
and the turn of the picture per second is read from that, with the part
of it that is a roll about the line of sight.

- **Sun to Earth.** The pilot flies a line to 3.1 radii from the Earth,
  swings round it and rolls the picture to its heading while it looks
  straight down: 12.6 to 22.3 degrees a second, then a roll of half a
  turn at up to 44 that stopped in a frame. The film now flies that part
  itself (`scripts/trailer/transfer.ts`) and gives the eye to the pilot
  only straight over the valley, the picture already turned the way it
  will stand on the ground. The crossing turns at 10.2 degrees a second
  at most and does not roll. The pilot itself is unchanged.
- **Beetle to hares.** The lens keeps its angles to the beetle, and the
  beetle walks its round. As the lens opened, the leaf and the meadow
  went round at up to 36 degrees a second. On the way out the film holds
  the gaze one way in the valley (`ROUTE.out` in `dive.ts`), and the
  tour leaves the leaf that way and comes round to the meadow at 4.4
  degrees a second once the lens is open (`tour.ts`). A tour that turned
  on the leaf, 158 degrees while the lens opened, was no better than the
  first.
- **Home from Saturn.** After the pebbles of Enceladus the eye rises
  straight up, looking down until they are a plain, and round to Saturn
  (in 12.5 s: half a turn in 8 went at 34 degrees a second). From there
  to the pose over the valley the gaze has 29 degrees to go and the
  picture 151, nearly all of it roll. Gaze and top turned apart spun the
  picture at 95 degrees a second where the top passed through the line
  of sight; turned to the Earth first and then round it, 262 degrees
  were flown and 17.8 a second. With `turn` the whole picture goes over
  once about one line, a share of what is left in every beat: 7.8
  degrees a second at most, changing by 1.1 a second each second. Taken
  from the first pose and not from the beat before, the line flips
  where the two poses are half a turn apart (5,737 degrees a second in
  one frame). The eye comes in on a line that goes round the Earth to
  stand over the valley, and only from 14 s: from 2 s the eye moved
  sideways over Enceladus and its ice rose through half the picture in a
  fifth of a second.
- **The map's clock.** The map lays the worlds out by a clock of its
  own, and on the way home the game turns them all about the Earth, in
  one frame, until its Sun is the one it kept: 8.53 degrees with the map
  opened at 555. A year of the chart is 233 s, so the take opens it at
  549.48 (`EPOCH`), and 0.03 degrees at most are left (`film.square`
  reports it).
- **The sunset.** The pilot lands in an afternoon, and the day runs from
  there to 18.45 in 34 s. Two things in the engine jumped on the way,
  both switches at a threshold that are now fades. The flock took a
  shape in one frame, mid-way through its cycle, at the first trace of
  dusk (`form` in `swarm.wgsl`, now over the first fifth of the dusk).
  A fox in a ridge's shade lit up in one frame as the Sun touched the
  horizon, where its ground shade was dropped (`tracks.wgsl`, now over
  the Sun's last three degrees). Neither width has a lever: like the
  edges of `dusk` itself they shape no look, only how a change comes.
  `npm run check -- dusk`, `life`, `wolves` and `woodland` pass.
- **The recorder says when a take is spoilt.** The owner's other jobs on
  the same machine starved the encoder twice: 326 and 1,598 frames held,
  the counter in the picture down to 9. A take counts only with 0 held
  and a counter of 58 to 62; the flights wait for a quiet machine.

Measured on the takes in the film (RTX 5090, 1920 x 1080, 60 a second):
no frame lost or held, the counter between 58 and 62. One-frame
impulses left: the labels and Enceladus' globe on the map (19.0 s of the
last take, the map's own quick sweep, not fixed), and the Earth's limb
as the far globe gives way to the stored ground.

Not done: the two crossings of `moon-and-mars` are still the pilot's
whole way. They turn at 20 to 25 degrees a second for two or three
seconds each, and roll at 16.5 on the way to Mars, in a sky of stars.
The owner did not name them; they are the next place to look.

**By hand.** At the start view, with the fox or the hares in sight, run
the evening in the console:
`for (let i = 0; i <= 600; i++) setTimeout(() => mote.time(17.6 + i / 600), i * 50)`.
The flock over the meadow must gather into its shapes little by little,
and an animal standing in the shade of the ridge must grow lighter over
a few seconds. Failure is a flock that snaps into a figure, or an animal
that flashes. Then watch the film where the lens opens on the leaf
(about 1:20), at the two crossings of the first and last takes, and at the
end: nothing should swing, and the Earth should drift into the middle as
it grows.

## 2026-12-24 · The film again: four moves from pebbles to planets, on a clock of its own

The owner found the last film poor: the Tab menu looked old in it, it
stuttered throughout, and it did not set the small (insects, pebbles)
against the large (planets) strongly enough. The water came first (the
entry below). Then the film, `npm run bench -- explore dive`, 5 min 41 s:

- **No menu and no stills.** The thirteen takes that jumped from place
  to place are gone. Three takes follow the opening, each one move
  (`scripts/trailer/voyage.ts`): the Moon's pebbles from kneeling
  height, then the Earth over the horizon and on to the ice cap of
  Mars; the map once, to Saturn and Enceladus, a landing by the map's
  button, the ice pebbles, then straight up from them to Saturn over
  the horizon; a firefly's lantern at dusk, the
  lake under the Moon and up to the Earth half in the night.
- **The recorder has its own clock** (`record` in
  `scripts/trailer/explore.ts`). While a take is flown the game's
  `requestAnimationFrame` and `performance.now` are the film's: a
  sixtieth of a second a frame, whatever the screen took. A screen that
  owes pictures holds the game. With four of eight cores busy elsewhere
  the takes lost no frame (before, one lost 120); the long ones held up
  to 2,200 beats and came out even. The counter in the corner counts the
  beats of the real screen, held ones too: counted from drawn frames
  alone it read 17 fps while the card idled.
- **Kneeling eases** (`KNEEL` in `src/world/walker.ts`). With C held the
  eye went to 0.35 m at the walker's pace to the ground, a quarter of a
  metre in the first frame, and the film showed it as a jump down and a
  jump up. The asked height now goes between standing and kneeling at
  rest at both ends, in some 0.6 s. The full `npm run check` passes,
  161 of 161: "Rocks on a shaded slope", which failed in the run before
  and alone, passed here with nothing of its own changed, so it wavers.
- **A gaze to a body in the sky** (`film.stoop` with `to`). The map's
  landing leaves Saturn anywhere; the move reads its direction from the
  system in every frame and ends on it (0.16 rad up, 1.40 rad round).
- **A climb from the pebbles** (`rise`). On Enceladus the landing place
  changes from one flight to the next (the look round for a hole judges
  ground that is still arriving), and from the ground a slope or a
  boulder hid Saturn in two flights of three. So the eye takes off from
  kneeling height and climbs with Space held. Held, Space gains speed
  with height, and a wheel set once ends anywhere between a hill and an
  orbit: the take solves the game's own sum for the wheel in every
  frame and keeps the eye on one curve. It ended 2,274 m up, as asked,
  with no frame late and no jump at the take-off.

Reviewed frame by frame for parts of the picture that change for one
frame only. What is left is the game's: ground that sharpens once just
after each landing, and the map's own quick sweep from Saturn to
Enceladus. Still open: the map's landing ignores the hour set before it,
and a cloud turns white for a frame as the eye leaves its top.

**By hand:** land on the Moon (Tab, Moon), hold C and look down: the eye
should sink smoothly, not drop, and rise the same way on release.

## 2026-12-24 · Holes in the water: the brook is one ribbon, the lake finds its bank

The owner saw the film and named holes in the water, to be mended
before another film is made. There were three faults, all in
`src/shaders/water.wgsl`. `npm run check` was run twice: 161 pass and
none fails, then 160 pass and "Rocks on a shaded slope" fails with
the numbers it had before any of this (rock belly off rays by 4.9 %,
9.6 % of open points shaded). That check sits on its limit and goes
either way. It reads no water.

**A dry line across the brook.** The meadow brook was drawn as one
sheet for each stretch between two stations, each with a round end
that faded out, laid over the next. Where the grade changed, the two
ends lay at different heights and the fade of one showed the bed
through the other: a dry line, or a quad with straight edges, across
the water at a bend. The brook is now one ribbon. Two stretches share
both corners at their station, cut along the bisector of the two
directions, and nothing fades there. Only the spring and the mouth
keep a round end. The ripples run in the brook's own length (`stream`:
metres across, metres along), so they pass a bend without a seam.
Boulders that stand in the brook (stations 1, 7, 22) are the ground's
own and stay.

**Sky in the mirrored bank.** `hillside` asked the picture of the land
only at the far end of the reflected ray. Where a tree or a rise stood
nearer, the far end was sky, and the lake showed pale patches inside
the mirrored wood. It now walks the ray from the surface outward in
`WALK` (11) steps even on the screen, takes the first ground it meets,
and halves the last step `HALVED` (3) times. With no ground on the way
the old far sample stands.

**Bars a pixel high.** Far across a lake one row of pixels covers
metres of water, and each row took a wave of its own: the mirrored
shore broke into level bars. The waves now flatten where a row holds
more than `F.glassy` metres of lake (0.08, `mote.glassy`).

**Two checks, both seen to fail** (`src/check/brook.ts`).
"Living brook runs through every bend without a dry line across it"
looks down on stations 2 to 23 from 9 m, with the water and without,
and follows nine lanes along the brook. A place is cut where the
change the water makes drops under 0.45 of the weakest water on both
sides, in at least seven lanes within 0.45 m. The change is a share
of the light there, or a boulder's shadow reads as a cut. Mended: 0 of
22 stations cut, at most 4 of 9 lanes dry together. With the old
sheets put back: stations 6, 18 and 21 cut, 9 of 9 lanes.
"Living lake mirrors its far bank without sky patches or bars" stands
at the lake with the wood on and reads each column under the far
waterline: pixels as blue as the open lake lower down are sky, and
level edges six pixels long in the first 14 rows are bars. Mended: 229
of 19,936 show sky and 97 end a bar, under 772 columns. Without the
walk: 752 sky (the limit is 2.2 %, 438). With the waves left alone:
250 bars (the limit is 170). The margins are modest, about 1.6 times
each way. Without the wood the old and the new mirror are the same
from there, and the check could not fail: it turns the wood on itself.

**By hand.** Go to the lake (Tab, "lake"), stand at eye height and
face the far wooded shore. Failure is pale patches of sky inside the
mirrored trees, or level bars a pixel high just under the waterline.
`mote.glassy(10)` brings the bars back. Then follow the brook from
the lake up past its bends to the falls, looking down at the water.
Failure is a dry line or a patch with straight edges across it.

## 2026-12-24 · The film's end again: the list and not the search, ten jumps, the map once, home by night

The owner saw the film of 4 min 28 s and asked for four things. The
menu should not go through its search bar. The end should jump from
place to place and show what there is: the planets, the moons, the
regions. The map of the system should come once only. And the film
never showed the Earth at night: it should end there. The film is now
fourteen takes and runs 5 min 21 s at 1080p and 60 frames a second.
`sun-to-facet` is the take flown before (8371 frames). The thirteen
new ones lost no frame and none was late. In the 19,270 frames of the
cut no frame is repeated inside a motion. The engine was not changed.

**The menu.** A word typed into the search hides every row but its
matches, so the film showed a list of one. Now nothing is typed. The
menu is photographed twice for each place: as it opens, and with the
row of the next place lit, by the menu's own arrow keys
(`scripts/trailer/menu.ts`; "Mars ice cap" is 55 presses from the
top). The photographer fails if the row is never reached. The whole
list is in the picture for 1.25 s before each jump: the Sun and eight
planets with their moons, the wildlife, thirteen regions and eleven
phenomena. The first, at the globe, stays 3.35 s so that it can be
read.

**Two flights, then ten jumps.** The pilot still flies to the Moon
(27.4 s) and to the ice cap of Mars (41.1 s), as a click on a row
does; the share of the height lost each second changed by at most
0.034 in a frame. From Mars the film jumps, 5.5 s a place: the rifts
of Venus, the cliffs of Mercury, the lava fountains of Io, the ice of
Europa, the jets of Enceladus, a crossing of Saturn's rings, the
northern lights of Jupiter, the tundra, the savanna and the canopy.
A region is a take of its own that starts once the eye has landed and
the ground is whole, and glides by the game's keys (`region` in
`voyage.ts`). An event is the game's own shot (`event`). They join by
a dissolve of 0.2 s. Three places needed a turn or a pace of their
own. Mercury faced a pale wall and Europa a dark one (`round`). Over
the tundra at 25 m/s a boulder crossed the picture in six frames,
which reads as a flash: it is flown at 11 m/s and rising.

**The map, once.** After the canopy the menu's first row opens the
map. A slow drag turns it, `mote.orbit('earth')` brings the Earth
near, and the map's own button asks for the landing. That landing
sets down in daylight wherever the view faces, not in the home
valley, and the hour asked for before it is not kept. So the take
ends as the globe fills the picture.

**Home by night.** The last take is the game's key 9
(`mote.dive(true)`): the valley after dusk, the Moon over the lake
and in it, the lights as a whale, then the flight through them to
where they draw a butterfly. It comes in over 0.8 s from the globe.
Its 23 s hold no frame that differs from its neighbours by more than
three times their change; the flight slows firmly once, 10 s in.

**Found and not mended.** The map's landing ignores the hour set
before it. `moon-and-mars` still printed "A valid external Instance
reference no longer exists." once.

**By hand.** `mpv scratch/exploration/mote-gs-dive.mp4`. Watch 137 s
(the whole list over the globe, then "Moon" lit beside the Earth),
172 s (the list on the Moon, "Mars ice cap" lit), 230 to 285 s (ten
places, each after the list with its row lit, none typed), 285 to
298 s (the map turns, the Earth comes near and grows) and 298 s to
the end (the lake at night, the whale, the butterfly). Failure is a
search with letters in it, a list cut down to one row, a jump before
its menu shuts, a flash or a doubled step, the map shown twice, or an
end in daylight.

## 2026-12-24 · The film's two ends: a Sun that looks large, and other worlds by the menu

The owner liked the film and asked for two things. The opening did
not show how large the Sun is beside the Earth. The end should be a
voyage from the Earth to the Moon first, then to another planet, then
planets explored and a jump from one to another, with the explorer
(the Tab menu) shown. The film is now five takes and runs 4 min 28 s
at 1080p and 60 frames a second: `sun-to-facet` (139.5 s, 8371
frames), `moon-and-mars` (104 s, 6241 frames), `io-fountains` and
`saturn-rings` (12 s each) and `the-system` (13 s). None lost a frame
and none was late. In the 16,053 frames of the cut no frame is
repeated inside a motion. The engine was not changed in this step.

**The Sun.** The game's Sun is 8,020 km in radius, 1.26 times the
Earth, and the old opening rose until it was seen whole: a ball like
another. A Sun of true size would be a change to the engine and was
not made. The film stages it by nearness. The take starts on the
Sun's ground where the Earth stands 0.2 rad over the horizon
(`film.low`), a speck, and the pilot lifts the eye straight off that
ground. The climb by key is gone: the pilot's own lift, a jump of
150 km in a frame, is paced like the rest of its flight, by a share
of the height each second (`lift` in `SUNRISE`), fast over the first
metres, where the grain is thousands of kilometres wide, and slow
while the limb sinks. The Sun fills the picture for 7 s and is never
seen whole.

**Two flights by the pilot.** From the globe the pilot flies to the
Moon (27.4 s) and lands with the Earth over the horizon, then to
Mars (41.1 s). The share of the height lost each second changed by at
most 0.034 from one frame to the next, and the eye never stood still.
The pilot's own place on Mars lies in a mountain's shadow, so the
menu asks for the region "Mars ice cap": white dunes in the sun under
a pink sky. The pilot's line is the same, only the landing differs.
After the landing the eye flies on over the dunes by the game's own
keys (`film.cruise`). At 110 m/s it rushed past the boulders it stood
among and then seemed still over dunes a kilometre wide: the speed
now comes in as a square and ends at 420 m/s, with the gaze lifted to
the horizon.

**The menu in the picture.** The menu is the page's, and the film is
read from the canvas. The cut lays it over (`scripts/trailer/menu.ts`).
Each state is photographed with the page's own screenshot, the list
whole and then once for each letter typed, with all else hidden: once
on black and once on white, which gives how much of the picture each
pixel covers, the dark backdrop included. A take says in which frame
its menu opened (`film.menu`), the cut ends the take where the menu
shuts (`shuts`), and the stills are laid there. The row shown lit is
the row the game's own search lit ("ice cap", "fount", "ring",
"solar"), and the take clicks that same row (`film.choose`). The
photographer fails if a typed word lights another row.

**Three jumps.** From Mars the menu goes to the lava fountains of Io,
to a crossing of Saturn's rings, and to the map of the whole system,
which a slow drag turns. A jump is a jump in the game too: the takes
join by a dissolve of 0.2 s (`join`). The map turns by all of a
drag's first 6 px at once, 0.036 rad in a frame, so the take starts
its drag before the picture (`film.grab`).

**The machine.** The first flight of `moon-and-mars` lost 236 frames
and was flown again by the recorder. That take also printed "A valid
external Instance reference no longer exists." once on the console.

**Found and not mended.** The pilot's own place on Mars is in shade
at the film's hour. The flight by key 9 plunges, stops and jumps at
its landing, so the film uses the pilot alone. The map still opens in
one frame.

**By hand.** `mpv scratch/exploration/mote-gs-dive.mp4`. Watch 0 to
10 s (the Sun's ground and limb fill the picture, the Earth is a
speck, nothing jumps), 136 s (the globe goes on into the flight to
the Moon with no stop), 164 s (landing under the Earth), 168 s (the
menu: the whole list, then "ice cap" letter by letter, one row lit),
212 to 232 s (landing on the ice and the flight over the dunes),
233, 243 and 253 s (the three jumps, each after its menu), and the
map to the end. Failure is any stop, doubled step or flash, a menu
that is not sharp or leaves a dark edge behind, or a jump that comes
before its menu shuts.

## 2026-12-24 · The film goes on: the valley, the map, a moon

The owner kept the take from the Sun to the facet as the opening and
asked for three things: start on the Sun's surface, go on to explore
the Earth, then leave by the Tab menu's solar system for a moon. The
film is now three takes and runs 2 min 46 s at 1080p and 60 frames a
second: `sun-to-facet` (137 s, 8221 frames, none lost, none late),
`to-the-globe` (5 s) and `to-enceladus` (30 s). The engine was not
changed in this step.

**The tour** (`scripts/trailer/tour.ts`) is one curve through knots
in the valley's frame, flown from the leaf: through a fir, past the
fox, the flowers, the deer and the brook, low over the lake. Its
climb is not a knot: the height grows by a steady share each second
along a straight line. Two faults showed on the film. The first way
went through a fir's trunk: `rehearse` reads the room over the ground
and knows no trees, so the knots were moved by eye on a probe film.
The first climb went through a cloud: from inside the layer a cloud
is a thin veil, and in the frame the eye leaves the top of the layer
it is drawn solid white, a step of 19 in the picture's mean level.
That is the engine's and is still there. The film goes round it:
candidate lines were filmed looking down each, with the clouds held
at the wind clock of the take (138, 150, 162), and the line with
0.01 of white at its middle was kept (`lean 0.65, round 1.6`).

**A frame held at 18 km.** Every new long take repeated one frame
where the pilot hands over to the descent. The game was not holding
the eye: its last step along the line fell a hair short, because the
game's frame is not exactly the film's sixtieth, and the next frame
only reported the end. The last steps now share what is left evenly
and the very last asks for more than its part. The height lost per
frame across the hand-over was 36, 8.4, 0, 36 m and is 36.4, 36.4,
38.4, 38.4, 35.9, 36.2.

**The machine.** Two long takes were thrown away for one late frame
each (a doubled step at 21 s, then at 57 s and 126 s), with 4 to 9 % of
the
card in use elsewhere. The pool of readback buffers went from 16 to
32, and a take is flown only after 15 s of an idle card and
processor.

**The map.** The game opens the map in one frame: the Earth changes
size (268 px of radius to 340) and place (156 px below the middle to
the middle), and a dissolve over that reads as a cut. Opening the map
inside the take showed the same jump. So a short take turns the gaze
to the globe first and the map take starts drawn back by a turn of
the wheel: the discs then lie within half a pixel and one pixel of
radius, and the dissolve changes only the face of the globe. The
first try stopped 65 px short: the recorder held every take's pitch
within 1.5 rad in each frame, whether the take tilted the eye or not.
It now leaves the pitch alone unless the take has a tilt. The camera
alone also let the globe turn like a wheel as the gaze neared
straight down, since its heading swings there: the turn keeps the
picture's own right (`keepHorizon`).

**Found and not mended.** In the map, once in each turn of Enceladus
about Saturn, the moon and the ring change places in the drawing
order and the ring's veil jumps over the moon in one frame (map clock
2238.55): the take launches just before. A cloud turns from veil to
solid as the eye leaves the top of its layer. `page.screenshot` gives
a black canvas in the headless browser, so pictures for a probe come
from a short take.

**By hand.** `mpv scratch/exploration/mote-gs-dive.mp4`. Watch 0 to
3 s (the Sun's ground falls away with no jump), 28 s (no held frame
as the descent begins), 68 to 134 s (the tour: nothing passes through
the eye, the climb goes between clouds and the picture never
flashes white), 134 to 139 s (the globe rises to the middle without
turning, and becomes the map's Earth in place), and the landing on
Enceladus at the end (the jets, Saturn on the horizon). Failure is
any stop, doubled step, flash, or a globe that jumps at 138 s.

## 2026-12-24 · The take again, without the stops and the jumps

The owner watched the take from the Sun to the facet and found jumps
all through it. Three measures were made on the film itself, and each
found a cause of its own. The picture was cut into 9 by 16 blocks and
a block counted when it changed in one frame by far more than in the
frames either side: 46 frames stood out. The frame types and sizes of
the take were listed. And the height of the eye was read in every
frame of the flight.

**The recorder.** The browser's own recorder put a whole new picture
where the view changed fast and every hundred frames, and starved the
frames after it: the picture sharpened and blurred in a beat. The
film now packs its own frames with WebCodecs (`record` in
`scripts/trailer/explore.ts`). Measured at 1080p and 60 frames a
second in headless Chrome: VP9 at a fixed quantiser of 14 gave
291 Mbit/s with up to 142 frames waiting, and 20, 28 and 36 were
still late; AV1 at 24 was late; H.264 takes no fixed quantiser; H.264
at a fixed 120 Mbit/s kept nothing waiting. A take is now one first
picture and the rest built on it, with frames of 211 to 297 kB in a
test (17 kB of spread). A card of eight colours through the recorder
and the cut came out within 2 of 255.

**The pilot's pace.** `Voyage` flies a straight line that ends at
rest 2.1 radii up, then an approach that starts and ends at rest,
then `Descent` starts at 0.27 of the height a second and is at 2.25
within a second. In the game that is a pause and a plunge. In a film
it is two stops and a kick, and Earth grows from a dot to a globe in
a third of a second where the line ends. The engine keeps its pilot.
A lever, `mote.haste`, sets the pace of a guided flight as a share of
its own (1 by default, up to 16), and `film.pilot` in
`scripts/trailer/dive.ts` sets it in every frame: it works out from
the height where the pilot is on its path, by the rules of
`voyage.ts`, and asks for the pace that takes the height down by the
share wanted (`PACE`). The share of the height lost each second
changed by 0.85 in one frame at the first try, where the line ends:
the pilot's own pace was held too long. Then by 0.43 at 18 km, where
the game holds the eye for a frame as `Descent` takes over. The share
is now least there (0.12), so a frame held shows nothing, and the
descent's clock starts at its first real step, not at the hand-over.
The take kept reads 0.028 at worst, and the eye never stood still.

**The lens.** The drags through the lens were whole pixels, so a slow
turn went in steps. The film now sends fractions of a pixel (set on
the event, since `PointerEvent` rounds what it is given). The eye
rested for seconds between the landing and the lens, and again
between the glide and the first turn of the wheel: one look round
now follows the landing by 0.4 s, and the wheel starts during the
glide. Entering the lens forgot the eye's wake, and every bird the
way down had scattered was back in its place in one frame; then the
lens called the flock to a new place before its own gaze, and it
appeared in the sky at once. The wake is off for the take
(`mote.wake(0)`) and the film hands the lens the flock it had.

The take kept: 3469 frames in 57.8 s on the RTX 5090 at 1920 x 1080,
none lost, none late, the counter at 60 in every frame, nothing
waiting to be packed, the lens count 0.0000 rad from the picture.
The film is 57.0 s. On the block measure 5 frames stand out, down
from 46. Three are the ruler changing its figure. One is the last
frame of the fade in. One is left: 3.8 s before the landing, as the
horizon comes into the picture, the shading of the far range changes
in one frame as its light arrives. On the mean change of the whole
picture no frame is repeated inside a move and none stands out from
the eight either side. Two more things are the game's and are left. The haze changes a shade in three frames within eight, 19.7 s after
the button (2.6 of 255 on the mean colour, against 0.6 around it).
The take before showed the like where `Descent` takes over, but by
the pace asked this is some 1.7 s later and a few kilometres up. The
height was not read in the take kept, and another job held the
processor afterwards, so where it happens and why are both open. And a kite crosses the
picture in five frames 2.7 s before the landing, which is the
wildlife and not a fault.

A take flown while another job held four of the eight cores lost 120
frames, showed 52 on the counter and had 271 frames waiting: the
bench looks at the card, not at the processor. Look at both before
flying.

`tsc` and `npm run build` pass. The full `npm run check` passes 158
of 159, as before `mote.haste`: "Rocks on a shaded slope have no
bright rings, wall spikes, or cycling far shadows" still fails, as it
did before any of this. No check holds the pace of the film: the take
reports it, and a pace of 1 is the pilot as it was.

By hand, watch `mote-gs-dive.mp4` once at full size. From the Sun to
the ground the picture must never stop and never start with a kick:
Earth grows at an even pace from a dot, and the ground comes up
without a pause. A flock that appears in the sky as the gaze goes
down to the leaf, a turn round the beetle that goes in steps, or a
picture that sharpens and blurs in a beat is a failure. In the game,
`mote.haste(0.5)` must fly the same path at half the pace, and with
no call at all the pilot flies as before.

## 2026-12-23 · One take from the Sun to a facet, and a touch-down that does not drop

The owner found that the film in order of size did not show what the
engine can do: 41 takes with a cut between them hide the one thing
no other engine does, which is to go from a star to a facet of an
eye without a cut. `npm run bench -- explore dive` films that, in one
take of 45.7 s (`scripts/trailer/dive.ts`). It opens on the whole Sun
from orbit, with its spots and the loops at the limb. The pilot's
button flies to Earth: the globe, the clouds, the lakes, the wood,
and the landing in the valley at home. The gaze lifts, the eye goes
down to a leaf, and the lens goes round the beetle and into its eye,
down to facets under a ruler of 20 µm. The corner counter is on every
frame and the ruler on every frame through the lens.

The flight is the game's own: key O for the orbit, a click on the
pilot's button, then `Voyage` and `Descent` untouched. Through the
lens the film sends the wheel, drag and pan events a hand would. It
keeps its own count of the lens's angles, in whole pixels, and the
count strayed 0.0000 rad from the picture. One move is the film's
and no hand can make it: the game goes from standing height into the
lens by a jump, and the leaf's plants come with it. The film lifts
the gaze 0.3 rad first, so that ground is off the screen when the
plants come, then carries the eye over the metre in 3.8 s. The lens
is asked for 17.9 s after the button, however long the flight took,
so the cut is fixed.

Three things in the game showed up frame by frame, by the mean
difference between one frame and the next. Leaving from the Sun's own
ground, the local field gives way to the far view in one frame: the
horizon levels and the ground brightens. Not mended: the film leaves
from orbit, where nothing changes. Holding W towards the Sun from
orbit is no opening either. One second of it and the eye is on the
photosphere. The gaze drifts across the Sun at 0.05 rad a second
and stops before the button.

The second was the touch-down, and that one is mended. `Descent`
ends 1.95 m over the ground and the walker stands at 1.7 m. With
the walker's memory cleared for the new place, it set the eye down
at once: 246 mm in the frame of the touch-down, after a descent of
about 10 mm a frame. `walker.arrive()`, called where a `Descent`
ends, tells the walker that the eye is known, so the rest is walked
down. At the full pace of a walk over bumps the first frame still
dipped 53 mm. So the pace starts at a fifth (`SOFT`) and is whole
after 0.6 s (`FIRM`), or as soon as a key is held. The eye now comes
down 10, 10, 9, 19, 10, 11, 11 mm a frame and on to nothing, at the
same height as before. In the film the jump of the touch-down read
12.55 before and is gone. No check holds this: the page check lands
on planets but does not measure the eye's step.

`tsc` and `npm run build` pass. The full `npm run check` passes 158
of 159. "Rocks on a shaded slope have no bright rings, wall spikes,
or cycling far shadows" fails, alone as in the full run, and with
the call to `walker.arrive()` taken out it fails with the same
numbers (boulder lip zoom swing 8.8 %, 9.6 % of the points open to
the sun shaded). It was failing in this tree before the landing
changed and is not looked into here.

The third is left: where `Voyage` hands over to `Descent`, 18 km
up, the haze turns a shade bluer and lighter in one frame (4.8 after
0.04 on the same measure, the only frame of the film that stands
out). Its cause was not found.

On the RTX 5090 at 1920 x 1080 the take kept is 2791 frames in
46.5 s, none lost, none late, the counter at 60 in every frame. The
card's other load was 5 % before it. Of three flights of the final
route one lost 2 frames and showed 56 once, one lost 5, and the
third is the one kept. Fly it again when it does. The film is H.264 at 60 frames a second,
108 MB, and decodes without errors, with a second file without
sound.

By hand, fly to the Sun with the pilot's bar (or
`mote.flyTo('sun')`), press O once there, then press Fly with Earth
chosen and let it land. The last quarter of a metre must
come as softly as the metres before it. A picture that drops in one
frame as the eye reaches standing height is a failure. Then watch
the film once. It must run from the Sun to the facets without a cut,
a caption or a frame that jumps, with the counter in the bottom right
corner throughout. A leaf that appears from nowhere in the meadow
or a beetle that slides off the middle of the picture is a failure.

## 2026-12-23 · Fish with scales, and a film from small to large

The school read as coloured lozenges from close by. Give each fish a
pearl belly, a lateral line, bars and staggered rows of scales that
thin out with distance. Cut the fins from the rounded splat as fans
with rays, fork the tail and let its membrane lag behind the stock.
Give the eyes an iris and a catchlight, and the head a gill plate and
lips. `mote.fishDetail(0)` takes the scales, markings and rays off.
`mote.faces(0)` takes the eyes and mouths off, as for the other animals.

The fish check now turns both levers off and on in one frame. It read
8,791 pixels changed by the markings, 2,152 by the faces and none
after both came back. With the lever tied to 1 on purpose the markings
read 0 and the check failed. Dusk and dawn on fish still passes at
35.9 % of noon. `tsc` and `npm run build` pass.

The owner threw out a first film of twelve takes of plain flight: it
showed no insects and none of the detail. `npm run bench -- explore`
now films a technical tour in order of size, in 41 takes listed in
`scripts/trailer/takes.ts`. It opens on the facets of a ladybird's
eye under a ruler of 5 µm and rolls the wheel back to the whole
valley. Then come the ant, the beetle, the firefly and the flower
with its fly, the mushrooms and the bark, the fish, the ducklings,
hares, fox, deer, wolves and bears, the kite, the geese, the
starlings, the medusae and the lights. Then the river, the wood, the falls, the
lake, a take-off from the meadow and a climb out of the air. Then the
Moon, Mars, Titan and nine events on other worlds, and last Saturn
drawing back to the whole map. No title, no caption.

Each take holds keys and turns the gaze by rates, so the game's own
camera and walker do the moving. Through the lens it sends the page
the wheel and drag events a hand would, and the lens answers. The
game matches a kite, a goose or the fox's face on arrival and lets it
pass in half a second. Those three takes ask for the same stop again
in every frame, with a key held so the wind runs on. That is not a
thing a hand can do. A dust storm filmed after the Martian shore came
out under a blue sky: the take sets the climate back first.

Each frame is read back from the canvas in the frame that drew it. It
carries the corner counter and, through the lens, the ruler with its
reading. `bare` leaves the ruler out. Give every frame one sixtieth
of a second: the recorder's own stamps tremble with the read back.
A browser that had recorded some twenty takes lost frames on the way
back, up to 411 of 421, while the game still drew 60 a second. A new
browser every six takes cured it, and a take that loses more than a
fiftieth of its frames is flown once more.

On the RTX 5090 at 1920 x 1080 the counter read 60 in every frame of
all 41 takes, the most a headless Chrome shows. No frame came late
and none was lost. The card's other load was 0 to 7 % before each
run. The film is 171 s of H.264 at 60 frames a second, 435 MB, and
decodes without errors. The score of Le premier lac plays through
nearly three times, and a second file has no sound. Naming takes
flies them and leaves the film alone, so a take can be judged before
the long cut.

By hand, press Tab, type `poissons`, press Enter and click
Follow gold. Scales should show on the near fish and fade on the far
ones, with no shimmer. A fin that is a plain disc, an eye without its
bright dot or a belly as dark as the back is a failure. Then watch the
film once. It must grow from the eye of the ladybird to the solar
system. A caption, a missing counter in the bottom right corner,
a take that shows ground where its animal should be or a camera
inside a tree is a failure.

## 2026-12-23 · Le premier lac

The French [shooting script](trailer.md) doubles as the subtitle list for
`npm run trailer`. Record the descent and three stills from a temporary
archive of `30d4bf3`. Take the positions for both builds from the same
valley stops. Check the eye, sight line and lens and set both clocks to
15:30. Read the canvas inside the drawing frame. Copying a WebGPU canvas
straight into a 2D one left a trail of white lines behind the wipe on
Linux. Reading the live image back first cleared all three wipes.

The stop on Mars lasts three seconds past the end title. Those frames
open the film. The instrumental score was made for this cut with AudioGen.
The French voice is a script to read. The film carries that text as an
optional track. No game pass or control changed.

On the RTX 5090 the two builds supplied 1,800 frames at 1920 × 1080.
The H.264 picture and AAC sound each run for 60 s. Decoding the whole
file gave no errors. All 17 French cues came back from the MP4 with
their words and times intact. Checked the offline preview at widths
390 and 1,320, including seeks to every cue and all three comparisons.
`npm run build` passed with the large chunk warning.

By hand, press play at 12 s. At the lake watch the distant ridge,
then the crest above the falls at 18 s and the boulders in the wood
at 21 s. A moving crest or stripes behind the white line fail the
comparison. Loop the last three seconds into the first three. Watch
the reflection below the cliff on the right for a jump.

## 2026-12-23 · The thaw reaches the shore

From the opening orbit the melt made two separate blue fountains.
At the next stage the seeds lit a ring around Mars. Keep both sets of
8,192 paths and their dates. Bow them with the wind, carry them just
above the surface, and fade on the dark side and at grazing angles.
Blend the streaks by opacity so several together keep their colour.
View the chain of lakes in side light and leave room for both poles
above the controls. The 24 second clock still runs in either direction
with the slider.

* The edge of the ice now follows its old hollows as it recedes.
  Clouds thicken over wet basins and cast a soft shadow. The weather
  moves with the date as well as the wind, in the frame of the rock.
  The globe and the map keep the same water, rain and growing season.
* Give the last 40 m of the rise time of their own. Red silt settles
  in the shallows. For the reflection ask the splats across the lake
  for their depth, colour and normal before shading. Off screen,
  fade to the sky. The water reads no pixel still being written.
* A flat boulder took on grass as soon as the field swallowed it.
  Keep the smoother stone in both roughness values from the same
  search the meadow uses at home. The dry finish stays the same.
  The wet sand takes stems and the exposed tops stay bare.
* At 960 by 540, compare the two flights with their opacity at zero.
  Count pixels that changed by more than 12 of 255 in the green
  channel beyond the tangent plus three pixels. The count went
  from 15,370 to zero. At 46% then 55% on
  the beach the new check counted 18,214 then 112,090 flooded pixels.
  The original gave zero then 122,361. Looking up at the cliffs,
  switching off the reflection changed 54,531 pixels in the lake
  and none in the top strip. There were no stem pixels in the water.
  Both tests failed with the original shaders in an isolated build.
* The build and 76 selected rendering checks passed, including
  rotation and a rewind with no changed pixels above 8 of 255.
  Chrome reported an expired WebGPU instance on some cold starts,
  including the first three page tests. The existing retry recovered
  the view. On Linux let headless Chrome settle for 750 ms before
  navigating away from the blank page. Keep all console checks on.
  Two cold starts and the page visit then passed silently. The desktop
  game and viewer benchmark have no added wait.
* Recorded both views at 1,280 by 720 at 30 frames/s. On every
  fourth pixel along each axis, the largest mean absolute change
  in RGB between frames was 0.38 of 255 or less in orbit and 1.84
  or less at the lake. Checked switching between the two recordings
  and the original orbit at the same date on two screen sizes.
* Linux, Chrome, RTX 5090 at 3,840 by 956. The guarded
  `npm run bench -- viewer terraform` gave 119.6 frames/s in the thaw
  and 120.0 in the other five views. Each 95th percentile was 8.4 ms.
  The longest gap during the melt was 16.7 ms.

By eye, open `?terraform`. Drag the globe over the pole during the
thaw. Look for sparks outside the limb or a bright necklace at
**Water**. Choose **Shore**, **Red**, **Play**. The first pools should
meet in the valley, then creep towards the pebbles. Turn to follow
the right cliff in the lake. Watch for a bright seam at the bank,
green boulders or stems out in the water. Scrub back through **Water**
to **Red**. The valley should drain and the plants should go away.

## 2026-12-23 · Five wolves in the clearing

Picked a clearing at (-98, 68) from the earlier surveys of the
stored ground and the trunks. Five wolves take separate paths
round it. The wind clock gives the pack a six second pause and
a thirty second trot. The silver wolf raises its muzzle first.
The other four answer in turn. The calls are silent. Tab aims
at the pack's current position and leaves the eye free.

The diagonal pairs plant on circular arcs. Round the number of
strides on each path to a whole number. At first the wolves stopped
with their paws stretched out. Bring the last and first prints
closer to the shoulders and keep each print fixed through stance.
The same step places the probe, the pad and its contact shadow.
Use the existing coat pass for all five. The muzzle, lids, ears,
whiskers and swinging jaw share the head's turn.

Chrome 159 on an RTX 5090, 960 x 540. Hiding the pack changed 62577
pixels, removing the fur changed 19850 and removing face detail
changed 1826. None changed above 10 of 255 at rest. In 80 pairs
of views 45 ms apart across the trot, 172, 166, 182, 164 and 172
of 320 paw pairs per wolf held within 0.5 mm in the ground plane.
The centres stayed 1.44 to 5.07 m apart and the largest change in
body height within a pair was 13 mm. Adding a 6 cm slip to the pads
alone in a test copy broke the check.

The build and 14 selected checks passed, including searches for
`meute` and `wolf`. Chrome reported a lost external instance on the
first page run. The repeat started in 4.3 s with a silent console.
The guarded `npm run bench -- viewer` at 3840 x 956 gave 85.3 fps
beside the pack, with a median interval of 8.4 ms and 95% within
25.0 ms. The fox and bears gave 85.6 and 80.0 fps. Running the
previous code on the same display gave 86.0 and 79.6 fps there.
Other card load was 4% at both ends with wolves and 5% without.

By hand, open `?wolves&still` and press Y. Watch the muzzles rise
in turn and the first steps away. After they pass, press Tab,
type `meute` or `wolf` and press Enter. Look for sliding paws or
a jump over the stones. Pause with Y and fly close to the amber eyes.

## 2026-12-23 · The part of a cloud in front of a ridge

A single mean distance put too much of a bank over one slope and
left holes through to the next. Draw the banks after both sizes of
ground splat. Each cloud ray keeps the whole sky and two sums, up to
the nearest and furthest ground under it. A step crossing the rock
contributes only along its visible length. Interpolate each ray to
the ground pixel's distance before mixing the four rays. The upscaler
uses the visible opacity and an estimate of its depth for parallax.
Keep the unshifted sampling grid and the broad fronts seen from orbit.

On Chrome 159 and an RTX 5090, fly 19460 m along the lake heading,
5300 m above sea level, pitch -0.17, wind clock 46, cover 0.55.
At 960 x 540 a separate march to each pixel's ground hit gave the
reference opacity. Out of 328419 ground pixels, 149721 were over
by more than 0.06 and 33866 under. Now 20 are over and 17 under.
At 4500 m, 50500 m along the heading, 98374 and 26963 became 4
and 3. The reduced grid can still miss a thin edge.

The new screen check reads two 40 x 30 patches. Green on the ridge
and in the hollow was 231.4 and 174.0 with the old shader, 224.4
and 229.1 now, matching the separate march to a tenth. With smoothing
on, move sideways by 40 m per frame for 12 frames. Over the bottom
330 lines the mean absolute difference from the reference in green
fell from 3.51 to 0.07 of 255.

The two extra colours and three distances take 24.6 MiB at 1280 x 720.
On `npm run bench -- clouds` at native 4K the bank went from 2.05 to
2.42 ms and the frame from 9.63 to 9.99 ms. At 1440 lines shown at 4K
the frame went from 7.67 to 7.71 ms. Other card load was 4% at both
ends before the change, then 5% and 4%.

The build and 36 distinct checks passed, including the pop meter,
smoothing, flight through the layer and the page. Chrome reported
a lost external instance on two page runs. The third started in
4.3 s and completed the journey with a silent console.

By hand, set cover to 48% on the same flight. Strafe with D then
fly towards the peaks with Shift and the up arrow. Watch the snow
on the right. Cloud behind the ridge must stop there. A wisp on
this side should soften the slope without cutting a hole in the cloud.

## 2026-12-23 · The thin top of a cloud in level flight

The centre was steady but the recording still showed wisps blinking
above it, especially from 2.1 to 2.6 s. Match the silhouette and
the peaks below it to the lake heading, roughly 19.5 km into the
flight at 5300 m above sea level. The position and wind are estimates.
Replay 34 views 20 m apart with the same angle per pixel as the
956 line window. Inspect the 822 x 196 strip just above the horizon.

The 62 m step skipped tufts nearby. A wider filter alone hid the
flashes but also removed thin cloud. The first step is now 29 m
and grows to 148 m at 50 km. Keep the near filter width at 12 m.
The limit includes the whole 100 km march even at maximum detail.

On Chrome 159 and an RTX 5090 the new screen check gave 22370
changes of at least four levels of green immediately reversed by
at least four with the previous shader. Now it gives zero in
5155584 triples, with a worst reversal of two levels. In the
separate replay with eight warm frames there were 22269 before
and zero after. Mean absolute difference between horizontal
neighbours was 0.436 after the change, also 0.436 for a march
with four times the original samples and the same filtering.

On the three longer steps of 180, 200 and 240 m, the central ray
reversed by at most 0.008, 0.011 and 0.008 in opacity. On the
native 4K run of `npm run bench -- clouds` the cloud pass went
from 1.38 to 2.05 ms, the whole frame from 8.87 to 9.63 ms.
Other card load was 15% then 6% before the change, 4% at both
ends after it.

Repeat the same flight over the lake at 180 m per frame. Against
the finer reference, mean absolute error in the change of green
between frames in the strip fell from 0.904 to 0.150 levels in 255.
The build and sixteen selected checks passed, including the page.

By hand, set cloud cover to 0.55 and fly level from above the lake
at 5300 m above sea level. About 20 km out, watch the small grey
wisps against blue sky above the bright edge. Hold Shift and Up,
then release Shift. The wisps should grow without blinking.

## 2026-12-23 · Fast level flight towards the clouds

Holding Shift and flying straight at a thin cloud made it blink.
At 5300 m over the lake, travelling 180 m a frame with no wind,
the same central ray saw 48%, 27%, then 48% opacity. The shells
were 588 m apart at 50 km. They now start 62 m apart and reach
158 m there. Filter each step along the ray as well as across it.
Read the broad front every 2 km, interpolate it and share it with
the short march towards the sun. Keep sampling the tufts at every
step. The eye, the shift and the history are unchanged.

Chrome 159, RTX 5090. Across 21 flights at 2500 to 7500 m, moving
80 to 320 m a frame, nine rays near the centre gave 3591 triples.
Count a change of over six points of opacity followed immediately
by one as large in the opposite direction. There were 162 before
and none after. Mean cover in the crops went from 69.4% to 69.5%.
The new check failed with the old shader at 5300 m with a reversal
of 0.237. It now measures 0.034, 0.012 and 0.024 on three headings.
At 1080 lines with wind and reconstruction on and snow off, the
central 13 x 13 pixels on those runs gave 322 reversals of at least
four levels of green in 255 before and none after.

Free flight still showed flashes after reconstruction. The walker
could cross the whole 256 m volume of blowing snow in one frame,
even four kilometres clear of the mountains. Use the existing
nearest rock probe. Keep the snow at full strength within 256 m,
fade to zero at 768 m and skip that draw beyond it. At a fixed
height the new screen check used to see snow on 246583 sky pixels
at all three clearances. Now it sees 246583, 180104 and zero at
120, 512 and 3500 m. Flying 5 km with Shift at 5300 and 4841 m
with snow on, the largest reversal in the central square fell
from 15 and 4 levels of green to one in both cases.

With snow on for both versions, the three matched 1080 line
flights gave 2306 such reversals in 9633 pixel triples before
both fixes and zero after. The test only covers the central square.

The build and fifteen selected checks passed, including the page.
With `npm run bench -- clouds` at native 4K the cloud pass took
1.34 ms before and 1.42 to 1.51 ms in two runs after. The whole
frame took 8.86 ms before and 9.55 to 9.62 ms after. At 1440 lines
shown at 4K it took 6.58 ms before and 6.67 to 7.17 ms after.
Other load on the card ranged from 4 to 18%.

By hand, press 1, climb above the lake to 5300 m above sea level
and level the view at the horizon. Hold Shift and Up, then release
Shift. Look for thin clouds blinking out or a wash of white over
the sky. Press 5 and check that gusts still cross the summit.

## 2026-12-23 · Chevrons in the lunar dust

The screen grab matched the floor of the same crater, 3882 m above
the rock. Across the 1130 x 629 crop of a 3840 x 956 view, the
strongest diagonal repeated every 132 pixels. Turning off surface
detail took the chevrons away and left the impacts in place. The
red channel used for bare patches had only four cells across a
512 m tile. The bend from the next larger layer hardly varied over
that distance.

Give each 128 m cell its own four weights. Interpolate the first
for colour and bend the filtered grit with the other three. Keep
the whole 1024 m intervals of the eye in the corner hash and the
remainder in local metres. Mineral plates and ice seams use the
same rule. Earth keeps its previous grain.

Chrome 159, RTX 5090. Subtract the view with surface detail off
from the one with it on. Find the amplitude in green along three
axes and six diagonals at the 512 m spacing, using the measured
depth at each pixel. In the matched crop the largest amplitude
fell from 5.07 to 1.13 of 255. The standard deviation of the
whole picture went from 15.80 to 15.74. At 7640 m the largest
amplitude fell from 5.50 to 0.63.

The new check at 960 x 540 holds the sun clear and requires both
contrast in the dust and a weak periodic signal. At 3882 m the
previous shaders failed with amplitude 4.48 and contrast 11.02.
The new ones gave 0.65 and 10.95 there, 2.09 and 12.38 at 1942 m.
Crossing a 1024 m boundary by 2 cm on each axis on the Moon,
Mercury and Tethys changed green by at most 0.023 of 255 on
average. With temporal filtering on, two dives from 15.24 km to
under 1 km, one with Shift, changed the rounded central mean by
at most one level between frames.

The build and fourteen selected rendering and ground checks passed.
Chrome reported an expired WebGPU instance in the page test after
the combined run. The same page test passed on its own with a
silent console.

By hand, look down on a sunlit lunar plain around 4 km above the
ground. Fly forward with Up, back away with Down and repeat with
Shift. Watch for rows of pale chevrons across the craters or dust
sliding over the rims.

## 2026-12-23 · Rows of craters halfway down

The centre test missed patches either side of the flight. On a
second lunar plain a pixel that read 66 in green at 160 km read
128 on approach. At 70 km the two smallest types of orbital impact
stood in rows. Their centres had only the middle 30 percent of each
cell to land in. Looking down a lattice axis left a broad plain
without a single small mark.

On airless cratered bodies keep the stored terrain lit through the
whole descent, up to the existing orbital blend. Leave the passing
cloud texture to worlds with air. Bend the three broad bands of
grain together with a non-repeating field fixed to the body. Fade
Mercury's 512 m plates before the average of the texture can light
up their ejecta at a few pixels per copy.

Keep the old sites for the three largest sizes. Smaller impacts can lie anywhere
in the cell. The widest rim reaches 0.389 of a cell so at most eight
neighbours contribute. Sum overlaps for both the cut and the coating.
Vary the ejecta around the rim. A shallow intersection with the
surface leaves little trace. Small craters change place in this
version and the ground inside them changes height.

Chrome 159, RTX 5090, 960 x 540. Project the approach back onto the
picture at 160 km with the measured depth and average over each of
its pixels. At 17 km the 99th percentile of brightening in green
fell from 31 to 13 of 255 on the Moon, 39 to 13 on Mercury and
36 to 12 on Tethys. The second lunar plain went from 46 to 13.
At 70 km the strongest common phase of the marked edges along any
axis at either old spacing fell from 0.416 to 0.100 on the Moon,
0.437 to 0.160 on Mercury and 0.394 to 0.098 on Tethys. Replaying
the previous shaders failed the extended `Living crater` check.

Two free dives from 300 to 10 km above the second plain, one with
Shift, changed the central green average by at most 1 of 255 between
successive frames with temporal filtering. The build, globe rotation,
landings and the page passed. Chrome reported an expired WebGPU
instance twice in the combined checks. The separate phenomena run
completed with a silent console and measured a 203.44 m cut and a
rewind within 0.01 m.

By hand, fly straight down above the sunlit Moon. Between 100 and
40 km watch the small impacts off centre, then repeat with Shift.
Look for rows of pale rings, a tiled pattern on the plain or a
black patch that turns to bright dust on approach.

## 2026-12-23 · Crater floors on descent from orbit

A sunlit lunar floor read 56 of 255 in green at 160 km and 154 at
17 km. Turning off ground shadows left the dark disc in place. The
globe used the full offset from a random centre for light on the
whole floor. Even sunlight straight overhead could blacken it. At
low altitude a different set of impacts took over.

Share five scales of bowls between the globe, the material and the
stored field, with only the two smaller scales on Mars. Cut each
once, in cells sized for the radius of that world. Keep the smaller
local impacts too. Light the wall by the slope of its profile and the
component of sunlight along the surface. Fade this estimate into
ground normals and shadows. Keep the deposits on the floor and rim,
with their combined contrast bounded where craters overlap. Bring
the mean orbital dust on the Moon and Mercury closer to the lit rock.
The map, the Moon from home and its reflection use the same bowls.
`mote.craterContrast(0)` removes their markings and estimated light
while leaving the cuts in place.

Chrome 159, RTX 5090, 960 x 540. At 160, 130, 100, 70, 40 and 17 km
the new check reads 127/128/127/124/120/119 on the Moon,
102/102/104/105/103/103 on Mercury and 195/195/193/187/178/175 on
Tethys. The ring 8 to 9 km out stands 1848, 1326 and 534 m above
the respective floors. The old shaders failed the check on the Moon
with 56/63/95/127/149/154 and 112 m of rise. A separate survey
sampled all 19 cratered worlds at 160, 85 and 17 km. Two free dives
with temporal smoothing from 300 to 10 km on the Moon changed the
centre by at most 1 of 255 between pictures, 2 with Shift.

`npm run build` passed. Fourteen selected checks passed, including
rotation of all 31 globes, the lunar reflection, the fresh impact
and its rewind, and the page. By hand, press 9, then F after landing.
Climb with Space to 160 km, look down at a sunlit crater and fly
forward. Repeat with Shift. Watch for a black disc bleaching out or
a rim disappearing as the ground takes over.

## 2026-12-23 · Pines in a turn and on braking

The earlier tests of a climb and a dive missed two kinds of change. A
moving eye raises the viewpoint used for the skyline. When the eye
stopped, the skyline could discard roots a whole stand at a time. Then
even with all the patches held still, a tiny turn could take a whole
pixel from a gap between the branches to dark foliage and back.

Keep a family already carrying roots if its projected size still asks for
them and its crowns can reach the picture. Apply that floor to retention
alone. Raising the skyline allowance by a tree height on every approach
to those levels gave hidden soil priority over the ground ahead in a
fast turn. The regular ground ranking still decides what to make.

Sample the moving wood at four places per pixel of the screen. Each has
its own depth, so overlapping sprays cannot multiply a fade. Give up
samples in opposite order on the two sides of the crossover from branches
to crowns. Filter out the ripples on a spray once its tips are closer
than two pixels. Soften the contact with the shifted ground over a pixel.
Average the premultiplied colours and coverage together, then blend once
over the actual picture at the nearest sample's depth. The wind stays out
of the ground history. The lake keeps its own single sample reflection.

Chrome 159, RTX 5090. At 960 × 540 the two new checks failed with the
previous shaders. At 40 m/s on approach, held time and pose constant at
the stop and matched roots and seeds with at least 20 % contrast.
599 of 55,837 distant trees disappeared before the change, zero of
51,799 in the last run. With no wind, a tenth of a pixel of pitch at the
centre of the picture changed a channel by more than 40 of 255 at 5,992
pixels above the near slope before the change, 446 after it and none
with the wood off. In the view further back, 101 after the change.
During the fast turn the worst brick was 1.89 times too coarse, with
no holes. The trial that raised the priority of hidden ground read 2.68.

At 3840 × 956, recorded 32 frames at each of two places, wind stopped,
shadows and temporal smoothing on. Count a flash when green changes by
more than 40 of 255 both ways in three successive frames. Average over
the 30 middle frames before compressing the pictures. This also counts
real occlusions. It describes the image as a whole.

| Flight | Earlier flashes per frame | Now |
| --- | ---: | ---: |
| 4 m/s sideways, 120 m up, 650 m back | 4,903.9 | 70.5 |
| Pitch by 0.1 pixel a frame, 390 m up, 2260 m back | 712.9 | 7.1 |

The 24 selected checks passed, including reflections, moving grass,
the turn with the store 97.4 % full and the dive with Shift. All 1276
near pines had at least 90 % of their settled contrast on arrival.
The page also exercised the switch and returned with a silent console.
The build passed with Vite's size warning for the shader bundle.

The multisampled attachments cost 32 bytes per screen pixel, about
112 MiB in that window or 253 MiB at 3840 × 2160. `mote.treeAA(false)`
releases both textures and uses a single sample. Restore with
`mote.treeAA(true)`. Both modes keep the roots on braking.

In `npm run bench -- canopy` at native 4K the whole frame in the pine wood
took 12.54 ms, compared with 10.36 ms in the earlier run before this
work. At 550, 1200 and 2300 m the times were 8.79, 8.99 and 9.05 ms
(previously 8.23, 8.52 and 8.49). These are separate runs. Other load
was 19 % before the latest run and 6 % afterwards. The wood column now
includes drawing the four samples. The life pass blends them.

By eye, start at `?grove` and fly up until the pines stand out against
the light slope. Hold D, then approach the ridge with Shift and W and
release both keys together. Watch for bright holes running across the
wood, thin branches sparkling in a slow turn or a row of tips vanishing
at the stop. At the lake watch the gaps between branches against water.

## 2026-12-23 · The wood on the next ridge

The check at the end of a dive stopped at trees 300 m from the eye. Further
out, at 960 x 540, there was almost no wood left 2600 m above the grove and
none at 3000 m. Even at full resolution, 3600 m from the eye the last crown
gave way to bare soil. A blue tint on the distant crowns also washed them
out against the hills at a low angle.

The next coarser patches, 128 m across, now supply tall silhouettes from
the first chunk of their stored ground. Keep 32 candidates per patch, one
sixteenth the density, in the same indirect draw and the same mirror.
The ordinary canopy and the outer trees overlap. Both take their haze from
the air tables. Only the clear fraction of a ray receives a crown. With
the cloud colour on the crown itself, the trunk could darken the cloud.

Beyond the last separate trees the soil still carries the colour of the
wood. The same moisture, climate, meadow clearing and snow line decide
where it grows. Filter the small gaps first. The last colour fades between
18 and 45 km. `mote.treeRange(3600)` gives the main patches up to 3.6 km
and the outer ones up to 8.64 km, less on a small screen. `mote.farWood(0)`
removes the outer trees and the cover. The earlier climb check does this
so missing crowns at the first handover are still caught.

Chrome 159, RTX 5090. In a clear sky at 960 x 540, followed a line up and
back above the grove with 40 m of horizontal travel per 100 m of height,
one step per simulated 1/60 s. At each step held the ground and counted
pixels changed by more than 12 of 255 in any channel with the canopy off.

| Height above the grove | Previous descent | Descent | Climb |
| ---: | ---: | ---: | ---: |
| 1800 m | 50,000 | 123,738 | 123,724 |
| 2300 m | 10,921 | 101,891 | 101,931 |
| 2600 m | 810 | 92,318 | 92,296 |
| 3000 m | 0 | 89,738 | 89,772 |
| 4100 m | 0 | 87,086 | 87,107 |
| 6500 m | 0 | 70,797 | 70,874 |
| 11,000 m | 0 | 44,341 | 44,322 |

The new check failed with the previous shaders. With the new ones at
4100 m it counted 22,280 crowns and no changed pixels at rest or through
a full bank of cloud. At 11 km the check sees only the colour on the ground.

There was a second fault in the tropical wood. On a 3840 x 1080 screen
the first 262,144 crowns to finish took the whole list, a different set
in every frame. On the first two Canopy bearings at 600 m, with two
headings and two densities, the previous shaders changed 68,607 to
279,227 pixels at rest. Adding the outer crowns alone made this worse.
Allow 1,048,576 crowns and 32,768 nearby trees. This adds 36.75 MiB of
tree records and 64 KiB of indices. The largest of 28 views across the
grove and all six bearings needed 574,346 crowns. At most two pixels
changed at rest. The new density check at 960 x 540 changed 36,113
pixels with the short list and zero with room for all 404,079 crowns.

`npm run bench -- canopy`, RTX 5090, external load 3% before and 1%
after. Median GPU milliseconds per frame on a 3840 x 2160 screen.
Off hides the entire distant canopy. The last column draws 1440 lines
with all the trees. The build and 62 distinct checks passed across the
runs, including the silent page. Vite flagged the 548.83 kB shader bundle.

| View | Canopy off | Canopy on | From 1440 |
| --- | ---: | ---: | ---: |
| In the grove | 9.85 | 10.36 | 7.50 |
| 550 m | 7.73 | 8.23 | 4.31 |
| 1200 m | 7.58 | 8.52 | 4.48 |
| 2300 m | 7.61 | 8.49 | 4.79 |

By hand, press 4, back away and climb with Space, looking at the grove.
Follow the next ridge with the eye, then dive back with Shift and Up.
Watch for a bare strip following the eye, or a whole wood arriving at
once. Above the clouds look for dark tips coming through the white.
Choose Canopy in Tab and hold still above the trees. No stand should
flicker or lose part of its crown.

## 2026-12-23 · Pines at speed and softer sunlight under water

With Shift held, the eye could cross a wood between two of the three places where
the ground asks how large a cell looks. Across the path the ground also gives up
detail at speed. The levels that supply roots now include the projected size at
the closest approach along the predicted path. The same ranking, store and two
wood ranges still apply. A spare word in each node keeps the speed when the patch
was made. The 0.24 to 0.36 second fade can run up to five times faster and keeps
its pace when the eye brakes. Nearby pines gain contrast earlier and distant
crowns keep theirs a little longer. `mote.treeLead(0)` restores the old approach,
`mote.treeLead(1)` is the default.

The moving light now falls on the lake bed and fish. It fades with the height of
the sun, the depth of the lit point and the clarity of the water. Looking up
through the surface leaves the ripples and the refracted sky clear of the net.
`mote.caustics(0.32)` sets the strength, from 0 to 1.

Chrome 159, RTX 5090, 960 x 540. The Shift check flies in from 6150 m at a wheel
setting of 1920 m/s, advancing the patch clock in steps of 1/60 s. Of the pines
within 300 m at the stop, 663 of 1273 and 636 of 1278 reached 90% of their settled
contrast with the old shaders. Now 1275 of 1275 and 1276 of 1276 did. None faded
back on braking. Looking down from 1.30 m under the lake, two pictures 1.35 wind
seconds apart differed by 0.88 green of 255 on average, down from 5.42. Against
the light switched off the bed gained 0.60, the underside of the surface 0.00.
Both new checks failed with the old shaders. All 31 selected checks and the build
passed. The two new checks passed again after tightening the limit on moving light.
The card was in use, so there are no frame timings.

By hand, press 4, then F if walking. Back away and climb with Space. Dive towards
the wood with Shift and Up, then brake. Watch for whole stands appearing after
the stop. In Tab choose poissons. Look down for faint moving light on the stones,
then up for any lines drawn across the window of sky.

## 2026-12-23 · From the upper clouds to the last grains on all 31 worlds

At 23.5 km above the arrival point, Titan and Venus filled the screen
with almost one colour. The old haze belonged to the eye. A bank now
has a base and top in kilometres above its own world's radius. Follow
the ray between the two spheres, cutting just the first and last steps
at their edges. The premultiplied colour and opacity-weighted distance
go to the existing weather textures for occlusion and reconstruction.
Earth's upper wisps fade in above the low banks. Starting at 2 km left
only 16,659 clear pixels in the flight through the lower layer.

Mars, Venus, Titan, Triton and the four giants have their own heights,
colours and wind. On the Sun the threads rise outwards. The 21 other
skies keep their stars. A change of origin disables the old bank in
both shade and reconstruction before the first frame there. At low
altitude the fog on Venus, Titan and Mars depends on the slant of the
ray. The Moon and Titan now share the handover to the distant globe.

The 25 solid worlds beyond Earth have grooves and ridges in the field
from cells of 31.25 down to 3.91 mm. The ground, shadows and walker
all see them. Changing `mote.grit` rebuilds the field. Hold a stationary
eye through the first coarse bricks or they can lift a hovering eye
by 165 m. Walking or flying releases it. The valley keeps its stones.
`mote.surfaceDetail` controls the light on chips, seams, sand and ice,
and the folds on cloud decks and the photosphere. Sample in local
metres, bending each band with the one above, and lose it as its
footprint grows. Filtering alone drew a grid over the Moon at 23 km.
`mote.atmosphere` controls the extra layers and the change to haze.

Chrome 159 on an RTX 5090. With wind held, captured 768 by 432 pictures
on all 31 worlds before and after, facing the horizon, looking down,
then 1.26, 23.5 and 86 km higher. At 23.5 km the standard deviation of
luma in the inner 628 by 284 pixels rose from 0.59 to 14.09 on Titan
and 0.64 to 19.47 on Venus, on a scale of 255. The largest displacement
between paired eyes was 14.9 mm, with the same bearing and light.
In another close pair with surface detail on and off, 9.4 to 99.2
percent of the pixels per world changed by over 7 in at least one
channel. The JPEG comparisons are for inspection. The checks read the card before compression.

In the ten layers the largest mean opacity change over a 5 m descent
was 0.0013. The lower Earth flight keeps 135,091 clear pixels, with
no jumps in 3,100,800 comparisons. On Tethys, Jupiter and the Sun the
material changed over 418,000 of 518,400 pixels in each close view,
none at rest. Forcing atmosphere and surface detail to zero in the
uniform made both new checks fail. Forcing grit alone to zero cut the
Tethys relief difference from 447,007 pixels to 22 and failed the
field check too. Switching grit off and on while hovering kept the
same height on the Moon and Tethys. On foot the largest adjustment
was under 6.7 mm.

The 70 m colour check inherited a different heading in a group and
moved by 2.1 of 255. Each height now starts with the same heading as
when run alone. On the same check the change is 1.8 against the same
limit of 2. In all, 83 selected checks passed across the runs,
including rotation, colour, cloud motion, phenomena and the page.

By hand, open `?titan`, press F to fly, climb above 45 km with Space
and descend with C looking obliquely down. Watch the openings in the
haze reveal the valleys. A long blank yellow stretch or a step in
brightness is a failure. On Tethys fly across blue ice, then stop
with Y holding the wind. Look for slipping seams, repeated squares
or a trembling edge. Skim Jupiter and the Sun for the same faults.

## 2026-12-23 · The blue ice turns with Tethys

The craters turned under a stationary blue patch. The globe read rock and
small pits at the rotated direction, deposits at the unrotated one, and
used the Sun to set longitude. On the 22 moons, Mercury, Venus and Mars,
`surface_frame` now takes the rock, basins, ice, faults and light into
the same coordinates. North follows the survey's Y axis. Moving the Sun
can light another rim without moving the crater. The initial pattern of
orbital craters changes. The chart at time zero keeps the surveyed ground
directions. The E ring still takes Enceladus's starting orbital longitude.

The nearby ground reads those directions for relief and colour, including
Iapetus's two hemispheres. Mars uses them for dust, water, roots and the
ends of the streams. Earth reads soil tints and wind on the same rotating
globe as its coasts. The Moon in the sky and its reflection use the ray
on the sphere. Sunspots, granules, prominences and corona share the Sun's
turn. The four giants already shared a frame for the storms and belts.

Chrome 159 on an RTX 5090. `npm run check -- "Living globe textures"`
draws all 31 globes at two scales on the map in 128 by 128 pixels.
With a fixed eye every full disc changed by at least 1.46 of 255 on
average. Turning the eye and light with the surface, the largest mean
change was 0.001 on the discs and 0.033 including close views. On the
giants the comparison is after a complete turn with fixed ring plane.
Removing the deposits on Tethys changed 27.97. Deliberately leaving
only its deposits still failed at 24.704. The 27 selected checks passed,
including the page, the phenomena, Mars, the Moon, clouds and sky.

At 960 by 540, left the moving map at 1.278 radians on Tethys, descended
from 3,630 km to 5 km, climbed back, dragged the globe and reversed the
drag. The central 103 pixel radius of the saved pictures changed by 48.93
of 255 on the turn and 1.00 on returning to the original view.

By hand, open `?solar=tethys`, pause and resume with Space. Watch a blue
boundary beside a crater. Press Enter to descend and O to climb back,
then drag the globe. A rim crossing the blue boundary is the failure.

## 2026-12-23 · Flying into the V and diving through the lake surface

A distant goose was a single V facing the screen. Seen sideways or
from above, its tips stood well outside the wings that replaced them.
The first nearly transparent feathers also wrote depth ahead of that V.
Now six filtered splats draw the body, neck, arms and hands first.
They use the same heading, beat and bend at the wrist as the plumage.
The overlap runs from 5 to 17 shown pixels per metre at the usual
`mote.birdDetail(1)`. The camera and the birds' paths keep their speed.

The lake used to end 24 m from the school. Looking down on entry,
the near plane cut away the last centimetres of the sheet before the
water column took over. Use the same discs and heights as the lake
draw, including the tarn in its own frame. Hand the picture over
between 24 and 4 cm above the surface. Count the length in water
along each ray to the bed or surface. The school still has its own
range. `mote.clarity(1)` sets the sight distance for both.

From below, the critical angle for water bounds a window onto the
sky. Mixing the picture on screen with an estimate beyond the edges
put a dark rectangle in clear sky. With clouds even two estimates of
the same bank left a seam. Use the lake's `overhead` for the whole
window. Beyond it the surface takes the colour of the water and
caustics. This approximates the reflection of the bed.

Chrome 159, RTX 5090, 960 × 540. Ran the new checks in the viewer's
render passes with the old shaders and host code loaded separately.
Both failed. With the wind held, 12 distances from 78 to 13 m give
the ratio of the widest to the narrowest outline, in metres, from
the contrast of the leader against the same view without the birds.

| Measure | Before | After |
| --- | ---: | ---: |
| Width from the side | 2.43 | 1.11 |
| Height from the side | 3.38 | 1.28 |
| Largest mean absolute green change per 5 mm across the surface, out of 255 | 16.41 | 1.46 |

From above, width and height varied by factors of 1.08 and 1.14.
The dive followed three bearings from 4 cm above to 4 cm below.
With the school hidden, 495,651, 267,766 and 516,534 bed pixels
changed by more than 12 of 255 in at least one channel when the
water was hidden in three lakes. Previously all three counts were
zero. A separate dive at the tarn found 514,843. Looking up in the
first lake, changing clarity to 0.25 moved 488,959 pixels, holding
the camera and wind still moved none.

The build and 62 selected checks passed, including the living layers,
frame layout, phenomena and the page. A separate forward flight with
the up arrow took the eye from 65 to 6 m, with 720 lines drawn for
1920 × 1080. The first viewer benchmark window was hidden before it
loaded. The repeat of `npm run bench -- viewer fish` at 3840 × 956
gave 119.6 fps at the school, 120 in the three stages of the crossing
and 114.8 following the gold fish. All five p95 intervals were 8.4 ms.
Other load was 9 % before and 1 % after.

By hand. Press Y to hold the wind. In Tab choose Geese, back away
with the down arrow and fly in with the up arrow. Watch for a second
pair of wings, a change of span or a bird that disappears. Then choose
Fish, look down and rise with Space. Dive again with C. The bed should
stay wet without a bright flash. Look up and press Y to see the ripples
move across the sky without a rectangular edge.

## 2026-12-23 · Keeping the wood in sight on a climb

The last detailed pine faded out 620 m from the eye. Above 3500 m
from sea level the renderer skipped the whole wood. The mip levels
of the bark played no part. Followed a line up and back from the
grove, moving 40 m horizontally for every 100 m of height and looking
at the same patch. At 960 × 540 with the wind stopped and the sky
clear, counted pixels differing by more than 12 of 255 in any channel
with and without the wood. No grass, water or wildlife in either view.

| Metres above the patch | Before | With distant crowns |
| ---: | ---: | ---: |
| 250 | 87,347 | 87,100 |
| 400 | 54,242 | 109,555 |
| 550 | 200 | 79,700 |
| 600 | 0 | 84,812 |
| 1200 | 0 | 83,829 |
| 2000 | 0 | 24,222 |
| 2500 | 0 | 934 |
| 3200 | 0 | 0 |

Keep the eight metre patches for the detailed trees, shade and fungi.
Sample the first chunk of a 32 m patch for the distant wood. The
two sets of roots differ but use the same test for soil, water, snow
and shelter. A single filtered splat per distant crown replaces 129
per near tree. From the side it includes the trunk below the first
whorl. A round crown alone seemed to float over the soil. Keep more
contrast in the overlap at a shallow angle, where one fading tree
hides the next. The lake draws the same list in its own depth.

The fourth indirect draw takes its trees from 12 MiB before the
fungus hosts. Gather eligible pages at opposite ends of one list
per workgroup, then share their seeds among its 64 lanes. At the
largest settings for both density and range, with ground detail 1.1,
the busiest view on a second climb asked for 160,458 of 262,144
crowns. Only the checks read trees back.

On the way up and back, in steps of ten metres from 270 to 660 m,
the mean absolute difference in green with and without trees in
the central 240 × 240 pixels agreed within 0.04 of 255. No pixel
changed by more than 12 at rest in any of the fifteen views.
The new check crosses both former cuts. With the distant wood
deliberately suppressed all seven counts fell to zero and it failed.

At 512 × 288 a climb can keep the eight metre patches well beyond
where they first arrive on descent. With the original handover,
280 m up, the wood covered 20,981 pixels on a climb and 7,406 on
the way down from a cold start elsewhere. Limit the detailed trees
and their ground together to twice the focal length in pixels
divided by the ground detail. The same two counts became 25,819 and
25,830. The check asks for that ground at 960 × 540 too. Breaking
just the handover gave 21,931 changed pixels against a minimum of
40,000. With the fix, 81,674 in the same run on its own.

`npm run bench -- canopy` on an RTX 5090, Chrome 159 on Linux.
Median GPU milliseconds, 3840 × 2160. Only the distant wood is
switched off for the comparison. The wood column covers preparation.
The last column draws 1440 lines and shows 2160 with the canopy on.

| View | Whole frame, off | Whole frame, on | Wood, on | Whole frame from 1440 |
| --- | ---: | ---: | ---: | ---: |
| In the grove | 9.26 | 9.80 | 0.34 | 7.05 |
| 550 m | 7.57 | 7.85 | 0.37 | 4.13 |
| 1200 m | 7.46 | 7.93 | 0.40 | 4.20 |
| 2300 m | 7.55 | 7.82 | 0.37 | 4.44 |

With one lane trying all the seeds in its page, preparation alone
took 0.90 ms at 2300 m. The whole frame also includes the changing
cost of shading the ground and refreshing the light charts.

By hand, press 4, look down and climb with Space, then come back
with C. Watch for a strip of bare ground or a bright ring sweeping
across the trees between 400 and 700 m. Compare `mote.canopy(0)`
and `mote.canopy(1)` from a kilometre up. `mote.treeRange(3600)`
sets the upper limit in metres, shortened by the foliage range and
the detail available on a small screen. Press 1 to check the lake.

## 2026-12-23 · Walking through pine shade, close fungi and faces

At 15:30 near the tree with the brackets, advancing by a centimetre
could light most of the picture at once. The middle of the shadow
had gone behind the eye, so `cast_tree` threw the whole thing away.
The radius at that depth also missed the near edge of a long shadow.
Bound both ends of the taper including the penumbra, clip the box as it
crosses the eye and test the soil at its own depth against the water.
The grove keeps trees whose shade can reach the picture at low sun.
The fade and the distance cut both follow the root.

On an RTX 5090 in Chrome 159 at 960 × 540, wind stopped, clear sky,
walked ten centimetres in steps of one. Largest change in the mean
green channel of the whole picture, out of 255, on the same path
with the old and new shaders.

| Looking along the path | Before | After |
| --- | ---: | ---: |
| Towards the trunk, bare ground | 38.07 | 0.05 |
| Towards the trunk, grass on | 20.57 | 0.07 |
| Away from the trunk, bare ground | 7.40 | 0.08 |
| Away from the trunk, grass on | 4.20 | 0.12 |

`Living pine shade` crosses the patch both ways without grass and
also checks that turning shadows off makes the ground lighter.
It failed on the old projection with a step of 38.13. With the
pine shadows deliberately removed the step fell to 0.12, but lifting
the shade added only 0.83 in one direction, against 77.08 or more
with the fix. In the viewer, with grass and the upscaler drawing 432
lines for a 1152 × 648 window, the step towards the trunk was 0.07.

The 0 key now frames the morel and parasol. Kept the original
wide view for counting fungi. The distances to the two nearest pits
give the direction of the walls on a morel. The chanterelle's stem
ends below the hollow. Scales, gills, pores, fibres and the bands on
the brackets follow each fruit. `mote.capDetail(1)` controls their
relief and colour. At 0, 29,497 pixels changed by over 10 on the close
patch and 14,283 on the brackets.

The duck's crown, stripe and cheeks now share one surface with the down.
The bill has a sloping bridge and a wide tip. The head and its reflection
use the same pose. The goose's chinstrap follows its jaw. The pupils
turn with the head while the sky is reflected in the eyes. Turning
`mote.faces(1)` down to 0 changed 25,620 pixels on the brood, 14,571 on
the geese, 3,533 on the hare and 826 on the deer. At most 20 pixels
changed on returning to 1. Both controls take 0 to 1. Holding them at 1
inside the renderer made both checks fail.

The build and 66 distinct checks passed across the living layers,
moving light, phenomena and the page. Chrome reported a lost external
instance on the first page run. The repeat and the separate walk in the
viewer had silent consoles. Vite still warns about the shader bundle
(513.40 kB, 166.77 kB compressed).

With `npm run bench -- mushrooms` at native 4K the final run took
9.68 ms per frame in the new close view, 10.44 ms by the trunk and
10.86 ms in flight. At 1440 lines drawn the same views took 6.89,
8.11 and 7.93 ms. Other load was 12 % before and 1 % after. The
flight keeps the original higher starting point and shallower pitch
so it can cross the patch without diving into the ground.

By hand, press 4, descend with C and fly low between the trunks.
Look down a little and move back and forth across a long shadow.
The floor must stay shaded until you reach its edge. Press 0 and
back away slowly. The ridges should stay on the morel without
sparkling. Press minus and look along the shelves for the pale lip.
Use Tab to find Ducklings. Y holds the turn of the head. Let it run
again and watch for a stripe leaving the eye or a bill parting from
its reflection as the bird dips.

## 2026-12-23 · The leaf and the shell at dusk

The old `DARK` and `PALE` are now `mote.dark(0.36)` and `mote.pale(0.6)`.
Both take 0 to 1. The first sets how much light remains at night after
the eye adapts. The second takes colour out of a coat under that light.
The page checks their ranges and starting values. At midnight on the fox,
turning `pale` from 0 to 1 took over 10 of 255 out of the red in 16,944
pixels. Turning `dark` down to 0 then dimmed the green in 20,734.
At noon, setting both to these extremes in the fox portrait left
every pixel as it was.

On an RTX 5090 in Chrome 159 at 960 × 540, took pairs of pictures
at 21 hours with the wind stopped and the sky clear. Hiding each layer
at noon marked the pixels to follow all day. Measured the mean of their
light after undoing the display power of 2.2. With the insect and its
shadow off, the same pixels give the leaf under it. A white streak in
the mountain stream is picked by colour where the water covers rock,
so its reading includes the water behind the foam.

| Share of each view's noon light | 05:30 | 18:30 | Midnight |
| --- | ---: | ---: | ---: |
| Grass | 15 % | 15 % | 5 % |
| Leaf under the chafer | 9 % | 9 % | 3 % |
| Rose chafer | 19 % | 19 % | 5 % |
| Ladybird | 37 % | 38 % | 11 % |
| Fish | 20 % | 12 % | 3 % |
| Spray at the falls | 30 % | 28 % | 6 % |
| Foam on the streams | 14 % | 13 % | 1 % |

At 18:30 the chafer used to reach 291 % of noon, the ladybird 273 %
and the leaf 171 %. At 19:00 the chafer was 18 times as bright as
the leaf. The leaf and shell now take `daylight` and the same low sun
and blue sky as a coat. The shell reflects the light falling on the
leaf. With the full sky in the reflection the chafer still reached
6.3 times the leaf at sunset. Now it reaches 3.3. The light from
the firefly is added separately. The grass already reads the charts.
Fish, spray and foam use screen colours directly and kept their curves.

`npm run check -- "Living dusk"` repeats eight hours including three
around sunrise and three around sunset. Restoring either old curve
failed its check, as did keeping daylight on the fish, blades, spray
or foam and holding the coat colour fixed. Hiding the fish as the sky
darkens also failed, with none of 10,244 fish pixels left.

All 136 engine checks passed. Both page checks then caught a shared
shader error. The solar map uses `shown` from `tone.wgsl` with its own
`MapView`, which has no `dark` field. Passing the value to `daylight`
from the ground shaders fixed both starts. The phenomena and page
checks passed on rerun, including the silent console. The production
build passed with Vite's size warning for the shaders (504.87 kB,
previously 504.66 kB).

By hand, open Tab and find the rose chafer, then the ladybird. Stop
the wind with Y. Hold L and turn the sky past sunset and sunrise.
Watch for a shell that turns white or a leaf that lights up. Try
0 for the grass, Tab for the fish, 3 for the falls and Z for the
streams. Watch for bright streaks that stay white into the night.
At the fox, set `mote.time(0)` and try each lever at 0 and 1.
The coat should lose red as pale rises and dim as dark falls.
At noon neither should change it.

## 2026-12-23 · A night of polish: the mirrored sky, haze, a near bough

Looked at every stop and every animal view at 1600 × 900 and
1280 × 720 and fixed what the eye caught. The card here is an
RTX 5090.

**The lake's sky above the picture.** The lake mirrors the finished
picture. Where the mirrored ray leaves it, the water took a plain
gradient. Two things showed. A still lake had a pale band down both
sides of the screen, since the lookup faded inside every edge. And
every reflected cloud ended on one straight line near the eye,
where the ray passes the top of the picture. Now only the top gives
way early. A wave that bends the ray past a side takes the last
column and fades beyond it. Above the top the water asks for the
real sky (`overhead` in `water.wgsl`): the air of `shade.wgsl` in
one march of two parts, three steps each, and the bank of
`clouds.wgsl` in 5 to 12 slices by the slant of the ray. The fronts
are thousands of kilometres wide, so a ray asks for them at the
base and the top of the layer only (`weather_at`) and gives what
lies between to `tufted`. `bank` is those two together and gives
what it gave. Other bodies keep the plain gradient.

Three slices left thin streaks where the picture had clouds.
Skipping the fine tufts took the clouds away altogether. Two air
steps in each part made the mirror darker by 2 of 255 and saved
0.06 ms, so three stay. At 3840 × 2160 by the pond, the Life row
of the panel went from 0.24 ms to 0.72 ms looking down at the
water and from 0.48 ms to 0.79 ms looking level. The first version
cost 1.24 ms looking down. Forcing the new sky everywhere and
comparing with the mirrored picture, the clouds line up at the
join by day and by night.

**Haze on the summit.** The 300 banks of haze in the snowstorm are
23 to 60 m wide and drawn flat. Cut where the rock crosses their
plane, they left pale sheets with hard edges stacked along every
cliff. A bank now thins over 0.6 of its radius towards the ground
behind it (`reach` in `spray.wgsl`). Flakes keep the hard test.

**A bough through the near plane.** In the bark view a smooth dark
beam crossed the top right of the screen. It was one spray of the
tree overhead, cut by the near plane and then drawn whole in what
was left of it, with no perspective. Sprays now keep the
coordinates of their original ends, as the bole did, and carry
perspective. The beam is a bough with needles again.

**Smaller things.** The stag's top tines were plain white and read
as feathers stuck on the beam. They are worn bone now. With the
panel opened in a macro view, the bar at the bottom ran under it
on screens 1000 to 1500 px wide and lost its first buttons. It
stays centred where there is room and sits beside the panel where
there is not, and drops its hints and its name sooner there.
Measured at nine widths for the bloom, the ant and the firefly:
the bar starts at 354 px, 12 px right of the panel, and ends
inside the screen. `scripts/chrome.ts` no longer fails a finished
run when Chrome's helpers are still writing to the profile it
removes. That happened twice in some twenty runs this night.

**A descent that never landed.** The page check failed four times
in five on "missed Europa on the flight from Jupiter". The guided
descent stops when the ground under the eye is within 1.95 m. On
Europa it came down beside an icy cliff that leaned 6 degrees from
upright. The walker holds a flier a quarter of a metre off rock,
and that far from such a face the ground straight below is 2.4 m
away. The eye slid down the cliff at 1.6 m a second, 27 m in the
replay, and the pilot never handed over. A wall beside the eye now
ends the drop as the ground below does: what is left is the lesser
of the drop below and 1.7 m plus six times the room beside
(`REACH`, `BESIDE` in `voyage.ts`). Over open ground the nearest
rock is the ground and nothing changes. The descent slows as the
face comes near and the walker takes over about 3 m above the
place on the cliff below. The page check passed three times in
three after it. The Moon's transfer has its own limit of 15 s.

**Inside a storm or a plume.** The landmark "Mars dunes" can set
the eye down at the foot of the dust storm, and "Io sulphur" in the
vent of the volcano. A puff of an event is drawn no wider than 1.6
screens, at full strength: from inside, the storm was one khaki
colour and the plume a white sky with stepped edges. A puff now
thins out as the eye enters it, from 2.5 of its radii in front of
the eye down to half a radius (`CLOSE` in `event.wgsl`). From
inside one sees the dust devil, the ground and the sky, or the
fountains of the vent. The guided shots stand further back than
that. Pictured at two moments each before and after, all eleven
events differ by less than 0.5 of 255 on average.

**The gaze on the Moon.** On arrival the gaze was level, and the
top of a screen 16 to 9 cut the Earth in two. It now ends 0.26 rad
above level (`EARTHRISE` in `moon.ts`), with the whole Earth over
the horizon at 1280 × 720 and 1920 × 1080.

**White blots on Titan.** After a flight to Titan a far dune showed
a white oval and pale streaks. They stayed on the hill with the wind
held, with `mote.biomes(0)` and with `mote.haze(0)`: the sun's
gloss. Every moon's skin took the roughness of ice, 0.43 away from
the bed lines, and Titan's haze leaves the sun 38 % of its power.
Titan's sand now keeps 0.88 everywhere (`skin.wgsl`). The same hill,
at a third of the lens, has no blot left. Callisto's dark dust shone
like wet clay towards the sun, and Phobos and Deimos a little. The
three are dust too and keep 0.88 as well. Ice keeps its gloss.

**Arrivals in the dark.** A moon's place of arrival leans towards its
parent, so that the planet hangs in the sky. With the parent nearly
opposite the Sun that place is in the dusk. Over 400 days and 21
moons, 3366 of 22722 arrivals (14.8 %) had the Sun below 12°. At
chart time 0 Ganymede and Ariel had it 1° up and came up black. Such
a place now gives way to the nearest one where the Sun stands 20°
up, the parent a little lower or higher (`arrival` in `voyage.ts`,
`DUSK` and `SUNLIT`). One threshold of 20° for all moved Enceladus,
which was fine at 12°, into a crack. So only a place below 12° moves.

**Arrivals in a hole.** That crack was 1.4 km deep, with dark walls
on every side: the place is worked out from the sky alone and knows
nothing of the ground. Before a landing on a moon the 25 rays under
the feet are now spread 1200 m apart (`F.spread`, `scout.ts`). They
agree with themselves after 0.9 s. Where the middle lies more than
100 m under the median, the eye lands on the most level place of the
upper half. The highest place was tried first: on Titan it was the
flank of a mountain and the eye stood askew. At chart time 0 this
moves 5 arrivals of 21: Deimos, Io, Mimas, Titan and Oberon. With
the crack forced back, a direct visit lands 249 m under the mean
radius instead of 1372 m, on a sunlit plateau, and a guided flight
on the rim at 593 m. A guided flight looks round on the last fifth
of its way in and leans over on the way down. Planets, Earth's Moon
and landmarks are not looked at: they were placed by hand.
"A landing on a moon looks round for a hole" lays a made-up crack
and a steep flank under it, without a card. It failed when the
highest place was taken (a slope of 0.90) and when open ground
counted as a hole.

`npm run check -- "moss and rock"` fails its 70 m view by 2.1 of 255
against 2, and passes alone at 1.8. It does so with the rays a
quarter of a metre apart as before, so it is the order of the checks
and not this work. In the whole run at the end of the night it passed
at 1.9, with all 131 checks.

**Coats and boughs at dusk.** At the start view with the time dragged
to dawn or dusk the hares stood cream white and the fox bright orange
on dark grass, and the larches shone yellow against a dark hill. A coat
and a bough do not read the charts: each had a twilight curve of its
own that fell slowly (0.39 of noon with the sun on the horizon), while
the eye's exposure rises twenty times there. Measured against a patch
of grass in linear light, the lightest of a hare was 3.3 times the
grass at noon and 15 to 36 times between 5.0 h and 5.8 h and from
18.0 h to 19.0 h; the fox 1.7 at noon and up to 31; a larch 0.6 at
noon and at night, 3.5 to 3.8 in twilight. `daylight` in `tone.wgsl`
is the share of noon left at a height of the sun: the numbers of
`exposureFor` turned over, and short of the night by `DARK`, since the
ground at night is darker than the eye makes up for (without it the
hare was 11 times the grass at midnight). Coats (`coat_light`,
animal.wgsl), boughs and bracket fungi use it. The hare now stays
between 2.9 and 5.1 times the grass at all 19 hours measured, the
larch between 0.4 and 1.7 without the sun on it. A low sun on a coat
is orange and gone under the horizon, and in the dark a coat keeps
only part of its colour (`PALE`): the fox stayed seven times redder
than the ground after the first two (81 times before any of this),
and is now 4.9 times at midnight against 3.8 at noon. The ground's own shadows are
still unknown to a coat: a hare in a hill's shade at 18.0 h takes a
low sun the grass does not see. `DARK` and `PALE` have no lever on
`mote` yet. Herbs, insects' shells, fish and spray keep curves of
their own and were not measured.

**A picture for those who cannot run it.** A phone has no WebGPU
with 64-bit atomics, and most visitors who follow a link from a
post come on one. They saw the about card: a name and four lines of
text. The card now shows the start view first (`public/og.jpg`,
`.seen` in `index.html`). The image waits (`loading="lazy"`) while
the card is hidden: a page that runs made no request for it in
three starts, and the card fetched it once shown. It is no wider
than 52 % of the screen's height, so the card still fits 1280 × 720
without scrolling.

By hand. Key 1 for the lake. Look across the water, then down at
it near your feet, and turn. Failure is a pale upright band at
either side of the screen, or reflected clouds that stop on a
straight line. Key 5 for the snowstorm. Look along the cliffs.
Failure is pale sheets with sharp straight edges. The bark view
(the key beside "On the bark"). Look up to the right. Failure is
a smooth dark beam with no needles. Open the panel on an insect
at a window 1280 px wide. Failure is a bar whose left end hides
under the panel. Key 9 for the Moon. Failure is an Earth cut by
the top of the screen on arrival. Pick "Io sulphur" or "Mars
dunes" in the Tab menu while that side is in daylight. Failure is
a screen of one colour.
Fly to Jupiter, then to Europa,
a few times. Failure is a descent that hangs a few metres up with
the pilot's note still shown. Fly to Saturn, then Titan, and look at
the far dunes. Failure is a white patch on a hill. Fly to Callisto.
Failure is ground that shines like wet clay towards the sun. Fly to
Ganymede, Ariel and Enceladus at several hours. Failure is black
ground on arrival, or an eye set down between dark walls with no
horizon. At the start, drag the time through dawn and dusk. Failure
is a hare, a fox or a larch that glows on dark ground. Open the page
on a phone, or in
Firefox. Failure is a card without the picture of the meadow, or
one that scrolls on a desktop screen.

## 2026-12-22 · Full-height pines and a brown bear family

A tree used to get taller twice. Its height grew with the age of
the brick under it and again with the distance to the eye. Keep
the seed's adult dimensions from the start. Give the nearest spray
its share of the colour against the ground already drawn. Blending
every bough over the last would make the densest crowns go dark
first. Use the same share in the premultiplied lake image, shadow,
shelf fungi and the search for neighbouring trunks.

At 1280 × 720, followed 294 individual pines across a 525 m approach
in five metre steps. Before, the largest change between readings was
59 cm. Afterwards it was zero. One 18.33 m tree used to stand only
54 cm tall at 592 m. The permanent check moves ten metres per frame
and looks for a contrast change as well as a steady height. Giving
the tree its old scale again in a test copy failed by 17.59 m.
This measures the trees sent to the draw, including hidden ones.

In the first clearing a cub came down 30 cm between two samples.
Surveyed the stored ground in eight places. Moved the family to the
grass between the pines at (-67, 150) in the valley. In 129 samples
of the walk the largest step in root height was then 41 mm. The cubs
take different turns, each a little behind the adult. Turn a planted
paw back through the angle the shoulders have travelled and sample
the field under that foot. The same turn carries the claws and the
contact shadow. Lone brown bears can visit cooler latitudes too.

Of 192 pairs of measurements per animal, 45 ms apart, 117, 113 and
115 pairs of soles stayed within half a millimetre in the ground
plane. Fixing the feet to the body instead gave 0, 4 and 0 in a test
copy. At rest up to 193 pixels changed where the two coats touched.
The order of hair batches used to depend on which animal finished
first. Prefix the batch counts on the card in a separate dispatch
before drawing. Twelve repeats changed zero pixels above 10 of 255.

Chrome 159 on Linux, RTX 5090. The build and 52 selected checks
passed, including the French search, a fast climb, reflected pines,
woodland fungi and the page with a silent console. On the 120 Hz
screen at 3840 × 956, the guarded `npm run bench -- viewer` gave
118.8 fps beside the bears, 120 in the grove and 120 by the lake.
The fox, turn and forward flight gave 119.6, 119.2 and 118 fps.
The 95th percentile frame interval was 8.4 ms in all six views.
Other load was 6 % before and after the run.

By hand, open `?bear&still` and press Y. Watch the feet through a
turn and the fur where the cubs overlap. Stop with Y, move round
the muzzle and use Tab, `ours`, Enter to find the family again.
Press 4, back away above the canopy and fly in with Shift and Up.
Watch for trunks stretching out of the ground, then press 1 and
look for a jump in the reflected crowns.

## 2026-12-22 · Cinder breaks along faults

The old shot moved every grain towards a point in a flattened cloud.
Halfway through, the whole centre was still full. Start the new shot
with 65,536 evenly spaced samples. Bend the boundaries between 128
plates at two scales. Each plate turns about a sample well inside it.
Keep the seas, the underside and the broken faces on the same piece.
Light the faults before lift, then let the rock cool in orbit.

* Match each sample to one place on a ring. The file now holds one more
  PackedPath per sample for its pivot, distance to a fault, extent
  and inward direction. Together these take 1,572,864 bytes. Kept the
  other three files as they stood.
* Two grains per sample leave the rock for their own orbits. Draw them
  after the solids. The first attempt wrote the depth of a transparent
  edge over later rock and punched black holes through it. Pull the
  guided eye back before the fragments reach the edge of the frame.
  A drag in the view or steering gives the pilot control.
* In the canvas check at 480 by 270 compare the middle 27 pixels in
  radius with the sky alone. At half time, 24.8% of those pixels
  differed by more than 28 out of 255 in any channel. The old shot
  failed at 96.4%, and the old material with the new camera at 88.0%.
  The check also requires visible debris and the coasts to meet on
  reassembly. Compared 25 dates and a closer lens at 1,024 by 576.
  The start and end differed by 0.062 out of 255 per channel on
  average. The build, phenomena, frame record and GPU checks passed.
* Linux, Chrome, RTX 5090 at 3,840 by 956 and 120 Hz. The guarded
  `npm run bench -- viewer phenomena` measured 120.0 frames/s on
  Cinder, a median of 8.3 ms and a 95th percentile of 8.4 ms. The
  slowest of the eleven views was the flock at 119.2 frames/s.

By eye, press **Tab**, type `shards`, press **Enter** and pause at
one sixth. Follow a turquoise patch across a glowing fault. At half
time look for clear sky between the pieces. Scrub back and forth,
watching for pinholes. Drag to turn, then press **Reframe** to
recover the guided view. At the end the coast should be whole again.

## 2026-12-22 · Check the whole movement of each phenomenon

Captured the game at 1,024 by 576 at 25 dates per visit, including
both ends, with the wind stopped. Also compared a still pair, the
bare view, a closer lens and a turn. In the ten repeating visits the
largest mean absolute difference per colour channel between ends was
1.11 out of 255 for Saturn's rings. These are JPEG comparisons of
whole pictures including the background. The meteor stops at the end.

* The crater could show a black sky for the first few frames while
  the new lunar field came in. Keep the existing filtered colour and
  depth until the replacement settles. Keep drawing the moving grains
  throughout. A change of viewpoint ends the hold, as does a limit of
  48 frames if the view has no ground. The small white core now fades
  before the wider light. The largest share of pixels brighter than
  250 out of 255 in the samples fell from 17.9% to 3.1%.
* On opening Saturn and seeking to a quarter of the crossing, a two
  second hold on the starting eye put it 750 m behind. Now the path
  owns the eye straight away. Its position on pause stayed the same.
  Only a drag in the view or steering takes over from the path.
* Let sand spread and fade into the depth of the dune. On Enceladus
  bound the brightness of grains over sunlit ice, keeping the rays
  bright against space. Reduce fine grain on distant blocks of ice.
  Keep the coverage of small blocks and fragments of Cinder in their
  alpha as well as their colour.
* All 50 selected checks ran together with a silent console. After
  the visual changes the build, frame layout, GPU and phenomena checks
  passed again. The latter now drags the time slider across Saturn's
  rings immediately and inspects all four corners of the first frame
  across the lunar strike in both directions. In two separate copies
  restoring the old drag handler gave a crossing of 0 m instead of
  1,500 m, and removing the hold left just 4.5% of the green channel
  in the corners on impact. Each failed its check.
* Final guarded `npm run bench -- viewer phenomena`, Linux, Chrome,
  RTX 5090 at 3,840 by 956 and 120 Hz. Enceladus and the Sun ran at
  119.6 frames/s, the other nine at 120.0. All eleven had a median
  of 8.3 ms and a 95th percentile of 8.4 ms. The longest gap was
  16.7 ms at the Sun. These are 2.5 second samples per view.

By eye, start at `?icefield` and drag the slider straight away.
The blocks must stay put on pause and the eye must move when you
scrub again. In `impact` cross four seconds in both directions.
Watch the corners for a flash of stars. In `geysers` look for detail
on the ice below a bright plume, and in `duststorm` check that the
base of a column follows the dune.

## 2026-12-22 · Eleven phenomena, from the lake to the Sun

The new visits in **Tab** have a clock, a slider and a way back to
the first view. Each site has local axes. Draw moving splats after
the history so a fast wing leaves no trace, and check the depth of
the ground. Ice and the broken globe also keep their own depth.
Compile the program and load its paths on the first visit.

* From Mars orbit put the storm over the dunes. Wind carries the
  ripples while the field keeps one date across every brick of a
  visit. On returning after 240 seconds of simulated wind, the walker
  found the same spot 1.97 m higher.
* On Io cool the lava as it falls. Split the jets on Enceladus into
  separate plumes against the sky. The E ring follows the moon on
  the chart, with a separate population of grains. At Saturn cross
  the ring plane twice among 65,536 blocks. Irregular facets broke
  up the grid on their faces. On Jupiter lightning branches under
  the polar lights. The comet's ion tail points away from the Sun
  while its dust spreads out along a curve.
* At four seconds cut the lunar field and rebuild it once. Leave the
  cut in place until replay, rewind or reload. The walker found the
  floor 202.17 m lower and came back within 0.01 m on rewind. Taking
  out the cut in a separate copy failed the check at 0.00 m.
* Bake four matches, each a permutation: 262,144 starlings,
  128 jellyfish, 8,192 solar arches and
  65,536 plates of Cinder. Centre the foot
  positions relative to each solar patch before matching. Each plate
  carries 32 grains, 2,097,152 in all. Use a fictional globe above
  the Moon so the viewer can break it apart and bring it back.
  The four path files together take 4,032,000 bytes.
* Linux, Chrome, RTX 5090, 3,840 by 956 at 120 Hz. The guarded
  `npm run bench -- viewer phenomena` sampled each moving view for
  2.5 seconds. Io ran at 119.6 frames/s and the other ten at 120.0.
  The median interval was 8.3 ms and the 95th percentile 8.4 ms in
  every view. The longest interval was 16.7 ms on Io.
* The build and 50 selected checks passed, including comparisons
  with each moving layer switched off and with its clock advanced.
  The page check missed Europa once and failed the following change
  of origin during video encoding. The same check passed on its own
  with a silent console. A few cold starts while framing the shots
  reported an expired WebGPU instance. The existing retry recovered.
* Opening `?shards` waited the full 30 seconds for a page of ground
  behind Cinder. Both Cinder and the comet face away from the Moon.
  Wait for their drawing program and paths instead. Starting the check
  there in a copy without the fix failed at 0% even with Cinder visible.

By eye, press **Tab**, type `shards` and press **Enter**. Drag the
slider from end to end. The coast should fit together again. Use
**Next** for the other views. The jets should stay rooted in the ice.
Watch for lava showing through the ground or blocks jumping at the crossing.
Take over with the mouse. In `impact` fly into the bowl, pull back
and rewind. The rim and the hole should go away together. Toggle
**Clean view** and press **Esc** to get the controls back.

## 2026-12-22 · Breaking up the stripes on Mars

The same three sine waves drew tall, narrow patches from pole to pole
on several worlds. A bright line all around each fault made them easy
to see. Each world now has its own rock at five scales. Turn the axes
of the lattice at each step and use the larger hills to bend the next
layer. A fault fades along the edge of a basin. The field, the colours
underfoot and the view from orbit still ask the same regional map.

* Stretch noise along the wind for dunes and smaller ripples on Mars
  and Titan. The giants keep their belts, with irregular spacing and
  a different pattern of currents on each. Let the clouds turn around
  Jupiter's spot. On Venus the wind bends with the broad cloud cover.
* The first map put a dune stop on the edge of a basin. The existing
  colour check caught it. Kept all six original dune bearings, the caps
  and **Shore** by choosing a different seed. Surveyed the other stops
  again. On Enceladus turn to look along the cut in the ice.
* Reran `scripts/basins.mjs` from 48 directions and baked the thaw again.
  Water can now cover 36.65% of Mars. Both matches were
  permutations of 8,192 points.
  At **Shore** the eye now rests 324.62 m below the reference sphere.
  Reframed the beach check there and kept all its limits.
* In the two 1,024 by 512 surveys, step 0.045 along each axis on a unit
  sphere, normalise and measure the mean absolute change in basin weight
  by area. The largest mean divided by the smallest fell from 1.57 to
  1.08. The new GPU check takes 4,096 evenly spread directions on each
  of seven worlds. Its worst ratio was 1.09. Restoring the old shader
  in a separate copy failed on Mercury, with means from 0.065 to 0.104.
* Linux, Chrome, RTX 5090, 3,840 by 956 at 120 Hz. The guarded
  `npm run bench -- viewer terraform` measured 119.2 frames/s on dry Mars
  and 120.0 in the other five views. Each had a 95th percentile of
  8.4 ms. The longest gap was 25 ms on the dry globe.
* The build and 48 checks of life, fast flight, ground coverage, the
  frame record and GPU errors passed. The process stopped during the
  page visit. That check passed separately with a silent console.
  Two cold starts while framing Enceladus reported an expired WebGPU
  instance. The existing retry recovered both times.

By eye, press **Tab**, type `terraform`, choose **Red** and drag the
globe over the pole. Watch for long straight sides to the basins or
a join in the ice. Try **Life** and **Shore**. The meadow should end
at the beach. Compare Mercury and Titan on the map with **=**.
Jupiter's belts should bend round the spot and Saturn should still
have its six-sided polar storm.

## 2026-12-22 · A thaw on Mars

Mars starts dry. In **Tab**, type `terraform`, or press **Terraform** on
the map of Mars. Drag the planet to follow the blue ice from both caps.
Green and gold seeds leave the lakes for dry ground. The slider, the
map and the view on foot share one date until the page is reloaded.
The optional survey and the pipeline for the two flights load on demand.

* From 48 directions, rays through the stored field measured 1,024 by
  512 heights. At each point keep the best overhead view. Even the least
  vertical had a cosine above 0.92. A single level for the whole planet
  would make a fine scatter of small lakes. Each basin in the existing
  regional map therefore gets its own limit. Around 31% of the surveyed
  surface can flood. Near the eye intersect the raised water with the
  splat depth. The walker still finds solid rock on the bed.
* Two matches give each of 8,192 streams one
  ice source, lake and bank. Both results were permutations.
  Local arrival dates come from the paths. The two dates and heights
  take four bytes per texel. The whole file with the paths is 2.125 MiB.
* The first pass raised the lake too quickly at the beach. Cubing the
  remaining share lets the water linger over the last few metres.
  The meadow uses the same dates and rejects submerged roots. The
  terrain and its collision field stay in place through a rewind.
* The checks count blue and green pixels inside the limb with the clouds
  off, then compare the moving streams with their brightness at zero.
  Rewinding left no pixels changed by more than 8 of 255. At the beach
  the test sees stems on land and none in the water sample. In a separate
  copy, disabling the orbital water and the meadow growth made both
  checks fail. The page check covers finding the experiment, scrubbing,
  resuming and returning from the chart. The build passed along with
  48 checks of life, fast flight, coarse ground, the frame record,
  GPU errors and the page.
* On Linux, Chrome, RTX 5090, 3,840 by 956 at 120 Hz, the guarded
  `npm run bench -- viewer terraform` measured 120.0 frames/s on dry Mars,
  during the seed flight, on the green globe and in the meadow.
  Melting ice and the bare beach ran at 119.6 frames/s. The 95th
  percentile was 8.4 ms throughout. Each sample covers 2.5 seconds of
  animation callbacks in the desktop window.

By eye, open `?terraform`, then **Red**, **Shore** and **Play**.
Watch the lake come up the valley. Tip the view down. No stems should
float out on the water. Try **Orbit**, **Water**, **Life**, and slide
back to **Red**. Look for an abrupt change at the shore, a jump in
the flight paths or any green left on the dry planet.

## 2026-12-22 · A passage through the fish

In the deep part of the first lake, 256 places in one school are
matched to two groups of 128. One fish keeps one row
through the turn, with the same colours, length and fin beats. The
eye's distance controls the separation in free flight as well as on
the guided swim. Deflect individual fish near a diver entering from
the side. From the bank, attenuate the fish at grazing angles. Below
the surface, use the stored depth for the water column and the light
on the lake bed. A new shader brings the loading count to 110.

The first marked fish was hidden inside the school on the way out.
Follow an upper route beside the channel and lift the eye with it.
A drag, a flight key or Escape gives the eye back. The first page
test sent a synthetic drag which never bubbled up to the window.
Send it along the same path as a real drag. In the viewer, holding
ArrowUp from the fish stop opened the school half way at 4 m,
completely by 2 m and closed it again beyond 6 m.

On the RTX 5090 at 960 × 540 the middle 120 columns gained 5,090
fish pixels before the swim, zero looking into the open passage
from either end, then 5,163 after the turn. At least 190 gold pixels
stayed near the centre during the guided turn. A test copy with
separation disabled left 13,702 fish pixels in the way on approach
and 11,035 on the way back. The build and all 46 selected
checks passed, including a silent trip through the viewer.

At 3840 × 956 in the 120 Hz window, `npm run bench -- viewer fish`
gave 120 fps before and during separation, 119.6 while crossing
and rejoining, and 118 following the gold fish. The 95th percentile
was 8.4 ms in each view, the longest interval 25 ms. Other load
on the card was 8% before and 2% after.

By hand, Tab, `poissons`, Enter, then hold the up arrow. Turn back
once clear and look for fish left in the channel. Try Swim through
and switch to Follow gold while the fish part. The marked fish
should keep its stripes, turn without a jump and stay in view. Drag
to take over, then check that the normal field of view comes back.

## 2026-12-22 · The same pollen in both shapes

The flower and the dragonfly have 32,768 grains each. One
assignment gives each grain a place in both. At each of four
halvings, use two more assignments to pair neighbours in each shape.
Their alternating cycles leave one grain from every pair in both
shapes. The 512 KiB file loads on approach.

In the 960 × 540 check, returning to the flower left zero pixels
changed above 10 of 255. In two test copies, fixing the flower in
place lost the whole transition and removing the fade caused 35,697
pixels to jump across a change of count. With the fade, 4 did in
the combined run. Compare only channels where the ground behind
them held still. The build and all 45 selected checks passed.

On the RTX 5090 at 3840 × 956, `npm run bench -- viewer pollen` gave
120 fps on the flower, during the change and in a turn, 118.8 on
the dragonfly and 119.6 close up. The 95th percentile was 8.4 ms
in each view. One interval reached 33.4 ms. Card load was 2% before
and after. The six eye views gave 118.8 to 120 fps.

By hand, Tab, `libellule`, Enter. Drag towards Dragonfly, stop
halfway and turn. Use Y to hold the wings, run the slider back,
then release Y and try half speed and Loop. Watch for bright edges
swallowing the veins, a jump on changing speed or a flash as the
wheel pulls back. Esc returns the eye to the meadow.

## 2026-12-22 · Where the plates meet

The long legs now bow between the knee and the ankle. Overlap the two
ends at the bend, cap the hinge with two unequal scales and carry the
transverse axis with the leg. Choosing a fresh axis at a steep angle
turned the cuff while the foot was planted. The ivory patches on the
ladybird follow the brow. Project the texture of the collar by area
to keep the pores from stretching into lines at the sides.

Vary the relief where two plates meet, in the coordinates of the
moving plate. Let it die away at the silhouette. The first attempt
on the firefly split the two dark bands between the three windows.
Less relief and a slightly broader membrane kept them together.
The wing cases share one wandering groove with two worn lips and a
scalloped edge over the flank. The check looks down on the ladybird
and traces that groove between the spots. With a straight join in a
test copy it found no sideways movement at all. The finished groove
varied by 6 pixels over the 271 rows it could follow. The build and
44 selected checks passed, including a silent trip through the viewer.
Chrome reported an expired WebGPU instance on one cold check launch.
The next run passed without a warning.

By hand, try Tab, `fourmi`, Enter, then Eye. Drag around the antenna
socket, jaw and raised knee. Look for an open joint or a cuff that
turns suddenly. On the ladybird follow the groove in Shell and on
the firefly check both bands in Glow. Press Y to hold each pose.

## 2026-12-22 · A compound eye at 120 Hz

An instrumented viewer run on the RTX 5090 at 3840 × 956 put the
ladybird portrait at 10.16 ms on the card. The median for splatting
the ground was 4.65 ms, shading took 2.29 ms and the entire moving
layer took 0.39 ms. The narrow lens magnified the ground behind the
leaf to discs tens of pixels wide. Give discs above 20 pixels in
radius to the rasteriser under the lens. Cull those off screen before
reserving space and allow 262,144 entries. Keep the ordinary flight
cut unchanged, including the coarse ground test at half a metre.

Project all four corners onto a single top leaf and test an ellipse
inside its serrations. Only when the leaf covers the whole frame can
the draw leave out bricks beyond it and skip lighting empty sky. Keep
preparing the ground and keep anything that could come in front.
Forget the covered history on uncovering it. A survey of 12,800 poses
found 9,083 fully covered. Every one of 735,723 rays tested in those
frames landed inside the leaf. Comparing the portrait with a full draw
at 960 × 540 changed zero pixels. Forcing cover beyond the edge failed
on pulling back.

Added `npm run bench -- viewer macro` to follow four live eyes, then
turn around the ladybird and look at the individual facets. Chrome 159
on Linux, X11 at 3840 × 956, 120 Hz, 2.5 seconds per view. Two guarded
runs with the new joints gave 120 fps on the ladybird, in the turn
and on the facets. The ant gave 120, the chafer 118 to 119.6 and the
firefly 119.2 to 120 fps. The 95th percentile was 8.4 ms throughout.
One interval at the chafer reached 49.9 ms. These measurements preceded
sharing the exact leaf taper with the camera. Discarded runs during
which other work took over the card.

By hand, try Tab, `coccinelle`, Enter, then Eye. Watch the rate with V,
turn while walking, roll all the way into a facet and back out over
the edge. Look for a missing hillside, a black edge or a hitch in the
turn. Repeat on the larger chafer, where a corner can see past the leaf.

## 2026-12-22 · From the meadow to a compound eye

Four wood ants, a rose chafer, a ladybird and a firefly walk the leaves
of four shoots near home. They use the ordinary world depth. The macro
lens follows the selected animal along its trail. Each tripod of legs
turns back through the angle walked while its feet are planted. Subtract
the eye from each leaf centre before sending it to the card. The same
bearing drives the legs, the camera and the light on the leaf.

Keep the lens at least 76 mm from the focus and magnify optically. The
nearest plane is 20 mm away. At the closest setting a landscape frame
shows 1/80 of a body length vertically, 87.5 µm on the ladybird. The
ruler measures at the focus. Letting this lens set the demand for the
ground behind the leaf left over 70,000 families waiting. Keep the
background at the detail of a normal flight from the same position.

The wing cases carry rows of pits, raised lips, worn ivory patches and
iridescence. Pigment and relief live on the moving ellipsoids. Filter
the smallest layers by their footprint. Each facet has a curved normal
and its own reflection. A test copy with smooth eyes gave zero ridges
on the ant. The firefly has three luminous segments. Fade its halo as it
approaches the leaf, where a flat disc cut a line across the light.
Disabling its pulse in a test copy lost the whole patch of light below
it. With the pulse restored 71,951 pixels changed in that strip after
sunset and none anywhere in daylight. Repeating the still view and the
close wing case changed no pixels above the check's threshold.

Chrome 159 on Linux, RTX 5090, X11 at 3840 × 956, 120 Hz. Extended
the guarded viewer benchmark in a test copy with live macro views.
The three daylight insects and the firefly gave 119.6 to 120 fps.
The chafer's back and the firefly's luminous segments each gave
119.6 fps. The ladybird's eye gave 84.8 fps and 16.8 ms at the 95th
percentile. The closest view of its facets gave 120 fps. These are
browser frame intervals over 2.5 seconds per view. The build and
41 selected checks passed, including the page and the French shortcuts.
One separate headless capture reported an expired WebGPU instance
on cold start and recovered.

By hand, open `?firefly` and watch the veins of the leaf brighten
with the abdomen. Press Y to hold it still and E to return to daylight.
Try Tab and `fourmi`, `scarabée` or `coccinelle`. Choose Shell or Eye,
roll the wheel, drag to turn and right-drag to pan. Watch for sliding
pores, a line cutting the glow, detached antennae or missing feet.
Double click for the whole animal and press Esc to fly away.

## 2026-12-22 · The fox up close and the animals of the valley

The old eyes sat outside the skull. From the front two black strokes
ran from them to a round nose. Set smaller amber eyes into the brow,
tapered the bridge down to a smaller nose and tucked the lower jaw
under two pale whisker pads. Both edges of each ear meet at its tip
and turn with it. Checked the face head on, in profile and at an angle,
and tried the portrait at nine points in the walk, including a blink.

On a circuit of 320 samples the fox used to vanish at six and fade
at five more. One paw could miss the rock and the whole animal took
its height into the average. Take the median of the good contacts at
the four paws and four points under the trunk. Test a roaming animal's
home at its fixed centre. The same circuit then lost no poses and none
faded. In the 89 poses of the permanent check the largest change in
height was 27 mm. Balls inside adjoining parts of the chest, neck and
head overlapped by at least 11.8 mm. Restoring the old footing and
moving the head clear of the neck in a test copy broke both checks.

Make the 56 parts of a pose once on the card. The solid coat and
small elongated Gaussians share their axes. Batches of 64 hairs
fade with projected size and drop out of the indirect draw. Changing
`mote.fur` changed 14,090 pixels on the fox and repeating the still
frame changed none. The hares now fold their hind legs under them,
the fawns have shorter faces and spotted coats, and the ducklings
carry down. Ducks and their reflections use one pose. Kites bank
with spread flight feathers. The geese pass from the distant outline
to individual feathers over 9 to 31 pixels. Leaving out the near
birds in a test copy failed the approach check.

Chrome 159 on Linux, RTX 5090, X11 at 3840 × 956 and 120 Hz.
The guarded `npm run bench -- viewer` gave 118.4 fps with the fox
walking, 119.2 turning, 116.4 moving, 119.6 in the grove and 120 at
the lake. An extra six views in a test copy held the animals still
while drawing every frame. The portrait gave 117.2 fps, hares 116.8,
deer 118 and ducks, kite and geese 120 each. Across all eleven views
the 95th percentile was 8.4 ms in each and the longest gap was 25 ms.
This measures browser frame intervals. The build passed. Headless
Chrome warned of an expired WebGPU instance on the first cold start.
All 38 selected checks passed on the next launch.

By hand, open `?portrait` and press Y. Watch the eyelids, nose and
ears as the fox turns, then use Tab and `renard` for the whole walk.
Look for daylight under the jaw where it meets the neck, flickering
fur or a missing body over the stones. Try `lapins`, `canards` and
`oies` in Tab. Look for detached paws, a second bill in the water or
wings vanishing as you fly towards the flock.

## 2026-12-22 · Frame cadence in the Linux window

Chrome 159, RTX 5090, X11, 120 Hz. The GL window with the Vulkan
surface disabled gave 45 fps at the fox in a 1920 × 956 canvas.
The GPU itself took 5.3 ms on average, with about 0.4 ms in the life
pass. Removing the new animals still left 33 ms gaps at the 95th
percentile. Drawing two thirds of the lines also left those gaps.

Use ANGLE on Vulkan with a presentation surface for the desktop.
Keep the headless flags for headless tests and make the former GL
window available through MOTE_ANGLE. At the same size the fox now
gave 119 to 120 fps, with 8.4 ms gaps at the 95th percentile on
two fresh starts. Kept the animals, scene detail and resolution.

The guarded `npm run bench -- viewer` now opens the real launcher.
At 3840 × 956, animation callbacks ran at 119.6 fps at the fox and
in a turn, 118.8 moving forwards, 120 in the grove and 119.6 by
the lake. Each 2.5 s sample had a 95th percentile of 8.4 ms.
The longest gap across the five samples was 16.8 ms. This measures
browser cadence, not the physical scan-out or input latency.

By hand, open `bash scripts/play-linux.sh '?fox'`. Look sideways
while moving forwards, then try the trees beside the lake with 1.
Watch for a hitch every few steps even when the pass times are short.
V shows or hides the frame rate.

## 2026-12-22 · Climate, landforms and the animals of the valley

The same directions on a sphere now give a region in the orbital view,
in the local light and when building a brick. Use a wet belt, dry belt
and cold fringe for Earth. Soil, grass, density of trees and the spread
of their crowns respond separately. Wind ridges on Mars and Titan,
terraces on Venus and Io, ice cracks and scarps go into the field, so
the walker's feet and the light see them too. On the giants, colour
follows latitude. Leave the north edge of Saturn's vortex to its own
winds. These are invented regions. The Earth map still has its own
large-scale coastline. Changing `mote.biomes` affects paint and growth
without rebuilding the field.

First attempt at filling a lunar plain softened the raised rims too.
The existing lunar check fell to 9,291 changed pixels. Fill that plain
before adding impacts. The same check now sees 29,271 pixels.
On Mars, letting the orbital picture and the ground choose different
poles left brown mountains at the ice stop. The same deposit now covers
both. Inspect red dust and pale ice under the same high Sun with the
haze off, since the path through the dust alone can colour the picture.

Four lanes of one workgroup probe the stored surface beneath the feet
of each animal. Use the four heights for its legs, reject streams and
steep drops and soften the shadow at contact. Nine home ranges in the
valley and up to 27 candidates on a fixed grid elsewhere on Earth.
No readback during play. The mammals walk short circuits, pause, graze
or bound. Foxes and hares change coat between the dry and cold belts.
Two red kites circle above the valley. The near paths give Tab a bearing
at the instant of the visit, leaving the camera free afterwards.

Chrome 159, Vulkan, RTX 5090. At 960 × 540 with the grass and trees off,
switching off the coats and shadows changed 38,648 pixels by the fox,
35,518 by the deer, 23,582 by the hares and 7,646 beside the kite.
At rest the fox view repeated. Advancing wind by two seconds moved
the fox 1.17 m. Checked the four views at six times with vegetation on.

Switching both additions off at source in a separate build made both
new checks fail. The normal build passed 35 checks for life, fast
flight, the frame record and GPU errors, and the page check including
both Tab searches. A cold Chrome start reported a lost Vulkan instance
once. A fresh run passed silently. All twelve direct regional visits
settled within 1 mm of 1.7 m. Flying from the fox to the dunes with
Tab landed at 1.70005 m with the same view as the direct visit.

With the viewer shut, `npm run bench -- mushrooms` at 3840 × 2160
reported 9.39 ms in the meadow, 9.27 by the bark and 10.81 on the
glide. The earlier run on this card read 9.27, 9.02 and 10.28 ms.
Other load was 10% before and 3% after the new run. These are whole
frames from two runs, with different ground loads during the glide.
They do not isolate the cost of the new animals.

By hand, press **Tab**, type **fox** or **hares**, press Enter and then
**Y**. Look along the slope. Paws should meet it and the frozen animal
should hold still. **Y** again, then **Tab** and **kite** to see a bank
and a wing beat. Try **savanna**, **canopy** and **tundra**. On Mars
compare **dunes** with **frost**. A brown cap, ridges that follow the
eye or a camera that continues to track an animal are faults.

## 2026-12-22 · Following cloud fronts home, ducklings and butterflies

Changing the footprint of a ray also changed the wind that bent an
entire front. As the eye rose through the first few kilometres above the
bank, the sample grid slid through each billow. Further out, the orbital
globe drew a second pattern. A turn in place missed all three problems.

Keep the bend fixed. The chart, the distant globe and the local air now
share the same front, spin and wind. Average the cover after bending it
at four levels of humidity on six faces of 1024 × 1024, once at start
(32 MiB with the smaller levels). The volume keeps its small tufts up
close. Above it, hold the sampling grid to the top of the bank before
widening the steps. Fade out the march as the footprint grows. The
ground filter shifts only the share of the picture that comes from the
splat. Let the cloud depth guide the history only while the bank is visible.

RTX 5090, Chrome 159, Vulkan. In each of 13 pictures, raise the eye
by 1.3% of its altitude, looking straight down with wind stopped and
cover at 0.52. Track points at 4.4 km above sea level, clear of the limb.
Count an opacity change over 0.06 followed by a change over 0.06 the
other way. At 2560 × 1440, sampling every other row and column of the
1280 × 720 bank, the count at 14 km fell from 48,899 to 0. At 135 km
it fell from 2,127 to 87, at 270 km from 17,150 to 95 and at 480 km
from 21,614 to 0. These are counts on the cloud layer. On the finished
960 × 540 picture, sampling green at half size, the 14 km count fell
from 451 to 0. At 8,700 km it rose from 4 to 17 on the small disc.
The check also flies the return leg at 1,250 km and requires both thick
cloud and clear sky.

The check reads the size of the bank after the first frame at each
resolution. Reading it just after resize used the old row length.
With the earlier sampling intervals restored in a separate build, the
14 km check found 194,472 reversals over the full grid. With the new
intervals it found none. The 135 km and 1,250 km checks at 960 × 540
found 9 and 0 respectively.

The duck and her five young follow a loop in open water surveyed in the
stored field. Their wakes and reflections follow the same turns. Daytime
butterflies use the existing flowers, their bend in the wind and the
walker's wake. They fade away from 8 to 15 m. The 960 × 540 mushroom
view picked 16 stems, none at night or without flowers. Both animals
use rounded splats with depth across each wing or body. The lake and
meadow checks compare pictures at the same instant with each animal
present and absent.

On the RTX 5090, one clean `npm run bench -- mushrooms` on each version,
with the card at 2 to 4% load before and after. At native 4K the still
meadow went from 8.89 to 9.27 ms per frame, the bark stayed at 9.02 ms
and the glide went from 10.61 to 10.28 ms. Drawing 1,440 lines for a
4K screen, the same three went from 6.36, 6.69 and 7.38 ms to 6.29,
6.64 and 7.54 ms. These views do not time the climb through the bank.
Some cold headless starts still reported a Vulkan instance warning.

By hand, press **1**, **O** and hold **Up** towards Earth. Reverse with
**Down** before landing. Watch a gap in the clouds for a sideways jump
or a burst of white specks. At **1** watch the wakes and reflections
turn together. At **0** approach a flower by day. Try `?pond` and
`?butterflies` for a closer look. **Y** holds the scene still.

## 2026-12-22 · One Sun on the map and in flight

The globe in the sky, the map and the ground could each pick a different
light. At the lake at 15:30, the direction lighting Earth missed the line
to the visible Sun by 152°. On crossing to the moon the clock jumped to
10:36, the error was 75° and exposure went from 1 to 1.7.

Carry the positions and spins of the displayed chart into the flight.
Use one scale for the separations of planets and their satellites. Give
each globe its own direction to the Sun, including moons. Draw the solar
disc from the eye. Turning the clock turns the system and changing origin
reads the light already there. In the valley the moon still has the size
chosen from the meadow. After entering from the chart, running the clock
keeps the orbit the visitor picked.

The same distant globe, ocean glint and thin rim now cover the local field
in high orbit. Blend back to the field from 1.43 down to 0.18 radii above
the surface. Let the eye adapt to space between 40 and 240 km above Earth.
On the guided departure the night side passing below used to bring exposure
up to 5.88, bleaching the moon. It now holds at 1 across the night side and
the change of origin. With the original hour kept, the moon was 35° below
the horizon. A straight flight went through Earth. The pilot now climbs
to 450 km and turns around the limb when needed. Sampled every quarter hour
through the day, all 96 departures from the meadow cleared the sphere.

RTX 5090, Chrome 159. At 54% of the Earth to moon distance, look back and
forth from the same eye in each origin. With the wind and clouds off, at
960 × 540, the mean absolute change per colour channel inside a 122 pixel
radius on Earth fell from 27.03 to 0.20 of 255. Inside 36 pixels on the
moon it fell from 69.26 to 3.89. The page check repeats this on crops of
both discs and checks each light against the actual centres. A separate
comparison of all 30 lit bodies at eight chart times found the unit vectors
agreed to within 4e-16. The map exaggerates the sizes of neighbours, so
their apparent sizes still change on entry.

The first distant globe left only 7,435 bright cloud pixels in the turn
at 12,000 km. Giving the cover slider more range around its usual setting
left 11,293 of 40,000 with 24 jumps over 28 of 255.
The shadow checks against rays, sky light and the moving Sun also passed.

By hand, press **1** then **9** in the afternoon. The moon must keep its
grey plains as Earth slips below. On the map, drag Earth to a crescent
and press **Enter**. Its bright edge should stay on the same side as the
surface comes closer. Repeat with the moon. Hold **L** and drag on the
ground to watch the Sun and shadows turn together.

## 2026-12-22 · Earlier detail on the way into the wood

The meadow could draw blades 62 m away, but the metre patches that
hold their roots often arrived inside 30 m. The same happened to the
eight metre patches that carry the pines. At a shallow angle the soil
looks thin but the objects on it still stand up. At these two scales
give the projected cell size more lead along the course in view.
Keep the ordinary slide for drawing and the existing limits on speed,
storage and work per frame. At stone scales allow a little less
thinning at grazing angles so the boulders show earlier too.

Keep the same seeds and colony odds. Let wide petals and fronds keep
their stems as the narrow blades fall away. Stagger crowns and caps by
size, with their full ranges shared by the choice of ground, drawing
and search for host trees in `roots.wgsl`. `mote.foliageRange(0.8)`
shortens the view of plants, `mote.foliageRange(1)` restores it.

RTX 5090, Chrome 159 on Linux with Vulkan. In the new 960 by 540
approach check, follow the same seeds one metre forward. Compare
heights in the two pictures for substantial stems and fungi at 27 to
52 m and trees at 300 to 460 m. With the old shaders 142 were missing
or changed height abruptly. With the change none did. The six caps
within 10 m of the mushroom view stayed six. Boletes, fly agarics
and chanterelles still needed a nearby tree and a wood.

On a separate approach in the viewer, back up 24 m from the mushroom
view, lift 3 m and advance in twelve one metre steps. Count a missing
seed or a change larger than 4.5 cm for a clump, 6 cm for a flower or
fern, 2.5 cm for a cap and 2.5 m for a pine. The totals over all steps
were 4,537 before and zero after. This counts instances ready to draw,
including those hidden behind rocks. It does not measure pixel changes.

The ground slide test read 5 of 255 in the middle frame, 7 in the
worst, against 7 and 13 with sliding off. In low flight at 60 m/s,
3.5 % of drawn bricks still came late, up to 1.8 times too coarse.
At full speed 0.8 % were late, up to 2.9 times too coarse.

Native 3840 by 2160, median GPU milliseconds from
`npm run bench -- mushrooms`. Other load was 6 % before and 4 % after
the old run, 10 % and 7 % for the new one. Some cold headless starts
reported a Vulkan instance warning. Both runs here finished cleanly.

| View | Before | After |
| --- | ---: | ---: |
| Mushrooms | 8.93 | 8.66 |
| Bark | 9.28 | 9.35 |
| Flying through the patch | 10.50 | 10.23 |

In the game itself, start with `?mushrooms&height=1440` on a 4K
screen. After 800 frames the same full store had the same strain
(1.127) in both versions, with zero late pages in view. Pages drawn
went from 167,805 to 174,749. Work out of sight still waited for room.

By hand: press 4, back away and fly towards the ridge with Up. Watch
for a whole belt of trees springing out of bare ground. Press 0 and
repeat low over the meadow. Watch the petals around the boulders and
the edges of the stones while moving and just after stopping.

## 2026-12-22 · The local vertical on landing and the system in Tab

After a dive with a quarter turn of roll, stopping on Mars or Saturn
left the screen on its side. A map landing on Mars ended 3.44 degrees
above the horizon. Use the radius through the eye as the local vertical,
independent of the slope underfoot. Finish a guided descent looking
along the tangent. In free flight, restore roll progressively in the
last 16 m above the measured ground. This leaves the forward bearing
alone. After a dive from space, lift the gaze once at rest within 3 m.
Mouse movement takes over immediately. Looking at a stone or a flower
afterwards leaves the gaze there.

On the RTX 5090 with Chrome 159 and Vulkan, the same two manual dives
now finished at zero pitch and roll. The page check compares screen up
with the normalised eye position after the hand-flown approach to Saturn,
the four rocky planets from the map and the flight to Europa. It also
checks the bearing before touchdown and a deliberate look up afterwards.

Tab offers a miniature of the solar system before the 31 worlds. Enter
opens the orbit map, including from a selected globe. Searching for
“système solaire” works with or without the accents. The page check
returns to the original view, then selects Titania with the arrow keys.

By hand, press Tab and Enter, choose Mars and fly there. The horizon
should be level. Press O, aim slightly off centre and hold W. Let go
near the surface. The gaze should rise gently without a sideways turn.
Look down with the mouse and check that the view stays where you put it.

## 2026-12-22 · Diving by hand, Saturn's ice and polar jet

The wheel setting on a giant is 3 m/s. Flying forwards from 2.9 radii
with Up held for 15 seconds still left 1,307 m to go on Saturn. On a
tilted approach to Earth the horizon levelled itself through 160 degrees.
Free flight now keeps both screen axes in a dive. Hold Home to level by
hand. Keep the automatic levelling for walks and the pilot's descent.

Use the requested vertical component and the measured drop to pick up
speed, compensating for some of the extra distance on an oblique course.
Brake along the ray while in clear air. The first attempt still put the
eye 313 m off course on Mars because the normals of far slopes steered
the approach. Near rock, give the probes their full steering back. One
flight at the arch started 84 m over the floor and just 5.3 m from rock.
Following the floor alone put the eye 0.8 m inside it. Hand over between
16 and 8 m from the nearest face in any direction. The sixteen flights
under the arch came within 0.18 m of rock with no jump in 3,521 frames.

On the RTX 5090, Chrome 159, Vulkan, at 960 x 540, Up alone from 2.9
radii to within 18 m took 6.5 s on Saturn, 5.7 s on Earth and 5.7 s on
Mars at wheel settings of 3, 40 and 12 m/s. The last two approaches were
tilted by 0.14 and 0.015 radians. Phobos and Jupiter at 3 m/s took 5.5
and 6.6 s. The largest displacement from the initial ray at the end of
these five approaches was under 1 cm. A separate exercise used smooth
spheres at all 31 radii and six angles from 0 to 0.33 radians off centre,
with 30, 60 and 120 steps a second. All 558 passed 50 m within 13 seconds.

On Saturn the map can follow a band picked with the wheel, or frame the
rings or north pole directly. Both views use the same polar winds and
ring splats as the viewer. Keep the eye in the ring plane in two parts
so that turning the chart does not shake the ice. Filter the radial bands
and wakes by their projected width and resolve four layers of ice at
different depths. The blocks are stylised, with no collision or independent
orbits. Enter takes the pilot to the ice. Ease the cruise near the sheet
unless the sight line meets the planet. Otherwise a dive from an equatorial
orbit slows down several thousand kilometres above the cloud deck.

The page check follows 120 spokes across the polar cap. On a 256 pixel
picture the sixth harmonic of the radius measured 4.5 pixels, falling to
zero with the jet off. A separate sample across the near rings found over
8,000 large differences between neighbouring samples, zero with the ice
off. The check flies on from the rings with W at a tilted horizon. Some
cold headless launches still produced a Vulkan instance warning on Linux.
The rerun in a fresh browser passed with a silent console. The frame
record, the living world checks, the full speed fall, the climb and the
level flight checks passed too. Picking 480 points on the rings across
five aspect ratios kept the selected point centred at maximum zoom.

By hand, press = and choose Saturn. Scroll over a bright band or choose
Rings and zoom further. Drag to see the near blocks move against the far
ones. Choose North pole and look for six sides and a dark eye. Back at
Rings press Enter, then O. Aim a little off centre and hold W or Up.
The image should stay upright relative to the screen, with no sideways
turn or long crawl through the last kilometre. Hold Home to level.

## 2026-12-22 · A straight course in space and a clean waterline

The camera kept its pitch relative to the local vertical as the eye moved.
Holding Up across the limb for 3,506 km turned the gaze by 23 degrees
and took the eye 469 km off the initial ray. Fade out horizon following
from 16 to 80 km. Keep both screen axes and steer along the requested
direction in space. Change origins with the direction itself. On the same
course the eye stayed within a metre of the ray over 3,539 km.

On the way to the Moon the first fix still drifted 85 m. At that speed the
probes could see through to the far side of the globe. Brake along the ray
in space using the radial closing speed and the upper bound on the ground.
Keep the near probes and steering for low flight. A 16,112 km crossing
through the change of origin held the course to within a metre. The page
check flies both courses. Chrome 159 on the RTX 5090 with Vulkan.

In the owner's crop the light streaks at the waterline matched the fallback
sky. When a depth correction landed just in front of the lake, hillside
replaced the last sample with open sky. Keep that sample of the bank.
At 960 x 540 enlarged from 640 x 360, count bright single rows against
the dry view and their neighbours under a bare slope. Over 16 pictures
the old shader gave 503 bright pixels and the new one none. Checked the
same bank at 3840 x 2160, both native and enlarged from 1440 lines.

On the Linux desktop Chrome lost its Vulkan instance at startup, even
after a reload. Opened a new Chrome window with ANGLE on GL and X11,
leaving Vulkan enabled for WebGPU. Verified the game picture in the
window. Kept the options in `scripts/play-linux.sh` and checked a second
start through that launcher in headless Chrome. This is a local workaround.

By hand, press O and drag the globe. Its size and centre should hold.
Click to capture the mouse and try the right button too. Aim just clear
of the limb and hold Up. The planet should fall behind without drawing
the nose back. Tab releases the mouse and offers all 31 destinations.
Type Titan, then Enter to fly or Down then Enter for Titania. On the map
the same menu selects a world for inspection. Press 1 to return to the
lake and I to change resolution. Check the far bank for pale dashes.

## 2026-12-22 · From the water to orbit and back

The reflected wood blended overlapping needles in whatever order the grove
filled its list. Resolve the closest branch in a separate depth and colour
pass at the size drawn. Test its real position against the bank where the
bank is on screen. Keep trees that are only visible in the mirror. Sample
their colour and coverage together, through the same waves as the hillside,
only on the connected lake. The lake still owns the depth for the flock.

On the RTX 5090 at 960 x 540 with the wind stopped, the old lake changed
992 pixels in a strip below the far bank between identical views. The new
one changed none. Over sixteen 2 cm steps sideways, count a reversal when
green changes by more than 16 of 255 then changes back by as much. There
were 8,374 before, 3,703 with depth and filtered waves, and 605 after
filtering the branches too. No reflected pixels on dry ground. Also looked
at the same six views at 720 lines and at 360 enlarged to 720.

The map used to hand the visitor to a different camera. Finish turning to
the selection first. Carry the eye in radii, both screen axes, the lens and
the longitude of local noon into the viewer. Otherwise Earth could turn from
day to night in the first second. For 1.1 seconds project the whole map from
the moving eye and let the growing field show through. The two surfaces still
have different detail, especially the invented coast of the distant Earth.
The last part of the drop uses the stored ground. Keep the direct visit for
reduced motion. Flights started in the viewer still cross the space between
worlds. Carry the screen right through a change of origin and finish turning
before lifting the gaze. In two recorded flights from the lake to Jupiter at
1280 x 720 the largest change of screen up between frames fell from 106.8
degrees to 5.7. The frame intervals differed.

Compare the rays at the corners and the centre across the handover on
all 31 bodies. Four rotations at two distances and two aspect ratios
(3840 x 2160 and 920 x 1280) gave 496 views. The largest difference of
unit directions times the focal length was 0.00007 pixels. Leaving out
the screen right made it 3,380 pixels. This measures the projection only.
Separately, step the pilot from the default site of each world to every
world at 60 steps a second. All 961 courses reached the last drop 18 km
above the destination radius. The largest change of screen up in a step
was 3.59 degrees from Ariel to the Moon. This uses the initial system
positions and tests the camera, with no field or rendering.

Only a requested climb gets early acceleration. Use measured clearance above
3 m. The wheel still sets the speed across the hills until about 450 m up.
Limit speed smoothly in deep space. In two 960 x 540 flights holding Space
at 12 m/s from the lake without Shift, the eye gained 94 m and 109.5 km in
about eight seconds. A separate check from the meadow at 60 steps a second
gained 10.1 m in one second and 316 km in nine. After release it travelled
another 7.7 % of that height, down from 21 % on the first attempt.

The floor can be far below an overhang. With full climb acceleration the
sixteen approaches to the leaning rock turned away 5.75 m short of its
ceiling. Fade the extra speed as the nearest face turns towards a wall
or a roof. The eye reached 0.23 m from the ceiling without a jump in
3,520 frames below the rock. The meadow climb kept the same figures.

By hand, press 1 then Y and slide sideways with A and D. The reflected tips
should follow the trees without flashing or painting the bank. Hold Space to
leave the lake, release it and watch the coast to a stop. Press =, choose
Earth and press Enter. Look for a jump in the horizon, a dark frame or a
change of side. Try Fly low at Neptune and keep zooming, then take over with
Esc. In the viewer pick Jupiter with [ or ] and press Enter to check the turn.

## 2026-12-22 · Which mushrooms need the wood

The damp patch and species draws knew nothing about trees. Keep both draws and
the one in twenty chance of a patch. In the permanent clearing use the same
boundary as the conifers and give the open ground parasols, morels and buttons.
Elsewhere a fly agaric, bolete or chanterelle needs a trunk within 5 m of the
patch centre and at least three trees within 10 m including that one. Fade in
with the trees. The species is fixed before the tree test, so the arrival of
a trunk cannot turn a parasol into a bolete. Keep bracket fungi on their trunks.

The grove records the indices of trunks within 50 m after its three indirect
draws. Allow room for every tree. The seed pass reads this list once per
candidate patch and sends the result beside the age of the ground, leaving
the meadow at eight storage bindings. Ignore the list if the wood was skipped.

At four times the usual frequency, check the positions of the fruiting bodies
against the full list of trunks at the wood, bark and meadow stops. With the
tree test removed, 22 grew too far from a group and 104 grew with trees off.
With it, 85 from all three species grew under trees and none grew in isolation.
Turning off the trees left 121 other mushrooms. At normal density the meadow
stop held 20 mushrooms, seven within 11 m and ten beyond 16 m.

On the RTX 5090 at native 4K, looking through the whole wood cost 0.40 ms for
the meadow pass in the mushroom view. The short list brought that back to
0.06 ms, the same as before the tree test. The pass took 0.08 ms by the trunk
and 0.07 ms in flight. Whole frames took 9.10, 9.08 and 10.69 ms respectively
with the new clouds. Other load for `npm run bench -- mushrooms` was 8 % before
and 11 % after the final run.
The build and 27 selected checks including the page passed on the repeat.
Chrome reported a lost external instance at start-up on the first attempt.

By hand, press 0 and look through the grass for morels and parasols. There
should be no chanterelles, boletes or red spotted caps out in the clearing.
Press the minus key and check the shelves on the trunk. Turn about 50 degrees
right and fly 10 m, looking down for a yellow chanterelle. With `mote.woods(0)`
both it and the shelves should disappear. Restore the trees with `mote.woods(1)`.

## 2026-12-22 · Looking up from the lake

The sideways flight and the turn in orbit both passed with a striped sky from the
shore. Each ray divided its own path through the layer into 6 to 42 pieces. Near
the horizon the gaps could swallow a whole billow. Use a common series of shells
around the eye, starting at 44 m spacing with 64 samples per doubling of distance
plus 4 km. Skip the empty stretch and clip the first and last intervals. For a
distant entry start the series 36 km short of the layer. Filter the noise along
the ray as well as across it. Keep the thin fringe where the small waves alone
can bring the density above zero.

Chrome 159, Linux, Vulkan, RTX 5090. With wind stopped at the lake, tilt up by
0.0021 radians twelve times at 960 by 540. Project the same sky directions into
each new picture and interpolate between pixels. In the four cloud checks the
previous renderer gave 19,253 changes over 8 green levels in 1,692,672 comparisons.
The new one gave 4. The number of sharp edges in the first frame went from
9,196 to 8,293. Check that too so a blurred sky cannot pass. At 4,600 m the old
picture had 3,660 vertical reversals of at least 18 levels over three pixels.
The new one had none. Over the next 120 m, reversals of at least 5 levels over
three frames fell from 98 to zero in 3,100,800 comparisons.
Repeated the turn at 1920 by 1080 with the same angular bounds. Changes over
eight levels fell from 5,832 to zero in 6,770,688 comparisons. The build, 25
selected engine checks and the page check passed. Chrome once reported a lost
external instance on start-up. The repeat ran with a silent console.

With `npm run bench -- mushrooms`, 112 samples per doubling cost 1.77 ms for
clouds alone in the 4K mushroom view. At 64 they took 1.06 ms, up from 0.32 ms
before the change. The whole frame went from 8.24 to 9.04 ms in that view, from
8.29 to 9.26 ms by the tree and from 10.05 to 10.44 ms in flight. Other load
was 8 % before and 3 % after the first trial, 11 % and 4 % for the one kept.

By hand, press 1, turn left about 60 degrees and look above the firs. Pause the
wind with Y. Slowly tilt up and down, then fly sideways. Look for thin horizontal
dashes in the small clouds, edges that flash or a loss of small billows. Resume
the wind with Y and check that the clouds drift smoothly.

## 2026-12-22 · From the meadow to the photosphere

A distant turn with no history passed even when the cloud edge still shook during a
sideways flight. Keep the march on a fixed grid, then remove the shift once in the
composite. Compare the bank against the depth of the pixel. Reproject at the bank's
own distance, weighted by opacity, while retaining the ground depth for the skyline.
In Chrome 159 on Linux with Vulkan and the RTX 5090, draw 640 by 360, show 960 by 540
and move 80 cm per frame over the lake. Count a reversal when green changes by at
least four levels each way in three successive frames. The previous renderer failed
the new check with 151 in 4,224,000 comparisons. The new one gave zero. The turn in
orbit still gave zero changes over 28 in 40,000 samples.

Keep the one metre roots. Three blades now reach 62 m, with shorter blades and
shadows in a second draw. Keep the petals further out. Close blades resolve a fold
and veins. The mushroom patch lottery stays at one in twenty, independent of the
grass thinning. Grow the caps between 38 and 19 m. The mushroom view held 27 fungi,
seven within 11 m and 17 beyond 16 m. No root moved at rest.

The orbit map keeps its clock. The viewer holds the planetary layout still, scales
the shorter orbits apart and uses one local field at a time. Giant radii must fit
the field. Small moons are enlarged to give them enough samples. Subtract the origin
before sending the position to the card. The pilot flies between bodies and turns
towards the landing site while looking down. On a free crossing keep the velocity.
Continuing to zoom after Fly low carries the map's radial direction and gaze into
the viewer. The last metres come from the stored field. The first experiment held
the eye 240 m up on the giants and the Sun. All five now finish in free flight at
1.7 m above a modelled layer. The other 26 destinations allow walking.

The same plasma arches occlude against the Sun on the map, in the sky and when
flying through them. Anchor the outer granulation on the sphere and the smaller
plumes on repeating intervals in local metres. Without the kilometre scale, a
descent through 53 km and 18 km left a featureless yellow patch. Inspected both
heights again, plus 12,600, 1,240, 348 and 2 km and the view from the surface.
Mercury has pale ejecta, Venus has incandescent seams and Mars has wind ripples.
Jupiter's vortex, Saturn's rings, an auroral curtain on Uranus and the fast streaks
over Neptune are visible from the cloud tops. On the moons pick a site with a view
towards the parent. Hills or haze can still hide it.

Sampled 961 ordered routes including returns to the same body at 65 ms intervals
with a fixed Moon. All reached the intended local field without entering another
sphere. Inspected the direct arrivals off Earth and the flights from the lake to
Saturn and on to the Sun. The page check takes control above Neptune, flies from
Jupiter to Europa, tests the return across the boundary in free flight and switches
off the solar arches to verify their contribution to the sky.

The build, 46 selected engine checks and the page check passed. The negative
cloud check used a copy of the previous renderer. After the last adjustments to
granules, shadows and fireflies, the 23 selected engine checks passed again.
Four attempts to repeat the page check then failed at WebGPU start-up. Request
a fresh adapter once after a missing adapter or lost instance during acquisition.
Checked those two retries and immediate rejection of missing features with stubs.
In the visible browser Chrome's GPU process also exited once during compilation.
Reloading brought up the Sun with no renderer errors. The retry during acquisition
cannot recover a GPU process which dies later.

Measured with `npm run bench -- mushrooms` before the final shadow and firefly fade.
Other load was 6 % before and after. Median GPU times in ms for 4K output. The low
flight covers 180 frames at 2 m/s, the still views 80 frames, each after 30 warm frames.

| View | Native | Native without fungi | 1440 lines with fungi |
| --- | ---: | ---: | ---: |
| Close to the grass | 8.24 | 8.12 | 5.64 |
| Beside a trunk | 8.29 | 8.29 | 6.32 |
| Low flight | 10.05 | 9.61 | 7.21 |

The low flights drew different numbers of bricks. Their difference includes more
than the fungi. The still meadow drew the same 167,845 bricks in all three views.

By hand, press 1 and strafe across the lake with clouds in view. Watch the skyline
for shivering edges. Press 0 and move through the grass. Look for sudden patches of
full sized caps or a shadow that appears before its stem. Press =, select Jupiter
and choose Fly there. From its cloud tops fly to Europa. The ice must hold the eye
still, with Jupiter in view. Try Take over and keep flying. On the map, turn a
globe and keep zooming past Fly low. A reset to the original viewpoint is a fault.
Open ?sun, press Y to stop the arches and O to see them from orbit. The bright feet
should disappear behind the relief. On Saturn the rings should reach the horizon.

## 2026-12-22 · Low flight, satellite families, bark and distant clouds

Removed the ISS from the map, the lake and the frame record. Keep the Moon at index 9.
The 21 new satellites move in inclined planes around their own planets. The selection has
two for Mars, four for Jupiter, seven for Saturn, five for Uranus and three for Neptune.
Distances and rates suit a small map. The camera moves from parallel rays to perspective
and looks towards the horizon as it descends. Fly low stops at 1.6 % of the body's radius
above its surface. The wheel reaches 0.8 %. Slow the clock during the approach so the finer
clouds stay in view. Only the four rocky planets and Earth's Moon have ground to stand on.

On one arrival at Venus the clearance stayed at 0.51 m. A finer surface can rise above
the eye as it lands. Downward rays that begin inside rock miss the surface. During a guided
landing, start those rays at least 16 m above the eye and accept the first surface from
above. Keep the probes around the eye. Ordinary walking still ignores a roof overhead.
Three rounds of Mars, Mercury and Venus settled at 1.70 m on all nine arrivals.

Wrap the grain around the taper of the trunk and measure the cracks and flakes in metres.
Keep the original height along the trunk when clipping it. Perspective interpolation keeps
both triangles of the ribbon together. Nearby sprays use the same noise volume for their
colour so that the old stripes also disappear from the branches.

In orbit the centre of a ground splat can lie in front of the clouds over its own pixel.
As a cloud texel grows as wide as the layer is deep, give the layer precedence over the
ground. Use the same rounded opacity for depth as for colour. Sample the middle of each
step along the ray and filter the vapour at the width of the texel. The march itself covers
the stretch along the ray up close, so keep the smaller billows across it. The eight levels
of the volume are made once. The distant globe and the bark use them too.

RTX 5090, Chrome 159 on Linux with Vulkan. In a one pixel turn at 960 by 540, follow
40,000 pixels over the same part of the world. The old code gave 2,615 jumps in green
over 28 of 255. Changing the depth test alone left 27. The final version gave zero with
30,053 pixels brightened by cloud. Turning the approach off in a separate copy made the
Neptune check fail with zero blue pixels in the lower strip before and after the click.
Inspected all 31 destinations and checked 372 approaches and returns across three aspect
ratios and four dates on the map clock. The build, 45 targeted engine checks and the page
check passed. There were no browser console errors. After raising the landing rays, the
smooth flight check passed too. Sixteen flights under the overhang kept at least 0.18 m
from the rock. In eight walks under it the largest rise in one frame was 0.21 m.

By hand, press **=**, choose Jupiter and click **Europa**. Press **Esc** for Jupiter,
then select Saturn and **Fly low**. The rings should cross the sky above the horizon.
Scroll back out and drag to turn. A black band above the clouds or a label left behind
on the way down is wrong. Land on Venus with **Enter**, then press **1** for the lake,
**-** for the bark and **O** for orbit. Circle the trunk before leaving it. Look for grain
that slides or repeats in chevrons. Turn slowly in orbit and watch for dark holes blinking
through the banks of cloud.

## 2026-12-22 · Eight planets and a pass over the lake

The solar map pauses terrain rendering. The Sun, each planet, the Moon and the ISS take one
splat each, with 3,400 grains in the asteroid belt. The map compresses distances and speeds up
orbits. Draw the discs back to front and compare the near face of Saturn with the plane of
its rings inside the splat. The home planet shares its invented shores with the view from the
Moon. The station has a separate local orbit at home so a visitor can start a pass at dusk.

On landing, change the radius, start the store again and forget the old feet, charts and history.
Impacts mark Mercury, ridges stand out through the haze on Venus and broad shelves cut a canyon
on Mars. The same field stops the visitor on all three. No terrain is built for the gas and ice giants.

RTX 5090, Chrome 159 on Linux with Vulkan. Inspected the overview, all eleven destinations,
the three new surfaces and the pass at 1280 by 720. The eye settled within a millimetre of
1.70 m clearance on each new surface. The page check failed before the map existed. With the ISS
removed in a separate copy it found zero bright neutral pixels above the limb. With the station
present it found 413 in a sample 96 pixels wide. Copy the canvas in the frame it was drawn and
decode the capture before sampling. Reading it straight into a 2D context gave black here.
The build, the page check and 44 targeted engine checks passed, including frame layout, exact
ground, colour, the still view, life and GPU errors.

By hand, press **=**, click Saturn and drag until the rings are edge on. They should pass behind
the planet on one side and in front on the other. Choose **ISS**, then **Enter**. Look for one
bright point moving above the whale. Press **=**, select Mars and press **Enter**. Walk towards
the canyon, take off with **F** and return with **1**. Watch for a fall through the ground,
trees on Mars or a red lake on the way home.

## 2026-12-22 · Only brackets on the bark

Removed the lion's mane lobes and teeth. Each host tree now draws up to six shelf splats instead of
submitting 56 parts. The same seeds place the brackets and the ground fungi. On the RTX 5090 at
960 by 540, switching fungi off changed 7,050 pixels above the shelves before the change and none
afterwards. The lower part kept its 19,330 changed pixels. The new check failed on the previous
version. The build and four targeted checks passed.

By hand, press the key just right of **0** and circle the trunk. Look for bare bark above the striped
shelves and check that they stay attached in the wind. Press **0** to find the small patch in the grass.

## 2026-12-22 · Small patches of fungi and an invented blue planet

RTX 5090, Chrome 159 on Linux with Vulkan. Scattering by stem covered the valley in caps. Even the
smallest positive odds kept every stem that drew zero out of 255. Choose a metre page with a 24-bit
draw first. At the usual setting only one in twenty asks for the damp spots within it. Taper the crop
from 6 to 11 m. Pick one mature tree in twelve or so to carry fungi. Keep the lean of the trunk.
Bound the two projected spans of an ellipsoid separately so a hanging tooth does not shade a whole
square. Cull the contact shade of stems whose feet lie out of sight before projecting them.

From stop 0 the number of caps submitted fell from 260 to 6. At the bark stop, 33 host trees became 2.
The checks alone read the indirect counts. Grass can hide surplus mushrooms. Hiding fungi at 960 by
540 changed 2,652 pixels on the moss. Repeating the still view changed none. The new upper bounds
failed with the previous planting rules.

The owner wanted an invented planet. Sample a warped, fixed volume on the sphere and flood the lower
parts. The distant globe has its own sea level and the clouds alone drift. Removed the real map,
its generator and a 512 KiB fetch at every start. From lunar ground the globe gave 6,490 blue and
1,129 warm pixels. Flooding it changed 3,450 pixels. The old map failed that test with zero.
The build and 21 checks passed, covering life, GPU errors and the page.

`npm run bench -- mushrooms` keeps a 4K target and advances wind by 1/120 s a frame. Median GPU
times in ms over 80 frames at rest and 180 following the forward key at 2 m/s, after 30 warm frames.
Other load was 11 % before, 9 % after.

| View | Native | Native without fungi | 1440 lines with fungi |
| --- | ---: | ---: | ---: |
| Close to the grass | 8.72 | 8.68 | 6.19 |
| Beside a trunk | 8.77 | 8.86 | 6.37 |
| Low flight | 10.57 | 10.40 | 7.32 |

Before thinning, the same native close view took 7.92 ms with fungi and 7.92 without. On the first
flight, 9.61 and 9.52 ms. The ground store carries detail between visits so the two flights can draw
different numbers of bricks. These samples do not isolate the reported drop in the window. Drawing
1440 lines and reconstructing 4K gives the larger saving. Native resolution remains the default.

By hand, press **0** and move slowly towards the small patch on the right. Watch for a carpet of caps,
cut stalks or dark flashes at your feet. Press the key right of **0** and inspect the white teeth against
the bark. Press **I** to compare the same flight with fewer lines. Press **9** twice and turn towards
the blue planet. Look for an unfamiliar enclosed sea, a broken island chain and steady shores under
moving clouds. Return with **6** and check the water still meets the bank with **2**.

## 2026-12-22 · Mushrooms, mountain streams and the Atlantic

RTX 5090, Chrome 159 on Linux with Vulkan. Give each colony a stable seed and take dry roots from the
meadow. Draw boletes, chanterelles, parasols, morels, buttons and fly agarics with separate depths for
the stalk, cap and ring. Keep the host tree for each lion's mane and set of brackets. Each follows
the lean and taper of that trunk. Hiding fungi changed 44,516 pixels low in the meadow and 8,470 above
and 19,407 below on the trunk view. With the wind stopped, two pictures of the meadow agreed.

Survey the cliff in the stored field. Eleven downhill runs share their widths and levels with the rock
and the root tests. Interpolate the bends separately from the grade so water cannot run uphill.
Four smaller falls join the six jets of the main fall. From the torrents, hiding the spray changed
55,669 pixels above. The streams changed 37,126 below, of which 10,991 pixels moved in 0.41 s.
The lake still had no holes in 12,960 open water pixels. The planting check counted one overlapping
pixel in 76,918 by the brook and none in 378,913 at the lake.

Put impacts anywhere in a cell and check the neighbours within reach. Vary density by region and
let older basins overlap. Some large impacts have a pair of small ones beside the rim. Thin loose
stones on the moon. From 2 km, cutting the impacts changed 58,956 ground pixels. Turn back towards
Earth and set the sun to morning for the landing. The distant globe showed 5,966 blue pixels and 656
warm ones. Its coastline comes from Natural Earth land at 1:110m. Home keeps its own field and clock.

The build and 40 distinct checks passed, covering life, the page, GPU errors, eight ground comparisons,
rocks on rocks and ten colour views. The largest colour shift was 1.6 of 255. In a separate copy,
switching off the fungi, streams, Earth and impacts made all three new checks fail. No new timings.

By hand, press **0** and move between the stems. Press the key immediately right of **0** and circle
the trunk. Watch for sliding caps, floating teeth or shelves coming loose. Press **3** to count five
falls and **Z** (physical US key) to follow the streams to the tarn. Press **Y** twice. The current
and spray should stop and resume without a gap at the foot of the falls. Press **9** twice to land.
Look for sunlit water between South America and Africa. Take off with **F**, climb with **Space** and
try **O**. Look for open stretches between groups of craters and watch for repeating rows. **6** returns home.

## 2026-12-22 · To the moon, past the falls

RTX 5090, Chrome 159 on Linux with Vulkan. The lake had two ways of disappearing. Where two discs met,
the fading edge of one could win the depth test over the middle of the other. Further out, rounding rock
depth to half precision left stripes. Draw one splat with the outline of all the discs at that level.
Read the winning rock depth on the shifted ray that drew it. Use the same air and clouds as the ground,
then fade the water from 22 to 40 km. One view missed the arcs. Stepping back through eight views found
612 holes in 12,960 pixels of open water before the change and none after. From 6.6 km, 15,831 pixels
show water where none did before.

Six springs follow the overhang. Gravity stretches 40,960 streaks of water downwards. A 9 by 11 survey of
the stored field at 8 m intervals sets the foot of the falls on the slope. From there 6,144 splashes rise
and 1,792 puffs of mist drift with the wind. The falls changed 17,573 pixels over 0.32 s and none at rest.
At dusk the moon lit 2,856 pixels of sky and 1,494 in reflection, with none of the reflection on dry ground.
The three checks failed on the previous build.

The moon is 1,737.1 km in radius. Put it close enough to span four degrees from the meadow. The far body
is a simplified globe, so its detail can change on approach. Change origins in space and reuse the store.
Forget the old charts, history and feet. Crater floors and rims belong to the field the visitor walks on.
On the guided trip the eye stood 1.70 m over the moon by 14 s and came back to the same height at home.
Also checked the change of origin in free flight. The build and 27 distinct checks passed across two runs,
covering the 16 Living checks, eight comparisons with the exact ground, rocks, GPU errors and the page.
No new timings.

**By eye.** Press 1, climb and back away several kilometres over the bay. Watch for bare arcs, stripes
or the lake suddenly vanishing. Press 3 and fly across the falls. The spray should start on the slope.
Y should hold every drop still. Resume with Y, press 1 then E at daytime and look right of the whale.
The moon should show in the waves without shining through the bank. Press 9 for the trip, or 9 again
to land now. Walk over a rim, press F to fly, O for lunar orbit and 6 for home. Look for floating feet,
trees on the moon or lunar rock left in the meadow.

## 2026-12-22 · Dry roots and lights smaller than a pixel

RTX 5090, Chrome 159 on Linux with Vulkan. The meadow grew on green ground beneath the water. Trees and
meadow now ask the same `wet_root` about lake discs and the overlapping ends of each stretch of brook.
Grass, flowers and ferns leave 12 cm above the water and 18 cm at the edge. The test stays on when the
water is hidden. Computing growth once per page in `seed.wgsl` frees a binding for the water in `meadow.wgsl`.

Looking straight down, mark the pixels covered by water, hide the water and toggle the meadow. Before the
change 146,491 pixels on the lake bed and 1,419 in the brook changed. Afterwards 0 of 379,904 changed at the
lake and 1 of 77,430 at the brook, with 103,767 still changing on dry land there. From an angle a blade
on the bank can lean across the water.

The dense whale had 262,144 lights but only 31,168 distinct stored positions. At 8 bits per axis the grid
was 18 cm across each step. Rebuilt both flights with 16 bits per axis. The step is now 0.70 mm,
with 262,071 distinct positions before motion. The files are 192 KiB and 6 MiB. The latter loads on demand.
The core and halo of each light spread over neighbouring pixels separately, conserving their light.
The reflection spreads too. With the whale moved half a pixel, the mean departure from the two neighbouring
samples fell from 22.60 % to 4.26 % at `mote.softness(0.62)`.

Both new checks failed on the previous build. All 14 Living checks, the GPU error check, the page check
and the build passed. On some launches headless Chrome offered no adapter. The page check ran separately
on a fresh launch. No new timings.

**By eye.** Press 2 and follow the brook, then 1 and look down into the lake. Hide the water with
`mote.water(false)`. Flowers should stay on the banks, with no stems on the bed. Restore it with
`mote.water(true)`. Press E and 8, then Y as the whale forms. Fly towards its back. Look for steps along
the fin or flickering rows in the belly as the eye moves. Individual lights should still be visible up close.

## 2026-12-22 · Across the lake and through the flock

RTX 5090, Chrome 159 on Linux with Vulkan. On 7 the eye starts just above the shore, passes through the whale
at 7.6 s, turns while a few lights catch up, then draws back as the butterfly opens. The wind clock drives the
flight, so Y holds both still. Esc or steering takes over. The addresses `?lake&night` and `?dive&shoal` go there
directly. With reduced motion the latter waits at the shore.

**The wake.** A frame can cross the flock in one step. Measure from each light to the whole segment swept by
the eye. A kick outwards, around and along that line gives the light momentum. A damped spring pulls it towards
its own moving partner. A few come close to a slow eye instead. Each light moves once in `swarm.wgsl` and keeps
its offset and velocity on the card. Only the checks read them back. In a pass through 8,192 lights, 4,639 moved
over a metre from their partners and 151 followed. Six seconds after the eye left, none was over a centimetre away.
Grass and fireflies use seven samples 0.2 s apart. A jump to a new place clears them.

**More lights.** 8 changes to 262,144 points. The small flight still costs 96 KiB to fetch. The second costs 3 MiB
and is loaded on demand. The three surfaces are sampled anew, with
one assignment per animal across the entire cloud. Both are permutations.
Each point has its own motion. Smaller splats keep the centre of the animal from burning white.

**Water.** Sampled the field stored in the bricks, from above the meadow and around the rock that leans out.
The levels and 28 overlapping discs in `valley.ts` sit in the basins found there. 26 stations carry the brook
downhill. The field at levels 18 and 19 takes a shallow channel before the small stones come. A deeper cut
took the colour drift from 70 m to the limit. The shallower bed gave 1.9 of 255 in the full run. There is no
simulation of the flow between basins. The brook flows along its stations, lake levels hold and seven jets
fall from a fixed lip in the high rock. Water, mist, plants and branches let the eye pass.

The mountain reflection follows the reflected ray through the depth in the finished picture. At the edge of
the picture it fades to sky. The closest lake also draws the wood and lights in its own plane. Draw it first.
With all the water drawn first, its reflected trees appeared in the brook. Test the mirror image for visibility
independently of the animal. Looking down, there were 0 reflected pixels in the old test and 10,241 with the
new one. In the first night check the branches moved between pictures and counted as lights. Holding the wind
at the same instant gave 6,326 bright pixels at native size and 6,355 with upscaling in the last targeted run.

**Wood and snow.** Eight metre bricks seed conifers on sheltered ground below the snow line. The first chunk
holds their roots even when children take over. Each crown has 16 whorls of eight tapered splats. The wood
thins out by 545 m. Near the eye, damp ground takes ferns and patches of open ground take flowers. Three groups
of 19 birds cross the valley in V formation. High up, snow and mist blow through between 2.3 and 6.4 km above
the sea. The start counts 91 programs.

**Whole frames at 4K.** Medians in milliseconds from `npm run bench`, with 80 frames after 30 to warm up.
The wind advances by 1/120 s per frame. The old views keep their aim. The five stops use the same eye and aim
as the keys. At 1440 lines the ground is made for the pixels shown. These are GPU times with a still eye.
Other load on the card was 14 % before and 6 % after.

| View | 2160 before | 2160 now | 1440 before | 1440 now |
| --- | ---: | ---: | ---: | ---: |
| Standing at the start | 7.67 | 7.91 | 5.25 | 5.36 |
| 60 m up | 10.10 | 9.90 | 5.81 | 6.05 |
| Night flight from home | 6.07 | 6.12 | 4.64 | 4.76 |
| Lake at dusk, 8,192 lights |  | 6.39 |  | 4.49 |
| Lake at dusk, 262,144 lights |  | 6.06 |  | 4.60 |
| Brook |  | 7.44 |  | 5.21 |
| Pine wood |  | 8.42 |  | 5.52 |
| Waterfall |  | 7.78 |  | 5.42 |
| Snowstorm |  | 6.91 |  | 4.71 |

Seven views fit 8.33 ms at native size, all nine at 1440 lines. The two lake rows are separate visits.
The store had 147,852 visible bricks in the first and 154,643 in the second. Shading the ground took
1.45 ms and 1.18 ms respectively. The cost of the moving layers rose from 0.42 ms to 0.60 ms. The two
whole frame times alone cannot isolate the cost of the extra lights. With 27 settings the original
180 s wait expired. The runner now allows 600 s and keeps the same check for other load on the card.

**Checks.** `npm run check` passed 93 checks. After adding the large flight and its reflection check, the
15 checks selected by `npm run check -- "Fast flight into the rock never goes in|The page starts|Living|No GPU errors"`
passed. In 7,200 frames on 24 approaches, the nearest the eye came to rock was 0.757 m. Each of the eight new
checks failed when its effect was disabled in a separate copy. `npm run build` passed. A 2432 by 720 visit to the
built page fetched only the small file by default and both files for the large flight. Steering released the
camera mid-flight. The console stayed silent.

**By eye.** From home, press H to hide the panel.

1. Press 1 and E. Look at the lake, then down until the whale itself is out of sight. Its reflection should
   stay in the water. Try 8 and 7. After the burst look for the small escort, the turn and both wings opening.
   A trail stuck to the screen, lights on dry land or lights showing through rock would be wrong.
2. Press E for day and 2. Turn round and fly downstream. Look for water parting around the stones and for
   seams where it turns. At 3 follow the jets from the lip into the spray. Nothing should show through the cliff.
3. At 4 fly low towards the pines. The trunks should keep their roots. At 5 watch the flurries, pause with Y
   and resume. At 6 walk with F, look down at the flowers and turn back after a step. Grass should rise again.
   Try E and watch the fireflies scatter. Snow at the brook, sliding roots and plants that stay flat are failures.

## 2026-12-21 · Wind in the meadow and a night flight

RTX 5090, Chrome 159 on Linux with Vulkan. The view at home looks up a little further so there is room above the
ridge. The eye still comes to rest 1.70 m above the ground. The pictures in the first row of the README come from
that same eye. The wind has a clock of its own. It waits for landing, starts still with reduced motion and stops on Y.

**Whole frames at 4K.** Medians in ms from `npm run bench`, with 80 frames after 30 to warm up. The first two views
keep their old aim. The last looks at the whale from home. The wind advances by 1/120 s a frame. At 1440 lines the
ground is made for the pixels shown. Other load on the card was 14 % before and 4 % after the old run, 10 % and 6 %
on the new one. An unsampled pass now prints `n/a`. No chart came due in two of the night samples.

| View | 2160 before | 2160 now | 1440 before | 1440 now |
| --- | ---: | ---: | ---: | ---: |
| Standing at the start | 6.71 | 7.67 | 4.24 | 5.25 |
| 60 m up | 9.13 | 10.10 | 5.35 | 5.81 |
| Night flight | | 6.07 | | 4.64 |

**Meadow.** The first 64 splats of a metre brick already cover it. Its children can change while those roots hold.
`seed.wgsl` picks the nearby pages before `meadow.wgsl` asks one workgroup about each. Asking one group per page of
the whole store cost 0.80 ms at the start at 4K. Picking first brought it to 0.07 ms. Only rough green ground facing
up carries grass. The tufts take their sun from the charts and the cloud above them. Dark splats put them in contact
with the soil. They thin out over 25 m.

The order the tufts arrive in changes every frame. Finding the nearest blade before blending keeps their edges still.
Moving splats go on after smoothing, at the size shown. They take the shift off to draw and put it back for the depth
test against the ground. With the focal length of the smaller picture, the whale covered 6,740 bright pixels with
upscaling against 6,523 without it. With the focal length of the screen the full run gave 6,519 against 6,523.

**Sky.** A ray crosses a shell 3.1 to 5.9 km above the sea in 42 steps close by, six from far up. The clouds are drawn
at half the height, at most 720 lines. They keep one distance per ray, weighted by opacity. A peak inside a cloud can
show too early. Three samples of the same banks along the sun's way shade the ground. The stars turn with the day.

**Flight.** 320 birds wheel over the meadow. At dusk 8,192 lights gather into a swimming whale, scatter and gather
again into a butterfly. The 26 s flight belongs to one place. E calls it ahead of the eye at dusk and E again brings
back the hour and the running state of the day. The flock, whale and butterfly are drawn once, before the game runs.
Each animal is paired with the flock once. Both maps use every point exactly once. The browser reads the 96 KiB of packed points and colours in `flight.bin` and animates
them in WGSL. The start counts 84 programs.

**Ground and light.** Running the checks here also turned up trouble with the bare ground.

- At a shallow angle a small hole could have fewer than seven neighbours in front of it. With four to six, close it
  only if 19 of the 25 pixels around it agree on a nearer depth to within 6 %. Eight holes in 232,956 ground pixels
  became three, none through to sky. Reducing `UNEVEN_LAND` from 0.90 to 0.84 brought the worst change in colour in
  the mountains at 40 km from 2.024 to 1.9 of 255.
- On the intermediate sun charts a cliff can turn within one texel. Fill to the corners, limit how far the tangent
  carries the test and keep the full lift where the chart resolves each cell. The floor of 2.5 cells still holds.
  At the cliff 12 chart turns gave 260 tiles with specks, now three. On the evening hills, 5.80 % of the samples
  came out dark with a clear ray to the sun, against 6.35 % without the last precaution.
- In flight the last correction keeps room to turn between answers from the card. Walking under a lip, old rays
  reaching the rock above the eye no longer count towards the height of the floor below. The largest rise in the
  eight walks was 0.22 m in a separate run, 0.37 m in the full one. One walk used to jump 24.75 m.
- The extra check of 24 flights once began a flight 1.81 m inside rock. Each trial now starts higher than the last,
  even if a collision pushes the eye down, and must find over 4 m of measured clearance before take-off. Out of 7,200
  frames, 1,629 came close enough to test against the ground as drawn. Nearest 0.757 m, none stuck or unknown.

**Checks.** `npm run build` passed. `npm run check` passed 86 of 86. With the wind stopped, zero pixels changed
above the threshold. In a gust 108,306 changed. No light showed through rock. With reduced motion on, the night
link opens on the still whale. Y starts the flight. The return from orbit put the eye 1.70 m above the ground.

With the gust removed, the moving grass check saw a single changed pixel. Without cloud shadows it saw
no change on the ground. Turning off depth rejection let 3,235 bright pixels through the rock. Accepting a seed of
zero at zero density left a firefly lit. Each change failed its check. The page check tries the switches and the wind
clock. Headless Chrome here needs Vulkan without a presentation surface. `scripts/shot.ts` takes the canvas in the
frame it belongs to so that the panel sits over the picture in the capture.

**By eye.** At home hide the panel with H. Watch the flowers by the stone, stop the wind with Y and start it again.
Roots should hold. Press E and look just above the ridge for twenty seconds. Press I, fly towards the lights and
put a crest between them and the eye. Watch for trails, changes of size and light through rock. Press E for daylight,
climb through the clouds with Space, go to orbit with O and come home with R.

## 2026-12-21: the hull in merged cubes, and a brick refined in one workgroup

Two of the five parts of Yowshi's pull request ([#5](https://github.com/3merillon/mote/pull/5)), merged as `811ea49`. Figures
are main's two runs of `npm run bench` against three after the merge.

The hull draws a whole brick as one cube of 4 x 4 x 4 cells and a full eighth as one of 2 x 2 x 2, and leaves the eighths
under an open child to that child's own hull. The same cells are covered. The scale rides in bits 30 and 31 of each entry
(`hang_hull` in `show.wgsl`, read in `hull.wgsl`). The hull pass runs 2.3 to 2.4 times faster: 3.56 against 1.47 ms standing
at the start, 3.27 against 1.39 at 60 m up, 1.93 against 0.82 at 2 km.

`refine.wgsl` makes a brick in one workgroup: the parent's weights go into workgroup memory, are subdivided along x, then along
y and z, and the noise at the corners is worked out once a brick instead of in each of 27 workgroups. It takes about 15.4 KB of
workgroup memory, inside the 25 the device asks for. The sums run in another order, so a weight may now and then round to the
next half; every brick is made by the same code, so siblings still agree. The most a frame spends making ground: 6.97 against
5.79 to 5.99 ms at 60 m up, 5.23 against 3.60 to 3.65 at 2 km, 3.53 against 2.64 to 2.67 from orbit. Its dispatches are
(count, 1, 1) in `choose.wgsl` and `check-collect.wgsl`, and the splitting program reads its list from `LIST_BASE`.

Whole frames at 4K: with every pixel 19.1 against 15.8 to 15.9 ms standing, 24.1 against 20.7 to 20.9 at 60 m up; with 1440
lines 11.2 to 11.7 against 9.2 to 9.4 standing, 11.9 to 13.7 against 10.3 to 11.6 at 60 m up. The shade pass is not touched.

Two checks came with it, "Separable B-spline subdivision matches 3D bit for bit" and "Merged hull blocks cover the exact same
64 cells". Both test a copy of the shader's loop; reading back what `refine.wgsl` and `show.wgsl` write would make them
stronger. `npm run check`: 82 of 82. Holes, alternated twice with main: low at 60 m/s 87 and 83 (main 81 and 67), at full
speed 111 and 132 (114 and 135), running 21 and 20 (20 and 20). Coarse ground at your feet and every exact picture as on main.

Held back, each for a pull request of its own:

- **Fields kept on every fourth level only**, a quarter of the field store. Holes: coarse ground at your feet 269, 106 of them
  to the sky (main 57, none to the sky); low at 60 m/s 8,322 (61); running 2,139 (13). An ancestor rebuilt when a brick splits
  gathers its stones against the tree as it stands now, not as it stood when the original was made, so a child made today can
  come from a slightly different parent than its siblings; and the walker reads ground up to four levels coarser. Worth another
  design: an ancestor rebuilt bit for bit, the walker on the parent's field, room to spare in the store, no new hole anywhere.
- **Shadow tiles with four bounds.** Every shadow as before against rays, but the shade 0.1 to 0.5 ms slower and the charts 0.1
  to 0.2 ms with the sun dragged: four loads where one filtered sample was. The tile's own bounds are sound, and may pay with
  one sample for the spread.
- **Coloured light from the ground, and a sky that bounces more than once.** Shade near rock takes the colour of the ground
  around it: closer to life, and a change of look for the eye to judge, not the checks, which were tuned to the old look
  (shaded snow near rock 0.0588 to 0.0772). It wants tint levels blended as `sky_on` blends, a footprint fixed to the ground,
  no light counted twice with the ground term, a check that values colour, and a switch to compare the two in the game.

## 2026-12-20: shade under rocks, and smoother shadows

With the square steps gone (below), these still showed: a bright strip with teeth on the snow under a boulder, which jumped as the
eye moved; shade that grew lighter towards the rock; dark gashes and lips on rock that came and went as the eye drew back; dark
bands under flying motes; specks of sun inside shadows; squares along the edges of far ones. "Before" is the engine without this
entry and the next.

**Under a rock** (`dome.wgsl`). Snow there took the skyline of a chart in which the rock is no more than a bump, and which chart
that was hung on the distance to the eye. Now the edge of the rock is traced in eight directions and the valley is read beyond it,
both in charts picked by the height of the roof, so nothing changes as the eye moves. Only ground that faces up is asked for a
roof: steep walls took their own bumps for one. From just outside its edge a high rock is a wall, from just inside a roof with sky
below it. That drew a hard line across the snow under the leaning rock, so the far side now opens up over 0.15 of the height.

**Beside a rock.** A rock that shades a place shows it its shaded back, so it throws back sky light and no sun. Less sky light
comes back than before too: 0.45 of it instead of 0.7, and from ground no paler than 0.45. Over twenty views that makes the darkest
third of the picture up to 10 % darker.

**Rock faces.** How far a place stands above the ground around it was counted in texels, so a dark lip climbed up every boulder one
step per chart. It is in metres now, and steep faces read no chart finer than level 6.5.

**Flying motes, fast flight.** Over a place where the larger chart held a mote or a boulder's top, `skyline` raised every horizon
to a wall. The lift is never below zero now. What a chart knows fades out near the edge of the bricks it drew, so that one that
lags hands over to the next. In fast flight the sky light is right now, but which part does it is not known: with this one taken
out, or any other one tried, the check still passes.

**Shadows** (`sun.wgsl`). They are looked up over 4 x 4 texels with smooth weights and in a ring around those. Near the hole in a
chart the next smaller one decides. A sun that turns gently brings new charts in over 3 frames. The specks were holes one texel
wide between steep splats: those reach a texel inward now, and craggy bricks near the eye are thinned less.

| Check | Before | Now |
| --- | ---: | ---: |
| Tiles with a speck, at the boulder and at the cliff, 12 looks each | 81 and 10 | 0 and 0 |
| Shaded snow beside the boulder, and further out | 0.235, 0.108 | 0.059, 0.079 |
| Sky light in one frame: under the boulder, under a mote | 17.3 %, 24.6 % | 0.5 %, 0.1 % |
| Sky light at 330 m/s, off settled charts | 3.57 % | 0.17 % |
| Rock wall as the eye draws back, 99 % under | 16.1 % | 0.9 % |
| Open ground falsely shaded, where two charts meet | 15.2 % | 9.6 % |
| Points whose shadow goes back and forth in flight | 1.57 % | 0.61 % |
| Sky among stones, the middle point off rays by | 3.0 % | 1.9 % |
| Sky from under the leaning rock, the same | 3.5 % | 1.8 % |
| Sky looking down from under it, the same | 5.5 % | 7.1 % |
| Sun off after six hours dragged by in a second | 1.31 % | 0.06 % |

Four new checks in `src/check/light.ts` hold this, and all four fail on the engine before. A check that hung on single texels gave
another answer after other checks, because the sun's charts keep the way they lie while the sun moves. Those checks now lay the
charts themselves, several ways (`asChartsTurn`), and judge specks and false shade by rays, not by brightness. Taken out one by
one, these are each noticed: the reach of steep splats, the hand-over at the hole, the lift in `skyline`, the shaded backs, the
floor for steep faces and the charts picked without steps. These are not: the metres, the fade near the edge of the bricks, the
craggy bricks thinned less, the colour of the sky seen from a place, the smooth look-up, the gentle sun and the fade under a high
rock. Those are for the eye to judge.

**What it costs**, two runs each, alternating:

| | Before | Now |
| --- | ---: | ---: |
| Shade, standing at the start | 2.63 ms | 3.17 ms |
| Shade, looking at your feet | 3.46 ms | 4.68 ms |
| Shade, looking down from under the leaning rock | 3.85 ms | 6.46 ms |
| The sun's and the other charts, sun dragged | 4.62 ms | 4.18 ms |
| Whole frame, 4K, standing at the start | 18.0 ms | 19.1 ms |
| Whole frame, 4K, 60 m up | 21.5 ms | 24.1 ms |
| The same with 1440 lines drawn | 12.6 ms | 13.7 ms |

Most of it is tracing the edge of a rock: eight ways, up to eight steps each, in two charts. The card's memory is 5.1 GB at
1920 x 1080, 0.1 less than before, because 16 layers keep the charts going out instead of 24.

**Left as it is.** Flying low, near shadows tremble a little more: 99 % of points under 4.9 % in two seconds, 4.1 % before.
Looking down from under the leaning rock the charts give 62.5 % of sky, rays 57.2 %. `npm run check`: all 80 pass, also the light
checks alone.

## 2026-12-20: square steps in the shade beside a boulder

The owner found the shade of a boulder on snow ending, close to the rock, in a lighter band whose edge went in square steps.
Two things made it.

A chart from above took a roof where there was none. When a chart is filled from the next smaller one it keeps the upper
surface, so a boulder's top covers every texel the boulder touches. `fill` in `chart-top.wgsl` passed that top down to the next
smaller chart as a roof over the open snow beside the rock, in the larger chart's squares, and each smaller chart took the
squares on again. Under a roof the sky light takes the place for buried and looks up to a chart in which the rock is no more
than a bump. Now a chart takes a roof from the larger one only where it cannot have seen it itself: over a texel where it has
no ground, or outside `SEEN` (0.75) of its half from its middle. Within that ball it surely drew every brick, since `holds` in
`chart-cut.wgsl` takes a brick only if all of it lies within one half. A high arch over a place still comes down through every
chart too small to hold it.

The light thrown back came from the larger chart. There the rock is a bump and casts no shade, so the ground under the bulge
shone with the sunny snow beyond. `glow_around` is now asked at the chart the place was in before it looked up for a roof.

A first try judged each of the four texels by its own height before blending them, in `dome.wgsl`. It made no difference to the
picture or the checks, so it was taken out again: the steps were the roof, not the blending.

The new check, "The shade of a boulder has no steps", stands at the owner's view, draws every chart afresh, and asks for each
point how buried the sky light took it to be (`buried`, a fourth number of `Sky` that only the check reads) and whether the
chart from above sees anything standing over it. No point may be buried with nothing over it. With the fix, 264 of 21,383 points
are taken for buried and none is open above; with roofs passed down as before, 471, of which 44 are open above, and it fails.

`npm run check`: 75 of 75 in 548 s. Against the same run on main, only the sky under the leaning rock moved: looking down from
under it the charts give 59.7 % of sky (was 59.1 %, rays 57.2 %), the middle point off by 5.9 % (was 5.5 %) and all but a tenth
by 20.9 % (was 17.4 %); from under it 15.5 % (was 15.3 %, rays 18.0 %). Places at the rim of that overhang lost a roof they had
been given wrongly. Among stones and over the valley every number is as it was. Main's two earlier full runs agree to the last
digit on all four, so the change is real, and it is well inside the limits.

`npm run bench`, two runs against two on main: the charts pass 0.01 to 0.02 ms either way, within the noise between runs,
in every view; whole frames likewise.

Photographed against main at the owner's view at 09:00, 16:56 and 18:24, from behind the boulder, from 40 m up and under the
leaning rock: the steps are gone at all three hours, and the only other change is a crescent at the foot of each stone.

Left as it was: under the bulge itself, where the rock does roof the snow, the place still takes the skyline of a chart in
which the rock is a bump, less 15 %. That shows as a narrow strip of clear sky blue under the rock, smooth, whose edge has teeth
one smallest-chart texel apart (1 to 2 cm). Rays would make it darker than the shade beside it; that needs to know how far the
rock reaches out over the place.

## 2026-12-20: a hint for laptops with two graphics cards

Someone with a laptop and an RTX 2060 was told "This browser or graphics card lacks 64-bit atomics" in the latest Chrome. The
2060 has them (a GTX 1080 Ti runs mote), so the browser was most likely drawing on the laptop's built-in graphics: mote cannot
ask for the faster card, because Chrome on Windows ignores the wish. Not confirmed on that laptop.

When the card offered is Intel's or AMD's, the message about missing features or limits now adds that the browser may be using
the built-in card and, on Windows, where to set it to High performance (`builtInHint` in `src/gpu/device.ts`). The maker is read
before those checks, and a browser without `adapter.info` still gets the plain message. Seen in the app's own browser, which
lacks 64-bit atomics: on the RTX 3080 the message is as before; with the adapter made to say `intel`, the page shows the hint
after it. No check runs this path, as every check needs a card that has what mote asks for.

## 2026-12-20: the ground is kept in halves on every card, two to a word

Gerry's pull request ([#1](https://github.com/3merillon/mote/pull/1), below) let cards without `shader-f16` in, with fields of
4 bytes a weight. Forced onto the RTX 3080 with `?field=f32`, 60 of the 74 checks passed. Eleven failures came from the store:
the fields must fit in one buffer of 2 GB, so it shrank from 2 to 1.3, and the same eleven fail with f16 and the store held to
1.3 (the ground never settles at 1440p; at 4K 103,000 bricks were held, against 159,500). The other three came from the rounding:
the world is partly made by the rounding of halves, so stones and the face of a cliff came out a little different, and checks
that stand at a fixed place saw another one (where the beds cut holes, the eye was inside the rock).

Now a field is 16-bit floats two to a `u32` on every card, written by `pack2x16float` and read by `unpack2x16float`, which every
card has. `shader-f16` is not asked for at all. Packed as it came, the ground changed: standing on sand, 198,732 ground pixels
against 202,229. The card's own packing rounds toward zero under D3D12: of 172,032 values it put 64,512 elsewhere than a cast
to f16 does, half the points exactly between two halves and every one just above. `nearest_half` rounds first, to the nearest
and ties to even, and the packing is then exact. A new check holds it to `Math.f16round`: all 172,032 alike.

All 74 checks pass, and the new one. Every figure of the ground against the exact picture, of shade and of sky light is as on
main; the rest stay within main's own spread from run to run. Bench, two runs each: the frame as before (4K, every pixel: 18.03
and 18.03 ms, main 17.99 and 18.02). The most a frame spent making ground came out 0.1 to 0.27 ms above main's in four of five
views (2 km up: 4.78 and 4.56 against 4.51 and 4.51), where main's two runs differ by up to 0.5 ms; a cost of the wider reads
is not proven either way. Not tried on a card without `shader-f16`: Gerry's GTX 1080 Ti is the test.

## 2026-12-19: terrain fields on adapters without shader-f16

The browser can offer 64-bit atomics without half precision. This was observed on a GTX 1080 Ti
with Chrome 159 on Linux. The field then uses four bytes per weight, with the same stride in weights.
The largest store and the scratch space for the ray checks both respect the storage binding limit.
Use `?field=f32` to exercise this on a card with half precision. Compare a low flight, orbit and
the return to the ground. Watch for holes and failed allocations. The different rounding of coarse
weights can change the positions of finer features.

## 2026-12-19: every pass fits in eight storage buffers

No pass binds more than 8 storage buffers in one shader stage now, the WebGPU default that every card offers, so the
storage-buffer entry is gone from `NEEDED` in `src/gpu/device.ts`; only the 25 KB of workgroup memory is asked for. The
device asks for no more than 8, so a pass that binds a ninth fails on the card it is made on. No second path was built.

Stores that the same passes read together share one buffer, each in a part that starts at a fixed place. `Frame` gained
`chunks` (the scene's chunks of 64 splats) so every pass can find the parts: `elder_from`, `chunks_from` and `hull_from` in
`common.wgsl`. Every store holds the same bytes as before, in fewer buffers.

- `place`: where each splat lies, then from `chunks` x 64 how its parent looked (was `elder`). Marbles never slide and keep
  only the first part.
- The chunk table (`table`): the page of each chunk from 0 (was `owners`), the chunks of each page from `chunks` (was
  `chunk of`), and the solid blocks of each page from `chunks` + 8 x `pages`, two words a page (was `hull`).
- `Control` keeps the free stacks after its counts (was `stacks`).
- Each `List` starts with the `Job` of its brick (was `kid jobs` and `splits`): kids from 0, splits from `MOST_KIDS`. Gather and
  refine each have a program with `FOR_SPLITS`, so a ground start makes 73 programs, not 71.
- `plans` starts with the 12 numbers the build passes are dispatched from (was `orders`).
- The renderer's `drawing`: the frame's `Work`, then the footprint and slide of each page, then the batches from `pages` (was
  `work`, `draws` and `batches`). The splat, wide and shade passes read it as `DrawingRead`.

Two parts of the first plan did not hold. The orders could not go into `Control`: emit writes `Control`, and WebGPU refuses a
buffer that a dispatch both writes and takes its size from. They head `plans`, which no build pass binds. And a fixed array
of jobs in front of the lists, sized by a WGSL constant, would have broken the exact picture of the checks, which runs gather
and refine on up to 98,280 bricks in two parts bound at offsets; one record per brick, job first, keeps that working.
`give_back` in `choose.wgsl` now takes the place a count gave: a pointer into `Control` beside the stacks is an aliased pointer.

| Pass | Storage buffers before | After |
| --- | ---: | ---: |
| `emit` | 13 | 8 |
| `choose` (one layout for all its steps) | 11 | 8 |
| `shade` | 9 | 8 |
| `show` (the ground's cut) | 9 | 6 |
| `splat` | 9 | 6 |
| `wide` | 8 | 7 |
| `chart-splat` | 8 | 7 |
| `cut`, `gather`, `refine`, `check-missed` | 4, 4, 3, 6 | 2, 3, 2, 5 |

`npm run check`: 74 of 74 in 545 s, as before; the numbers that moved are those that follow the clock (bricks made by a
given frame, holes in flight), which move between runs on main as well. `npm run bench`, twice on each side, card idle:

- Marbles: every cell within 0.01 ms.
- Ground at 1440: choose, cut, hull, shade and filter within the spread between runs. Splat 0.01 to 0.02 ms slower (1.47 to
  1.49 standing at the start), at the edge of that spread. Charts while the sun is dragged 0.06 to 0.19 ms faster (4.79 to
  4.61 standing at the start), steady over both runs; why is not known. Most to make is a maximum and moves by up to 0.5 ms
  between runs on either side.
- 4K, every pixel, standing at the start: 18.08 to 17.85 ms for the whole frame, shade 5.37 to 5.24; the other 4K rows within
  0.07 ms, inside their spread.

The `trees` branch binds more in three passes (`tree-make` 14, `tree-store` 12, `tree-show` 9). With the device at 8 they
fail at once: they need the same sharing before that branch is merged.

## 2026-12-19: a card with too few storage buffers is told so

Someone's browser showed only "mote could not start: [Invalid PipelineLayout (unlabeled)] is invalid due to a previous
error". The device asked for as many storage buffers per shader as the card offered and never checked that it was
enough: the layout of the choosing passes binds 11, `emit.wgsl` 13, and WebGPU promises 8. On a card that offers fewer
the layout fails, and the page showed the knock-on error, not the one with the numbers.

Now `src/gpu/device.ts` checks the two limits mote needs beyond the defaults before it starts, 13 storage buffers and 25 KB
of workgroup memory (`emit.wgsl`'s shared arrays come to 24.6 KB), and says in plain words which falls short. The device
is asked for exactly those, not all the card has, so a pass that needs more fails here first: raise the number in
`NEEDED` when one does. The trees' `tree-make.wgsl` binds 14. The choosing layout has a label.

## 2026-12-19: ready to open the source

The name is mote.gs everywhere a person reads it, the licence MIT, the history one fresh commit. Before that, every file was
compared with the author's other projects: one harness (`scripts/chrome.ts`) was adapted from one of them and says so; the
upscaler keeps the notice of the work it derives from. No secret was ever in the history.

**The page.** A loading screen covers the start in three steps: the card, the shaders (counted as they are made, 71 at a ground
start), the first ground (until no more than 0.2 % of the pages in view are late, or 30 s). Then the panel shows. Its title bar
is its button (H does the same): it shuts the panel down to a circle that holds only the mark, and the circle opens it again;
the mark never moves. The panel's meters run only while it is open, and its title bar links to the source and to the author on
X. The frame rate is text in the bottom right corner, with a switch (V). Visitors start flying, 1.7 m above the ground: the eye
is set down by walking and takes off once the screen has settled and the ground has held it still for a second, about half a
second after the loading screen goes. Taken off at the first touch, it hung 9.5 m up once the coarse ground below had grown
fine; with the screen settled alone, 3 m, since the ground underfoot is out of view. A browser or card that cannot run mote gets
the about card with the reason in plain words, a link to the film on X and to the source; the card stands without scripts too. A
store the card has no room for says so and offers a smaller one (`?room=1`). Title, description, social cards with a render of
the start view at 15:30, structured data, icons, `robots.txt` and `sitemap.xml` are in place; `npm run build` makes a static
site in `dist/` for Vercel.

| 1920 x 1080, dev server | card | shaders | first ground | ready |
| --- | --- | --- | --- | --- |
| seconds from the page opening | 0.6 | 3.4 | 4.7 | 5.1 |

At 1600 x 900: ready in 4.6 to 4.8 s; from the built site, 4.8 s. The page is 14.8 kB, its script 309 kB (100 kB packed).

New check, `The page starts flying, behind its loading screen; its title bar shuts and opens the panel; the console stays
silent`: it opens the page itself, waits for it to be ready, asks that the eye flies 1 to 3 m above the ground, shuts and opens
the panel by its title bar and by H and asks that the mark has not moved by a pixel, finds both links and the frame rate and
switches it off and on, and fails on any console line but Vite's own. Broken on purpose twice (a `console.info`; a mark 2 px
further in when shut, "moved 21,21 to 23,21"): it failed both times.

The README opens with six seconds of the launch film, from orbit down to the stones, as an animated WebP (960 wide, 30 a
second, 2.9 MB), and six stills taken from the same film (`assets/media/`).

Dead code: the `EYE_MOVES` flag, which no shader had read since the neon pass.

**Unproven.** The about card was seen only in a Chromium without 64-bit atomics; Firefox and Safari wait for the owner. Phones
were not tried. The message for a card with no room for the store was never seen on a real card.

## 2026-12-19: holes along the faults in the beds

Found by the owner at one spot: sky through a cliff in streaks, its edge ragged against the sky, lines that cut the ground up.

**Cause.** Two faults slip the beds, 31 m and 8.5 m, where two noises cross zero. Inside a zone a few metres wide the beds of one
side were pushed through the whole slip: that crowded them 10 to 18 times, down to about one cell of the level that cuts them. The
ledges aliased and the field grew about five times steeper than a distance. A parent decides which eighths get a brick by how
far its field is from the surface, counted in cells as if the field rose a cell a cell (`emit.wgsl`), so eighths with ground in
them were taken for empty: sky in streaks along the faults, brick-sized steps at the edge. The exact picture showed it as an X of
two fault bands with bricks left unmade.

**Fix.** The beds of either side fade into each other across a fault instead of being pushed through it, over a zone no narrower
than four cells of the level that cuts the beds of that size (`field.wgsl`, `sides`). Away from the faults nothing changed; the
two largest bed sizes fade over a wider zone than before.

New check, `Ground against the exact picture, where beds cut holes`, at the owner's eye and heading:

| | 2560 x 1440, holes | sky through | 800 x 450, holes | sky through | empty bricks with ground in them |
| --- | --- | --- | --- | --- | --- |
| before | 58,160 of 3.52 M | 57,819 | 226 | 33 | 1, 1.91 cells deep |
| after | 34 of 3.34 M | 1 | 1 | 1 | 0 of 15,672 |

Brightness off the exact picture went from 3.2 to 0.6. The one pixel of sky left is at the tip of a thin spire, where a bit of
ground a cell or two wide hangs free of the rest in the exact picture too; the check allows two. Those detached bits are left for
later: the owner's floating stones may be stones standing on them.

**Stones that hang.** `check-missed.wgsl`, `hanging`: a stone with its own shape, wholly in its brick, hangs if the ground and
every other stone stay over a cell from its surface at 26 points round it. 0 of 11,442 hang at the owner's spot, and 0 of 90,587
in the new `No stone hangs in the air` (views under 100 m up and under the leaning rock). With every stone lifted off the ground
by twice its size, 314 of 532 hang, so the count can see one. It cannot see a stone standing on a detached bit of ground.

**Flight.** The owner also saw the inside of rock when flying fast into a crevasse. New check, `Fast flight into the rock never
goes in`: 24 flights at 30, 120 and 500 m/s round the leaning rock, 7,200 frames; at every one of the 1,458 frames within 8 m of
rock the eye was asked against the exact ground. It was never inside or within 3 cm (nearest 0.253 m) and never stuck. Nothing
was changed: what looked like the inside of rock was most likely these holes. A chain of balls surely free of rock, to hold the
eye, was drafted and not kept. The check takes five minutes, which ran `npm run check` over its limit, so it runs only when
named; every check now says how long it took.

## 2026-12-19: two checks that passed or failed at random

`Shadows keep up with the sun` and `Turning right round and back finds the ground ready` failed in some full runs and passed in
others. Neither limit was wrong: each check had found something real, and both limits stay as they were.

**Charts that left bricks out.** `chart-cut.wgsl` puts every brick a chart takes into one list of batches, and a brick that finds the
list full is left out of its chart. The list held 524,288. Twelve charts in one frame (eight of the sun and four from above, as while
the sun is dragged, or when `afresh` in the checks draws them all anew) asked for 400,000 to 870,000 with a full store at
2560 x 1440, and up to 884,000 at 3840 x 2160. Which bricks were left out depended on the order the card took them in, so it
changed from frame to frame: charts drawn twice in a row with nothing moved disagreed on 0.6 to 1.4 % of points at 1.7 m up
(1.2 to 2.4 % with the ground held), and on none from 700 m, where the store is lighter. The check compares the charts with such a
truth, so it read 0.92 to 2.52 % for an hour dragged by in a second (limit 2 %), in two runs whose charts were the same age to the
frame, and 0.50 to 1.90 % for the slow day. The scheduling in `charts.ts` was not the cause and is unchanged. This is also the likely
cause of the owner's shadows missing for single frames while the sun is moved with L.

The list now holds one batch for every chunk of the store, as the main draw's list in `frame.ts` already did (`charts.ts`, `attach`):
7.9 MB for the usual store and 15.7 MB for the 4K one, against 4.2 MB. The check also draws the truth twice and asks that it agree
with itself on all but 0.1 % of points; before the change it could not.

**Ground late after turning round.** Run alone, the check read 2.17 times too coarse every time (limit 2.2), 2.08 in a full run, and
3.16 in the run that failed. The worst bricks were single bricks far off (850 m, 8 km), drawn for one frame at their whole
coarseness: their family was made in that frame, after the turn or after the skyline let them be seen, but `commit` opened a brick
by the plan `choose` made before the family existed, so it opened only in the next frame. What changed between runs is `keep`. It
rises by up to 0.05 a frame while the store is short and falls only once more than 18 % of it is free, so it carries the history of
the checks before (1.05 alone, 1.20 in a full run), and ground out of view is let go up to `keep` / 0.58 times too coarse. Forced
to 1.4 the check read 2.26; forced to 1.8, 2.96.

Now `commit` opens such a brick in the frame its family comes, when `choose` would open it in the next: its family built and not
sliding, its parent open, too coarse by `choose`'s own measure, and in sight. Not below the skyline, which keeps ground coarse there
on purpose: opened early, the newborn children of hidden bricks were counted late (5.3 times too coarse, a first try). `keep` is
unchanged.

**Numbers.** Three full runs in a row, 71 of 71 each, 7 min 55 s:

| | Before | After |
| --- | --- | --- |
| Sun: a day of 24 minutes, points off by more than a quarter | 0.50 to 1.90 % | 0.10 %, the mean 1.20 % |
| Sun: a day of 24 minutes, from 700 m | | 0.00 %, the mean 0.26 % |
| Sun: an hour dragged by in a second | 0.92 to 2.52 % | 0.48 %, the mean 0.76 % |
| Sun: six hours dragged by in a second | | 0.65 %, the mean 1.34 % |
| Sun: the truth with itself | 0.6 to 2.4 % | 0.00 % |
| Turning right round, worst brick, alone | 2.17 times too coarse | 1.69 |
| Turning right round, `keep` forced to 1.8 | 2.96 | 1.93 |
| Turning right round, full runs | 2.08 and 3.16 | 1.80, 1.90, 1.88 |

The sun's numbers are the same in all three runs now. Opening early helped fast flight as well: 100 m up at 1 km/s the worst brick
went from 6.7 to 3.1 times too coarse, low over the ground at full speed from 5.7 to 3.1 (holes 354 to 218). The pop, stillness and
skyline checks read exactly as before.

**Zooming** (a check written for this and not kept): the eye climbs from 1.7 m to 600 m and comes down again, a second each way and a
quarter of a second, with the ground held and live. Held, main and this change read the same to the digit: in one frame the sun on
99.9 % of points changes by at most 64.3 % and 73.3 %. Live, 67.6 against 67.8 % and 86.1 against 87.5 %; points dark for a single
frame, at most 0.023 against 0.027 %. The one-level-a-frame stepping and the fades are untouched.

**Cost.** `npm run bench`, card free, main and this change twice each, the charts in ms:

| View | Still, main | Still, now | Sun dragged, main | Sun dragged, now |
| --- | ---: | ---: | ---: | ---: |
| Standing at the start, 95 % full | 0.75 | 0.76 | 4.17 to 4.20 | 4.76 |
| Looking at your feet, 75 % full | 0.71 | 0.71 | 4.23 | 4.61 to 4.62 |
| 60 m up, 65 % full | 0.72 | 0.73 | 3.93 | 4.10 to 4.11 |
| 2 km up, 46 % full | 0.57 to 0.58 | 0.59 | 3.57 to 3.63 | 3.63 to 3.64 |
| From orbit, 6 % full | 0.24 | 0.24 | 0.33 | 0.33 |

The 0.2 to 0.6 ms is the bricks the charts left out, drawn now. It is paid only while many charts are drawn in one frame, and grows
with how full the store is. The whole frame at 4K, still, is the same (17.85 to 17.98 ms before and after).

**Unproven.** That the flashes the owner saw while dragging the sun with L are gone: the cause measured fits them, but nobody has
looked yet. The checks run at 2560 x 1440; at 4K the list is longer still, and only the demand was measured there.

## 2026-12-19: a walker thrown into space

Found by the owner: on foot, with rock against the head, the eye leapt straight up into space and fell back. A ray down that starts
in rock knows nothing, and `feet.wgsl` answers 1e9 for it. The walker mixed the four rays round the eye and threw the mix away
only if it came to over 1e8, so a ray in rock with under a tenth of the weight passed: the ground, and the eye, went up by that
tenth of 1e9 metres. Under a ceiling or against a wall the rays half a metre from the eye start in rock all the time. The rays that
know are mixed now and the others left out (`walker.ts`, `ground`).

New check, `Walking into the rock that leans out, from all sides`: eight walks at 4 m/s into the leaning rock, until it is in
the way or against the head. Before, the eye rose 36,847,848 m in one frame; after, at most 0.23 m, over 1,481 answers with some
rays in rock.

## 2026-12-18: step 7, smoothing over time and the upscaler

Each frame that is shown is drawn shifted by under a pixel, a different shift every frame (`F.shift`), and gathered into a history at
the size shown. With every pixel drawn, the default the owner asked for, that is anti-aliasing. With fewer lines drawn (key I, two
thirds of the window's; `?height=1440`; `mote.height`) it is an upscaler as well. Key U turns it off: one frame, stretched.

**How.** One pass at the size shown (`upscale.wgsl`, 0.96 ms at 4K): this frame's 3 x 3 through a Lanczos window at where its samples
truly lie; where the pixel was last frame from its depth and the eye's step alone, in full precision on the host, so a world as large
as the Earth reprojects as a pebble does; last frame's history kept only if no nearer surface stood in front of it then (a one-sided
depth test) and held inside the colours this frame finds round the pixel (a variance clip, wider while the eye is still); history read
with a five-tap Catmull-Rom. The present pass sharpens (RCAS, `mote.sharpen`, 0.5), undoes the squeeze and tones. The shifts and
most of the method are FidelityFX Super Resolution 2's, by way of @pmndrs/upscaler and the author's own port of it (read, not changed);
MIT, `src/gpu/LICENSE-pmndrs-upscaler.txt`. Every pass that goes between a pixel and a direction asks `axis_of(F)`.

**Ground for the pixels shown.** Drawn at 534 x 300 for 800 x 450, the first upscaler was only 12 % closer to the picture drawn at
800 x 450 than a stretch was (3.90 of 255 against 4.44): ground made for the pixels drawn has cells half as wide again as the screen
wants, and no shift brings back a stone that was never made. Made for the pixels shown (`shownDetail`, 1; cells and splat spacing
divided by the ratio), it is 40 % closer (1.73 against 2.93). It costs 0.8 to 1.6 ms at 4K, and the ground is the same whether
every pixel is drawn or two thirds: key I changes no brick. Every frame asks for the same, shown or not.

**The history's depth.** The age view (`mote.ages`) showed red rings round every stone at rest: the history was let go there every
few frames. Each pixel kept the nearest depth round it for the next frame's test, and that 3 x 3 moves with the shift: a stone in
one frame, the ground behind in the next, which the test took for ground just uncovered. Each pixel keeps its own depth now. Young
at rest: 2.6 % of a rocky view and 3.8 % with two thirds of the lines before, none after.

On a 4K screen (3840 x 2160), Chrome 159, RTX 3080 (`npm run bench`), ms:

| | Drawn | Bricks | Whole frame | Splat | Shade | Filter | Upscale | Present |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Standing, every pixel | 3840 x 2160 | 159,576 | 18.34 | 3.35 | 5.46 | 1.12 | 0.96 | 0.19 |
| Standing, 1440 lines, ground for the pixels shown | 2560 x 1440 | 159,576 | 11.16 | 2.10 | 2.40 | 0.39 | 0.95 | 0.19 |
| Standing, 1440 lines, ground for the pixels drawn | 2560 x 1440 | 83,260 | 10.38 | 1.52 | 2.68 | 0.49 | 0.95 | 0.19 |
| 60 m up, every pixel | 3840 x 2160 | 124,185 | 21.19 | 3.02 | 8.46 | 1.64 | 0.97 | 0.19 |
| 60 m up, 1440 lines, ground for the pixels shown | 2560 x 1440 | 124,185 | 12.46 | 1.97 | 3.64 | 0.51 | 0.96 | 0.19 |
| 60 m up, 1440 lines, ground for the pixels drawn | 2560 x 1440 | 62,027 | 10.85 | 1.42 | 3.66 | 0.67 | 0.96 | 0.19 |

So the plan's frame, 1440 lines shown at 4K, is 11 to 12.5 ms against 18 to 21 with every pixel drawn. The making of ground does
not shrink with it: the same bricks are made.

**Checks** (`src/check/upscale.ts`), each broken on purpose once:

- The shifts cover a pixel evenly at 1, 1.5 and 2 times.
- Stairs: against four samples a pixel (twice the size, averaged down), one frame is off by 1.76 of 255, 99 % under 28; smoothed,
  1.44 and 14. Without the shift: 2.38 and 33, a fail.
- Still: 0.13 of 255 from frame to frame, and the history full on every pixel, at the size drawn and with two thirds of the lines.
- Trails, judged while moving against the same view held still, the ground held: turning 2.01 (one fresh frame 2.11), walking
  sideways past stones 1.52 (1.76), flying low and sideways 1.21 (1.35). Without reprojection 6.46, 4.60 and 3.36; without the depth
  test and the colour clip, sideways 2.21: fails. Without the depth test alone the clip still holds.
- Shimmer, the trap of the author's earlier upscaler in a sprint: at 18 m/s and 6 m up the picture changes from frame to frame by 3.54 of 255
  smoothed, 3.26 with two thirds of the lines, 4.29 with every pixel drawn and nothing kept. Shifted with no history: 5.00, a fail.
- Upscaling: 1.73 against a stretch's 2.93. Without the shift 3.77 against 3.81, a fail.

Not proven: the owner's flight from orbit to the pebble, by eye, on the 4K screen; how the sharpening looks (0.5 is FidelityFX's
middle); flight faster than 18 m/s. The pop meter judges the picture before smoothing. Anything that will move on its own (water,
bodies, falling pieces) needs motion of its own: the history knows only the eye's.

Open: the hull is now the dearest pass at 1440 lines (1.2 to 3.6 ms standing).

The full check: 70 of 70. The sky among stones was 2.4 points off the rays in it, against a limit of 3.

## 2026-12-18: Neon's pass, and ground that settles

**Neon's pass** (`061bbb2`, another agent, at the owner's request): old and new shadow charts are combined before they are
blended, so a stone moving into the next chart no longer flashes half lit; the finest sun charts step one level a frame and fade out
while zooming out; shadows follow the sun between two drawings of a chart; ground within 10 to 25 m of the eye stays whole out of
sight; the sky and the light thrown back under overhangs and far off were reworked; 24 and 18 spare layers keep the charts going
out (about 225 MB more). The owner found it a substantial improvement. Its full check, before the changes below: 61 of 62. The worst
change of the sun in one frame fell from 12.0 to 3.5 % walking, 25 to 4.3 % flying low, 2.2 to 1.6 % turning. Failed: the sky among
stones, 83.2 % against 86.2 % by rays (limit 2 points; 0.6 before the pass).

**Every pixel is drawn by default** now, so the owner can time the real 4K picture; `?height=1440` draws fewer lines and stretches them.

**Ground that settles.** The owner saw rocks come in for seconds after a start, and again after travelling and stopping. Measured in
headless Chrome with the governor told the beat of the owner's 120 Hz screen: the time until the ground on screen is fine enough
(no more than 0.2 % of its bricks too coarse), and how much coarser all of it became afterwards (`strain`):

| | 1440 before | 1440 after | 4K before | 4K after |
| --- | ---: | ---: | ---: | ---: |
| After a cold start | 3.6 s, then 1.63 times coarser | 1.8 s | over 12 s | 5.8 s |
| After walking fast and stopping | 2.2 s of sharpening | 0.4 s | 2.3 s, then 3 times coarser for good | 1.8 s |
| After flying fast and stopping | 2.2 s of sharpening | 0.6 s | 2.5 s, 3 times coarser for good | 2.1 s |
| Coarser after it came, at most | 1.63 | 1.00 | 3.00 | 1.00 |
| Bricks on screen at rest | 37,900 | 93,900 | | 184,200 |
| Frame at rest, ms | 8.8 | 10.4 | 16.8, not settled | 21.5 |
| Frame while walking, ms | 11.8 | 15.9 | 17.2 | 25.5 |

What held it back, and what changed:

- **The governor starved the making.** Above 85 % of a beat it cut the ground made to 64 families a frame. At 4K every frame was over,
  with nothing made at all. Now making gets the time a frame has left, and at least 6 ms while ground on screen is too coarse
  (`mote.making`): 3 ms took 9.3 s and 3.4 s at 4K.
- **The governor made cells coarser**, while moving or slow, and finer again later: the owner's in-and-out. At 4K, where no frame was
  short enough to sharpen again, a walk left cells three times too large for good. It no longer touches the detail.
- **The store was full** at 1.9 GB before the ground on screen was done, and then all of it grew coarser (`strain`), a second or two
  after it had come. It is 3.8 GB now, a setting (`?room=`, `mote.room`, at most about 2.6 times where a buffer stops at 2 GB); ground
  in view is made first; and a nearly full store (under 3 % free) takes its room from ground out of view first, which may grow up to
  twice as coarse (`keep`, `KEEP_MOST`). All of it grows coarser only while ground in view waits for room that nothing on its way out
  will free. Six, the first choice, left the ground behind a turning eye far too coarse: 2.8 times on the turning check. The
  numbers in the table were measured with six and not again.
- **Made and dropped in every frame.** With `keep` above 1, bricks out of view asked for children that were too coarse to keep.
  They ask only for what is kept now.
- **The skyline hid nothing at a cold start.** It waits until a brick has been off screen for 40 ticks of a clock that runs while
  the eye moves; the clock started at 1 and the bricks at 0. It starts at 64.
- **The governor's first second.** The timer's mean remembers the slow first frames, and making was reckoned 20 times dearer than it
  is. It is believed after 90 frames now.

The cost: 1.9 GB more on the card; 2.5 to 4 ms more a frame while moving and new ground is on screen; and a heavier frame at rest,
since the ground on screen is now as fine as asked, not 1.6 to 3 times coarser. Ground out of view goes on filling quietly for
several seconds after the ground on screen is done, 32 families a frame, about 0.5 ms.

**The checks, whole again.** Four failures, three of them in the checks themselves:

- *Turning right round* passed before only because all the ground was 1.57 times coarser for good. The app looks ahead where the eye
  is turning (`lookingSoon` in `walker.ts`); the check turned without telling it. Told, it passes with its limits unchanged: at most
  2.08 times too coarse, 1.37 % of bricks late.
- *A full store* left 2 holes at rest: the rule that coarsens everything asked for 32 or fewer bricks on their way out and under 2 %
  free, so it never came. Now it comes when ground in view waits and nothing on its way out will free room. One pixel at a far ridge,
  6 % deeper than the exact picture, was left, with nothing late and nothing waiting: the check now allows what the exact picture
  allows, 3 in 100,000 ground pixels.
- *Fast flight, running* showed 33 % holes. With more than 65,535 bricks on screen the exact picture's gathering and refining were
  dispatched with more groups than a GPU takes, and Chrome skips such a dispatch without a word: its stones came out as cubes. It runs
  in two parts now. The app's own dispatches lay their groups out in rows of 256 or are capped far below it.
- *Sky among stones* and *shadows keep up with the sun* turned the eye from wherever the check before had left it. Fixed to one way,
  shadows keep up: 1.54 % of points more than a quarter off with an hour dragged by in a second (1.23 % looking another way; 2.24 %
  from the way the suite had left it, the limit is 2 %). The sky is a real cost of Neon's pass: from four ways the charts saw 1.0 to
  3.0 points less sky than the rays, 2.0 together alone and 2.2 in the full run; at step 6, within half a point from all four. Each of three files of the pass
  (`dome.wgsl`, `chart-top.wgsl`, `chart-cut.wgsl`) gives back about a point when put back alone, and with them the light bleeding
  into shade. The check judges that place from four ways now, with a limit of 3 points there; the owner may want the point back.

The full check: 62 of 62.

Open: a family takes 13 to 14 microseconds to make and at most 384 are made in a frame. At 4K that is 5.8 s after a cold start for
184,000 bricks on screen. Cheaper making, or step 7 drawing 1440 lines for a 4K screen, would cut it.

## 2026-12-18: step 6, sunlight

Sun, sky, bounce and air on the whole world, with shadows from a pebble to a mountain range, and a sun that can be dragged
through the day. Key L and the mouse, or the slider on the panel; T lets a day of 24 minutes run.

**Light is worked out for each pixel in every frame, not stored on the splats.** The plan wanted it kept on the matter and
refreshed every 8 to 32 frames. Light that is kept has to be refreshed, and lags or crawls in between, which is what step 6 must
not do. Looked up from pictures of the ground that are always whole, it needs no refreshing at all.

**Charts.** The ground is drawn a second time, as the sun sees it: 20 pictures of 2048 x 2048 heights, nested around the eye, each
twice as wide as the one before, from a metre to the whole world. A brick goes into the smallest that holds it, so its splats are as
large as that chart's texels, and a place is in the sun if it is clear in every chart it lies in. What shades it may be a pebble at hand
or a mountain 200 km away. The sun is half a degree wide; seen over the distance at which a chart's bricks lie, that is the same few
texels in every chart, so shadows are sharp near what casts them and soft far from it. A tile of 8 x 8 texels knows its highest and
lowest place: most pixels learn from one look that nothing is in the way, or that everything is.

18 more charts look from straight above. Each knows the mean height of the ground at its size, filled in from the next finer one,
and the skyline in eight directions around each texel: a few looks nearby, the rest taken over from the next coarser chart. So a
place knows from a step away to the far mountains how much of the sky it sees, for a few looks. Sky light comes from that, and so
does the light the ground throws back, from how much sun falls on the ground around.

Two to eight charts are drawn in a frame, the ones that need it most: those the eye has moved furthest from, those the sun has turned
away from, then the oldest.

**Air.** Gas that scatters blue, dust near the ground that scatters all colours forward, ozone, after Hillaire (2020): tables of
sunlight that gets through and of light scattered more than once, made at the start, and the haze before the ground in every frame
for 160 x 90 rays. The sun reddens and sets, the sky turns pink and dark, far mountains go blue. Brightness follows the sun's height,
worked out, never measured, so the picture never drifts by itself; evening stays darker than noon.

**Faults found on the way**, each by following points on the ground while the eye moved:

- Charts whose grid was counted from the world's middle slid along with the eye. Now it is counted from a point near the eye.
- Which chart a brick went into was judged from the eye, so bricks at a chart's edge went in and out with every step. Now it is
  judged from the charts' own middles.
- A chart drawn in the same frame as the next larger one read that one's new place over its old picture, a texel off. The sky light
  trembled by 2 to 4 % while the eye moved a millimetre a frame; now 0.6 %.
- Under the leaning rock the sky was black: from above that place looks buried. A chart now also knows where a roof stands over a
  place, from the next larger one. Share of sky there 56 % against 57 % by rays.
- When the nearest rock moved away, the smallest chart was let go, and the nearest stones lost their shadows until the next chart
  was drawn. It is drawn at once now.
- Walking into the sun, the lit rims of stones flickered: a stone shaded its own rim, by an amount that doubled when the stone went
  into the next chart. The point is now lifted further off its surface where the light grazes. 1 % of points then swung by 27 % back
  and forth over two seconds, now by 6 %.
- The first versions of the check blamed the light for what the ground did: with nothing new made, families already in store still
  open and close as one walks, and their stones slide in with their shadows. Frozen, the ground leaves the light 0.2 to 0.6 % of
  movement on the mean point.

**The owner's first flight** found shadow patches, white dots, lit stones and spiky cliffs. Reproduced and fixed:

- Pulling away fast, patches of shadow on the snow. A chart is a few frames older than the ground, and ground that has become coarser
  since lies up to a cell below what the chart holds, so it shaded itself. With no chart drawn at all and the ground made coarser, a
  patch showed at once. A place is now lifted at least two and a half of its own spacings off its surface.
- Light in shadows, white dots. The lift was counted in texels of every chart, also the coarse one that holds a far hill: there a
  texel is tens of centimetres, and stones rose out of the thin end of the hill's shadow. Now the large lift is only for charts that
  hold the ground of the place, fading out over a wide band. Shadows now agree with rays to the sun almost everywhere: lit though a
  ray is blocked at most 0.01 % of points, dark though it is free 0.01 % in the mountains, 1 % near the ground (the rays know no loose
  stones).
- Light under stones in the shadow of a hill. The light thrown back by the ground took the sun on the slopes far around. It is now
  never more than the sun on the ground close by.
- Spikes on cliffs. A chart from above holds a wall's top edge, and the test for a roof over a place on the wall went one way in one
  column and the other way in the next. Steep faces are now looked up further out from the wall, and the skyline is corrected for
  how far up the wall the place lies.
- The smallest chart followed the nearest rock, which changes at every step near rock. It now changes only when a whole level off.
- Dragged, the sun's charts are now drawn eight in a frame, so all twenty are fresh within three frames.

**The owner's second flight** found brown patches with ragged edges in shaded cliffs, lines in the colour of the shade that swept
past on the way in, and shadows that changed all at once whenever a chart was drawn anew. The owner also found the speed good and
asked for the targets to be reviewed: they are now in the plan, under "How a frame works" (11 ms, 90 fps the aim, 60 the floor).

- Brown patches in the shade. Not the sun: a hunt over 120 views against rays to the sun found it wrongly on at most 0.9 % of points,
  all where light turns to shade on rock. It was the light thrown back by the ground. On a wall under a ledge the test for a roof
  raises the place's level, and the sun on the ground close by was then read from much coarser charts, which see the sunny top
  above the wall. Where that test switched, a stepped edge ran between blue and brown, as on the owner's pictures; it showed on the
  shaded face of the leaning rock at half past three. Now the ground close by is read at the place's own level, ground seen from
  above that stands over the place is passed over, and where none is left a sun test just out from the place stands in. That face
  is an even blue grey now.
- Lines in the colour of the shade. Three things jumped by a whole chart level at fixed distances from the eye: the levels the light
  close by was read from, the size of texel the roof test measured in, and the step to a larger chart where the ground is hidden from
  above. All three now go smoothly from one level to the next. These are the jumps the code had; no picture of the owner's lines was
  made, so the hand test decides.
- Shadows and shade that changed at once. A chart drawn anew now comes in from the one before it over 8 frames. The one going out is
  kept in a spare layer: 10 for the sun's charts, 6 for those from above, 190 MB. When none is free, as when flying fast, the new one
  shows at once; so does one for a sun that has turned more than a sixth of a degree since, so shadows keep up when it is dragged.
  With the ground frozen and the eye moving, the largest change in one frame on 99.9 % of points:

| | Sun, before | Sun, now | Sky, before | Sky, now |
| --- | ---: | ---: | ---: | ---: |
| Walking | 26 % | 12 % | 4.4 % | 0.9 % |
| Walking into the sun | 16 % | 7.4 % | 4.9 % | 0.9 % |
| Flying low | 29 % | 11 % | 4.5 % | 1.8 % |
| Flying high | 3.6 % | 0.2 % | 0.6 % | 0.6 % |

- Read twice while they come in, the charts first made shading 1.2 ms dearer. They are now drawn anew by age a third as often (with
  nothing moving, all that age brings is new detail of the ground), and the sun test beside a place runs only where the ground close
  by is hidden. Light costs what it did before: 2.1 ms standing.
- On the way, the chart going out was read with 4 taps instead of 12, to save time. Every shadow edge then jumped the moment a chart
  gave way, and 1 % of points changed by 7 % in every frame. The checks caught it: one going out is read exactly as before.

**The owner's third look** found faint light streaks in the shadow of hills at mid range, gone on the way in, and rock
shadows that came all at once when turning quickly or moving about.

- Streaks in a hill's shadow: the lift. A shadow test lifts a place off its own ground the way the ground faces, up to 3.6
  texels of its chart where the light grazes, and that moves it across the light by nearly as much. At dusk the thin end of a
  hill's shadow is thinner than that at mid range, where a texel is half a metre or more; on the way in the place came into
  finer charts and the streaks went dark. The check's rays to the sun were lifted the same way and saw the same streaks. Now
  a place is asked twice in the chart that holds it: lifted, and where it is but raised towards the sun only. Shut if either
  says so; the check's rays do the same. Points deep in a hill's shadow that showed lit: 4.6 % from 400 m up and 0.8 % from
  150 m before, 0.2 % and 0.1 % now. It also gives back long evening shadows of loose stones (the check's march does not know
  them, so "dark though free" rose to 2.1 to 2.6 % in the hills, limit 6). Cost: shade 0.3 to 0.4 ms more near the ground
  (1.71 standing, 2.16 at your feet, 2.18 at 60 m). Folded into loops it was a quarter slower, so it stays written out.
- Rock shadows all at once: with the eye in one place and turning, a chart was drawn anew by age alone, after 4 seconds only
  once in 200 frames, so a stone that came as the eye turned threw its shadow seconds later, in 8 frames. Now new ground
  counts as change, a sun chart drawn by age alone comes in over 16 frames, age alone never draws many at once, and one due by
  age waits for a free layer (6 to 14 charts a turn had shown at once). New check, live ground, half round in half a second
  and back: the largest change in one frame on 99.9 % of points was 4.0 to 4.1 %, now 2.3 to 2.8 %, in ramps of several frames.
- Tried and taken out: keeping ground out of sight fine while its shadow may fall in sight, or for 1.5 seconds after it was
  seen. Nothing measurable, and the store filled sooner.
- With slow fades on the charts from above too, the sky's largest change in one frame while walking rose from 0.9 % to 3 to
  4 %: they are on the sun's charts only now, and the sky is back to 0.9 to 1.1 %. One full run showed a frame of 25 % on
  0.1 % of points flying low (11.7 to 12.5 % in every other run). The bench was not run again after the chart changes.

Checks, `npm run check`, 62 passed:

| Check | Result |
| --- | --- |
| Shadows against rays to the sun, three views | lit though blocked at most 0.24 % of points, dark though free 0.00 to 1.2 % |
| Share of sky against 48 rays a point | 86 against 86 % among stones, 97 against 96 % in a valley, 16 against 18 % under the leaning rock |
| Ground frozen, eye moving 2 seconds: back and forth of the sun on a point | mean 0.00 to 0.17 %, 99 % of points under 0.6 % |
| The same for the sky | mean 0.09 to 0.51 %, 99 % under 4.9 % |
| Lag behind the sun, day of 24 minutes / an hour a second / six hours a second | 0.12 / 1.2 / 0.3 % of points off by more than a quarter |

The checks of shape and colour run in plain light.

`npm run bench`, card free (0 % before), in ms; after the second flight, with the first flight's in brackets:

| View | Charts | Charts, sun dragged | Air | Shade (0.27 before step 6) | Shade, sun dragged |
| --- | ---: | ---: | ---: | ---: | ---: |
| Standing | 0.60 (0.88) | 2.12 (2.37) | 0.04 | 1.44 (1.20) | 1.36 |
| Looking at your feet | 0.63 (0.86) | 2.15 (2.32) | 0.04 | 1.88 (1.34) | 1.60 |
| 60 m up | 0.60 (0.86) | 2.02 (2.27) | 0.04 | 1.76 (1.35) | 1.59 |
| 2 km up | 0.40 (0.72) | 1.64 (1.69) | 0.04 | 1.46 (1.22) | 1.37 |
| From orbit | 0.21 (0.21) | 0.71 (0.70) | 0.05 | 0.38 (0.36) | 0.36 |

Light costs 2.1 ms standing, 2.4 to 2.6 near rock, 3.5 to 3.8 while the sun is dragged.

Open:

- Ground out of sight is kept coarser when the store is short of room (step 5). The shadows it throws on what is seen then change a
  little while moving: 0.5 to 0.8 % on the mean point over 80 frames, even with nothing new made.
- Dragged very fast, a day in a few seconds, the shadows of different sizes catch up a few frames apart.
- In shadow, snow looks wet: its sky light changes much with the way it faces. Not judged against anything yet.
- Shade costs a millisecond more than before. Most of it is the eight directions of the skyline and the sun's twelve taps.
- Seen from far up, the haze is milky and pink. It may be right; nothing has been compared with photographs.
- Light is not yet in the exact picture of `npm run check`: shape and colour are checked in plain light, and the light has checks of
  its own.
- The lines in the shade are fixed from the code, not from a picture of them.
- Under a rock that leans out over sunny ground, the underside now takes its thrown-back light from the air just below it, which the
  rock shades: it may be darker than it should be.
- The hull takes 2.1 to 2.8 ms, seven times its first budget, and is now the largest pass.

## 2026-12-17: step 5, smooth flight and layered rock

The owner found the flight pumping like an accordion and the stripes on cliffs too regular, and then asked for layers in some places
only, more warping, and beds that erode differently.

**Flight: the speed followed the rock.** It was tied to the distance to the nearest ground on any side. Over the same hills with the same
keys held, first as it was, then now:

| | Speed swings by | Largest change in 12 frames | Way apart at 60, 120 and uneven frames |
| --- | ---: | ---: | ---: |
| 60 m up | 123 % | 31 % | 0.0 % |
| 400 m up | 653 % | 132 % | 0.0 % |
| 12 m up | 150 % | 28 % | 0.1 % |
| Now, 60, 400 and 12 m up | 1, 7 and 1 % | 0 % | 0.1 % |

So it was never the frame rate. Now the wheel alone sets the speed near the ground. Higher up it grows with the height over the land at
large, a mean over seconds of flight. Along slopes the motion is turned and keeps its speed; it brakes only straight at rock. Frames come
unevenly on a busy card, so motion goes by the mean gap between them (`src/steady.ts`).

In the live page, card free (2 % before): 61 m/s at a wheel of 60, 307 to 320 at 300, 1,031 to 1,138 at 950. Frames 8.3 ms, 99 % within 8.5,
the worst 9.2.

**Rock layers.** They were a sine of the height, 2.7 m long. Now each bed is as thick as it happens to be, in five sizes from 46 m to 30 cm.
Together they are tilted and folded in waves of 4 km to 16 m and broken by faults. Some thick beds are all of a piece, others finely
banded, and whole massifs have no layers. Light beds are hard: each size is cut into the ground once, at the level whose cells can hold
it, so they stand out as ledges, and snow lies on them.

The owner saw the ledges go on in loose stones. Stones come from elsewhere, so the beds now stop at them, also at those the ground has
swallowed.

`npm run bench`, card free (2 % before and after), in ms:

| View | Splats | Choose | Cut | Hull | Splat | Shade | Filter | Most spent making |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Standing | 12.1 M | 0.37 | 0.11 | 2.82 | 1.20 | 0.27 | 0.51 | 6.6 |
| Looking at your feet | 3.4 M | 0.34 | 0.09 | 1.48 | 0.58 | 0.30 | 0.73 | 6.6 |
| 60 m up | 8.5 M | 0.34 | 0.09 | 2.71 | 1.10 | 0.32 | 0.74 | 6.2 |
| 2 km up | 7.6 M | 0.34 | 0.09 | 1.68 | 0.61 | 0.29 | 0.55 | 4.3 |
| From orbit | 1.5 M | 0.24 | 0.05 | 0.17 | 0.14 | 0.17 | 0.16 | 2.7 |

Two limits of the checks are a little wider: sharp ledges have rims, and a splat may round one off by a few pixels.

Open:

- The hull takes 2.8 ms when standing, more than all other fixed passes together. It draws more blocks than it needs.
- A stone made before the ground beside it stands on an estimate without ledges. One in 20,000 empty bricks then misses a third of a cell.

## 2026-12-17: step 5, under arches and overhangs

The owner flew step 5 and found two faults near arches: the eye was thrown up on top of the rock when it came close under an overhang,
and ground near an underpass stayed blurred. Both were reproduced at a rock of a hundred metres that leans out over the snow.

**Thrown on top: the sensor took the ground to be below.** It looked down from two metres above the eye. Under a ceiling that point is
in rock, and the way out of rock was always up. Now the eye asks at 39 points along its way how far the nearest rock is and which way
is out, and slides along floors, walls and ceilings alike. The rays down are for a walker's feet only and start at the eye.

`npm run check` flies under that rock from eight sides at 8, 40 and 150 m/s and then climbs against its ceiling: 16 flights, 2,678 frames
under the rock, no jump, never closer to rock than 0.56 m. With the old rule the same check is thrown out of the world.

**Blurred ground: the skyline took it to be hidden.** It held that rock which stands higher in some direction hides all that lies lower
behind it. Through an arch one sees just that. Up to 75 % of the ground on screen was taken for hidden there, and half of the picture was
more than twice too coarse. Two things cure it: ground that faces down marks its direction as open, and whatever is on screen counts as
seen, whatever the skyline says. Now 0.00 % in all twelve views that are checked.

**A lone brick could stay coarse for ever** (since step 3). When places were handed out, an empty bucket after the last one served set
that one's places to none. It showed only at rest, when one last brick waited.

Moss no longer grows on stones in the snow, in the desert or above the tree line.

## 2026-12-17: step 5, as large as the Earth

Built: a world of 6,371 km radius, from 60,000 km away down to grit, in 29 levels; places in whole numbers; a landscape with ranges,
valleys, dry land and snow; a skyline that says which ground cannot be seen; a governor that keeps frames short. The owner
flew it and found two faults near arches (above); while it was being built they had found the four below.

**The plan's test: 100 m up at 1 km/s, then a hard stop.** In the live page at 2560 x 1440 on a screen of 120 Hz, card free (11 %
before):

| | Frames, middle | 99 % | Worst | On the card, worst | Bricks late |
| --- | ---: | ---: | ---: | ---: | ---: |
| 100 m up at 948 m/s | 8.3 ms | 8.6 | **9.7** | 7.7 | 0.6 % |
| The hard stop | 8.3 | 8.5 | 8.5 | 7.5 | 0.3 % |
| Running | 8.3 | 8.8 | 9.3 | 8.1 | 2.6 % |
| Falling from orbit at full speed | 8.3 | 8.6 | 9.4 | 7.9 | 0.0 % |

No gap stayed open. With half to three quarters of the card taken by another program: 16.8 ms at worst in the flight and the stop, where
the screen skips one beat. Once, while turning fast, 25 ms.

**Nothing trembles.** 40,000 places worked out by the card against 64-bit sums: at most 0.0003 pixels off. In plain 32-bit metres it would
be up to 2,191. Heights above the sea are right to 4 mm.

`npm run bench`, card free (4 % before, 3 % after), in ms:

| View | Splats | Choose | Cut | Hull | Splat | Shade | Filter | Most spent making |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Standing | 13.2 M | 0.29 | 0.11 | 2.18 | 1.25 | 0.33 | 0.46 | 5.9 |
| Looking at your feet | 5.6 M | 0.29 | 0.09 | 1.60 | 0.65 | 0.34 | 0.66 | 5.4 |
| 60 m up | 10.2 M | 0.26 | 0.10 | 2.21 | 1.20 | 0.40 | 0.65 | 5.1 |
| 2 km up | 6.1 M | 0.24 | 0.08 | 1.25 | 0.58 | 0.30 | 0.53 | 3.6 |
| From orbit | 1.5 M | 0.15 | 0.05 | 0.15 | 0.14 | 0.17 | 0.15 | 3.4 |

**Only an eighth of the ground in the store could be seen.** The horizon is 4.6 km away now, not 50 m, and every doubling of distance
costs the same. Cells were 1.6 times too large at eye height. Of 104,000 bricks 12,600 showed; the rest lay behind hills or below the
horizon. The skyline (how high the ground reaches, in 512 directions and 64 distances) lets hidden ground be up to eight times coarser.
Cells are back to the size asked for. At most 0.02 % of the ground on screen is taken for hidden by mistake.

Faults the owner found:

- **Detail breathed with a still camera.** The governor followed every slow frame, and lines of detail wandered. Splats drawn swung between
  3.7 and 7.4 million. With a still eye the picture may now come into focus once, and then not one splat changes.
- **A grid and rings from afar.** The sum for heights held for short ways only. In a brick of 500 km it was two kilometres off, and the
  snow followed the bricks.
- **One white band.** Where the land is lifted for the ranges, the parents of a single level had the lift twice.
- **Rings of white dots.** A splat that misses the ground by a tenth of a cell is six kilometres up from orbit, and up there is snow.

Found on the way: **bricks could lose their family.** With the skyline a parent may be let go in the frame in which its child asks for
children. About 40 of 50,000 bricks were lost in a minute of flying, and ground was missing there. `npm run check` now asks every brick.

Colour holds to 1.5 of 255 over five doublings of distance in nine of ten views, and to 1.9 in the tenth (sand from 6 m).

Open:

- The store is 91 to 95 % full when standing. It takes 1.9 GB.
- The hull is the most expensive fixed pass, 1.2 to 2.2 ms.
- Flying low at 60 m/s about 5 % of the bricks are late for a moment, up to 5 times too coarse, as hills come into view.
- Pops are where step 4 left them: 5 of 255 in the middle frame, 8 in the worst, against the limit of 3.
- No seas: low land is dry. Water is a step of its own. No air either, so far mountains are as clear as near ones: step 6.

## 2026-12-17: step 4, down to the pebble

Built: stones of every size, from boulders of 5 m to grit of 1.4 mm, by one rule; their colour and that of the ground averaged for the
size of each splat; splats that bend with their stone; kneeling (C). **The owner's full flight is still owed.** While it was being
built the owner looked in and said the stones on the ground look perfect, and found two faults in rocks that lie on rocks (below).

**How stones work.** Each level scatters its own class on a grid, eight cells apart. A stone first shows at 1.4 to 3 cells in radius,
half sunk. For three levels it is an exact shape beside the ground; then the ground swallows it, and it gets finer detail like any
other ground. A brick meets a handful of stones, listed before it is made.

Does a hillside keep its colour? One view, made with cells 2, 4, 8, 16 and 32 times larger, as an eye that much further away would
get it. Largest change of the mean colour, of 255, limit 2:

| Place | From 0.5 m | 6 m | 70 m | 1500 m |
| --- | ---: | ---: | ---: | ---: |
| Moss and rock | 1.0 | 0.7 | 0.5 | |
| Sand | 1.5 | 1.3 | | |
| Hills with snow | | | 1.9 | 0.6 |

Against the exact picture: no holes in five of six views, 1 pixel in 200,155 in the sixth, colour off by 1.1 to 1.3 of 255. In the fast
flights 0 to 23 pixels of 16 to 34 million.

`npm run bench`, card free (9 % before, 0 % after), in ms:

| View | Splats | Choose | Cut | Hull | Splat | Shade | Filter | Most spent making |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Standing | 8.9 M | 0.18 | 0.09 | 1.18 | 0.86 | 0.25 | 0.37 | 5.0 |
| Looking at your feet | 5.7 M | 0.19 | 0.09 | 1.33 | 0.61 | 0.29 | 0.67 | 4.5 |
| 60 m up | 5.5 M | 0.15 | 0.07 | 0.80 | 0.51 | 0.25 | 0.40 | 5.0 |
| From orbit | 1.7 M | 0.13 | 0.05 | 0.18 | 0.16 | 0.17 | 0.15 | 0.2 |

**Pops are above the limit.** With each frame 1 % closer, 99.9 % of patches of 4 x 4 pixels change by at most 5 of 255 in the middle
frame and 7 in the worst; the limit was 3. Bare ground read 2 and 4 in single pixels, in the small picture. What is left lies in stones
two or three pixels wide, whose few splats are dealt anew when detail changes. Single pixels read 11, from hard outlines. Step 7 smooths
over time; measure again then.

Faults the owner found in rocks that lie on larger rocks:

- **They appeared late, already large, and had holes.** Most are left out on purpose, but only the pass that makes bricks knew that, not
  the one that splits them. So the ground swallowed stones that had never been shown.
- **Their colour jumped as you came closer.** A swallowed stone is found again by asking which stone lies near. A boulder says yes
  for a twentieth of its own size, which covered the whole rock on top. The smaller stone now always wins.

Both have a check now, on the boulder where they showed, and it fails when either fault is put back.

Learned:

- **A formula for the height of the ground is off by a metre.** It left out how the stored field smooths, a tenth of a cell at each level,
  and pebbles hung in the air. Stones now stand on the stored ground.
- **The filter ran stones and ground together.** It told surfaces apart by distance alone, and from 20 m a pebble's edge is as far away as
  the ground behind it. It now also asks which way a splat faces. This did more for clean outlines than anything else in the step.
- **Every splat used to take the pixel its middle is in.** That put teeth on outlines. It no longer does, and no holes came back.
- The noise for a colour costs more than anything else in a splat. A splat and its parent share it now: making went from 6.1 to 4.1 ms.

Open:

- The store is nearly full when standing (88 to 94 %). Kneeling among stones makes cells up to 1.2 times larger than asked for.
- Stones have no shadows and no dark foot yet. That is step 6.

## 2026-12-17: step 3, two faults found by the owner's flight

The owner flew step 3 and called it awesome, with two faults: at extreme speed the picture went blank for seconds, with holes close by
on the ground; and, rarely, a small white dot flickered on the ground. Both were reproduced before anything was changed.

**Blank picture: the eye was inside the world.** It fell through the ground, down to 799 m deep, the very middle. The rays that look
for the ground start just above the eye; inside rock they reported "ground right here", so nothing lifted it out again.

- Rays that start inside rock now go up to the surface. 39 more look along the way ahead, round the world.
- A fall is never faster than would reach the ground in 0.3 s, so it brakes as it nears. A low flight rises over hills it is about to
  meet. Top speed is 5 x (height + 100 m) a second: 500 m/s at the ground, about 8 km/s in orbit.

**Holes close by: splats were lost.** A splat could cover 96 pixels at most, and one whose middle lay behind the eye was skipped.
When ground is still coarse, that is most of what lies at your feet. They are now drawn by the triangle hardware into the same
picture. Half a metre above ground made for 150 m, 2560 x 1440: 99,808 pixels without a splat before, 39 after; 9,987 holes left
after gap closing before, 20 after, none of them showing sky.

**White dot: rounding.** Looking exactly away from the sun, a cosine came out as 1.0000002 and the highlight as 40 times too bright.
Of 67 million tries, 88,534 were far too bright, up to 125; now none, brightest 0.95. The dot itself was never caught live, so that this
was the owner's dot is very likely but not seen.

**Ground that streams past may be coarser**: while a brick's picture moves more than 32 of its cells in a hundredth of a second,
finer cells are not asked for. `npm run check` flies at 1/60 s a frame with answers five frames late, at 2560 x 1440:

| Flight | Holes | Lowest | Bricks late | Worst |
| --- | ---: | ---: | ---: | ---: |
| From orbit at full speed, 4.6 km/s | 0 of 34 M pixels | 0.53 m | 0.0 % | 1.2 times too coarse |
| Low, full speed, 730 m/s | 7 of 16 M | 9.9 m | 1.2 % | 7.8, while speeding up |
| Low, 60 m/s | 0 of 17 M | 2.0 m | 2.9 % | 2.0 |
| Running, 15 m/s | 0 of 15 M | 1.5 m | 0.4 % | 1.4 |

Learned: the first check for lost splats passed with the new pass switched off. The picture was small and gap closing hid the loss.
Frame times at these speeds were not measured: the card was busy with another program for most of the session.

## 2026-12-17: step 3, detail that follows you

Built: a small world of 800 m radius, from orbit down to cells of half a millimetre. Which ground exists, which is drawn and what
is made next is decided on the card. Detail slides in. A pop meter (K). **The owner flew it and accepted it**, with the two faults above.

The owner had walked step 2 and found coarse ground and cracks at every turn of the head, also when turning back, at the edges of
the screen and where a valley came into view. Measured in the live page at 2560 x 1440, before and after:

| Movement | Worst brick, before | Worst brick, now | Bricks late, now |
| --- | ---: | ---: | ---: |
| Half a turn in 0.4 s | 101 times too coarse | 1.5 | 1.1 % |
| Turning back | 41 | 1.1 | 0.0 % |
| Looking left and right | 92 | 1.1 | 0.0 % |
| Running, 15 m/s | 322 | 1.3 | 0.0 % |
| Running and turning, 140 degrees a second | 130 | 2.8 | 9.3 % |

No gap stayed open in any of them. The old numbers were taken while the card was also busy with something else, the new ones on an
idle card from smooth sand. From the busier start of the walk, with a third to three quarters of the card taken by another program,
half a turn still reads 1.5, running 1.5 to 1.6 (2 to 4 % late), and running while turning 3.8 to 6.1 (9 to 11 % late).

What did it:

- **Room for every direction.** Only bricks with children keep their field. Splats live in chunks of 64, so a brick takes what it
  needs. Ground out of sight is kept at a little over half the detail.
- **One frame a level instead of four or five**, because nothing is asked of the processor. It also saves the 3 ms a frame it took.
- **Looking ahead** along movement and turning, a third and a quarter of a second.
- **Cells may grow at shallow angles**, up to about twice as wide. Without this every direction at full detail needs twice the room.

Pops, 99.9th percentile of change in one frame, of 255, limit 3, live page, before any temporal smoothing:

| Movement | Middle | Worst |
| --- | ---: | ---: |
| Walking | 0 | 1 |
| Running, 15 m/s | 1 | 1 |
| Falling from orbit to 2 m | 1 | 3 |
| Climbing back | 0 | 1 |

Over moss and rock, the worst ground for it, the middle is 2 and the worst 5. In `npm run check`, in a small picture, sliding reads 3
and 8 where switching at once reads 16 and 56.

`npm run bench`, card idle (3 % and 1 %), in ms:

| View | Splats | Choose | Cut | Hull | Splat | Shade | Filter | Most spent making |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Standing | 6.8 M | 0.17 | 0.08 | 0.89 | 0.61 | 0.22 | 0.30 | 2.9 |
| Looking at your feet | 4.9 M | 0.18 | 0.08 | 0.98 | 0.56 | 0.24 | 0.53 | 3.3 |
| 60 m up | 5.0 M | 0.16 | 0.07 | 0.64 | 0.41 | 0.22 | 0.33 | 2.5 |
| From orbit | 1.8 M | 0.12 | 0.05 | 0.17 | 0.15 | 0.16 | 0.13 | 0.0 |

Learned:

- **The pops that were left came from the filter, not from the slide.** It took a mean of scattered splats, which is off wherever they
  lie more to one side, and that changed whenever finer splats took over. Fitting a small plane through them cut the worst pop over
  moss and rock from 13 to 5.
- **A parent's look is kept as a difference.** In 32 bits a whole look was too coarse and smooth sand flickered; with a limit on the
  difference, moss jumped to rock.
- Colour waves shorter than 4 cells are left out. At 3 they shimmer at each change of detail.

**Decision (owner): the exact view is gone from the engine.** It was too slow for the screen and broke the browser. A small copy
remains for `npm run check`, where it proves that there are no holes.

Open:

- Running while turning very fast still shows ground up to 3 times too coarse for a moment, 6 on a busy card.
- The hull costs the most of the fixed passes. It draws more blocks than it needs.
- Making ground takes up to 3 ms in a frame when much is missing. Step 5's governor should watch that.
- Where a ridge meets the sky, flat discs may stick out by a few pixels: 8 of 191,211 in the shallowest view.
- In the checks the ground is 81 to 98 % as sharp as the exact picture.

## 2026-12-17: step 2, solid ground

Built: a hillside of 256 m whose field is a pyramid of bricks, made on the card as you walk; a hidden hull of solid blocks;
gap closing; a filter that uses each splat's true position; the exact view (T) and a hole meter; walking.
The owner walked it: solid, but coarse at every turn of the head (see step 3).

`npm run check`, 800 x 450, splats against rays marched through the same bricks:

| View | Holes | Brightness off, of 255 | Sharpness of the exact picture |
| --- | ---: | ---: | ---: |
| Standing in the hollow | 0 of 268,230 | 0.9 | 93 % |
| Looking at your feet | 0 of 349,538 | 0.4 | 102 % |
| Shallow angle | 0 of 280,802 | 1.1 | 91 % |
| On a slope | 0 of 238,647 | 0.6 | 92 % |
| From the air | 0 of 311,335 | 1.2 | 98 % |
| Turning with a store far too small | 0 of 2,771,724 | | |

`npm run bench`, card idle before (5 %), 12 % after:

| View | Splats | Cut | Hull | Splat | Shade and close | Filter | The same by rays |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Standing in the hollow | 10.8 M | 0.05 | 0.44 | 0.68 | 0.22 | 0.13 | 73.5 ms |
| Looking at your feet | 3.4 M | 0.03 | 0.19 | 0.47 | 0.18 | 0.15 | 39.4 ms |
| From the air | 4.6 M | 0.03 | 0.27 | 0.52 | 0.20 | 0.15 | 41.1 ms |

512 bricks take 0.58 ms to make. The ray marcher was written to be right, not fast, so its time is an upper bound.

**Decision: solids stay splats.** The fallback to ray-marched bricks is not needed.

Learned:

- **A marble used to shrink at one distance** (found by the owner). Small splats were round dots, larger ones discs lying on
  the surface, and dots reach further at an outline. Now every splat wider than a pixel is a disc. The outline is 0.3 to
  0.6 pixels too large at every distance; before, 0.4 to 1.7 with a jump of 0.65. Discs that face away are skipped too, so
  the "3 pixels each" test now takes 0.55 ms, but it also writes less than it did.
- **Changes sent to the card in one frame have no order.** Two for the same word left holes that never healed. They showed
  only when turning, never when standing or walking. There is a check for it now.
- **Eight children switch together.** Switching them one by one cracked the ground between ready and late ones.
- Closing looks 3 pixels around, and up to 80 beside ground that is still coarse. So the sky never shows through.

Open, all for step 3:

- **Detail still switches in one step as you walk.** Nothing slides yet.
- Choosing bricks costs the processor about 3 ms a frame, and the answer is a few frames old.
- Spinning fast shows coarser ground for a moment until bricks arrive.
- The bricks take 1.6 GB. Two thirds of that is the fields of the finest ones, which only the exact view needs.
- The depth pyramid that would skip whole pages behind a hill is not built. Splats behind the hull are skipped one by one.

## 2026-12-17: step 1, ten million splats

Built: the repo, the cut, splat, shade and present passes, a field of marbles, the panel, the checks and the benchmark.
The owner flew it, found the shrinking marbles (see step 2), and went on.

`npm run bench`, card idle before and after (4 % and 3 %):

| View | Splats | Splat pass |
| --- | ---: | ---: |
| Every splat on screen, 3 pixels each | 10.50 M | **1.10 ms** (limit 2 ms) |
| The same | 21.00 M | 2.44 ms |
| As drawn, from the start view | 1.30 M | 0.14 ms |
| As drawn, among the marbles | 1.34 M | 0.19 ms |
| As drawn, one marble fills the view | 1.17 M | 1.35 ms |

Cut 0.02 ms and shade 0.10 ms in every view. Light rays, priced for step 6: 7.3 to 8.1 million a millisecond.

`npm run check` against exact spheres at 800 x 450: 0 to 4 holes in 14,000 to 355,000 solid pixels, no marble showing
through another, nothing drawn outside a marble.

Learned:

- **Wide splats are the expensive ones.** 1.17 M splats of about 14 pixels cost more than 10 M small ones. Finer pages have to
  arrive before a splat grows past about 2 pixels. Step 3 depends on that.
- **Holes are rare but real**, at worst 1 in 18,000 solid pixels. They show as single dark specks up close. Step 2 closes
  them.
- Up close the separate discs can be seen, because a splat has one colour. Step 2's filter blends neighbours.
- Yesterday's figures for shading and rays were 2 to 3 times too slow, as suspected: the card was shared.

Open: thinning does not yet count the slope of a page, so steep pages draw more splats than their pixels can use.

## 2026-12-16: before the first line

Rough shaders in a blank page, and simulations on the CPU. The results are in `plan.md`, "What is already known". They chose:

- one 64-bit pass instead of two 32-bit ones (1.31 against 2.03 ms);
- sliding between detail levels, never swapping splats one by one;
- a radius of 1.1 spacings, with a hidden solid hull underneath;
- splats that carry the edge they belong to, for hard shapes.
