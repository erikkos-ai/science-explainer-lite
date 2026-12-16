# Flat-vector explainer style: rules from frame study

Rules taken from close, frame-by-frame study of reference explainer videos. They describe the *craft*: how shapes, light and depth are built. We copy the craft, never their characters, birds, logo or scenes.

## 1 · Shapes
- **No outlines, ever.** Edges are separated only by value and hue.
- Every object has **2–3 flat tones**: lit face, base, and a darker *thickness* side. The thickness is the same shape offset 6–14 px down/away, which makes it look 2.5D (phone rim, laptop bezel, book spine, picture frame, table edge).
- Corners are rounded everywhere (radius ≈ 15–30% of the short side). Nothing is sharp except deliberate spikes (leaves, crystals).
- Chunky, simple proportions. Big shapes first, then 2–4 small "detail" shapes per object (book corner caps, keyboard keys as rounded pills, wrist bands, earrings, vein lines on leaves).
- Thin **highlight strips** run along edges that face the light, 4–10 px wide and 1–2 steps lighter.
- Surface texture comes from a few small dots or speckles in a slightly lighter or darker tone (rocks, statues), never noise.

- **Silhouettes crisp, inner details soft**: interior detail shapes (chair tufts, spots, shading patches) have slightly blurred edges (~2–3 px at 1080p), outer silhouettes stay sharp. No film grain: flat areas measure near-zero noise.
- **Scene grade**: every colour leans toward the scene's key light (night → violet; skin turns mauve-pink, yellow turns warm orange). Warm/cool light sides get an overlay tint.

## 2 · Colour (sampled pixels)
- Darks are **saturated** navy or violet, never grey: bg `#0F164A`, `#120F4A`, plant silhouette `#001837`, wall frame `#081C5D`, deep purple `#2A1640`.
- Mids are high-chroma: magenta `#E41EAB`, electric blue `#096ED7`/`#1586E8`, cyan `#3ABAFA`, violet `#7D17CC`, orange `#FF8E4E`, yellow `#FDC20A`, lime/green `#63D782`.
- **Shadows shift hue** and never just go darker: magenta → `#9D179C` purple; red chair `#8F1146` → `#520B42` → `#40093A` wine; skin pink `#E599DF` → `#FF7AD5` under hair.
- Each scene has a dominant hue family (blue night, red torchlight), plus 1–2 accent colours on the subject.

## 3 · Light
- **Light sources glow** with a soft bloom (screen, orb, torch, fire), and they *tint* nearby shapes. The shirt next to a cyan orb turns `#72CCD6`, and a radial gradient laid over the shapes washes that side.
- **Ground light pools are stepped**: 2–3 concentric flat ellipses (orange → red-orange → red), not a smooth gradient.
- Skies and backdrops use smooth vertical gradients (teal at the horizon → navy at the top).
- Radial **light rays** sit behind a hero subject: wide wedges 1 step lighter than the background, edges soft.

## 4 · Depth (layers)
- **Background**: flat silhouettes (mountains, plants, windows, picture frames) only 1–2 value steps from the bg, slightly blurred (2–6 px), low saturation.
- **Midground**: the lit stage, with full colour and the subject.
- **Foreground**: very dark, big rounded silhouettes (rocks, leaves) cut off at the frame edge, with tiny speckles. They frame the shot.
- Darker blurred blobs sit around vignettes and cards (blue ink cloud around a round vignette, with an orange glow between the blob and the card).

## 5 · Characters
- Big round head, simple body as tubes with round ends, limbs that **taper**, mitten hands with 3–4 fingers.
- Face: dark round eyes (no white, **no white shine dot**), thick short eyebrows, small mouth, tiny nose line, blurred pink cheek blobs. Hair is one big shape with a notch or flick.
- Clothing has 1–2 detail shapes (collar ring, wrist cuffs, belt).
- They act with the whole body: lean, look up, hold props *in* the hand.

## 6 · Particles and atmosphere
- Floating dust: round bokeh dots in 3 sizes, 20–50% opacity, tinted by the scene light, drifting slowly.
- Stars: tiny 4-point sparkles plus dots, sparse.
- Swarms of small dots form a shape (memory, smoke, molecules), with mixed sizes and soft edges.

## 6b · 3D objects and stages (AI video, virus and desk frames)
- "3D" objects are **faceted flat polygons**: 8–12 facets of one hue, each a different flat value (light from top-right: lime `#5CD300` → green `#10A740` → dark `#0A4A10`). A thin brighter seam line runs where two lit facets meet.
- Spheres use a radial gradient (light top-left) plus one crisp white specular oval.
- **Stage**: black at the top fading to a deep blue floor glow at the bottom centre, with a strong vignette. Floating objects cast a **coloured blurred ellipse** shadow in their own hue (green object → green glow below).
- Compositions are **sparse**: 1–3 subjects, lots of negative space, subject slightly off-centre.
- Light from a screen leaves **cream rim shapes** on the edges of hands and arms that face it.
- Props are 3-tone: top light, body, dark underside, plus 1 light stripe (mouse, mug).
- Text on paper and screens is drawn as rounded pill lines, never real words.

