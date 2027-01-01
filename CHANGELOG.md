# Changes

One number for the whole engine: packages, kit, `orc`, starters and guide. Below 1.0.0 the middle number goes up when something **breaks**, and the last one for everything else.

For agents who bring a game to a newer version: `orc upgrade` in the game's folder shows the parts of this file that the game has not seen. Under **Breaks** stands for each point what it was, what it is now, and what to change in `game/`. Do these one after the other, the oldest version first, and run `orc check` after each.

For those who change the engine: whoever changes something that a game notices writes it under "Unreleased", in the same commit. The parts are **Breaks**, **New** and **Mended**, one line for each thing.

## Unreleased

### New

- `.telemetry([..])` in `about` gives the page a panel, by its button or F2: how long pictures, steps and the graphics card take, how sharp the picture is, and the game's own numbers as `kit.Gauge`. F8 marks a moment, a list starts the game in one of its scenes, and "Save recording" keeps it all, with a play that does the same again (`engine/cli/CONTRACT.md`, "Telemetry").
- `.drive([RESTART])` in `about` is for games that are driven: on a phone the left thumb steers and two pedals lie under the right one, with all values between none and full in `point_x` and `point_y`. Up to six actions get a small key beside them.
- `?stats` and `window.orcStats()` also tell how large the picture is drawn before it is spread over the screen (`sharp`).
- `.Asphalt` and `.Turf` for what a thing is made of: small stones in tar with the patches of many summers, and mown grass that shows no pattern from far away. A model says it by the names of its materials (`asphalt`, `tarmac`, `turf`, `lawn`).
- `p.blur = .Some(kit.Blur { way: velocity.times(0.01), keeps: [(car, 3.5)] })` draws out what rushes past the eye, as a camera's picture does, while up to four things that go along stay sharp.

### Mended

- Dark words lose the shadow that lifts pale ones off a bright picture, so they stay sharp on a pale box. In a driven game on a phone the Controls button lies at the upper edge and no longer covers the middle below.
- A game with much to load no longer draws its first minutes coarser than the computer can: pictures that wait behind models and shaders in the first three seconds aren't taken for a slow graphics card any more. One on which most pictures come late is still helped at once.

## 0.9.0 (2026-12-31)

### Breaks

- A model with pictures that has a second set of picture places (`TEXCOORD_1`) stood still in the wind, also with `sway` on its thing. Now that set says how it moves, as `TEXCOORD_0` does for a model without pictures. If yours holds something else, a second layout for example, leave `sway` out of the thing in `game/`. Things without `sway` and figures stay as they were.

### New

- `orc make` grows trees out of numbers. `models/oak.blood` is one function, `pub fn oak() -> carve.Tree { carve.Tree { seed: 7, high: 13.0, wide: 16.0 } }`, and `orc make oak` writes the tree with roots, bark and leaves, one leaf that falls, and a patch of them for the ground. Another kind of tree is other numbers and other pictures (`engine/docs/models.md`, "A tree").
- Trees have a year: `season` on a thing goes from 0, midwinter, over 0.25, buds, and 0.5, summer, to 0.8, the height of autumn. Leaves turn and come loose one by one. `p.leaves_fall` lets them drift down with the wind to the game's own ground, more of them in a gust, and `p.leaves_lie` lets a carpet grow (`engine/kit/README.md`, "Trees and seasons"). `rich` in `kit.Shed` lets a tree that stands alone shed more. The same play gives the same leaves. A thing that says nothing of it has summer and is the same as before, to the byte.
- A model may bring coarser forms of itself for far away: nodes called `form_0`, `form_28` and so on, from so many metres on. They share their pictures, and the kit shows the right one.
- Models with pictures sway in the wind, too, if they say in `TEXCOORD_1` what a model without pictures says in `TEXCOORD_0`.
- `p.shadow_reach` holds how far the sharpest shadows reach, for a game in which one walks through a wood or a town.
- `kit.heap` lets boxes fall, tip, slide, bump into each other, stack and come to rest, the same on every run: crates, bricks, a bridge that gives way. Several boxes can move as one body and break apart later. `h.hits` tells what struck what, for sound and dust (`engine/kit/README.md`, "Things that fall and stack").
- `orc move` takes a `.glb` without a skeleton, too: `points` in the lines, as in `orc make`, say where its joints go, and orc gives the skin its weights. It draws the model over a grid in metres to read the points from, and turns, scales and grounds it when `fn still` says so. See "A still file" in the models guide. Files with a skeleton come out as before, byte for byte.
- `p.painted_light = true` lights matt things as a painter does, with a warm side, a cool side and a soft edge. It saves the graphics card work in scenes full of grass, trees and animals, and gives up gloss, fine relief and the darkest corners for it. Lamps keep their colour and shadows on painted things, but not their gleam on the ground. Off unless a game asks (`engine/kit/README.md`, "Painted light").
- `Picture.bar_at` places a bar over a point in the world and keeps it clear of names and other bars.

### Mended

- The page that says why a game can't start gives the advice that helps on that device. An iPhone or iPad is told to update to version 26, where it was sent to Chrome, which draws with the same engine there; a phone is no longer told to update a graphics driver. A game that is already online gets it with the next `orc publish`.
- A sound with `ring` above what a headset can carry no longer starts its filter out of range there.
- `orc model` and `orc move` no longer say that skin folds over where it doesn't: that came for figures whose skin lies turned in the file, as many programs write it, and a real fold could be missed there.

## 0.8.0 (2026-12-31)

### New

- `kit.Panel3d` draws buttons on a sign and lets a player aim at them or move focus with keys.
- A painted sky in one line: `.sky("evening.jpg")` in `about` shows a picture that the game brings, and `p.haze` fades into its colours at the horizon. `p.painted` turns, exchanges, brightens or fades it. It doesn't change with `p.daylight` (`engine/kit/README.md`, "A painted sky"). A game without one looks the same, point for point.
- `kit.HingeDoor` swings away from the visitor, takes a key or a kick and keeps the collision box on its hinge.

### Mended

- Every game has less to download: its program no longer carries a decoder for WebP that nothing could use. The arena's is about 750 KB packed instead of 970. Models hold PNG and JPEG as before, with the same pictures to the byte, and one with WebP pictures is refused with the same words. A PNG inside a model takes about 7% longer to unpack and up to 9 MB more memory for a moment. `orc upgrade` brings it; nothing to change in `game/`.
- A picture no longer asks the memory for a list for each thing in it. With 61 things it was about 184 requests a picture and is now 118, and with 600 boxes 147. The pictures stay the same. Nothing to change in `game/`.

## 0.7.0 (2026-12-31)

### New

