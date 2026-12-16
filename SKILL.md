---
name: science-explainer-lite
description: Make animated science-explainer videos in a bright flat-vector style (no outlines, 3-4 tones per part, cast shadows, glowing light, cute minimal faces) - cells, animals, people, molecules, planets and detailed environments that act, react and move with a living camera, with voiceover, music and sound effects. Built from code builders and rendered frame-exact with Playwright + ffmpeg. Includes the design loop (study a reference, build, compare side by side, apply every lesson to every object) and the motion rules (pose-to-pose acting, transitions, beat sheet, time warp to the voice). Use when someone wants an explainer animation, a science/biology/space/nature story, "flat vector explainer style", a character/animal/environment sheet in that style, or says "use the science explainer skill".
---

# Science explainer: flat-vector stories that act, not slide

You build every visual from **builders** (JS functions that return SVG) and render HTML pages frame by frame.
`SKILL` = this folder. Before you design anything read `references/DESIGN-LOOP.md` (how to reach a quality bar),
`references/STYLE-RULES.md` (the look) and `references/MOTION.md` (acting, camera, transitions, sound).
Watch `examples/paper_cut_story.mp4`: that is the bar, and `templates/story_paper_cut.html` is its full source.

## 0. Setup (once)
`cd SKILL/engine && npm install && npx playwright install chromium`, plus ffmpeg and Python 3 on PATH.
- Still: `node SKILL/engine/render.mjs page.html out.png --still=2`
- Video: `node SKILL/engine/render-par.mjs page.html out.mp4 --fps=30 --workers=6` (about 40 s for 36 s of video on an M1)

A page defines `window.seek(t)` and `window.DURATION`. Work in the user's project folder: copy a template there and
point its `<script src>` paths at `SKILL/engine/`.

## 1. The builders (engine/)
| file | what it draws |
|---|---|
| `lib.js` | colours (`tone()` hue-shifted shading, `mix`), `limb`, `blob`, `smoothClosed`, `glow`, `pool` (stepped light), `stars`, `dust`, `sparkle`, `heroFaceMini` |
| `cast.js` | `person(x, y, o)`: people (skin, hair, hairStyle, top, pants, shoes, poseL/poseR, mouth, prop, detail) |
| `animals.js` | `canine`, `quadruped`, `bird`, `fish`, `lizard`, `bug`, `giraffe`, `elephant`, `mouse`, `raccoon`, `toucan` (rigged: head, beakOpen, blink, look, wingLift, breath, squash), `flamingo`, `animalEye` (eye type per species), `tube`, `ribbon`, `scallop` |
| `elements.js` | `elMolecule`, `elAtom`, `elVirus`, `elBacteria`, `elImmune`, `elRBC`, `elProtein`, `elDNA`, `elPlanet`, `elCell` |
| `env.js` | `env(biome, time, seed)`: 20 biomes x 5 lights for sheets and backdrops |
| `jungle.js` | scenery kit: `trunk`, `vineLoop`, `fern`, `leafVine`, `flowerSpike`, `broadPlant`, `terraces`, `fog`, `palmT`, `cliff` |
| `motion.js` | `pose()` pose-to-pose keys with overshoot, `blinks`, `breathe`, `irisOpen`, `callout`, `pill`, `wipeUp`, `whip` |

The paper-cut template also holds rigs you can lift into new stories: `cell()` (a wobbly cell whose face looks, blinks,
frowns, opens its mouth and swallows), `bact()` (a bacterium with a whipping tail), `cface()` (the face rig), `hand()`
(a pointing hand built from the hand rules), `room()` (a detailed bedroom at night), a camera (`CAMK`, `camAt`) and the
time warp (`WARP`).

## 2. Workflow for a story (30-60 s)
1. **Story + beat sheet.** One question, one answer, told as a small drama with characters who want something.
   Write the narration as one short line per beat, then one visual change per line (every 1.5-3 s). Put the beat
   sheet at the top of the page as a comment. Show it to the user before you build.
2. **Look first.** If the user gives a reference, study it at full size and write down what makes it work
   (DESIGN-LOOP). Render the characters and the environment as stills and compare them side by side with the
   reference. Fix the builders, not just the one scene, and apply each lesson to every object family.
   **Start from the template, don't rewrite it:** copy `templates/story_paper_cut.html` into the project and build on
   its rigs (`cface`, `cell`, `hand`, `room`, camera, `WARP`). Keep `cface()` as it is: solid dark eyes with NO white
   shine dot, small mouth. Add new rigs next to them; never re-draw faces or hands from scratch.