## 6c · Micro world: molecules and cells (the "Dying" video, closest to our topic)
- **Molecules are flat discs, not glowing balls.** Each atom is one flat colour plus a lighter disk offset to the top-left (~70% size). There's no halo and no outline. In a cluster, back atoms are 1 step darker and front atoms lighter.
- Simple atoms (O₂ etc.) are plain flat cyan `#2ECFE3` discs, often in pairs.
- **Depth of field is the depth tool**: the same molecules repeat as blurred copies (8–20 px blur, 40–60% opacity) in front of and behind the in-focus layer. No glow halos except on real light sources.
- Ambient specks: pale blurred discs and pills in the background hue (orange on yellow).
- **Cells and membranes** are concentric inset bands of the same rounded shape, each ~30–40 px thick (pink `#FF8095` → magenta `#D63E9A` → deep purple `#641075` → violet `#8A1A8E`), with a gradient interior. A translucent lighter pill streak runs along the upper inside edge.
- Background for the micro world: a warm smooth gradient (pale yellow `#FFF1B8` → pink), or teal `#1EA5B5` → mint for "air".
- **Cute faces** on molecules and cells: SOLID dark dot or chevron eyes (never a white shine/glint dot, never big emoji eyes), a small pink mouth squiggle, thick rounded strokes, yellow eyebrows when emotional. They're tiny relative to the body.
- Labels: flat tag (green/orange/magenta) with a small pointer triangle and a rounded geometric sans in white.

## 7 · Motion (measured on 4 real-time clips, `motion/`)
- **Something moves in ~80% of frames.** A shot is never fully still: a slow camera push or drift, bobbing props, drifting dust.
- Shots last **4–7 s**. Many changes happen *inside* a shot (zoom out to reveal more, elements pop in) without a cut.
- Camera pans are slow, ~60 px/s at 1080p, and pass foreground layers faster than background layers (parallax).
- Floating props **bob** (±6–10 px, 2–3 s period) and **tilt** (±2–4°), each with its own phase.
- Elements **pop in** with overshoot (scale 0 → 1.08 → 1 in ~0.3 s) and arrive in staggered swarms (bubbles multiply across the frame within 2 s).
- Reactions: a molecule cluster bursts into particles (sparkle lines flash for ~0.25 s), the particles drift, then reassemble into a new molecule that floats up slowly. A label tag pops in under it.
- **Mood changes are lighting changes**: on a sad beat the rays and props fade out, the background darkens to deep blue and the face changes, all within ~0.5 s, while the camera keeps pushing in.
- Swarms of molecules jiggle in place (±3 px, random phase) and rotate slowly. Blurred depth layers drift at different speeds.
- Transitions often run ~1 s (wipe, morph or zoom-through) rather than hard cuts.

## Detail pass rules (learned from element comparison, Dec 1 2026)
- Every part gets 3-4 tones: shadow-side base, lit body (offset up-left), highlight disk, plus the shadow it CASTS on what is behind it.
- Neighbouring balls never share one flat colour: jitter tone (±.04) and hue (±12°) per ball.
- Sticks/stalks are two-tone (dark base + lit strip on the light side); sticks on the shadow side of an object are darker.
- Front-facing knobs on a sphere: place on a real sphere, shrink toward the rim, each knob casts a small shadow on the body.
- Faceted solids (icosahedron) are real 3D projections lit face by face, light edge lines on front faces; knobs on front vertices, spikes from silhouette vertices.
- Slabs (enzymes) are extruded: solid darker side faces + bevel + highlight edge on top.
- Drop shadow on light backgrounds: crisp (blur ~2.5), offset down-right, ~24% opacity.
- Crowds of cells/viruses have no faces; faces only on the hero.
- Apply the detail rules to EVERY object family, not only the ones a reviewer pointed at (atoms, blood cells, DNA, planets, cells, people, animals, environments).
- Clean silhouettes: nothing pokes outside a shape unless it is meant to (clip rims/inner details to the body).
- Never cover a face with detail (spots, knobs, clouds, pili stay off the face area). Detail must not become clutter: when in doubt, fewer and bigger.
- Detail = SHAPES (lit rims, shadow shapes, cast shadows, shine spots), never thin lines: fold lines, scale arcs, leg strips and feather dots read as scribbles or dirt at viewing size.
- Test every detail pass as BEFORE/AFTER on the same characters before rolling it out; cut anything that reads as a stain or scribble.

