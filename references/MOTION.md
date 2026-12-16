# Motion: how to make it feel alive (camera, acting, cuts, timing)

Drawings that only slide around look dead. Good explainer animation **acts** and **edits**. These rules came from
studying top science-explainer channels frame by frame and measuring them. The functions named here are in
`engine/motion.js`; `templates/story_paper_cut.html` uses all of them in one 36-second story.

## 1. Rhythm (measured)
| What | Target |
|---|---|
| A new visual beat (a pose change, a label, something enters) | every **1.5–3 s**, one per narration phrase |
| A shot change | every **3–10 s**; mix short punchy shots (2–3 s) with calm wide ones (7–10 s) |
| A fully still frame | **never**: something always moves (camera drift, blink, breathing, particles) |
| A character holding a pose | **0.5–1.5 s** |
| A move between poses | **0.15–0.4 s**, eased, with a small overshoot |

Plan the video as a **beat sheet**: write the narration first, give each phrase one visual change, then lay out shots.

## 2. Acting (the biggest difference)
- **Pose to pose.** Hold, move fast with overshoot, hold. Nothing glides at constant speed. Use `pose(t, keys)`.
- **Every action has three parts:** anticipation (squash back, lean away), the action, follow-through (settle, wobble).
- **Faces are separate moving parts:** eyes look around, lids blink (`blinks(t)`), brows frown or worry, mouth opens
  in steps, sweat drops appear. On a round cell the whole face slides toward where it looks: that is how it "turns".
- **Reactions:** A acts, B reacts about 0.3 s later.
- **A small gag in most acting shots:** a deadpan blink, a nervous grin, a burp after eating.
- **Squash alone is not acting.** If you only scaled a character up and down, start again.

## 3. Camera
- One continuous world with a camera moving through it beats many separate scenes. Key the camera with `pose()`
  (no overshoot) and add a slow drift on top, so it never stops.
- Wide shots for places, close-ups for feelings. Push in when a character acts; pull back to show scale.
- Parallax: near layers move faster than far ones. No handheld shake.

## 4. Transitions (most shot changes use one of these, 0.4–0.8 s each)
1. **Lens or iris dive** (`irisOpen`): a white circle grows from a detail and becomes the next shot.
2. **Callout bubble** (`callout`): dot pops, line grows, a magnified circle scales in with overshoot.
3. **Object carry:** one object keeps moving (a falling seed) while the world changes around it.
4. **Colour wipe** (`wipeUp`): a new colour rises like liquid, with a wavy liquid edge, and covers the WHOLE frame within 0.5 s. Never a flat-edged band that stops half way across a character: that reads as a render glitch.
5. **Whip** (`whip`): fast sideways blur streaks.
6. **Vertical pan through a boundary:** from above the skin down into it, from the sky down to the ground.
7. **Panels:** the background becomes panels that slide in side by side for a comparison.
8. **Alarm rings / pulses** that sweep from one part of the world to another and lead the camera there.

## 5. Labels and text
- Small name pills next to the object (`pill`): pop in with overshoot, hold, shrink out.
- Very little text. With a voiceover, drop subtitles; keep only name pills and the end title.
- No sound effect on text reveals.

## 6. Sound
- Music bed ducked under the voice, sound effects on visual events (cuts, catches, gulps, pops), never on text.
- Voice lines are generated one per beat. Their lengths decide the timing: map real (voice) time to visual time with a
  piecewise-linear **time warp** (`WARP` in the template), so the animation stretches to fit the voice instead of the
  voice being rushed. Keep each stretch under about 1.4×.
- Loudness about −14 LUFS. Check with ffmpeg, not by ear in the browser. `tools/sound.py` and `tools/mix.py` do this.

## 7. Check before you call it done
Render a contact sheet (one frame every 1.5 s) and full-size stills at every key beat. Look for: dead frames longer
than 2 s, characters covering each other's faces, labels over faces, a hand or prop that looks wrong at full size.