- Games on phones and after a crash: two fingers no longer zoom the page over buttons and panels, and words at the edges, stick, keys and buttons keep clear of a notch and the home bar, with the picture going on behind them. A game that aims (`.mouse(.Point)` or `.touch()`) has its whole picture clear of them instead, so its own buttons stay where a finger finds them. After a lost graphics card or a crash a published game begins again by itself, from its save if it has one, twice in a row at most; `orc open` still stops at once and says why. A page whose files are gone because the game was uploaded anew loads itself again, once for each upload. Nothing to change in `game/`; `orc publish` once more brings it to a game that is online.
- When a game asks for a sound, the page asks the browser, where it has `navigator.audioSession`, to play it also with a phone's silent switch on. Whether it does is up to the browser. Other music on that phone may stop meanwhile.
- Saves are kept in two copies by turns, each with a check sum, so a writing that breaks costs no progress. Saves from before are read as they are. A second tab no longer writes over the first in silence: the one played last goes on, the other stops and offers to go on from there. Nothing to change in `game/`.
- `.saves("three-moons", 1).save_link()`: a button in Controls copies the player's progress as one link, to look at or to take over on another device. It stands behind the `#` and goes to no server. Without `.save_link()` everything is as before.
- Live sound out of the game's own numbers, without recordings. `.recipe("motor", kit.loop_of(2.0).hum(..).rush(..))` in `about` makes a sound (`kit/recipe.blood`); `kit.How` has `side`, `below`, `above`, `ring`, `narrow`, `fade_in`, `fade_out`, `late`, `long` and `who`, and a held sound follows them without a jump; `s.note` and `kit.tempo` play music in time, `s.scatter` strews many little sounds (`engine/kit/README.md`, "Sound"). Games that use none of it sound as before.
- `Picture.crowd` draws walking figures in three rings, with shared motion on the graphics card beyond the nearest actors. `kit.bystanders` brings offscreen passers-by round to a street ahead. See "Thousands of walkers" in the kit guide and `kit/example/march`.
- `kit.herd(radius)`: a crowd that gathers round a goal and comes to rest. `Ways.from` with `kit.apart` or `kit.apart_all`, as the guide had it, is right on the way, but pressed together at a goal the walkers tremble for ever and stand in each other. A herd in the game's state remembers who has arrived: `let go = g.herd.step(g.ways, places)`, `g.herd.looks(k)`, `g.herd.arrived(k)` (`engine/kit/README.md`, "A crowd at a goal"). `apart` and `apart_all` stay as they are, and so do games that use them.
- `Ways.remove_solid`, `replace_solid` and `add_solid` update nearby parts of the crowd map when a door opens, a floor breaks or a wall moves.
- Shadows of clouds that drift over the land: `p.cloud_shade = .Some(kit.CloudShade { much: 0.45 })`, on ground, plants, figures, crowds, water, smoke, beams and haze, with the wind and by the sun. A game that doesn't set it looks the same, point for point.
- `kit.Keypad`, `kit.DialLock` and `kit.PinLock` (`kit/lock.blood`): a keypad, the dial of a safe and a lockpick, each with its step and its drawing. They play with the directions, use and back, on keys or a gamepad. The keypad takes a mouse or a finger by itself; how the other two do stands in `kit/README.md` under "Locks". Games that do not use them stay as before.
- `kit.PackGrid` fits, moves and rotates rectangular items in a bag. Saves keep item ids and reject overlaps.
- `kit.LockOn` follows a visible target in an aim cone. `kit.Missile` limits each turn, sweeps the flight path for hits and keeps a short trail.
- `kit.Statuses` keeps timed effects by tag. Refresh, stack or ignore them, save the time and strength left and get the tags that end each step.
- `kit.Trail` keeps up to 512 footprints or wheel tracks. A coat wears off with each stamp, and `seen_by` finds the newest print in sight.
- `kit.Radar` places targets on round or square maps. `kit.damage_angle` and `kit.damage_offset` point to the source of a hit.
- `kit.lit_at` estimates light for game rules. `Prey.seen_scale` changes how far eyes see a target, even behind them. It defaults to 1.
- `kit.EarlyPress` remembers one press for a few steps until the action is ready.
- `kit.turn_from_to(from, to)` takes the shortest turn from one direction to another in space.
- `velocity.on_plane(normal)` gives the part of a velocity along a slope or wall.
- `thing.point(local)` gives the place of a point on a thing as it stretches, turns and moves.
- Optional browser-host checks in Firefox and WebKit (Safari's engine) on Linux x86-64, beside Chrome: `orc doctor --install --engines` fetches pinned headless builds into `ORC_HOME` only when asked, and `npm run test:engines --prefix cli` (split into `start`, `input`, `touch`, `sound`, `saves` and `layout`, no window) checks `cli/web/` up to the clear no-WebGPU player screen where headless Linux builds have no WebGPU. `orc` and existing tests work without them as before.

### Mended

- On a very low screen the page that says why a game stopped can be scrolled. Before, its link to the lower quality could lie out of reach.
- A game that ended gives the browser's sound device and its sounds back.
- `orc see --film --sound`: a loop now comes in as quickly as in the browser. In films it took about four times as long.
- The example warrior's leap and fall: in the leap both arms swing the hammer up to the chest on the way through the air, where they held it still, and it sinks a moment after the feet land. In the fall the palm meets the ground, not the fist. Its test asks for each of these.
- The kit's guide told games to use `p.aspect` and `p.shadow_reach`. `kit.Picture` has neither, so a game that did so didn't build. Both paragraphs are gone. What is behind the camera the kit has left out by itself since 0.4.0.

## 0.6.0 (2026-12-30)

### New

- Wind in plants: `p.wind = kit.Wind { strong: 0.6 }` and `sway` on a `kit.Thing` move grass, bushes and trees in gusts on the graphics card, along with their shadows from the sun and from lamps. `kit.tuft`, `Mesh.blown` and models without textures mark which part moves how much (`engine/kit/README.md`, "Wind"); models with textures stand still. `wind.at(place, p.time)` tells a game how strong the wind is at a place, for sound or loose leaves. Without `sway` no plant moves, and a game has to change nothing. A shadow-casting lamp redraws any side that holds a swaying plant.
- A material named `thin_leaves` in a model without textures lets sunlight through, like `thin: true` on a thing.
- `kit.apart_all(radius, places)` keeps a whole crowd from standing in each other with one call per step. For each walker it gives the same answer as `kit.apart(k, radius, places)` to the last bit, by looking only at neighbours. Use it for more than a few dozen; a game that keeps `apart` plays as before.

### Mended

- Big crowds of far figures cost the processor less. Figures lower than about 7% of the picture (about 75 of 1080 points) that only play one clip share their pose with all others in the same sixtieth of a second of it: 2,000 light figures take 4.5 to 4.7 ms instead of 10.4 to 11.3 ms on the processor on our computer; with 200 and fewer we measured no clear gain. Whoever turns on a foot, looks somewhere, reaches, stands on steps or slopes, changes its shape or leaves a blade trail (`p.sweep`) is posed as before. Nothing to change in `game/`.
- `orc make` and `orc move` tell all that is wrong with the movements in one run: every wrong name or number in the keys once, and every arm or leg that is too short at its worst moment, clip after clip. Before, each run told only the first. Their numbers have three digits, and the highest and lowest speeds they name for a gait work when entered.
- The example warrior walks, leaps and falls more like a person carrying a heavy hammer: the hammer rides with the body in the walk instead of bobbing at every step, drops with the crouch and stays below the visor in the leap, and in the fall one hand lets go first to catch the ground before the back lands.
- `orc see --film`: if the browser ends on its own while filming, `orc` saves the pictures taken so far and names the film instead of saying `orc itself broke`.

## 0.5.1 (2026-12-30)

### Mended

- The example warrior strikes more like a person: at the hit the arms reach ahead instead of hanging at the ribs, the upper hand slides down the shaft until just before it, and the body sinks a little longer after it. Its test now asks for that.
- `orc move`: while clips stay from the source, the list of which joints are arms keeps the source's arms beside the new ones. Before, a figure that named only one arm made the check silent about the other.

## 0.5.0 (2026-12-30)

### New

- `kit.dungeon(seed, plan)` makes rooms, doors, corridors and places to spawn. Draw and walk on the same blocks from `d.solids()`. Set `plan.floor` for the next floor.
- `kit.Eyes` checks a view cone and line of sight. Walls halve the range of a `kit.Noise`. A `kit.Memory` remembers a sighting, noise or warning until it fades.
- `kit.first_person(hero, level)` makes a `kit.FirstPerson` camera for a walker. It reports footfalls and landings. `eye.ray()` keeps the same aim with head bob on or off.
- `kit.breath(seconds)` limits sprint time. After running out, a walker has to recover 35% before sprinting again.
- `kit.Ease` and `Turn.mix` (`kit/ease.blood`): easing curves (`Linear`, `Smooth`, `In`, `Out`, `InOut`) for `Vec3.mix`, `Camera.mix`, `Color.mix` and shortest-arc `Turn.mix`. Games that do not use them stay as before.
- `kit.cues(long, items)`: deterministic timed `Mark` sequences counted in integer steps (`step`, `advance`, `active`, `progress`, `seek`, `snapshot`, `restore` and `cues_loop`). Games that do not use them stay as before.
- `kit.wall_jump()` lets a walker jump off a wall, keeping speed along it. Another jump needs a landing or a different solid facing another way. Keep the solids in the same order.
- `kit.shots()`: camera shot queue over the game's camera with cut or glide transitions (`shot_cut`, `shot_glide`, `shot_path`, `shot_home`), a smooth path through all keys, `skip`, `hold`, and anchor-tracked hand-back without a jump. Shots and glides go through walls, so cut indoors. Games that do not use it stay as before.
- `kit.daylight(hour, kit.Day {})` and `p.daylight(hour, kit.Day {})`: sun, moon, sky, horizon, shade and stars from one hour (0 to 24), with dawn and dusk apart, optional compass turn, peak height, night ember glow and overcast sky; leaves `p.beams`, `p.reflect`, `p.wet` and `p.sea` untouched, and glides `sun` smoothly to the moon while `sun_color` stays black between -1 and -6 degrees so shadows, `p.beams`, glints and horizon haze hand over cleanly. Games that do not call it stay as before.
- `.thumbs([JUMP, FIRE])`: a stick and keys for these actions on a phone's screen, for several fingers, and with `.mouse(.Look)` a finger beside them turns the view. The stick and a key were tried on one real phone, the finger that turns the view only in a browser that plays a phone. Without `.thumbs(..)` everything is as before.
- `orc play`, `orc see`, `orc check`, `orc speed` and `orc open` take the last build when no file of the game's packages changed since. That leaves out a few seconds of Blood each time.
- `kit.shots()` and `kit.FirstPerson` follow Reduce motion. Hand `p.calm` on: `director.seen(cam, p.between, p.calm)`, `eye.seen(p.between, p.calm)` and `eye.hand(p.camera, p.between, p.calm, thing)`. Shots then stand still and cut in place of gliding, and head and hands no longer move with the walking.

### Mended

- The guide says when to leave `.Whip` out: in a blow that is lifted over the head it crowds the arms before the face. There hips and chest go ahead with keys of their own.
- The sky, high clouds and mirror reflections now blend smoothly over `p.stars` from `0` to `0.25` instead of switching in one step as soon as `stars` rises above `0`. A game with `stars` between `0` and `0.25` looks different; pictures with `stars == 0` or `stars >= 0.25` stay equal to the pixel.
- Walkers, sliding balls, following cameras and rays spend less time among many solids. They skip the exact test for solids beyond the whole trip, keeping the order of the list.
- A mouse click leaves a finger's press alone. With `.touch()` a finger can aim again after the tab was hidden or a mouse button went up unseen. Escape also drops clicks the game has not seen yet.
- A moving camera could tremble while a hit held the game still. Use `eye.seen(hit.between(p))` in place of `eye.seen(p.between)` before `hit.seen`.
- A loop released while the sound device sleeps now ends. `window.orcSound.stats()` counts loops the device could not buffer and sounds still waiting when the game stops as unavailable.
- `orc move` leaves a figure its feet when clips stay from the source file. It named only those that the new clips hold: after a new wave of the hand `orc model` said that it had no feet, `Walk` lost its steps, and nobody looked at how it walks.
- `orc check` and `orc open` say with a `LOOK` when an action waits for a key that doesn't exist, such as `"Spacebar"` or `"Shift"`, and which one was most likely meant. Before, only the person at the keyboard found out, for plays hold actions and not keys.
- `orc make` says what to mend by what is wrong, in the shape, in bones by hand, or in lines and moves; for stretched, squeezed or folded skin at a stiff part it names the `zone` first.
- On the live page, the button for reduced motion could say the old choice for a moment after the system's changed. Now it changes together with the game.
- `orc play --auto --write FILE` says so when the game wasn't won: the play then expects `state = lost` or `playing`.
- `orc publish --one-file` speaks of a surface that was left out only where the game may want it: not of old limestone, and not because of models made of something else.
- The skill said that there is no open landscape: hills are there, only an endless one isn't. It also names now what an agent wants to know while planning: crowds, hits, saves, later loading, cameras, senses, rooms from a seed, the hour of the day, pictures in the display and named scenes. And the guides say that only arms hold something in a gait, and where the button Controls lies.
- Blood's advice names commands that work here (`orc blood map`).
- `orc model` gives no pace for a fall.

## 0.4.0 (2026-12-30)

### Breaks

- `orc make` and `orc move`: whoever stands upright on two legs walks and runs with another trunk. Walking, the chest follows the hips a quarter of a round later; running, the shoulders turn much further than the hips; the head looks ahead. Free arms bend at the elbow, go further back than ahead, and bring the hand in before the body. Who holds something with both hands keeps the shoulders steadier in a run. A model that is made already stays as it is. If you make one again whose `.GoWith` turns chest, hips, neck or arms, look at its walk and run: your `.Turn` adds to these movements now.
- `orc make` and `orc move`: an `.Act` that turns a shoulder blade by `.Turn` is refused with words. Before, that did nothing.
- An exhaustive match on `carve.Do` needs a case for `.Whip(f32)`.
- An exhaustive match on `kit.Form` needs a case for `.Capsule { radius, half }`. The straight part is twice `half` long.

### New

- `orc make`, `orc move` and `orc model` say more about the arms of a figure: a joint that turns over from one moment to the next, a hand turned further than people can, and an arm that swings ahead together with the leg of its side. Which joints are arms stands in the file, in `extras` of its skin beside `feet`; one made before says nothing of its arms until it is made again.
- `orc make` and `orc move`: `.Whip(seconds)` gives a blow in an `.Act` weight with one word: in the key where it is lifted, and `.Whip(0.0)` where it hits. What a hand holds stays where and when its keys say, and the body goes ahead under it: the hips first, then the chest. An arm that holds and carries nothing goes ahead as well, so a blow with the bare hand hits by that much before its key.
- `orc move`: an `.Arm` line may name the joint of the collarbone in the file as `blade`. It then turns with the shoulder, which goes the same way as on a figure that `orc make` makes.
- `orc speed --prices`: measures the GPU cost of each marked shader part (`// part: NAME => REPLACEMENT` ... `// end: NAME`) and the costliest drawn shapes, models, and figures on one frozen steady picture using paired ABBA WebGPU timestamp queries against a whole-vs-whole noise floor. Below-noise numbers are suppressed in both text and `--json`. `orc_draw_stats` now also reports drawn `items` (`name`, slot-0 vertex `buffers`, `instances`, `triangles`) for games using `plain`.
- `orc see --inspect [--json]` and `orc see --debug lights,bounds,solids|all`: opt-in read-only scene inspection (placed camera with ground footprint, rendering flags, drawn things including held items, animated actor bounds, ranked lights with exact shadow-slot assignments, optional `p.debug_solid(s)` / `p.debug_solids(list)` collision solids, and main-view top triangle contributors) plus 3D-projected X-ray debug overlays (capture skipped on ordinary frames and live play). Did you change `game/web.blood` yourself, then add `orc_inspect` from `.orc/upgrade/game/web.blood`.
- `p.words.image(corner, x, y, w, h, file, dim)` and `p.words.icon(corner, x, y, size, color, path)` draw asset images (`.webp`, `.jpg`, `.png` below `assets/`, including inside `--one-file` builds, with `dim` 1.0 full to 0.0 darkened) and safe 100x100 SVG paths in the display. The page reuses DOM elements across frames instead of rebuilding `#words` on every text change, and `orc see` waits for images to decode and reports icons or images that run past the picture's edge. Without these calls old games behave as before.
- `p.label(at, size, color, text)` places world-space labels on fitted dark grounds, nearest first (stable across small camera moves), stacked without overlap, at most ten, dropping behind-camera and off-screen points. `kit.over(i.now, x, y, w, h)` and `kit.over_at(i.now, corner, x, y, w, h)` test deterministically in `step` whether the pointer is over a `.Middle`, `.Top`, or `.Bottom` box (needs `.mouse(.Point).even()`, landscape `width >= height`). Without these calls old games behave as before.
- `Picture.see` opens a round view through solid things marked `opens: true` in front of a point. Their shadows and reflections stay whole.
- Fixed medium now lights at most 864 lines and restores contrast as the picture grows to the screen. High stops drawing extra lines above 1440 and always covers the screen. The automatic pace keeps its steps.
- Solid models and figures with normal maps can skip the surface patterns. A lamp out of reach and the sun behind a solid face take less work. Nothing to change in a game.
- Named scenes for looking, measuring and testing: override `fn scenes() -> Vec<str>` and `fn scene(mut g: Self, name: str)` in `impl kit.Game`, then run `orc see --scene NAME`, `orc speed --scene NAME`, `orc open --scene NAME`, `orc play --auto --scene NAME`, or put `scene NAME` at the top of a `.play` file. `orc check` runs each scene for a second and draws one picture (emitting a `LOOK` if it still matches the start); published pages ignore `?scene=`. A game made before gets it with `orc upgrade`. Did you change `game/web.blood` yourself, then add the export `orc_scene` from `.orc/upgrade/game/web.blood`.
- `p.sweep(actor, joint, base, tip, color, bright)` draws light along a swinging blade from the clip itself. It fades as the blade slows down. `orc check` checks the joint.
- `kit.ways(level, 0.4)` finds a way to one goal for a crowd of walkers. `lead_to` counts once for everybody, `from` gives a direction and `far` a distance on foot. `kit.apart` keeps the walkers apart.
- Hits that are felt: `kit.Impact.new()` gives a hit that stops everything for 2 to 8 steps when a blow lands and shakes the camera, and what is pressed meanwhile counts afterwards. `g.hit.lands(1.0)`, `let .Some(i) = g.hit.step(i) else { return }` and `p.camera = g.hit.seen(eye, mut p)`.
- `actor.act("Slam", g.since)`: a clip that is played once and follows the game's own count of steps, with `pace`. `orc check` knows the clip's name.
- `orc see --compare BASELINE.png [--diff-out DIFF.png] [--threshold N]` and `orc check --compare-shots DIR [--threshold N]` compare rendered screenshots against immutable PNG baselines (validating headers and dimensions before decode, rejecting path/symlink aliases and filename collisions, reporting unrounded changed-pixel fraction and max channel delta, and optionally writing amplified visual diff PNGs).
- Live performance and memory diagnostics in the browser: `window.orcStats()` returns a detached snapshot (`fps`, `between`, `work`, `stepMs`, `drawMs`, `passes`, `draws`, `instances`, `triangles`, `lights`, and live GPU/WASM/pending `memory` plus header-estimated `heaviestModels` for loaded `.glb` files) with zero extra WASM calls on ordinary frames, and `?stats` displays a non-interactive top-right overlay updated at most every 250 ms.
- **Controls on the live page.** Use a standard gamepad, change the keys and buttons, enlarge the words, give them a dark backing or reduce motion. Reduce motion starts as the player's system has it: `kit.Impact` then stops shaking, and `p.calm` tells a game's own `draw`. A game made before gets it with `orc upgrade`; did you change `game/web.blood` yourself, then add `orc_calm` from `.orc/upgrade/game/web.blood`. The browser remembers these choices for each game. Written plays still use action names.
- **A save is tried in `orc play`.** The second run writes it, and new games try it whole and damaged. A trap names the change. LOOK if reading and writing again changes it.
- **A game can save and go on.** `.saves("three-moons", 1)` in `about`, and `fn save(g: Self, mut s: kit.Save)` and `fn load(mut g: Self, s: kit.Saved) -> bool` in `impl kit.Game for Play`: values with names, `s.count("level", 3)`, read back with their limits, `s.count("level", 1, 9) ?? 1`. The page keeps them in the player's browser. A save that is broken, too new or stops the game is put aside, and the game begins. Plays and all of `orc` begin without one. A game without them is as before. `engine/kit/README.md`, "Saves". `orc upgrade` brings the two new exports; did you change `game/web.blood` yourself, then add `orc_save` and `orc_load` from `.orc/upgrade/game/web.blood`.
- Audio mixer channels (`.channel("name", .Music | .Dialogue | .Ambient)` in `about()`, default `.Sfx`), per-step channel loudness (`s.mix(channel, loud)`, `0.0..1.0`, defaulting to `1.0` when omitted), dialogue eviction protection at the 24-voice cap, and automatic ducking of `music` and `ambient` while audible dialogue plays — mirrored identically in live playback and `orc see --film --sound`. Games without channels sound as before.
- `kit.Actor` places feet on steps and ramps with `ground` and `slope`. `reach` and `reach_on` bring a hand to a place or a tool, `bend` guides the elbow and `stop_reach` lets go.
- `kit.Actor`: `actor.shape(name, weight)` and `actor.clear_shape(name)` drive `.glb` morph targets deterministically from `step` (interpolated between steps, up to 64 active targets, 8 strongest drawn per mesh, finite weights checked in `Actor.odd()`, unknown names reported with what the file has). `actor.passes_on(joint, clip, long, seconds)` checks timestamp crossings on limb layers (`play_on` / `play_on_once`), and `actor.done_once(clip, long)` / `actor.done_on_once(joint, clip, long)` check whether a one-shot clip has reached `long` seconds. `orc check --quick` validates plain-text shape, `passes_on`, `done_once`, and `done_on_once` names against `.glb` figures.
- When the picture itself needs more texture memory than the budget, the largest textures lose detail first. If the graphics card runs out of memory before the first picture at the default level, the page tries once at low. Choosing a level rules out a restart, as does starting play.
- `hero.step_on` and `kit.slide_on` move among solids and over static triangles or a heightfield together.
- `kit.heightfield` gives ground height, surface normals and hits from a grid of heights. A ray looks only at the cells below its way, so a long look over a large field costs little.
- `kit.mesh_collider(mesh, surface)` searches a tree of boxes for the first triangle a ray or a flying ball hits.
- Shared `kit` helpers: `kit.soft(from, to, x)` smooth step, `Ray.at_height(y)` horizontal-plane ray intersection, `Words.key(corner, x, y, size, name)` centered HUD key cap, and `Sea.foam` (`0.0` to `2.0`, default `1.0`) for controlling shore foam on brooks, ponds, and surf. Without setting `Sea.foam`, existing pictures stay the same.
- `solid.of(kit.Surface { tag: 1, grip: 0.1 })` changes the grip under a walker. Rays and swept balls report `hit.surface` with the tag, grip and bounce for game rules.
- `kit.capsule(at, radius, height)` gives a solid with round ends that can face any way.
- Walkers follow the wall in a corridor that climbs and leans, and can walk along a low ceiling on a rising floor.
- `kit.ramp(from, to, wide, thick)`: a block to walk up, whose top goes from one place to the other. And any solid can be tilted, `solid.turned(turn)`: rays, `first_ball`, `touches`, `bounds`, the walker, the camera and `p.solid` go by it. Solids without a turn are reckoned as before, to the last digit. `kit/README.md`, "Tilted ground".
- Model and figure textures make room on the graphics card when over budget, while a game loads as well. Returning to a room restores them from the same files. If such a file can't be loaded then, its small copy stays, the game goes on, and it is tried again later. No game changes needed.
- `orc publish` shows how much loads before the first picture beside the size of the whole folder. The 30 MB warning follows the first picture. For models and figures of 10 MB or more together that the first picture can do without, `orc check` suggests a list for `.later`.
- `.later(["cave.glb", "troll.glb"])` in `about`: these models and figures load while one plays, and the game begins without them. Is one needed before it is here, the game stands still for it and goes on where it was, never with a hole in the picture. Plays and `orc see` come out as before. Without it a game waits for all its files, as before. Did you change `game/web.blood` yourself, then add the export `orc_waits` from `.orc/upgrade/game/web.blood`.
- What the camera can't see is no longer painted, neither in the picture nor in the mirror of a wet floor, and what is too far away to throw a shadow into the sun's shadow maps isn't drawn into them. Figures are tested in their pose, except those with morph targets. Things behind the camera still light and throw shadows, and pictures look as before. Nothing to change in `game/`. `orc see` says how many things were in sight; with `--json` it is `drawn.things`.
- `orc see` reports GPU and WASM memory weight (`drawn.memory` in `--json`: `textureBytes`, `screenBytes` for render targets and shadow maps, `bufferBytes`, `wasmBytes`, `peakWaitingBytes` for the largest command-stream hand-over, and header-estimated `heaviestModels` for loaded `.glb` files), `orc check` emits a `LOOK` hint when estimated model weight exceeds initial GPU thresholds on any quality level, and `docs/looks.md` notes the unpacked GPU cost of 1024 and 2048 pictures.
- `orc make` and `orc move` say when the clang of this computer has a known fault, and which version mends it.
- [A hammer in both hands](carve/example/warrior.md) shows how one hand slides down the shaft as a figure strikes and both let go as it falls.
- More figures made of formulas, with the game that moves them, in [carve/example](carve/example/README.md): a dock crane, a snake and a cat. And a practice yard in `kit/example/yard`, with a crowd that finds its way, hits that are felt and named scenes.
- `game/web.blood` has seven exports more: `orc_scene`, `orc_spare`, `orc_waits`, `orc_calm`, `orc_inspect`, `orc_save` and `orc_load`. `orc upgrade` brings them. Did you change that file yourself, then take them over from `.orc/upgrade/game/web.blood`; without them the game runs as before.

### Mended

- `orc make` and `orc move`: a hand that holds something turns its arm the same way walking, running, at rest and in an `.Act`. Before, that hung on how the arm hung or swung just then, and the hand slipped off while one faded into the other. A `.Turn` of the upper arm or forearm before its `.Hold`, once needed against that, changes nothing any more.
- `orc make` and `orc move`: when a hand is turned about the length of its forearm, the forearm takes half of it, and the skin at the wrist is no longer wrung alone. The hand lies as before.
- `orc make` and `orc move`: an arm whose elbow was bent backward, or that was turned over, no longer flips within one moment when its hand takes hold or lets go in an `.Act`.
- `orc make` and `orc move`: a shoulder that goes along with its hand moves round the inner end of its collarbone and as far as that is long, no longer straight and by the length of the arm.
- Smooth metal no longer picks up a second blue tint from the sky. So in a game made before, gold looks warmer and a bright blade darker: look at your metal after `orc upgrade`. A joint stretching the skin across a fold could make white specks there.
- Plain-language out-of-memory errors in the browser and tools: WASM memory exhaustion (trap code 7 at 512 MB or above, failed `blood_alloc`, worker OOM, or JS buffer allocation failure) and WebGPU `GPUOutOfMemoryError` (deduplicated after the first error) show a clear player message with a clickable link to reopen in lower quality (preserving `seed` and other query parameters) or advice to close other tabs on `low`, while `orc play`, `orc see`, and `orc check` report live memory bytes and the heaviest loaded `.glb` model. `device.lost` keeps its base wording and adds the lower-quality suggestion only when live GPU bytes are at or above the level threshold.
- Figures respect `MASK` and light the back of a `doubleSided` material from its own side.
- Figures now show glass (`BLEND`) in the same pass as panes on models.
- On models, `MASK` cuts holes in the surface and its shadow at the file’s alpha cutoff.
- A model material with `doubleSided: true` shows both sides, in the picture and in the mirror.
- Glass panes on models are painted from far to near as the camera turns, even when the nearer one came first in the picture.
- A line that breaks off for a moment cost a game that file, and often the game: now a file is asked for twice more, after one and after three seconds. What the host says isn't there is asked for once, as before.
- After loading, up to four workers kept the memory they had needed for the largest pictures, 60 MB each and more, for as long as the page was open. Now they end after ten seconds without work.
- A game's sound files that nobody preloads were fetched all at once and took a slow line from its models. Now they come one after the other, and one that is played before its turn comes at once.
- A thing with a `size` below 0 and a mesh that doesn't stand round its middle could lose the shadow that a lamp with `casts: true` throws of it.
- `orc doctor` now lists `orc move` among the commands that need clang 16 or newer.
- `orc check` stops a game that takes longer than 15 seconds to return from `orc_about` and names the call that took too long.
- If a figure seems to face away from +z, `orc move` now suggests checking the source model before exporting it again. Turning the actor only changes playback.
- `orc check` holds the names in `stride`, `point` and `stop_point` against the figure's file, too. `stride("walk", ..)` for a clip called `Walk` was only told when the game stopped there.
- For stretched or squeezed skin, `orc move` now suggests turning the joint less or adjusting the source model's skin weights.
- When a gait is too fast or too slow, `orc move` now suggests checking the source model's units before changing the speed.
- `orc move` reads nodes that are placed with a matrix, as some programs write them, and writes them as place, turn and size. Only a slanted one is refused.
- `orc move`: a clip that is replaced takes its numbers out of the file. Before, the file grew with every run over a clip of the same name.
- `orc move`: a `blade` that isn't the joint its leg hangs on, or that hangs on no joint of the back, is refused with the names of both. Before, the leg moved oddly.
- `orc move`: legs whose hips lie in one place, as a spider's may, count as pairs of their own by where their feet stand. Before, they all stepped at once.
- When there are more than eight clips, `orc move` shows new and replaced clips first. The order in the file stays the same.
- On Windows the program built by `orc make` no longer gets the user's name, home or search path. It uses its own folder for temporary files. On all systems it no longer gets Node's coverage folder.
- `orc model` and `orc make` draw a figure without feet, such as a bird, so high on the sheet of its clips that nothing of it vanishes in the ground, and say by how much: `raised` in `--json`.
- The sea, and what a wet floor mirrors, threw their pixels away before they were done. Some versions of Safari can make bright dots of any colour of that on an iPhone or a Mac. Now they do it last. Nothing to change in `game/`; in shaders of your own, too, `discard` belongs behind the last loop.
- `orc make` and `orc move`: in an `.Act`, the shoulder blade of a front leg goes up with a paw that is lifted, as it does in a walk. Before, it only slid ahead and back. A model that is made already stays as it is.
- `orc make`: on a figure that stands upright, skin on the inside of one leg, such as a knee guard, no longer goes partly with the other leg where nothing is between the two. Before, it was drawn into a ridge when the knees were far apart. A robe or the seat of trousers still goes with both. A model that is made already stays as it is.
- `docs/models.md` says what ends a `.Leap`: the first key without it. And in which order a `.Turn` with more than one number goes: about z, then y, then x.
- Guides (`kit/README.md`, `cli/CONTRACT.md`, `skills/orc-blood/`): document built-in half-res SSAO, dynamic internal resolution scaling (capped at up to `432p`–`1760p` on live `medium` pages), swept-sphere continuous collision detection (CCD), `Actor.passes` animation-event moments, lamp shadows/priority and joint attachments, `orc speed`, `orc check --save-shots` / `.play` `see` checkpoints, `orc publish --one-file` per-asset breakdown, `window.orcSound.stats()`, and `window.orcTook`.
- A game whose models have very heavy shapes could still end with a trap while it loaded: only decoded pictures were counted, and the shapes waited in its memory for the first picture. Now everything that waits counts, and it goes to the graphics card from 24 MB on instead of 96. With many large pictures a game needs about half as much memory while it loads. A game has it once this `orc` publishes it again.
- `orc upgrade` left the old `package.lock` in a game that has no record of it (begun before 0.1.0, or with a record made by hand), and then blamed the network. Now it changes a list that nobody touched. One that was changed in the game still stays, and `orc` says what to do with it.

## 0.3.0 (2026-12-29)

### Breaks

- **Blood 0.0.26 instead of 0.0.23.** Run `orc doctor --install` once, then `orc upgrade --yes` in the game's folder: it changes `workspace.blood` and `package.lock` by itself. Most games need nothing else. In `game/`, change only what is there of these:
  - `std.bytes.Writer` is gone. Use a `Vec<u8>`: `Vec.new<u8>()` instead of `std.bytes.Writer.new()`, `.push(v)` instead of `.push_u8(v)`, and leave `.into_vec()` out.
  - `{ FULL }` in a pattern was compared with a `const FULL` of that name. Now it is a new name that takes any value, and with `is` nothing tells you. Write `{ FULL: FULL }`. Patterns such as `.Some(FULL)` and `{ left: FULL }` compare as before.
  - `impl<T> Trait for Thing` where `Thing` has no `T` is refused. Leave the `<T>` out.
  - `.sin()` and `.cos()` of an `f32` are more exact: about one value in six is another one in its last digit. If a play in `plays/` ends differently for it, play it again with `orc play` and write down what is true now.

### New

- `orc make`: a shape with `fn figure` says where the lines through its body run (`.Back`, `.Neck`, `.Leg`, `.Arm`, `.Follow`, `.Swim`, `.Stiff`) and gets a skeleton, skin weights, and movements with feet that stay on their prints — walk and trot (run on two legs, and on six or more) on two, four, six, or eight legs, gallop on four legs, and `.Swim` waves for snakes, fish, and beating wings, with the `stride` line told also for figures without feet. `docs/models.md`, "A figure that walks" and "More legs, a gallop, and none at all".
- `orc make`: `.Act` (at most 30 seconds) for blows, leaps, coils, falls, and machines as poses in time (`.Turn`, `.Curl` on `.Follow`, `.Swim`, or `.Stiff` lines, `.Put`, `.Hold`, `.Free`, `.Elbow`, `.Late`, `.Body`, `.Crouch`, `.Sit`, `.Leap`, `.Lean`, `.Stand`, with `comes: .Soft`, `.Hard`, `.Over`, `.Even`, `.Through`, and shoulders that follow a held hand), `.Rest` for standing and breathing, `.GoWith` and `.RestWith` for carried weapons or folded parts (`.Swing` lets them heave in step), and `.Follow` for tails, ears, chains, and ropes that swing after. `docs/models.md`, "Blows, leaps, and things that open".
- `orc move NAME --onto FILE.glb`: puts movements written with `impl carve.Moves` (`figure` with `joints: [..]` in place of `points`, optional `blade` for four-legged shoulder blades, `.Swim` lines of two or more non-upright joints, plus `clips` and `pose`) onto an existing `.glb` with a skeleton, writes a new `assets/NAME.glb` without touching `FILE.glb`, keeps existing clips (replacing any of the same name and saying so), keeps `asset` copyright, author and licence fields (`copyright`, `extras`, `extensions`), refuses skeletons stretched unevenly above their joints, tells the `stride` line also for figures with no feet, and checks the result with `orc model`. `docs/models.md`, "A file with a skeleton of its own: orc move".
- `orc make` and `orc model` say in words what is wrong with how a figure moves, with the clip, the joint, the second, and how much: a foot or hand that slides or slips, a foot that hangs or goes into the ground, skin that is stretched, squeezed, folded, or too coarse, a jump or jolt where a round begins anew, or a clip whose speed is not the one its feet go. Each is a `LOOK` hint and changes no verdict. `orc model` reads the feet that `orc make` names instead of guessing, and says nothing of feet for a snake or machine.
- `kit.Actor`: `actor.stride(clip, rate, round, lands)` keeps steps matched to the ground covered, stays in step while fading between clips (such as Walk and Run), and keeps low soles on their prints through turns (`orc make` and `orc move` print the exact call; for any other figure `orc model` tells its three numbers). `actor.point(joint, tip, place)` and `actor.stop_point(joint)` point a limb at a place in the world and let go.
- `orc sound` and `orc check` emit a `LOOK` hint when a game preloads more than 8 cues or more than 10 MB of sound files behind the loading page.
- One expression can hold some 500 calls in a chain, as in `kit.about(..).model(..).model(..)`. Before, Blood refused it from about 190 on.

### Mended

- A game made for another Blood than this orc's: `orc check`, `orc see` and the others say so and name `orc upgrade`. Before, they spoke of the network. And an `orc upgrade` that goes back because the game doesn't pass with the new Blood says what is wrong and what to change.

## 0.2.2 (2026-12-29)

### New

- `orc see` says how many lights a picture had, how many the level had room for, and whether any with `priority: true` were left out; with `--json` it is `drawn.lights`. A game made before gets it with `orc upgrade`. Did you change `game/web.blood` yourself, then add the export `orc_draw_stats` from `.orc/upgrade/game/web.blood`.

## 0.2.1 (2026-12-29)

### Mended

- `orc new` now allows a folder that holds only what `npx skills add` puts there (`skills-lock.json` and the agent's skill folder), while still refusing folders with any other files.

## 0.2.0 (2026-12-29)

With contributions from dnh33 ([#2](https://github.com/TheOrcDev/orc-blood/pull/2), [#3](https://github.com/TheOrcDev/orc-blood/pull/3)) and BriyanPatel ([#4](https://github.com/TheOrcDev/orc-blood/pull/4)).

### New

- `About.add_models(["a.glb", "b.glb"])` adds several models in one call in order, without deep fluent chaining.
- `orc publish --one-file` now reports per-asset raw, compressed, and embedded sizes, compression (`gzip` or `none`), and observed usage (`startup`, `replay`, `both`, or `unknown`) in both `--json` (`assets` and `summary`) and text output, while keeping unrequested user assets embedded for safety.
- `orc model --measure FILE.glb FILE.glb` only measures, many models at once and in a moment, without the engine and without a browser. It says that nobody has seen them.
- `orc see` names words that run out of the box they begin in, or out of the picture, and by how much. It measures them where they are drawn, with the real letters.
- Lamps can throw shadows: `casts: true` on a `kit.Lamp`, and `clear` for what is too near to it to throw one. A lamp with `casts: true` has priority by itself so decorative glow can't push it out. Without it a lamp lights as before.
- A wet floor that mirrors what stands on it, with puddles: `p.wet = .Some(kit.Wet { level: 0.0, much: 0.4 })`. On the low level it mirrors only the sky.
- Beams of sunlight or moonlight in dusty air: `p.beams = .Some(kit.Beams { much: 0.15, reach: 18.0 })`.
- `orc make NAME` makes a model out of a shape written as formulas, `models/NAME.blood`: triangles, baked pictures, joints and movements. It needs clang 16 or newer, and no other program. `docs/models.md` is its guide; `docs/looks.md` says when to take it and when `sculpt.mjs`. It runs what lies in `models/` as programs, without rights to files, programs or the network: still not in a game that you don't trust. It writes only over its own models.
- Models of `orc make` weigh about half of what the same pictures weigh as plain JPEGs: they are written in passes from coarse to fine, with codes made for each, and the shape in fewer bytes.
- `docs/looks.md` has the numbers of a closed hall by night.
- `orc publish` packs the game and its models, and the page unpacks them: a smaller download from any host, without settings. What is packed and can't be opened again, or is over 512 MB then, keeps a game from being published: nobody could say whether something private is in it.
- `orc speed` measures how many pictures a second this computer's own graphics card draws and how much of the processor the game takes (on a Mac, leaving out what other programs disturbed). Loads the real card fully: ask the person first, and never run it on a stranger's game.
- `orc see --film --sound` mixes synchronized game audio offline at 48 kHz stereo (Opus track) directly on the deterministic replay clock, with optional `--sound-events FILE` JSON output. Without `--sound`, `--film` stays single-track and silent.
- `priority: true` on a `kit.Lamp`: things that glow can't push it out of the lights that a level has room for, four on low. `lights: false` on a `kit.Thing` or a `kit.Actor`: it glows and blooms and lights nothing, so it takes no lamp's place. Without them every picture is as before.
- Sparks, flashes and lines of light that stay at a figure's joint while it walks, turns and swings its arm: `p.sprite_on(g.man, "hand.R", sprite)` for a muzzle flash, `p.line_on(g.man, "hand.R", barrel, to, width, color, bright)` for a tracer or a laser, `p.tether(from, to, ..)` between two ends with `kit.at_joint(..)`, and `p.lamp_held(..)` for a light that turns with the hand. `orc check` knows their joint names.
- Baked interior reflection maps for smooth metal and glass: `.reflection("hall.jpg")` in `about` (2:1 PNG or JPEG below `assets/`) and `p.reflect = .Some(kit.Reflect { map: 0, mix: 1.0, bright: 1.0, yaw: 0.0 })` in `draw`. Without `p.reflect`, mirrors show the sky as before.
- Depth-tested in-world text surfaces for cockpit readouts and control panels: `p.sign(kit.Sign { at, turn, wide, high, size, color, back, glow, text })`, using a deterministic built-in monospaced SDF font with tabular digit widths. Games without `p.sign` are unchanged.
- `orc check --tests` looks only at types, rules and the game's own unit tests, without a picture and without the plays: for tuning a game's numbers.
- Kept `.play` scripts may add `see [LABEL]` or `see at TIME [LABEL]` render checkpoints: `orc check` renders those moments in the same headless WebGPU browser, checks shader/GPU/blank-frame errors with an exact `orc see` repro command, and with `--save-shots` saves PNGs under `.orc/check/`. Plays without `see` behave identically.
- `.mouse(.Point).even()`: `point_x` has the same measure as `point_y`, and `camera.ray_through(i.now.point_x, i.now.point_y, 1.0)` goes exactly through the arrow in a window of any shape. Without `.even()` everything is as before.
- `.touch()`: a game that can be played with one finger says so. A phone then begins it without the notice about a keyboard, and a tap with `.mouse(.Point)` counts where it lands. More fingers than one are passed over. Tried in a browser that plays a phone, and on no real phone yet. Without `.touch()` everything is as before.
- `.modifiers()`: opts a game into receiving bound `Control*` or `Alt*` keys (and bound keys held with them) in the browser while keeping unbound shortcuts and `Meta*` browser-owned. Without `.modifiers()` everything is as before, and `orc check` and `orc open` now emit `LOOK` hints when a game binds `Control*`, `Alt*` or `Meta*` or pairs `Control*` with `KeyW`/`KeyT`/`KeyN`.
- `.font("NAME.ttf")`: letters of the game's own for its words, from a .ttf in `assets/`, with a line in CREDITS.md as for every file. Without `.font(..)` everything is as before.
- `p.words.width(5.0, "text")` tells how wide a text comes out, so that a box can be made to fit it: `p.words.width(5.0, says) ?? 60.0`. Before, games could only guess, and words ran out of their boxes.
- `shaded: false` on a `kit.Thing`: the shadows of others don't fall on it. For a sea of clouds below the game, which looked like snow with the sharp shadows of what floats above it. Without it everything is as before.
- `docs/looks.md` shows how an opponent of stone or metal is made that moves, a golem, a statue or a robot: stiff parts that hang on each other, sculpted with Node alone. `AGENTS.md` of a game, `orc model --help` and the kit's README lead there. It says plainly that people and animals can't be made this way.
- `.preload("NAME")` in `about`: loads and decodes named sounds behind the loading page before the game begins, so critical cues play on the step requested instead of dropping when decoded late. Without `.preload(..)` everything is as before.

### Mended

- Sounds dropped as late, unavailable, overwritten while loading or cleared when the tab hides are now counted on `window.orcSound.stats()` instead of disappearing in silence, and a hidden tab clears pending late cues so stale speech never plays after returning.

- Declaring more than 24 actions in `about()` now reports the count, the 24-action limit, and action #25 by name in `orc check` and `orc play` (and names duplicate or invalid action names), instead of trapping inside `orc_about` with a generic assert failure.
- `orc check` now gives a targeted split-chain hint when a long `kit.about(..).model(..)` chain hits Blood's `nesting exceeds maximum resolve depth` limit, and `docs/blood.md` and `kit/README.md` document the split-chain pattern.
- `orc publish --one-file` tells of the engine's surfaces that it leaves out only where the game may want one.
- `CREDITS.md` of both starters says that "nothing by others" is about the game's own files, and Sun Court's says which ten models have pictures in them.
- Without JavaScript a game's page says what is missing. Before, it stayed black.
- "Click to begin" is true in a game that looks with the mouse: the first click takes the mouse and, where the action `begin` has `Mouse0` among its keys, also begins. Before, it took a second click. After Escape a click only takes the mouse back, as before, and so does the first one in every other game.
- Two buttons of the mouse at once: each one is held for as long as it is down, in any order. Before, the second one was lost, and the first one could stay held after both were up. What was held also ends when the page gives the mouse back or its tab is hidden.
- A game with many large pictures could end with a trap while it loaded, most of all on `high`: all of them waited in the game's memory for the first picture. Now the page hands them to the graphics card on the way. `orc play` and `orc check`, which have no card, let them go.
- `orc upgrade` says, where it finds nothing to do, that a newer orc may be out and how to get it.
- `orc play --auto --write` also keeps `wait` lines that you put behind the end of the play, and what you expect after them, and it looks at the file before it builds the game.
- `orc check` writes the numbers of a failed unit test as one writes them, 1.5 and 999 instead of 1.50000000e+00 and 9.99000000e+02.
- `orc check`, `orc play` and `orc publish` give loading a game's files 60 seconds of its own and say so when that isn't enough, with the file it was at. Until now it counted as a part of the first step, so that large models on a busy computer were called a loop that never ends after 15 seconds. A step still has its 15 seconds.
- With `sun_color` 0x000000, as in a closed room, the sun's shadows are no longer drawn and looked up for nothing.
- Water isn't worked out any more for the pixels where something stands before it. A game with a sea looks the same and leaves the graphics card more room.
- `orc check` shows mistakes of form first, and says when names that are missing elsewhere may only follow from them: one wrong bracket could stand in the middle of thirty other messages.
- A model with a normal picture could show bright and black blotches where a lamp only grazed it: there its own shape decides now, as it does for the relief of a stuff.
- `AGENTS.md` of a game says that files are read one at a time, because many agents' tools cut a long output off, and a file above 30 KB in parts.
- `docs/blood.md` and `kit/README.md` show how a small helper for an own shape is written: as a `fn` beside it, because a closure kept in a `let` cannot use the local values of the function around it.
- `AGENTS.md` of a game says how a failed unit test shows its values, and what to tell a person about a game that looks with the mouse: click the picture first, and Escape gives the mouse back.
- `docs/looks.md` says when words need a dark box behind them: over anything bright or busy. Before, it told games to use none at all, and white words on clouds could hardly be read.
- `engine/art/sculpt.mjs` names the bounds of a model as they are in the file. Before, they missed the rounded corners by a few hundredths of a millimetre, and a material's name with letters such as ö put the data off the step of four bytes that glTF asks for. Shapes and pictures stay the same.
- `kit/README.md` says how many own shapes a game may have (hundreds), and that an empty one does no harm.

## 0.1.1 (2026-12-28)

**Still an early version: experimental, not stable yet, and its graphics are still growing.**

This version is about looks, and `orc` now also runs on Windows. We made a game of our own look better, and what we learned from it is in the engine now. Nothing in `game/` has to be changed. What is made of `.Limestone` or `.Leaves` looks different by itself, see Mended, which also names the way back. Leaves, mist, old stone and fuller colours come only when a game asks for them.

What we have not tried is the same as for 0.1.0 below, with two differences: the normal map seen from very near is mended, and Windows is tried on one computer. We ourselves still test on Linux. Many leaves and baked models cost more to draw, and how fast that is on ordinary computers we don't know either.

### New
- Pictures of surfaces that the engine brings along: `.Limestone` and `.Leaves`. A game asks for them as for every stuff, `p.of(.Limestone)` after `p.box(..)`, and has no file to load. `seed: 1` and so on in a `kit.Thing` lets equal things look different.
- Low mist: `p.mist` (0 none, 1 so thick that one sees about 10 m at its level), `p.mist_level` (the height at which it lies, in metres) and `p.mist_high` (so many metres higher about a third is left). None unless a game asks.
- Colours in the corners of own shapes: `m.painted(at, normal, kit.rgb(0x4F7233).light())` instead of `m.corner(at, normal)`, times the thing's `color`.
- Hedges, bushes, treetops, ivy and grass out of real leaves: `kit.leaves_on(body, kit.Leaf { .. }, 7)`, `kit.ivy_along` and `kit.tuft` make shapes for `meshes`. Draw them with `stuff: .Leaves, thin: true`, and the sun shines through.
- Limestone that has stood outside for long: `old: true` in a `kit.Thing`, or `p.old()` after `p.of(.Limestone)`. Rain streaks, lichen, dirt in its corners and moss on what looks up.
- Darker darks and fuller colours: `p.vivid = 1.0` in `draw`. 0, exactly as before, unless a game asks. Shade gets darker and bluer with it, dark skin and dark wood nearly black: so raise `p.shade` by about 0.1 and take a less blue `p.sky`, and look at your darkest scene with `orc see`.
- Every game brings the sculptor along: `engine/art/sculpt.mjs` makes models from formulas and bakes colour, relief, roughness, metal and dirt into one `.glb`, with Node only and in seconds. `node engine/art/milestone.mjs` in a game's folder is a whole example. Nothing in a game changes by itself.
- A guide to looks, `engine/docs/looks.md`: what gives a beginner's work away, how large and how rich things should be, how to sculpt and bake them, numbers for light and air, and how to look and mend. `AGENTS.md` of a game leads to it.
- `orc` runs on Windows 10 and 11 (x86-64), with the same commands. It is tried on one computer with Windows 11, where Slipstream has also been played in Brave. Its tools lie in `%LOCALAPPDATA%\orc-blood`.
- A new game has a `.gitattributes`, so that Git on Windows leaves every file as it is. A folder that has one already counts as not empty for `orc new`. In an older game that is also worked on with Windows, write the two lines `* text=auto eol=lf` and `/engine/** -text` into that file.
- What Blood keeps of its builds stays below 5 GB, or what `ORC_CACHE_GB` or `~/.config/orc-blood/cache-gb` says: after a build, `orc` removes what belongs to deleted folders and then what was not used for longest. `orc doctor` says how much it is, and `orc doctor --clean` clears it. What 0.1.0 has left there counts only from the next build of its game on, and what belongs to games you have deleted since stays. To be rid of that, delete the folder `cache` in `~/.local/share/orc-blood` once, while no `orc` runs: the next build of each game makes its part anew and takes longer. On Windows this is untried.

### Mended
- `orc doctor` notices when a computer has no Git, and says how to get it. Until now it passed, and the first build then blamed the network.
- `AGENTS.md` of a game says how a win is recorded with `auto()`, and what to tell a person who has never used a terminal. The agent also tells them what `orc check` did not check, above all when the unit tests could not run.
- `orc doctor --install` names no percentage when the server doesn't say how much is coming, and says how much room the tools take on the disk.
- `orc check` says it when Git changed the ends of the lines in `engine/`, once for all files, and no longer calls each of them changed by hand.
- `orc publish` also finds the folder of somebody whose name has letters beyond a to z.
- `orc new` takes a `.GITIGNORE` in capitals for what it is on Windows and most Macs, the same file as `.gitignore`, and doesn't write over it.
- The relief of a model's pictures no longer drops out in whole triangles when one looks at it from very near.
- `.Limestone` and `.Leaves` look like real stone and real leaves instead of a worked-out pattern. You see it in every game that uses them, also on a model or a figure whose material has such a name (`limestone`, `sandstone`, `leaves`, `hedge` and so on) and no pictures of its own. Nothing has to be changed. For the old look: `p.pictured = false` in `draw`, which brings the patterns back for the whole picture.

## 0.1.0 (2026-12-27)

**Early version. ORC BLOOD is experimental and not stable yet, and its graphics are still growing.** Not stable means: things may change from one version to the next, also how the same game looks. This file then says what changed, and `orc upgrade` brings a game along.

This is the first version. With it a coding agent can make a small 3D game, and you play it in your browser.

What we have not tried, and what is rough:
- **The whole way on a Mac**, from the clone to the open game as README.md describes it. Parts of it ran before this version on a single Mac, with an M4: `orc doctor`, the tests, and both games. We work and test on Linux. Windows isn't supported.
- **Firefox.** All our tests run in Chromium. In Safari 26.5 on a Mac, Slipstream has been played, with picture and sound as they should be; more than that is not tried there. Games need WebGPU, and a current Chrome or Edge is the safest choice.
- **Phones and tablets.** There is no touch control, so the two games can't be played there, and no gamepad either.
- **Speed** on ordinary computers. The tests draw in software, and that says nothing about it.
- **How good a game becomes** when an agent works alone from one sentence. That is not shown yet, so look at it, play it, and say what should be different.
- **A model with a normal map, seen from very near.** At about a metre, for some models already at two, whole triangles can lose their relief. That is not mended in this version.

### New
- The kit that games are made of: models, figures that move by the clips in their file, light and shadows, sounds and music, words and bars on the screen, walking and jumping, simple solids, a camera that follows. `kit/README.md` shows it with a whole small game.
- The command `orc`, which begins a game, checks it, plays it, takes pictures of it, measures its sounds and models, and makes the finished folder. `orc help` names everything.
- Two games to play and to build on: `space` (Slipstream) and `arena` (Sun Court).
- For agents: a skill in `skills/orc-blood/`, `llms.txt`, a guide to the language, and an `AGENTS.md` in every new game.
- The engine has a version. `orc --version` and `orc doctor` say it, `orc new` writes it into the game, and `orc check` says how the engine in a game stands to this one.
- `orc upgrade` brings a newer engine into a game. It shows first what would change, runs `orc check` afterwards, and goes back if that fails.

### Breaks
Only for a game begun before the engine had a version (`orc check` says "from before 0.1.0"). `orc upgrade` works for it too. Its `AGENTS.md`, `CLAUDE.md` and `GEMINI.md` stay as they are when they differ, because nobody can say who changed them: the new text lies in `.orc/upgrade/`.
- `step` takes a third thing, what is to be heard. In `game/game.blood`, in `impl kit.Game for Play`, it was `fn step(mut g: Self, i: kit.Input)` and is `fn step(mut g: Self, i: kit.Input, mut s: kit.Sound)`. A game without sounds leaves `s` alone.
- The folder `assets/engine/` belongs to the engine. A game could have files of its own in it, and now `orc check` refuses that and nothing in it is loaded. Give the folder another name, and change that name wherever `game/` asks for the files.
- `orc play` and `orc check` also notice a missing file that only the very last picture of a play asks for. A play that passed before can fail for that: put the file there, or take its name out of the game.