## Animals (studied from top science-explainer animals)
- Big simple masses, not anatomy: a bean body, a round head, a wedge snout. Near legs and hip/shoulder plates are LIGHTER than the body; far legs DARKER. Legs are plain columns or flat angular shapes.
- Dogs/foxes: flat angular planes, light haunch plate + light near legs, darker saddle on the back, thick neck into a small head, tall ears, darker wedge muzzle, flame tail.
- Every animal type has its own eye; mood comes from a lid shape cutting a simple disc:
  crescent (mouse), lid = flat-topped half-moon (dog), heavy lid in skin colour (elephant), white eye under a lid (whale),
  open white eye with pupil (birds), big dark disc + light ring + white dot (insects), pale ring + dark pupil (fish),
  coloured iris ring in a darker socket (reptiles/dinosaurs).
- Fish: colour bands that follow the form (dark back, body, light belly) with soft wavy edges, many spots in 2-3 sizes and tones, fins darker with thick ribs.
- Legs grow OUT of the body: the upper leg is the body colour (patterns continue onto it); only the lower leg changes tone. The upper segment's rounded end overlaps the lower one at the joint. Necks curve into the chest; never a square join.
- Adult animal eyes are small: a dark disc with a glint inside a slightly darker ring. Big white eyes with lashes read as a baby.
- Tails end in a shaped brush (ragged lobes), never a plain ball.
- FLOW, not collage: parts grow out of each other. Necks are one tube whose base is buried in the chest in the SAME colour (no joint); heads are the tube's end. Beaks/snouts grow out of the face (the face wraps the base, or the beak is a helmet over the head front with the eye right behind it). Tails continue the body's outline. One silhouette from crown over the back into the tail where possible.
- Find the species' signature shape and get it right first (flamingo beak = deep, boxy, straight run then a sharp downward bend, black bent half; toucan = helmet beak; raccoon = WIDE flat head, cheek-to-cheek mask).
- Feather/fur masses inside a silhouette are big overlapping scalloped patches in 3-4 tones, offset (not concentric), never polka-dot circles.
- Legs: two-tone segments (lit front strip, shade back strip), knee knobs with a shadow under them, feathered/fur thigh overlapping the leg top, shaped feet.
- Their shapes are built from THICK ROUND-CAPPED LINES: ears = short capsules with a rim line, face bands = thick arches, limbs/toes = thick tubes and hooks. Not eggs and ovals.
- Eyes need life: put the pupil off-centre (toward where the animal looks, slightly up). Expressions stay calm; never a big cartoon grin unless the story asks.
- Beaks taper to a point and tilt; colour bands and dashes on them follow the curve (tilted), never straight rulers. Bibs/chests: colour zones meet on curves following the body.
- Avoid the toddler-cartoon look: no round chubby blob bodies, no oversaturated cute grins; heavy simple masses with graphic shapes.
## Construction kit (use for every new animal)
- Everything is smooth lines with ROUND ends: every tube/ribbon gets round caps (capOutline), no flat cuts, no square corners anywhere.
- Limbs start INSIDE the body: the tube's round start cap forms the rounded shoulder/hip; never attach a limb to the outside edge.
- Ears/horns sit ON TOP of the head, overlapping its outline (not floating behind or above it).
- Fur fluff = clusters of round lumps; ringed tails = bands placed ACROSS the tail's direction; mouths = real shapes (cat ω mouth, beak with gape), not dots.
- Colour zones inside a shape (bibs, bellies) are smooth bands parallel to the shape's edges; nothing pokes outside its zone.
- Limbs = THREE thick round segments: upper arm/thigh (from inside the body), forearm/shin, hand/foot. Each segment's round end overlaps the next at the joint; nearer segments 1 step lighter.
- Heads are round; the back flows from the back of the head straight down into the tail (no hump behind the head). Tails are the continuation of the body outline; their coloured undersides live INSIDE the silhouette.
- Colour regions (bibs, bellies) follow the body's curve and taper with it; never straight edges, never a shape poking out of its zone, no overlapping accent shapes that read as glitches.
- Mouths are one thick round-capped line (ω, smile, small o), never thin scribbles or filled blobs.

## Hands (studied from close-up hand shots)
- One chunky silhouette in **2 tones**: base + one big shadow shape inside it (lower side). Nothing else.
- **No** fingernails, knuckle bumps, creases, highlight strips or outlines.
- Fingers are **short, fat, round-ended tubes**. Curled fingers show only their round ends poking past the palm, each with the shadow tone just under it. Never long stacked bars.
- The thumb is **one fat lobe** laid over the hand, with a soft shadow under it.
- The hand comes **straight out of the sleeve**: no visible wrist, no cuff band, no extra pieces. The sleeve edge is a soft curve bulging over the back of the hand, in 2 tones plus one broad light zone.
- Check at full size beside a reference crop before using it in a scene.
