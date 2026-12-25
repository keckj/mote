<p align="center"><img src="assets/logo/mote-gs-banner.png" alt="mote.gs" width="600"></p>

<p align="center"><b>A whole solar system, down to the facets of a beetle's eye, in a browser tab.</b><br>
Every world is Gaussian splats made on the graphics card from a density field. Nothing is captured or trained.</p>

<p align="center"><a href="#run-it">Run it</a> · <a href="#the-tour">The tour</a> · <a href="#how-it-works">How it works</a> · <a href="#controls">Controls</a> · <a href="docs/log.md">Log</a></p>

<p align="center"><img src="assets/media/tour/orbit-to-eye.webp" width="960" alt="One flight from space to the Earth, through the clouds to a flowering meadow, onto a leaf and into the compound eye of a green beetle"></p>
<p align="center"><em>From space to the eye of a beetle in one flight, shown five times faster than it was filmed.</em></p>

mote.gs is a WebGPU engine written in TypeScript and WGSL, with no engine framework, no triangles for the ground and no
sorting. This repository builds on [3merillon/mote](https://github.com/3merillon/mote) by
[@3merillon](https://x.com/3merillon), the engine behind [mote.gs](https://mote.gs), and adds the living valley, the animals,
the macro lens, the solar system and the phenomena shown below. To see those, [run it on your own computer](#run-it).

> Needs desktop Chrome or Edge 157 or newer and a GPU that meets the [WebGPU requirements](#requirements).
> Firefox, Safari and phones cannot run it yet.

## The tour

Every picture here comes from the game itself. With the local server running, click one to go there.

### A living valley

<a href="http://localhost:5200/"><img src="assets/media/tour/home.jpg" alt="The home meadow: a red fox among flowers and stones, spruces and a snowy mountain behind, birds under white clouds"></a>

The grass bends beneath your feet and butterflies take wing as you pass. A brook winds down to a glacial lake that mirrors
the trees. High in the snow, streams feed five falls. The day runs through dusk, when the fireflies come out.

<table>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?lake"><img src="assets/media/tour/lake.jpg" alt="A still turquoise lake with a wood mirrored in it"></a><br><sub><b>The lake.</b> The far shore in the ripples. Key 1</sub></td>
    <td width="50%"><a href="http://localhost:5200/?river"><img src="assets/media/tour/river.jpg" alt="A clear brook running between stones and flowers"></a><br><sub><b>The brook.</b> One ribbon of water from spring to mouth. Key 2</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?falls"><img src="assets/media/tour/falls.jpg" alt="Five waterfalls dropping from a snowy cliff above the clouds"></a><br><sub><b>The five falls.</b> They meet again below the cliff. Key 3</sub></td>
    <td width="50%"><a href="http://localhost:5200/?grove"><img src="assets/media/tour/grove.jpg" alt="A dense wood of green and golden conifers"></a><br><sub><b>The pine wood.</b> Trees give way to snow on the high slopes. Key 4</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?mushrooms"><img src="assets/media/tour/mushrooms.jpg" alt="A morel and a parasol mushroom in tall grass, a fox behind"></a><br><sub><b>In the grass.</b> A morel and a parasol, up close. Key 0</sub></td>
    <td width="50%"><a href="http://localhost:5200/?night"><img src="assets/media/tour/dusk.jpg" alt="The meadow at dusk under pink clouds"></a><br><sub><b>Dusk.</b> Hold L and move the mouse to turn the sky</sub></td>
  </tr>
</table>

### A whale made of lights

<a href="http://localhost:5200/?lake&night&shoal"><img src="assets/media/tour/whale-of-lights.jpg" alt="A glowing blue whale made of points of light above a dark lake under red clouds, mirrored in the water beside a duck and her ducklings"></a>

At dusk 262,144 lights gather over the lake as a whale 46 m long, then become a butterfly. Press **7** to fly through them.
Pass close and they spiral away. Stop, and a few follow you.

<table>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?lake&night&shoal"><img src="assets/media/tour/whale-by-moonlight.jpg" alt="The whale of lights beside the Moon, both mirrored in the lake"></a><br><sub><b>The whale.</b> Under the Moon, with the ducks below. Key 8 changes the size of the flock</sub></td>
    <td width="50%"><a href="http://localhost:5200/?lake&night&shoal"><img src="assets/media/tour/butterfly-of-lights.jpg" alt="A butterfly of lights above the lake and its reflection"></a><br><sub><b>The butterfly.</b> The same lights, a few seconds later</sub></td>
  </tr>
</table>

### Animals with a coat you can walk up to

Each tuft of fur is a stretched splat rooted in a moving part of the animal. Press **Y** to hold the pose and look closer.

<table>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?portrait"><img src="assets/media/tour/fox.jpg" alt="A red fox seen close, every tuft of its coat visible"></a><br><sub><b>The fox.</b> Whiskers included</sub></td>
    <td width="50%"><a href="http://localhost:5200/?wolves&still"><img src="assets/media/tour/wolves.jpg" alt="Five wolves crossing a clearing full of flowers"></a><br><sub><b>The pack.</b> Five wolves on a circuit of 36 seconds</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?pond"><img src="assets/media/tour/pond.jpg" alt="A brown duck leading five yellow ducklings over a clear blue lake, each drawing a wake"></a><br><sub><b>The ducklings.</b> Five behind their mother, six wakes across the bay</sub></td>
    <td width="50%"><a href="http://localhost:5200/?deer"><img src="assets/media/tour/deer.jpg" alt="A stag and two fawns between boulders"></a><br><sub><b>The deer.</b> A stag and two fawns</sub></td>
  </tr>
</table>

There are also bears, hares, kites, geese, a school of fish and 262,144 starlings.

### Through the macro lens

Four insects live on shoots in the home meadow. Roll the wheel from the whole animal down to single facets of its eye, with a
ruler in micrometres in the corner.

<table>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?beetle"><img src="assets/media/tour/beetle.jpg" alt="A metallic green and blue rose chafer on a leaf"></a><br><sub><b>Rose chafer.</b> </sub></td>
    <td width="50%"><a href="http://localhost:5200/?beetle"><img src="assets/media/tour/eye.jpg" alt="The compound eye of the chafer, made of hexagonal facets"></a><br><sub><b>Its eye.</b> Press Eye, then keep zooming</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?ladybird"><img src="assets/media/tour/ladybird.jpg" alt="A ladybird on a leaf"></a><br><sub><b>Ladybird.</b> </sub></td>
    <td width="50%"><a href="http://localhost:5200/?firefly"><img src="assets/media/tour/firefly.jpg" alt="A firefly at night, its glow lighting the leaf"></a><br><sub><b>Firefly.</b> Each flash lights the leaf</sub></td>
  </tr>
</table>

### The solar system

Press **=** for the Sun, eight planets and 22 moons. Pick one, press **Fly there** and take over at any point. You can walk on
every rocky world and fly above the Sun and the giants.

<a href="http://localhost:5200/?solar"><img src="assets/media/tour/map.jpg" alt="The map of the solar system: the Sun, eight planets on their orbits and the asteroid belt, with a row of buttons to choose a world"></a>

**Tab** is the quick way round. It lists every world and moon, the animals, the regions and the phenomena. Click one
to go there. Over the map, a click on a world turns the map to it first.

<a href="http://localhost:5200/?solar"><img src="assets/media/tour/destinations.jpg" alt="The list of destinations over the map: planets with their moons, wildlife, regions and phenomena"></a>

<table>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?moon"><img src="assets/media/tour/moon.jpg" alt="The grey plain of the Moon with a dark blue Earth above it"></a><br><sub><b>The Moon.</b> Home is overhead. Key 9</sub></td>
    <td width="50%"><a href="http://localhost:5200/?enceladus"><img src="assets/media/tour/enceladus.jpg" alt="Blue ice and boulders on Enceladus, Saturn in the sky"></a><br><sub><b>Enceladus.</b> Saturn over the ice</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?solar=saturn"><img src="assets/media/tour/saturn.jpg" alt="Saturn with its rings and moons"></a><br><sub><b>Saturn.</b> Cross its rings among tumbling blocks</sub></td>
    <td width="50%"><a href="http://localhost:5200/?solar=saturn&pole"><img src="assets/media/tour/pole.jpg" alt="The six-sided storm at the north pole of Saturn"></a><br><sub><b>Its north pole.</b> The six-sided jet</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?europa"><img src="assets/media/tour/europa.jpg" alt="Pale blue ice with rust in its cracks, Jupiter in the sky"></a><br><sub><b>Europa.</b> Rust in the broken ice, Jupiter above</sub></td>
    <td width="50%"><a href="http://localhost:5200/?terraform"><img src="assets/media/tour/terraform.jpg" alt="Mars half covered by seas and clouds"></a><br><sub><b>Mars, terraformed.</b> Scrub from red desert to living world</sub></td>
  </tr>
</table>

### Eleven phenomena

Press **Tab** and type a name. Each one can be played, scrubbed and flown through.

<table>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?volcano"><img src="assets/media/tour/volcano.jpg" alt="Lava rising in a sulphur valley on Io under Jupiter"></a><br><sub><b>volcano</b> on Io</sub></td>
    <td width="50%"><a href="http://localhost:5200/?aurora"><img src="assets/media/tour/aurora.jpg" alt="A moving oval of light over the dark side of Jupiter, with lightning below"></a><br><sub><b>aurora</b> over Jupiter</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?medusae"><img src="assets/media/tour/medusae.jpg" alt="Glowing jellyfish in blue-green water"></a><br><sub><b>medusae</b> in the lake</sub></td>
    <td width="50%"><a href="http://localhost:5200/?loops"><img src="assets/media/tour/loops.jpg" alt="An arch of plasma over the surface of the Sun"></a><br><sub><b>loops</b> of plasma on the Sun</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?icefield"><img src="assets/media/tour/icefield.jpg" alt="Blocks of ice in the rings of Saturn"></a><br><sub><b>icefield</b> in the rings of Saturn</sub></td>
    <td width="50%"><a href="http://localhost:5200/?shards"><img src="assets/media/tour/shards.jpg" alt="A small world broken into a ring of glowing plates"></a><br><sub><b>shards</b> of a world that puts itself back together</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="http://localhost:5200/?comet"><img src="assets/media/tour/comet.jpg" alt="A comet with a blue tail and an orange tail"></a><br><sub><b>comet</b> above the Moon</sub></td>
    <td width="50%"><a href="http://localhost:5200/?geysers"><img src="assets/media/tour/geysers.jpg" alt="Jets of ice rising from the edge of Enceladus"></a><br><sub><b>geysers</b> on Enceladus</sub></td>
  </tr>
</table>

## How it works

Splat renderers usually draw a scene that was captured and trained beforehand. mote makes the ground on the graphics card,
from the field that defines the world, at the moment it is needed.

- **Made, not trained.** A splat's place, the way it faces, its colour and its roughness are worked out once, when its brick
  is made, never per pixel per frame. What is too small to show is averaged into the colour rather than left out.
- **One world, from orbit to a pebble.** A planet the size of the Earth (6,371 km in radius) in 29 levels, from 60,000 km
  away down to grit 1.4 mm in radius. Each brick of 16 x 16 x 16 cells is made from its parent's field plus new detail, so
  a mountain range far away and a pebble at your feet cost the same. Boulders, stones and gravel all come from one rule.
- **No pops, no cracks.** Every splat knows its parent's look and slides from it to its own. The eight children of a brick
  open together, and only once their parent has finished sliding, so fine and coarse ground meet on the same surface.
- **The card decides.** Which bricks exist, which are made next, which are drawn and which are let go is all worked out in
  compute shaders. The processor only writes a few small blocks of uniforms and records the passes of a frame.
- **Nearest wins, no sort.** Each splat writes its nearness and its number in one 64-bit atomic. A hidden hull of solid
  cells hides what is behind it and catches the gaps; a filter blends neighbouring splats at their true positions.
- **Light every frame.** Sun shadows, sky light and light thrown back by the ground come for each pixel from nested charts
  of the ground, drawn a few at a time. The air gives the sky, the colour of the sun and the haze through a day of 24 minutes.
- **Smoothing over time and an upscaler**, after FidelityFX Super Resolution 2: anti-aliasing with every pixel drawn, or
  1440 lines shown at 4K.
- **Whole-number places.** A place is a whole number of steps of 1/256 m plus a small rest, so a world as large as the
  Earth holds still to 0.0003 of a pixel.
- **Checked against the truth.** `npm run check` compiles every shader in real Chrome on the real card and compares the
  picture, pixel by pixel, with exact spheres and with rays marched through the same ground.

### What a frame costs

Before the changes to the banks and the lights, `npm run bench` on an RTX 5090 in Chrome 159 on Linux measured
7.91 ms per frame at the start at 4K with every pixel drawn, 5.36 ms with 1440 lines drawn. At 60 m up, the same
views cost 9.90 and 6.05 ms. At dusk on the lake, the small flight took 6.39 and 4.49 ms and the large one
6.06 and 4.60 ms. See [the log](docs/log.md) for all nine views.

Before the meadow and weather, on an RTX 3080 (10 GB) in Chrome 159 a frame standing at the start took about 10 ms at
2560 x 1440. At 4K it took 16 to 21 ms with every pixel drawn, or 9 to 12 ms with 1440 lines drawn and the upscaler
making up the rest (key I). Yowshi
([@HYowshi](https://github.com/HYowshi)) took about 3 ms off that 4K frame in [#5](https://github.com/3merillon/mote/pull/5), by
drawing the hull in merged cubes and making each brick's field in one workgroup.

The plan behind it is in [docs/plan.md](docs/plan.md), and every measurement and decision, dated, in [docs/log.md](docs/log.md).
Houses and digging are still to come.

## Requirements

- **Browser:** Chrome or Edge 157 or newer, on a desktop computer. No slower path is built for others.
- **WebGPU features:** `atomic-vec2u-min-max` (64-bit atomics), `subgroups`, `texture-formats-tier1` and
  `float32-filterable`. `timestamp-query` is used when it is there, to time the passes on the panel.
- **No `shader-f16` needed.** The ground's fields are 16-bit floats kept two to a 32-bit word, so every card gets the
  same world and the same store. Gerry ([@gerrywastaken](https://github.com/gerrywastaken)) made half precision optional
  in [#1](https://github.com/3merillon/mote/pull/1) and ran mote on a GTX 1080 Ti.
- **WebGPU limits:** 25 KB of workgroup memory (`maxComputeWorkgroupStorageSize`), above the default of 16 KB. No shader
  binds more than the default 8 storage buffers. To see what your browser offers, paste
  `(await navigator.gpu.requestAdapter()).limits` into its console.
- **GPU memory:** about 5 GB at 1920 x 1080, of which the ground store takes 3.8; `?room=1` halves the store.
- **To build it:** Node 24.

## Run it

```sh
git clone https://github.com/keckj/mote.git
cd mote
npm install
npm run dev
```

On Linux with NVIDIA and X11, `bash scripts/play-linux.sh` starts or reuses
the local server and opens the lake. Chrome uses Vulkan for both its window
and WebGPU. The desktop needs a presentation surface even though the headless
checks run without one. Set `MOTE_CHROME` to the browser executable if needed.
Pass a quoted query such as `'?solar=mars'` to start elsewhere. If the driver
cannot create a Vulkan window, `MOTE_ANGLE=gl bash scripts/play-linux.sh` uses
the older GL window, which can run considerably slower.

Then open [http://localhost:5200/](http://localhost:5200/). You start in the meadow, already flying. Click to look around, use **W A S D** to move,
the wheel to set the speed and **Tab** to search for a place or an animal.

`npm run build` puts a static site in `dist/`, ready for any host.

<details>
<summary><b>Every place, and the address that opens it</b></summary>

Open [the meadow](http://localhost:5200/), [the lake at dusk](http://localhost:5200/?lake&night) or
[the guided flight](http://localhost:5200/?dive&shoal). The addresses `?lake`, `?river`, `?falls`, `?grove` and
`?snow` open the five stops below. Add `&night` for dusk or `&shoal` for the larger flock. With reduced motion,
`?dive` opens still at the lake. Press **7** when ready to fly. For the lunar trip start
[at dusk with the whale](http://localhost:5200/?lake&night&shoal) and press **9**, or
[start on the moon](http://localhost:5200/?moon) to go straight to the surface.
Open [the solar system](http://localhost:5200/?solar), [Jupiter and its moons](http://localhost:5200/?solar=jupiter)
or [Europa](http://localhost:5200/?solar=europa). Add `&low` to start near the horizon, as on
[Saturn](http://localhost:5200/?solar=saturn&low). Look down on the
[north polar storm](http://localhost:5200/?solar=saturn&pole) or skim the
[rings](http://localhost:5200/?solar=saturn&rings). Start on foot with
[Mercury](http://localhost:5200/?mercury), [Venus](http://localhost:5200/?venus) or [Mars](http://localhost:5200/?mars).
You can also [fly to Europa](http://localhost:5200/?fly=europa), [see Saturn's rings from below](http://localhost:5200/?saturn)
or [start at the photosphere](http://localhost:5200/?sun). Use the English name of any body in lower case.
Look amongst [the mushrooms](http://localhost:5200/?mushrooms), inspect [a tree trunk](http://localhost:5200/?bark)
or [follow the torrents](http://localhost:5200/?torrents) to the tarn.
Press **Tab**, type `wolves`, `bear`, `fox`, `deer`, `hares`, `pond`, `kite` or `geese` and press **Enter**. Each view starts beside the animal
and lets it walk or fly past. **Y** holds the pose. Try [the red fox](http://localhost:5200/?fox),
[the deer and fawns](http://localhost:5200/?deer), [the hares](http://localhost:5200/?hares),
[the red kites](http://localhost:5200/?kite), [the geese](http://localhost:5200/?geese), [the ducklings](http://localhost:5200/?pond)
or [the butterflies](http://localhost:5200/?butterflies). These animals live on Earth.
In the [pine clearing](http://localhost:5200/?bear) two cubs follow a brown bear.
Type `ours` in **Tab** to find them again. The camera stays where you leave it.
Add `&still` to an animal link to [start with the family at rest](http://localhost:5200/?bear&still).
Press **Y** to watch the shoulders roll and the toes lift. Lone bears also roam the cooler parts of Earth.

Five wolves cross a clearing together. Open [the wolf pack](http://localhost:5200/?wolves&still)
and press **Y**. The silver wolf lifts its muzzle and the others follow in turn.
After six seconds they trot off, each taking a different line through the flowers.
The circuit takes 36 seconds including the pause. Use **Tab**, `wolf`, `loups` or `meute`,
then **Enter** to find them wherever they have got to.

Move close to a wolf, bear, fox, hare or deer to see its coat. Each tuft is a stretched Gaussian splat
rooted in a moving part of the animal. Watch the white throat as the fox looks round.
Press **Y** to pause, then move around the head to see the whiskers in profile.
The [fox portrait](http://localhost:5200/?portrait) opens paused. Press **Y** to let it move.
In **Tab**, `portrait` moves close to the muzzle and leaves the wind clock as you set it.
At the pond watch a bill dip into its own reflection. Fly close to the ducklings to see their down.
Press **Y** before selecting the geese to hold the leader of the nearest V in sight.
Back away with **S**, then fly towards it with **W**. The distant wings follow the
same pose as the feathers, even seen from the side.

To swim with the [fish](http://localhost:5200/?fish), type `poissons` in **Tab**.
Hold **↑** or **W** to open a passage, then turn to see the fish come back together.
**Swim through** takes a [wide view](http://localhost:5200/?swim=wide) across the basin.
**Follow gold** [follows one striped fish](http://localhost:5200/?swim) as it leaves
with the left group. Switch views during the turn. **Y** pauses the swim and the fish.
Dragging or steering releases the camera. **Esc** also puts the buttons away.
Look up from the bed to see the sky through the ripples. The underwater view
extends across the valley lakes and the mountain pool, even away from the school.

To [terraform Mars](http://localhost:5200/?terraform), press **Tab**, type `terraform`
and press **Enter**. You can also press **Terraform** on Mars or on its map.
From orbit, drag the globe to follow the pale streams from the retreating
caps. Watch the basins fill, the clouds gather and the seeds drift inland.
**Pause** holds the date. Scrub either way or pick **Red**, **Water** or
**Life**. For a closer look choose **Shore**, **Red** and **Play**.
Between 40 and 55% the lake comes up the valley and picks up the reflection
of the cliffs in view. The sand darkens first. Grass and flowers take root
above the wet margin while the exposed stones stay bare.
**Orbit** returns to space at the same date.
Close the controls with **×** to fly elsewhere. Mars keeps its new climate
until you rewind it or reload the page. A normal visit starts dry.
With reduced motion, press **Play** to start the 24 second cycle.

Choose **Red** in the terraforming controls and turn Mars from equator to pole.
Follow the ragged edges of the basins, then pick **Life** to see where water gathers.
Try `dunes` and `desert` in **Tab** to see how the wind breaks up the sand.
Each rocky world has its own basins and scarps. On the giants, cloud belts
change width and bend around storms.


**Flights of light.** Press **7** for a flight through the lights at the lake, 8,192 of them. Pass close and they spiral
away. Stop beside them and a few follow you. Press **8** for the larger flight with 262,144.

</details>

<details>
<summary><b>The eleven phenomena in full</b></summary>

Press **Tab**, type one of the names below and press **Enter**.
The selector jumps straight to another view. **Next** visits them in order.
Drag the time slider either way or press **Play**. **Reframe** starts the
shot again. **Clean view** hides the controls, **Esc** brings them back.
Press **Esc** again to leave the controls and keep flying. On the ring
crossing or at Cinder, drag the view or steer to take over. With reduced motion, press **Play**
to start the shot.

| Visit | What to watch |
| --- | --- |
| [volcano](http://localhost:5200/?volcano) | Lava rises through a sulphur valley on Io. The falling fragments cool while gas collects above the vent. |
| [duststorm](http://localhost:5200/?duststorm) | Follow the dust devils across a dune field on Mars. Wind carries the surface grains. Come back after a few minutes on another world to find the crests shifted. |
| [comet](http://localhost:5200/?comet) | Above the Moon the blue ion tail points away from the Sun and the dust fans out along a curve. |
| [geysers](http://localhost:5200/?geysers) | Watch escaping grains above the ice on Enceladus. On the chart follow the faint outer ring around Saturn, brightest near the moon. |
| [aurora](http://localhost:5200/?aurora) | Over the dark side of Jupiter, look for branching lightning below the moving polar oval. |
| [icefield](http://localhost:5200/?icefield) | Cross Saturn's ring plane twice among tumbling blocks. |
| [impact](http://localhost:5200/?impact) | The meteor hits the Moon four seconds in. Fly down into the new bowl. The cut lasts until you rewind the impact, replay it or reload. |
| [starlings](http://localhost:5200/?starlings) | Follow 262,144 birds banking above the valley and the wings of the nearest birds. |
| [medusae](http://localhost:5200/?medusae) | Dive with 128 glowing jellyfish travelling between two currents beside the school. |
| [loops](http://localhost:5200/?loops) | Follow plasma along 8,192 arches between two patches of the Sun. |
| [shards](http://localhost:5200/?shards) | Watch glowing faults open on Cinder. Its 128 plates tumble into a ring of debris and reassemble. This little world above the Moon is made for the experiment. |

The volcano, storm, jets, aurora, ring ice, solar arches and comet also run
in ordinary flight within sight of their sites. The orbits, speeds and scales
are artistic. The outer ring is a model of the escaping ice. Individual grains
are tracked in the jets and the ring follows the moon independently.
In each of the four final shots every point has one place in the next shape.
The game loads these paths on demand.

Cinder has 65,536 surface samples with 32 splats each. The crust, cut
faces and underside turn about a shared pivot for each plate. The two
loose grains per sample take their own paths. Use `mote.moment(0.16)` to
inspect a fault, `mote.moment(0.3)` to see the exposed rock and
`mote.moment(0.5)` to look through the ring. **Reframe** restores the
guided view after steering.

</details>

<details>
<summary><b>Macro lens, pollen flight and regions</b></summary>

For the macro lens, press **Tab**, type `fourmi`, `scarabée`, `coccinelle` or `luciole` and press **Enter**.
The [wood ants](http://localhost:5200/?ant), [rose chafer](http://localhost:5200/?beetle),
[ladybird](http://localhost:5200/?ladybird) and [firefly](http://localhost:5200/?firefly) live on four shoots
together in the home meadow. Visiting the firefly in daylight sets the clock to dusk. **E** brings back
the day. Changing insect also returns the clock to its previous setting if you left it at dusk.
The lens follows one insect as it walks. The buttons beside its name switch species.
Drag to turn around it, **right-drag** to pan and roll the wheel to zoom. **Eye** centres a compound eye.
Zoom further to inspect individual facets. **Shell** frames the abdomen or wing cases. On the firefly
this button reads **Glow**. Look for the patch of light on the leaf following each flash.
On the chafer and ladybird, follow the uneven groove between the wing cases. Turn to the
side to see the scalloped lower edge and the little overlapping plates at the knees.
The ruler measures distance in the plane of focus. **Body** or a double click restores the
whole animal. **Y** holds the legs and feelers still. **Esc** or a flight key releases the
lens and returns the wheel to flight speed. Pull back first to see the other ants on the trail.

For [Pollen flight](http://localhost:5200/?bloom), type `libellule` in **Tab**, or
choose **Pollen** beside the firefly. At dusk watch the centre lift first, then the petals roll
into four wings. Drag the slider either way, or use **Flower** and **Dragonfly** to send the
grains to either end. **Loop** resumes the round trip, **½×** slows it and the wing beats.
The lens turns, pans and zooms as above. **Y** holds everything still for a photograph.
With the wind stopped the two buttons jump straight to the chosen shape.

For a guided flight, search for a region in **Tab**. Each has several bearings so the closest one to noon can be chosen.
French searches work too, including `forêt`, `savane`, `calotte` and `renard`. To skip the flight use the links below.
The climates and the landforms are invented.

| World | Regions |
| --- | --- |
| Earth | [Canopy](http://localhost:5200/?canopy), [savanna](http://localhost:5200/?savanna), [tundra](http://localhost:5200/?tundra) |
| Mercury and Venus | [Cliffs](http://localhost:5200/?scarps), [volcanic rifts](http://localhost:5200/?lava) |
| Moon | [Basalt basin](http://localhost:5200/?basin) |
| Mars | [Dunes](http://localhost:5200/?dunes), [ice cap](http://localhost:5200/?frost) |
| Io and Europa | [Sulphur](http://localhost:5200/?sulphur), [fractured ice](http://localhost:5200/?crevasse) |
| Titan and Enceladus | [Desert](http://localhost:5200/?desert), [ice ridges](http://localhost:5200/?tiger) |

[Marbles](http://localhost:5200/?scene=marbles) shows 10.5 million splats.

</details>

## Controls

| Key | Does |
| --- | --- |
| Click, then mouse | Look around. Esc lets the mouse go. Dragging the sky works too |
| Drag the globe in orbit | Above 80 km, turn around the local world at a fixed distance. Right drag also works with the mouse captured. Press O for a centred view |
| W A S D or arrows | Move. In space ↑ or W follows the sight line even across a change of planet. Point down to dive or up to climb. Space and C move along the local vertical |
| Hold Home | Level the horizon by hand. Free flight keeps the tilt until the last 16 m above the surface. After a dive from space, stop within 3 m to look along the horizon. Moving the mouse takes over |
| C while walking | Kneel, to look at a pebble |
| F | Walk or fly. You start flying, 1.7 m above the ground |
| = | Open the solar system or return to the view you left |
| Tab then Enter | Open the solar system overview from the viewer or from any globe on the map. Esc from the overview resumes the game |
| Tab | Search worlds, regions or wildlife. Use ↑ ↓ and Enter, or click. A world opens on the map if already there. A region starts a flight and an animal opens a close view. Tab or Esc closes the list |
| On the map | Pick a planet, then a moon on the left. Left and right arrows cycle through destinations. Drag to turn, Space to pause the orbits, H to hide the controls |
| Wheel, ↑ ↓ or W S on the map | Fly closer or pull away. **Fly low** frames the horizon. Keep zooming to enter the viewer on that side of the globe |
| Saturn on the map | Choose **North pole** for the six-sided jet. Select **Rings** or scroll in over a band of ice. Zoom further to see individual blocks. **Fly there** gives you the controls at the rings. Esc pulls back to Saturn |
| Enter or **Fly there** on the map | Continue down from the map's viewpoint, keeping its sunlit side. Walk on rocky worlds and moons, fly above the Sun and giants. Reduced motion skips the flight |
| [ or ] in the viewer | Pick a destination and press Enter to fly from your current position through space. The same menu appears in orbit and away from Earth |
| Esc, drag or move during a flight | Take control here. The **Take over** button does the same |
| Esc on the map | From a moon to its planet, then to the overview and back to the game |
| Shift | Five times faster |
| Wheel | Set the speed near the ground. Climbs and steep dives gain speed with clearance above 3 m. Level flight keeps the wheel speed until about 450 m up. Brake for ice on a pass through Saturn's rings |
| L held, mouse | Turns the sky through the day, moving the Sun and the shadows together. The slider on the panel does the same |
| 1 to 3 | Glacial lake, brook, view of the five falls |
| 4 to 6 | Pine wood, snowstorm, home |
| 7 | Fly through the lights at the lake. Steer, press Esc or press 7 again to take over |
| 8 | Switch between the two sizes of flock. The first large flight downloads 6 MiB |
| 9 | Fly to the moon and land on foot. Press again to skip the journey. Steer or press Esc to take over. With reduced motion you go straight there |
| 0 | A morel and a parasol up close in the grass |
| - | Bracket fungi on a trunk. The key just to the right of 0 |
| Z | Mountain streams below the falls |
| E | Call the flock ahead of you at dusk. Press again to go back to the previous hour |
| Y | Pause or resume the wind, birds, water, snow, lights and either guided flight. Starts paused if you prefer reduced motion |
| Q | Show or hide the meadow and its fireflies |
| T | Lets the day run: 24 hours in 24 minutes |
| O | Go into orbit around the world you are visiting |
| R or 6 | Back to the meadow, even from the moon |
| X | Shadows, on or off |
| N | Slide detail in, or switch it at once |
| K | Pop meter: how much the picture jumps when detail changes, in patches of 4 x 4 pixels and in single ones. Draws everything twice |
| M | Magenta sky, so that a hole in the ground cannot hide |
| G | Close gaps, on or off |
| J | Blend neighbouring splats, on or off |
| B | Draw every splat, needed or not |
| P | Colour by page |
| U | Smoothing over time, on or off: anti-aliasing, and the upscaler when fewer lines are drawn than shown. Off, a plain stretch |
| I | Draw two thirds of the window's lines (1440 of a 4K screen's 2160) and let the upscaler make up the rest, or every pixel again |
| H | Hides or shows the panel. The round button does the same. With it hidden, only whole frames are timed for the governor |
| V | Frame rate in the bottom right corner, on or off |

The switches have buttons on the panel too. Drag **Cloud cover** from clear sky to overcast. The sun and wind have
separate clocks, so you can hold a sunset with the grass still moving. The keys follow their positions on a US keyboard.

By default mote draws every pixel of the window. Use `?height=1440` to draw fewer lines on a taller screen and upscale.
`?room=2.5` gives the ground 2.5 times 1.9 GB (2 unless asked, at most about 2.6 on a card whose buffers stop at 2 GB).
Use `?scene=marbles&splats=20` to make 20 million splats of marbles.

## Levers

<details>
<summary><b>Every constant that shapes the look, from the console</b></summary>

In the browser's console. Without an argument each one tells you its value.

| Lever | Means | Starts at |
| --- | --- | --- |
| `mote.radius(1.1)` | Size of a splat, in distances between splats | 1.1 |
| `mote.spacing(1)` | Pages are thinned until splats are this many pixels apart | 1 |
| `mote.detail(1.5)` | Ground cells may look this many pixels wide before they are split | 1.5 |
| `mote.build(384)` | Families of eight bricks made in one frame, at most | 384 |
| `mote.blend(0.35)` | Least reach of the filter that blends splats, in pixels | 0.35 |
| `mote.widest(96)` | Splats with a larger radius, in pixels, are drawn by the triangle hardware. The macro lens caps this threshold at 20 pixels | 96 |
| `mote.govern(false)` | Lets the governor rest, which otherwise paces the making of ground to the time a frame has left | true |
| `mote.making(6)` | Milliseconds a frame spent making ground, at least, while ground on screen is too coarse. Less: smoother frames while moving, ground that comes later | 6 |
| `mote.room(2)` | Size of the ground store, times 1.9 GB, at most what the card's buffers hold. The page starts again with it | 2 |
| `mote.height(1440)` | Lines drawn inside; the upscaler makes up the rest of the window's. 0 draws every pixel of the window | the window's |
| `mote.upscale(true)` | Smoothing over time and the upscaler. Off: one frame, stretched | true |
| `mote.sharpen(0.5)` | How far the shown picture is sharpened, 0 to 1. 0 is off | 0.5 |
| `mote.history(16)` | Frames the history holds at most. More: smoother at rest, slower to let go | 16 |
| `mote.ages(true)` | Red where the history is young (just uncovered, or let go), green where it is full | false |
| `mote.shownDetail(1)` | While upscaling, how far ground and splats are made for the pixels shown rather than those drawn, 0 to 1. 0 is cheaper and as soft as a stretch | 1 |
| `mote.time(15.5)` | Local hour at the starting longitude on the current world. Setting the time turns the whole sky | 15.5 |
| `mote.cloudDetail(1)` | Samples through the cloud layer, from 0.5 to 1.5 times the usual. Higher values keep finer billows along the horizon in fast flight | 1 |
| `mote.clouds(0.43)` | Cloud cover from 0 to 1. Also sets the amount in the layers you can fly through, including the Sun's wisps. Zero skips the cloud pass | 0.43 |
| `mote.atmosphere(1)` | Strength of the extra layers and the change to low haze, from 0 to 1. Zero keeps Earth's low banks and the original skies | 1 |
| `mote.surfaceDetail(1)` | Dust patches, fine rock colour, sheen and light on all 26 solid worlds, curls on the four cloud decks and granulation on the Sun, from 0 to 1 | 1 |
| `mote.grit(1)` | Small grooves and ridges in the field on the 25 solid worlds beyond Earth, from 0 to 1. Changing this rebuilds that ground at the current location | 1 |
| `mote.go('terraform')` | Visit the experiment above Mars. The first visit plays the thaw once | off |
| `mote.go('shards')` | Visit a phenomenon using any of the eleven names above | off |
| `mote.moment(0.5)` | Pause a phenomenon at a fraction of its duration. Omit the argument to read it | 0 |
| `mote.phenomena(1)` | Strength of the moving particle layer from 0 to 1. The lunar cut remains in the field | 1 |
| `mote.terraform(0.55)` | Pause at a fraction of the thaw, from red dust (0) to grass and flowers (1). Omit the argument to read the date | 0 |
| `mote.streams(1)` | Opacity of airborne melt and seeds on Mars, 0 to 3. At 0 the lakes and plants keep their dates | 1 |
| `mote.growth(1)` | Plant cover on Mars from the map to the beach, 0 to 1.5. At 0 rain and lakes remain | 1 |
| `mote.lakeMirror(1)` | Reflection of visible cliffs in the Martian lakes, 0 to 1. Beyond the picture the water reflects the sky | 1 |
| `mote.grass(1)` | Stems and flowers, from 0 for bare ground to 2 for twice the height | 1 |
| `mote.foliageRange(1)` | How far the meadow, fungi and pines reach, from 0.6 to 1. Lower this to draw fewer distant plants without thinning the patch at your feet | 1 |
| `mote.treeLead(1)` | Prepare roots along the flight path and bring the wood into view sooner, from 0 to 1. Zero restores the old approach | 1 |
| `mote.treeAA(true)` | Sample the wood at four points per screen pixel to steady the edges of branches in flight. Set `false` to use one sample and release the extra colour and depth buffers | true |
| `mote.treeRange(3600)` | Reach of the main canopy in metres before the foliage range and the size of the picture are taken into account, from 1000 to 4000. The tallest silhouettes reach 2.4 times as far | 3600 |
| `mote.farWood(1)` | Strength of the outer silhouettes and the woodland colour on distant hills, from 0 to 1. Set 0 to stop at the main canopy | 1 |
| `mote.canopy(1)` | Contrast of distant crowns, from 0 to 1. Set 0 to see only the individual branches of nearby trees | 1 |
| `mote.mushrooms(1)` | Frequency of small patches and host trees, from 0 for none to 4. Try 0.5 for a sparser wood | 1 |
| `mote.capDetail(1)` | Surface detail on caps, gills, stems and bracket fungi, from 0 to 1. The same colonies stay in place | 1 |
| `mote.faces(1)` | Facial markings, bills and the detail in the eyes of wolves, ducks, geese, hares, deer and fish, from 0 to 1 | 1 |
| `mote.flies(1)` | Number of fireflies over the meadow, from 0 to 4 times the usual | 1 |
| `mote.butterflies(1)` | Frequency of daytime visits to flowers within 15 m, from 0 to 3 times the usual | 1 |
| `mote.wildlife(true)` | Wolves, bears, deer, foxes, hares, their contact shadows and the two red kites | true |
| `mote.wolves(true)` | The five wolves and their shadows when wildlife is on | true |
| `mote.bears(true)` | The family and roaming bears when wildlife is on | true |
| `mote.fur(1)` | Opacity of close fur, whiskers, duck down and insect bristles, from 0 to 1. At 0 only the solid coat is drawn | 1 |
| `mote.insects(true)` | Wood ants, rose chafer, ladybird and firefly on the meadow leaves, including their shadows | true |
| `mote.chitin(1)` | Strength of the close grain, pits and raised edges on the shell, from 0 to 1 | 1 |
| `mote.fish(true)` | Draw the 256 fish in the deep part of the first lake | true |
| `mote.fishDetail(1)` | Pearly scales, lateral markings and fin rays on the school, from 0 to 1 | 1 |
| `mote.caustics(0.32)` | Strength of the moving sunlight on the lake bed and fish, from 0 to 1. Zero leaves the ripples and the view through the surface intact | 0.32 |
| `mote.clarity(1)` | Sight distance under water, including the shallows on Mars, from 0.25 to 4 times the usual distance | 1 |
| `mote.swim(true)` | Swim through the fish following the gold one, or pass false for the wide view. With no argument returns `gold`, `wide` or null | off |
| `mote.pollen(1)` | Brightness of the grains in Pollen flight, from 0 to 3. Zero skips the draw | 1 |
| `mote.bloom(0.5)` | Set the flight between flower (0) and dragonfly (1). Give -1 to resume the loop, omit the argument to read the current position | loop |
| `mote.firefly(1)` | Light from the firefly on the leaf, from 0 to 3. It pulses after sunset and goes out by day | 1 |
| `mote.biomes(1)` | Strength of regional colours, plant growth and animal habitats from 0 to 1. Dunes, scarps and other relief in the stored field stay in place | 1 |
| `mote.ducks(true)` | The family at the glacial lake, their reflections and wakes | true |
| `mote.stars(1)` | Light from stars and the band across the sky, from 0 to 5 | 1 |
| `mote.moon(1)` | Brightness of the moon and its reflection, from 0 to 5. At zero you can still go there | 1 |
| `mote.moonRadius(2)` | Angular radius in degrees from the meadow, from 0.1 to 8. This sets the distance to the moon | 2 |
| `mote.earth(1)` | Brightness of the home planet from the moon, from 0 to 5 | 1 |
| `mote.ocean(0.58)` | Sea level on the distant globe, from 0 for land to 1 for ocean. Leaves the valley alone | 0.58 |
| `mote.craters(1)` | Impact density on cratered worlds, from 0 to 2. A change there lands you again to rebuild the ground | 1 |
| `mote.craterContrast(1)` | Crater floor and rim markings and the shading of distant walls, from 0 to 1. At zero the ground keeps its relief and real shadows | 1 |
| `mote.orbit('europa')` | Select `sun`, any planet or a moon by its English name in lower case | off |
| `mote.orbits(1)` | Rate of travel and spin on the map, from 0 to 20. Reduced motion starts paused and skips approaches | 1 |
| `mote.epoch(2240)` | The map's clock, in its own seconds: where every planet and moon stands on its path, and so which side of a moon is lit and what hangs in its sky on landing. Without a number: the clock now | 0 |
| `mote.flyTo('io')` | Fly straight from the current view to any body on the map | off |
| `mote.haste(0.5)` | Pace of a guided flight and of its descent, as a share of the pilot's own. Less: a slower flight, and ground that has longer to arrive | 1 |
| `mote.destination()` | Destination during a guided flight, otherwise null | null |
| `mote.eruptions(1)` | Strength of the Sun's plasma arches, jets and rising wisps, from 0 to 4. In the viewer, Y stops their motion | 1 |
| `mote.ice(1)` | How much of Saturn's ring dust resolves into blocks of ice, from 0 to 1 | 1 |
| `mote.hexagon(1)` | Strength of the northern jet, cyclone and blue cloud banks on Saturn, from 0 to 1 | 1 |
| `mote.world()` | Current surface or map destination, or `solar` for the whole system | earth |
| `mote.lunar()` | Whether the ground belongs to the moon | false |
| `mote.transfer()` | Whether the guided flight to the moon is running | false |
| `mote.glassy(0.08)` | Metres of lake in one row of pixels beyond which its waves flatten, from 0 to 10. More: ripples further out, and a far shore mirrored in bars. Zero: a flat mirror | 0.08 |
| `mote.softness(0.62)` | Width of the filter on the lights and their reflection in screen pixels, from 0 to 2. Zero turns it off | 0.62 |
| `mote.wind(0)` | Set the wind clock in seconds and pause it. Y lets it run again | 0 |
| `mote.go('lake')` | Fly from the shore. Also accepts the animal and region links above by name, `river`, `falls`, `grove`, `snow`, `mushrooms`, `bark`, `torrents`, `pass`, `solar` and any planet, moon or the Sun | home |
| `mote.dive(true)` | Start the guided flight, or give back control with false | false |
| `await mote.shoal(true)` | Load and switch to 262,144 lights. False returns to 8,192 | false |
| `mote.wake(1)` | Strength of the passage through plants, fireflies, water and the flock, from 0 to 2 | 1 |
| `mote.water(false)` | Hide the lakes, current and falls. The channel stays in the ground | true |
| `mote.cascade(1)` | Opacity of the falls, spray and mist, from 0 to 2 | 1 |
| `mote.woods(1)` | Density of conifers and ferns, from 0 to 2 | 1 |
| `mote.flowers(1)` | Density of flowers on the meadow, from 0 to 4 | 1 |
| `mote.snow(1)` | Strength of high mountain flurries, from 0 to 2 | 1 |
| `mote.snowReach(768)` | How far blowing snow and its mist reach from the nearest rock, in metres (128 to 6400). They fade after the first third of that distance | 768 |
| `mote.birdDetail(1)` | Distance at which a flying goose resolves into individual feathers, from 0.5 to 2 times the usual range | 1 |
| `mote.migration(false)` | Hide the three flights of geese, including their close plumage | true |
| `mote.flock(true)` | Place the flock ahead of you and start its loop. False clears it | on after landing |
| `mote.sun(-0.52, 0.66, -0.54)` | Aim the Sun from the current world. The sky turns with it and the clock keeps its new latitude | |
| `mote.haze(1)` | Dust in the air, times what is usual. 0 is the clearest air there is | 1 |
| `mote.bounce(1)` | Light thrown back by the ground, times what is true | 1 |
| `mote.exposure(1)` | Brightness, on top of what the eye gets used to | 1 |
| `mote.dark(0.36)` | Share of light kept at night after the eye adapts, from 0 to 1. Affects coats, boughs, bracket fungi, insects and their leaves | 0.36 |
| `mote.pale(0.6)` | Share of coat colour lost at night, from 0 for full colour to 1 for grey under the blue sky | 0.6 |
| `mote.skyline(false)` | Lets every place see the whole sky, to see what the skyline does | true |
| `mote.splats(20)` | Marbles only: builds the scene again with this many million splats | 10.5 |

</details>

## Wind and light

<details>
<summary><b>How the meadow, the wood, the water and the lights are made</b></summary>

For a still picture, call `mote.wind(0)`, `mote.flock(true)` and `mote.time(20.4)` at the start. Then `mote.wind(6)`
gives the whale and `mote.wind(19)` the butterfly. The flight lasts 26 seconds and repeats. It belongs to one place.
You can fly through it or leave it behind. To call it elsewhere, turn towards open ground and press E by day.

`src/shaders/meadow.wgsl` takes the first chunk of each nearby metre brick. Every clump keeps the same seed across
changes of detail. Three long blades can reach 66 m. Flowers and ferns have their own reach of 56 to 64 m,
so a stand of flowers keeps its stems when the shorter grass thins out. Separate lists supply the closer
blades, petals and shadows. The blades show a central fold and veins close up. Fungi grow into view from
40 to 48 m, depending on size, and reach full height at half that distance. Brackets on bark reach 24 m.
From the air, the main canopy reaches up to 3.6 km by default. The tallest silhouettes on the next
hills reach up to 8.64 km. Both distances shorten on a small screen. Each crown is one filtered
splat that rounds out as you look down. The main canopy samples 32 m patches and the outer trees
use 128 m patches. Both follow the same soil, snow and water as nearby trees. Between about 550 and 320 m
the canopy fades into individual branches on 8 m patches. The tallest detailed pines reach 620 m.
On a small screen the change happens closer to the eye so the canopy still covers the wood while
the finer ground arrives on descent.
Each trunk keeps its full height. Its crown gains contrast against the hillside as you fly closer.
When a group of trees fits into a few pixels, its colour stays on the ground splats. The wood follows
the same clearings, damp slopes and snow line as the crowns. Smaller gaps average out with distance.
The last traces fade between 18 and 45 km. Haze and cloud cover the crowns and hillside together.
At the three scales that carry the wood, the eye can pass an entire patch between
predictions when you hold **Shift**. Include the closest point on that path when
choosing the ground. A new patch keeps the speed at which it arrived, so its
crowns appear sooner on a fast pass and keep their contrast when you brake.
The skyline can delay new roots behind a ridge. When the skyline would drop an
existing patch, keep it while the crowns can reach the frame and the projected
size still calls for trees.

Each of four points in a screen pixel keeps its nearest spray. As branches fade,
they release the points in the opposite order to the distant crowns. The wood
blends once over the finished view, leaving the water visible through the needles.
The lake uses the same crown shapes in its own reflection. The extra colour and depth
take 32 bytes per screen pixel, about 253 MiB at 3840 × 2160, while the wood is active.
At the three scales that carry roots, the ground is prepared ahead of the eye even at a shallow angle.
Rocks keep finer silhouettes there too. Moving splats use
the ground's depth and are drawn at screen size after smoothing, so the history never keeps a wing or a blade.
`src/shaders/clouds.wgsl` follows a ray through a shell 3.1 to 5.9 km above the sea.
Once the ground splats have landed, each cloud texel knows the nearest and furthest
rock it covers. Keep the light and opacity up to each of those distances, and the
whole bank for the open sky. At each ground pixel, interpolate to its own distance
before blending neighbouring rays. A ridge can hide the back of a bank while
wisps in front still cross its face.
Neighbouring rays sample the same shells around the eye. At the usual setting the
intervals start at about 29 m and double over the first 12 km. The nearest
samples still filter about 12 m of vapour along each ray. This keeps the
wisps just above the horizon steady when flying at them with **Shift**.
The large fronts are read every 2 km and interpolated between those points.
Each step still samples the small tufts, filtered across the ray and along its length.
From orbit, a single splat can span the whole depth of the bank. As the cloud pixel grows that
wide, the bank draws in front of the ground. Keep the samples of the bank steady while shifting
the ground for anti-aliasing. On a sideways flight the upscaler follows the bank's own depth,
weighted by its opacity. Mip levels of the vapour volume average out small billows.

The upper wisps over Earth and the layers over Venus, Mars, the four giants,
Titan, Triton and the Sun use the same pass. `layers.wgsl` follows a curved shell
about each world's own centre and radius. Look up from below or fly through the
bank and look back. At the top its last interval shrinks to zero. The other
21 worlds go straight from rock or ice to stars.

At ground level `grains.wgsl` reads colour and slope in local metres. Away from
Earth, each 128 m cell has its own weights for the colour of the dust and
the way the finer grains bend. They stay with the rock when the eye crosses
a 1024 m boundary. The same rule breaks up mineral plates and ice seams.
On the 25 solid worlds away from Earth the last four scales of
`landforms.wgsl` also cut into the field the feet and shadows use. Earth's
valley keeps its own stones. Press **Y** to pause the wind and use
`mote.surfaceDetail(0)` and `mote.surfaceDetail(1)` to compare at rest.

Boletes, chanterelles and fly agarics grow only in the wood. Each metre patch needs
a trunk within 5 m of its centre and at least three trees in all within 10 m. Turn the
trees off with `mote.woods(0)` and these species disappear. Parasols, morels and little
buttons can grow in open grass. At the usual density, one metre patch in twenty can
carry fungi. Only a few mature trees bear bracket fungi.
Look under the caps for rings and folds. The striped shelves of bracket fungi follow the lean and movement
of the trunk in `pine.wgsl`. Bark wraps around the taper of the trunk. Height along the tree
and distance around it set the size of the cracks and flakes in metres.

The view from the shore, the water levels and the waterfall in `src/world/valley.ts` come from surveying the
stored field. The brook follows 26 stations down to the lake. `creek.wgsl` gives the same centre line to the
ground, the trees and the water. Grass, flowers, ferns and trees check their roots against the water level
and width here, even when the water is hidden. Rocks cut out the shore. Reflections
of mountains use the part of the picture in view and fade to sky at its edge. The nearest lake also draws
the trees and lights mirrored in its own plane. You can fly through water and branches. Only rock stops you.

Pools at the same level share a single outline. The water tests the rock on the ray that drew it and fades
into the haze from 22 to 40 km. At the falls, `cascade.wgsl` stretches each drop along its path as it speeds
up. A survey of the slope every 8 m sets the height where spray rises under each jet. Wind carries the mist away.
The six jets of the main fall have four smaller falls for company. Eleven runs in `src/world/streams.ts`
follow surveyed slopes. Their courses stay fixed. The same widths and falling levels cut channels in the
rock, keep roots clear and guide the moving water. Press **Y** to stop the spray and current.

The moon has a radius of 1,737.1 km. We brought it closer so you can pick out craters from the lake.
The trip takes about 14 seconds, plus a short climb around the limb if the moon is below the horizon.
In free flight, too, the engine changes origins in space. The distant body
is a simplified globe. Its large craters share their centres, floors and rims with the cuts
in `regolith.wgsl`. On airless cratered worlds the terrain keeps its own light and
shadows all the way up to the orbital view. Small impacts can straddle the boundaries
of the cells that seed them. Patches of open plain alternate with
older basins and clusters of smaller impacts in the same field that stops your feet.
The Sun stays in place on the way there. Press **1** to return to the shore or **6** for home
and restore the hour you left.

The map compresses distances and speeds up the orbits. Each globe takes one splat. As you approach,
the camera changes from a parallel projection to perspective, lifts its gaze to the horizon and
slows the clock. The map pauses the ground passes until you leave it. The viewer holds the last
positions and spins still for flight. Each body takes its light from the line joining its centre
to the Sun. This also sets the bright side of a moon and the glint on Earth's ocean.
On the map, watch a crater cross the blue ice of Tethys. The ice, cracks and crater
turn together. Press Space to pause, then drag to see the same patch from another angle.
Press Enter to follow it down and O to return to orbit. Moving the Sun with L and the
mouse changes the shadows without moving the ice.
Above the air the eye adapts to space, so crossing the night side leaves sunlit objects bright.
Press **T** to run the clock again. A manual change of hour releases the pilot.
The giants and Sun are smaller,
and the smallest moons larger, so the same ground store works on all 31 bodies.
The origin changes as you cross from one body to another. At the end of a flight the walker
measures the last metres on the stored field, and walks the eye down the last quarter of a metre
at the pace it came in. On the four rocky planets and the 22 moons
you can walk. On the four giants and the Sun the viewer resumes flying 1.7 m above a
modelled cloud surface or photosphere. These layers are artistic interpretations.

`photosphere.wgsl` places sunspots, bright granules and loops of plasma in the same frame
on the map and in flight. Under the rings of Saturn, look along the horizon for the gap in
the rings. On Jupiter look up into the storm. Uranus has a moving curtain of light and
Neptune has streaks of high cloud. Mercury has patches of pale ejecta, Venus has glowing
cracks in its basalt and Mars has ripples on the sand flats.

| Planet | Moons on the map |
|---|---|
| Earth | Moon |
| Mars | Phobos, Deimos |
| Jupiter | Io, Europa, Ganymede, Callisto |
| Saturn | Mimas, Enceladus, Tethys, Dione, Rhea, Titan, Iapetus |
| Uranus | Miranda, Ariel, Umbriel, Titania, Oberon |
| Neptune | Proteus, Triton, Nereid |

The home planet has its own continents and island chains. `blue.wgsl` samples the noise volume on
the sphere to shape the coasts. The land stays fixed while clouds drift across it. This distant view
has its own sea level. The valley you fly through keeps its local terrain, streams and lakes.

`swarm.wgsl` moves the points once per frame on the card. The swept path of the eye gives each nearby point
a kick, even if the eye has crossed the animal in one frame. A damped spring pulls it towards its place on
the moving animal. Grass and fireflies remember 1.2 seconds of steps. A jump to another stop clears the trail.

The three shapes in `src/world/flight.bin` are stored data: each of
8,192 lights has one place on each animal. The browser reads 192 KiB of positions and colours.
The optional `src/world/shoal.bin` pairs 262,144 lights across each whole animal. Both files store 16 bits per
axis, a step of 0.70 mm on the 46 m whale. A filter spreads each light across nearby pixels so it stays visible
as it crosses between pixel centres. The browser animates both flights in WGSL.
These files and the ones below are data.

`src/world/pollen.bin` (512 KiB) holds the pollen.
A first match gives each of 32,768 grains a unique destination on the dragonfly.
To halve the number drawn, split the grains into two equal sets and match neighbours
across the split in each shape separately. The two sets of pairs make even cycles.
Keep alternate grains along each cycle and both shapes keep one grain from every pair.
Repeat down to 2,048 grains. The viewer fetches the paths on approach, fades in each
new half with the zoom and draws two concentric Gaussian profiles per grain.

`src/world/school.csv` holds the school of fish.
Each line holds two positions in millimetres relative to the school: a
single group of 256 is matched to two groups of 128. Row zero has a high route inside the left group.
The eye's distance opens and closes the passage. Colour, size and fin beats belong to
the fish's row. The same row steers the camera when following the gold fish.
Ripples focus a little sunlight onto the bed and scales. The light fades with
the depth below the surface and falls away as the sun sets. Look up from
underwater to see the rippled sky and the soft reflection of the lake around it.

For Mars, `node scripts/basins.mjs` looks straight down from 48 positions and
marches through the stored field. That survey became `src/world/thaw.bin` (2.125 MiB).
Two matches connect 8,192 points on the caps to lakes and then to soil.
The length of each trip contributes to its arrival date. A weighted average
around each destination gives the local date of flooding or growth. The four
channels hold bed height, final lake level and the two dates. The browser
loads the file and builds the stream shader on first use.

This is an artistic climate model. Each basin has its own water level.
Orbit uses the survey. Close to the ground, the water meets the visible rock
and the stems grow on the dry splats. The collision field stays solid beneath
the water. A visitor can walk on the bottom.

</details>

## Film the tour

<details>
<summary><b>The two films the game can record of itself</b></summary>

[Le premier lac](docs/trailer.md) is a one-minute French shooting script with timed narration.
Run `npm run trailer -- --script` for the text and SRT alone. Run `npm run trailer` to record
the game at 1080p and export an MP4 at 30 frames a second. Each run gets a new directory under
`scratch/`. The film has instrumental music and optional French subtitles. The voice is yours to record.
The music is not in the repository. This film and the next read a track of your own at
`assets/media/le-premier-lac.m4a`. Without it only the silent cut of the next film is made.

Recording uses the same desktop Chrome and GPU as the checks, Git with revision `30d4bf3` available,
tar and FFmpeg with libass and libx264. Install Lato and IBM Plex Mono to match the titles.
The first flight and three stills come from a temporary copy of that revision. The lake, falls
and wood use the same camera and sun at 15:30 in both builds. Allow about 2 GB for the frames and
film. Use `npm run trailer -- --height 720` for smaller frames. After editing the script or
`scripts/trailer/titles.ass`, run
`npm run trailer -- --frames scratch/premier-lac-XXXXXX/frames` using the previous run's
directory to export again without opening Chrome.

`npm run bench -- explore` films a tour in order of size, with no title or caption. Its 41 takes
(`scripts/trailer/takes.ts`) start on five micrometres of a ladybird's eye, pass the flower and the
animals, and end on the map of all the worlds. Each holds keys, turns the gaze, rolls the lens wheel
or drags round the subject at the pace of the screen. A kite, a goose and the fox's face outrun the
eye, so those three takes ask for the same stop again in every frame. Each frame carries the reading
of the corner counter, and of the lens ruler where there is one. The film runs for 171 s at 1080p and
60 frames a second, in `scratch/exploration/`, with and without the music. Like every bench it waits
for an idle card. A new browser opens every six takes, since an old one loses frames on the way back.
Add `edit` to cut the takes again without flying, the names of takes (`ant fish`) to fly only those,
or `bare` to leave the ruler out.

`npm run bench -- explore dive` films the other way, with no cut on the way down
(`scripts/trailer/dive.ts`): standing on the Sun with the Earth a speck low over its horizon, the
flight to Earth while the limb sinks out of the picture, down to the valley, then a
leaf, the beetle on it and the facets of its eye under a ruler of 20 µm. The game's Sun is 1.26
times as wide as its Earth, so the film never shows it whole: only nearness makes it large. The
same take then draws back from the leaf and goes round the valley (`scripts/trailer/tour.ts`):
over the flowers, past the hares, the fox, the deer and the brook, low over the lake and up through
a gap in the clouds until the Earth is a globe. The lens keeps its angles to the beetle, which
walks, so on the way out the film holds the gaze one way in the valley and the leaf stands still
while the beetle walks on. Two more takes go on from that globe, each one move, and set
the small against the large as the first does (`scripts/trailer/voyage.ts`). The pilot flies to the
Moon; the visitor kneels (key C), looks at the pebbles through a drawn-in lens and lifts the gaze to
the Earth, and the pilot flies on to the ice cap of Mars, where the eye glides over the dunes. The
map of the system comes once: a hand turns it, goes to Saturn, then to Enceladus, and lands there
with the map's own button; from kneeling height on the ice the eye takes off and climbs with Space
held, looking down until the pebbles are a plain, and round to Saturn, wherever the landing left it
in the sky. The take sets the wheel in every frame so that the climb ends at the same height on any
ground, about 5.5 km. From there the film flies home (`scripts/trailer/transfer.ts`): the picture
goes over once about one line, at under 8 degrees a second, to the pose it will have over the
valley, while the eye comes in along a line that goes round the Earth to stand over it. The pilot
brings the eye down into an afternoon an hour and a half before sunset, and the day runs on until
the Sun is down behind the ridge, the clouds are pink and the lights come out over the meadow. The
map lays the worlds out by its own clock, and the game turns them all about the Earth on the way
home until its Sun is the one it kept; the take opens the map at a time of that clock (`EPOCH`)
that leaves nothing to turn. No menu is laid over the picture: the owner found
the Tab menu old in it (`scripts/trailer/menu.ts` still lays one over a take that asks). The
flight is the game's (key O, then the pilot's button), and so are the wheel and the drags through
the lens. The pilot rests twice on its way, 2.1 radii up and 18 km up, and a film shows both as a
stop. So the film keeps the pilot's path and sets its pace frame by frame with `mote.haste`: the
height falls by a steady share each second, slowest at 18 km where the descent takes over. On the
two ways to the Earth the pilot is asked only from straight over the valley: its own way swings
round the world ahead and rolls the picture half a turn, up to 44 degrees a second, so the film
flies those crossings itself, as a hand could in free flight, and stays under some 10. The one
move no hand can make is the metre from standing height into the lens, which the game does by a
jump and the film glides over. The eye's wake is off (`mote.wake(0)`) and the flock stays where it
flew, since the lens would set every bird down again at once. Both films pack their own frames as
H.264 at a fixed 120 Mbit/s, which the browser does without a frame waiting, and `ffmpeg` cuts
them. The take says how much the pace changed from one frame to the next and whether the eye ever
stood still. It runs for 7 min 8 s, as `mote-gs-dive.mp4`. While a take is flown the game reads the
film's clock, a sixtieth of a second a frame, and a screen that owes pictures holds the game: so a
busy processor costs time and no frame, and the film steps evenly. The counter in the corner still
counts the beats of the real screen. Add the names of takes (`sun-to-facet`, `moon-and-mars`,
`saturn-and-home`, or `sunset-trial` for the last half minute alone) to fly those alone, `edit` to
cut the film from the takes on disk (`FILM_THREADS=3` keeps the cut to three cores), and
`rehearse` to walk the tour in steps and read the least room under the eye.
The tour's climb goes through a gap in the clouds as the wind has them when the take gets there:
change what comes before it and look for the gap again.

</details>

## Check it

`npm run check` compares the picture with exact answers on the real card, and `npm run bench` times it.

<details>
<summary><b>All the checks and benches</b></summary>

- `npm run check` type-checks, compiles every shader in real Chrome on the real card, and compares the picture with exact
  spheres and with rays marched through the same ground, pixel by pixel. It also turns round, falls, flies low at
  full speed, runs out of room, and starts the page itself, which must say nothing in the console. `npm run check -- flight`
  runs only the checks with that word in their name. A check that fails on a picture saves it in `scratch/`: the splats,
  the exact picture, and where they differ. Allow about 12 minutes. One extra check flies into rock from 24 directions
  and speeds. Run it on its own with `npm run check -- "fast flight into the rock"`.
- `npm run check -- living` compares the meadow at rest and in wind, checks cloud shadows, stars and fireflies, and
  tests the flock at two resolutions and behind solid rock. It checks the eight stops, both reflections looking
  down, footsteps and the return of the lights to their partners after a pass through the flock. It also compares
  the lunar ground with and without impacts and checks the ocean from the moon.
  `npm run check -- "Living crater"` follows sunlit floors on the Moon, Mercury and
  Tethys, compares the same ground from 160 to 17 km and checks for rows of impacts.
  Run `npm run check -- "Living fox"` for a circuit over the stones, the overlap of the neck
  and shoulders, and pictures at rest with and without fur.
  `npm run check -- "Living wolves"` checks the staggered calls, the five coats at rest,
  the spacing of the pack and all twenty paw prints through a circuit.
  `npm run check -- "Living bears|Living pines keep"` follows the twelve paws through
  a whole circuit, compares the coats at rest and checks the heights of the same pines
  over a 300 m approach in ten metre steps.
  `npm run check -- "Living coats|Living geese"` compares the hare, deer and duckling views
  with and without fine hairs, follows a flight of geese out to 65 metres
  and measures the outline of the leader from the side and above.
  `npm run check -- "Living lake stays wet"` crosses the surface in 5 mm steps,
  checks the view in three parts of the valley and looks up at the refracted sky.
  `npm run check -- "Living dusk"` follows the same pixels at noon, dawn, dusk and midnight
  on the grass, two beetles and their leaves, the fish, the falls and the foam on the streams.
  It also checks both night levers on the fox.
  `npm run check -- "Living insects|Living eye|Living wing cases|Living firefly"` follows the
  compound eyes, compares the close portrait with all the ground drawn, traces the groove
  between the ladybird's wing cases and checks the pool of light below the firefly.
  `npm run check -- "Living Mars"` checks both flights of particles, the lakes,
  the growth of the meadow above the waterline and a rewind to the dry globe.
  `npm run check -- "Living regions"` samples 4,096 directions on each of seven
  rocky worlds. It checks that basins vary along all three axes and that none
  of the maps has gone flat.
  `npm run check -- "Living globe textures"` turns all 31 globes with a fixed camera,
  then follows the surface with the eye and the light. On the four giants it checks
  that the belts and storms return after a full turn with the ring plane held still.
  `npm run check -- "Living fish"` counts fish pixels in the middle and on both sides
  in each direction and checks that the gold companion stays visible in the turn.
  `npm run check -- "Living pollen"` checks the shapes at both ends, a frame in flight,
  a wing beat and the return to the same flower with the wind stopped.
  The page check flies to the moon, returns to one point in space with each world as its
  origin and compares both discs. It also checks the light against the Sun's position.
- `npm run bench` times the passes. The 4K views include stops 1 to 5 and both sizes of the whale, with the wind running.
  It refuses when the card is busy with something else.
- `npm run bench -- viewer terraform` measures dry Mars, both waves in motion,
  the living globe and the beach before and after the meadow grows.
- `npm run check -- Phenomena` starts facing empty space behind Cinder and
  checks that the loading screen finishes without waiting for ground. It
  compares the eleven moving layers with the canvas under them, then walks
  to the floor of the crater before and after the strike and after a rewind.
  It checks the height of the dune on two visits, the first drag across
  Saturn's rings and the corners of the picture as the lunar field changes.
  At Cinder it looks for clear sky inside the ring and compares the
  reassembled world with the original picture.
- `npm run bench -- viewer phenomena` measures all eleven shots in motion.
- `npm run bench -- viewer` opens the Linux X11 game window after checking that the card is free.
  Keep the window visible. It measures the intervals between animation callbacks at the fox, through
  a turn, moving forwards, in the grove, by the lake, beside the bear family and with the wolf pack. It reports the median, 95th percentile and
  longest gap. This includes delays that the GPU pass timers miss. The window closes after the run.
  Use `npm run bench -- viewer macro` to follow the eye of each walking insect, orbit the
  ladybird's head and zoom all the way in to its facets.
  `npm run bench -- viewer fish` watches the school, its two groups, the passage
  between them and the reunion, then takes a second swim with the marked fish.
  `npm run bench -- viewer pollen` watches the flower, the transformation, the hovering
  dragonfly, a turn around it and a close view of the grains.
- `npm run bench -- mushrooms` compares the meadow close up, the trunk and a low flight through the grass.
  Each view runs at native 4K with and without fungi, then with fungi at 1440 lines shown at 4K.
- `npm run bench -- canopy` does the same for the distant crowns from the pine wood and at 550, 1200 and 2300 m above it.
- `npm run bench -- clouds` flies towards the horizon from 5300 m above sea level, advancing 180 m per frame at native 4K and at 1440 lines shown at 4K.
- `node scripts/shot.ts scratch/out.png "?scene=marbles" "window.mote.camera.look([0,2,-9],[0,2,0])"` takes a picture.

</details>

## How it fits together

[AGENTS.md](AGENTS.md) is the map of the code and its rules: the order of the passes, how a brick is made, how light and
the upscaler work, and the mistakes that were made once and must not be made again.

## Licence

MIT: see [LICENSE](LICENSE). The upscaler (`src/gpu/upscaler.ts`, `src/shaders/upscale.wgsl`, `src/shaders/sharpen.wgsl`)
is derived from [@pmndrs/upscaler](https://github.com/pmndrs/upscaler) and AMD FidelityFX Super Resolution, both MIT; their
notices are in [src/gpu/LICENSE-pmndrs-upscaler.txt](src/gpu/LICENSE-pmndrs-upscaler.txt).

Ideas borrowed, with thanks: thinning pages of splats to the density of pixels (Dreams, Media Molecule, 2015), sliding
between a parent and its children (Hierarchical 3D Gaussians, 2024), and nearest-wins 64-bit writes (Nanite).