3. **Build one continuous world** with a camera moving through it, plus close-ups for acting. Characters act pose to
   pose (anticipation, action, follow-through) with face parts that move. Shots change through the transitions in
   MOTION.md, not hard cuts. Give people a real place (a room, a street), never a plain colour behind them.
4. **Voice and sound.** No key: the free `edge-tts` Python package (e.g. `en-US-AndrewNeural`), get word times, then
   music + effects with `tools/sound.py`-style code. With an ElevenLabs key: write `plan.json` (music prompt, sound effects, one voice
   line per beat; copy `templates/paper_cut_audio/plan.json`), run `python3 SKILL/tools/sound.py plan.json audio`.
   The printed line lengths decide the timing: set `WARP` (real time to visual time) so the animation fits the voice.
5. **Judge (a hard gate, never skip).** Run `python3 SKILL/tools/check.py final.mp4`. It must print PASS (pace,
   longest hold, loudness); it also writes `sheet.jpg`, a frame every 1.5 s. A PASS is only the minimum. Then open the
   sheet next to `examples/paper_cut_story.mp4` and full-size stills at every beat, and write a flaw list: faces (solid
   eyes?), hands (chunky, no claws, nothing poking through props), half-finished wipes, empty shots, shots held with
   only a label changing, anything that reads as a glitch. Fix and re-render at least twice; rate honestly and keep
   going until about 9/10. Ask: is the answer SHOWN (not just said), and does the ending pay off?
6. **Render + mix.** `render-par.mjs` for the silent video, then
   `python3 SKILL/tools/mix.py mix.json silent.mp4 final.mp4` (ducked music, voice, sound effects, about -14 LUFS).

## 3. Rules that break silently
- No outlines, ever. Edges come from tone and hue changes only. Shapes, never thin scribbly lines.
- Everything round: thick round-ended lines, no square ends, no sharp corners on living things.
- Limbs in 3 parts that start inside the body; ears overlap the head; eyes differ by species.
- Hands: one chunky 2-tone shape, fat round fingers, one fat thumb lobe, straight out of the sleeve. No nails.
- Darks are saturated navy or violet, never grey. Shadows shift hue, not just darker. Glow only on light sources.
- Nothing static for more than 2 s. Squash alone is not acting. A label appearing on the same picture is not a new beat.
- Faces: solid dark eyes, no white shine dot. Wipes cover the whole frame; never a flat band stopping half way.
- Show the thing the question is about, big and early (wrinkly fingers for a wrinkle question), and again at the payoff.
- No sound on text reveals. With a voiceover, drop the subtitles.
- Copy the craft, never the content: no copied characters, logos, scenes, footage or channel names.

## 4. Templates
`sheet_people.html`, `sheet_animals.html`, `sheet_elements.html`, `sheet_env.html` (100 tiles each),
`test_people.html` / `test_animals.html` (before/after detail), `compare.html` (your build next to your own
reference crops), `motion_micro.html` (squash and eased moves), `story_acting.html` (the toucan story),
`story_paper_cut.html` + `paper_cut_audio/` (the full paper-cut story with its sound plan).

## Sound rules (hard rules — breaking any of these makes the video annoying to watch)
- **No sound on cuts or transitions.** No tick, click, whoosh or swish when the shot changes.
- **No sound on text.** Nothing when a caption, title, card, label or sticker appears.
- **Nothing that sounds like a gunshot.** Hits, shakes, landings, falls, doors and impacts get no noise "crack" and no sharp bang. If an impact needs a sound, use a soft cartoon "bonk": a short low sine sweep (~320 Hz falling, 0.25 s, no noise), quieter than the voice.
- **No clicky percussion in generated music.** No hi-hat, shaker or noise bursts on the beat; they read as clicking.
- **Every sound and note fades in (≥4 ms) and out (≥25 ms).** A note or effect that stops mid-wave makes a click.
- **Check before handing over, without playing sound out loud:** use ffmpeg/numpy to look for sharp high-frequency spikes at cut times and at every effect cue. The only spikes left should be the voice's own consonants. No effect may be louder than the voice.
- **Ask the user before adding any new kind of sound effect.**
