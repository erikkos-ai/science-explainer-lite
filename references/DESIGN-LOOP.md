# The design loop: how to get a design right

The style rules say what the look is. This file is about **how you work**. It's the part that took the longest to learn.
Follow it for every new object, character, scene or style change.

## 1. Study before you draw
- Capture real frames of the reference (5–10 per video, several videos) and crop each object type you need.
- Write down what you measure, not what you feel: tone count per part, where the light comes from, how big the eyes
  are relative to their spacing, how thick the lines are, which parts cast shadows on which.
- Copy the **craft**, never the content: no copied characters, logos, scenes or names. Your designs must be your own.

## 2. Build with a builder, never by hand
Every object family is a function with options (`person()`, `quadruped()`, `elVirus()`, `env()` …). Variety comes from
options and seeds, so a fix in the builder fixes all 100 objects at once.

## 3. The detail rules (apply to EVERY object, not only the one someone pointed at)
1. **3–4 tones per part**: shadow-side base, lit body (offset toward the light), a highlight shape, plus the
   **shadow it casts** on whatever is behind it.
2. **Neighbours never share one flat colour**: shift tone ±4% and hue ±12° per ball/cell/leaf.
3. **Sticks, limbs and tails are two-tone**: dark base plus a lit strip on the light side. Things on the shadow side
   of an object are darker.
4. **Detail = shapes, never thin lines.** Fold lines, scale arcs, leg strips and feather dots read as scribbles or dirt.
5. **Clean silhouettes**: nothing pokes outside a shape unless it's meant to. Clip rims and inner details to the body.
6. **Faces stay clear**: no spots, knobs, clouds or props on a face. Crowds have no faces; only the hero does.
7. **Fewer, bigger details beat many small ones.** If it looks busy, cut half.
8. Environments need **composition**, not just shading: foreground framing (crisp dark shapes with a lit rim), a
   focal point, a path into the picture, cloud banks or set dressing, and depth layers that fade toward the sky colour.

## 4. Test every change as BEFORE / AFTER
Put a `detail` switch in the builder (`o.detail !== false`) and render the same characters twice
(`templates/test_people.html`, `test_animals.html`). Look at both rows at full size. Cut anything that reads as a stain,
scribble or overlap **before** you roll it out.

## 5. Compare side by side with the reference
`templates/compare.html`: their crop on the left, your builder's version on the right, on the same background colour.
Rate each pair honestly out of 10 and write the gap list ("theirs: fatter arms, stronger 3D tilt"). Fix the biggest
gap, re-render, compare again.

## 6. Roll out, then check every tile
Re-render the full sheets (`sheet_*.html`, 100 items each). Look at **every tile**: overlaps, details on faces,
clutter, anything that doesn't fit the family. A sheet isn't done until every tile passes.

## 7. When you get feedback, learn the mentality
If someone says "theirs has more shadows" about three objects, the lesson is never "add shadows to those three".
It is a rule. Write it into STYLE-RULES.md, apply it to every builder, and re-check every sheet.
