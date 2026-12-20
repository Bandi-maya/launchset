# Canvas model: objects are the truth

Design constraint for the Canva-type editor. Written before the build so the
model does not have to be unpicked later.

## On Use, the template writes its slides into objects

A template slide is currently painted by `TemplateSlide`. On Use, each of the
five slides is materialised into a list of objects, and from then on the objects
are what the stage, the composition check and the export read. The renderer
becomes a renderer of objects, not an authority of its own.

Every object has:

- `id` — stable for the life of the slide, so undo, reorder and selection survive.
- `role` — the template role it came from: `headline`, `caption`, `device`,
  `photo`, `icon`, `shape`. Roles are how regeneration finds things.
- `touched` — false until the user moves, resizes, retypes or restyles it.
- geometry in canvas fractions (x, y, w, h, rotation).
- text and text style for text objects.
- colour as a **role reference plus a variant**, never a hex.

## Colour is a reference

An object stores something like `{ role: 'accent', variant: 'strong' }`. The
palette resolves it at paint time. A palette change therefore recolours every
object, edited or not, and nothing is baked.

If any object stores a literal colour, the first screenshot change breaks the
whole set. Treat a hex on an object as a bug.

## Regeneration rules

| Change | Effect |
| --- | --- |
| Palette change | Recolour every object. Geometry and text untouched. |
| Copy change | Rewrite text objects with `touched: false` only. Touched text stays exactly as typed, and the layer list says so. |
| Screenshot change | Swap the screenshot inside every object that carries one. Geometry and text untouched. |

## Build order

1. Objects first: model, template materialisation, stage + check + export read objects.
2. Click-to-add text anywhere.
3. Arrow-key nudge, snapping to centre and edges, visible guides.
4. Resize handles, including the device frame and shapes.
5. Text properties: size, weight, line height, alignment, colour from the palette.
6. Full layer reorder with a live layer list.
7. Export at 2x and 3x.
8. Collapsible rail and inspector, canvas recentring; fit-to-width per text
   block with an off switch. The composition check warns on edited slides but
   never blocks; only export is blocked, and only for text that has left the
   canvas with fit off and the user has not confirmed.

## Check behaviour on edited slides

The check already measures the rendered DOM for off-canvas text, text overlaps,
text over a device and text below the legible minimum. It must run over edited
slides too, so a dragged headline produces a warning rather than a broken export.

## Object-vs-template pixel diff gate

Purpose: prove the capture is faithful before anything else is built on objects.

Method: render each slide twice at 330x717, once from `TemplateSlide` and once
from `ElementCanvas` over the materialised objects, and compare rasters.

Timing: capture after the object panel has painted and fonts have settled -
wait two animation frames and `document.fonts.ready`, then rasterise. Do not use
a fixed timeout. (Today's harness advances the slide in the same pass it
rasterises, so the object panel is blank when captured and every slide reports
100%. That is the bug to fix first.)

Gate criteria - structural, not a percentage of differing pixels:

- fail on an element missing from the object render;
- fail on an element displaced by more than ~2px at capture scale;
- fail on wrong size, wrong case, wrong weight, or a colour that is not the
  template role;
- pass a slide that differs only on antialiased edges.

Report per slide: max per-channel delta, count of pixels beyond a small
threshold, and the structural verdict. Run across all 130 slides.

## Palette integration

- Every template colour resolves through `buildTemplatePalette` per family:
  dark-led templates ask for `dark`, light-led for `light`, the four photo
  templates for `duotone`.
- The device mock's own chrome takes the `surface` and `text` roles, so a user's
  blue app does not sit inside a green template.
- The panel's five role chips are live: an uploaded screenshot shows the
  extracted colours, and any single role can be overridden. An override is
  stored on the role, not on the elements, so the rest of the palette still
  moves when the screenshots change.
- The four photographs grade into the resolved palette too - a blue app gets a
  blue-graded photograph. The fixed grade in `TemplateSlide`'s photo layer is
  temporary and must go.
- A greyscale or near-white screenshot yields a grey palette. Keep a colourless
  palette out of the gallery until the curated fallback arrives.

## Copy module: when OCR runs

Decided by the parent. Automatic, but never in the way.

- Never on page load, never on the gallery.
- Loads when the user imports screenshots for a project, after the gallery has
  painted and the first slide is already editable on copy generated from the
  typed project name alone.
- Runs in the background with a quiet progress line and a cancel. When it
  finishes, untouched text objects take the better copy. Touched text never does.
- If it is cancelled or fails, the project stays complete and usable.
- Drop the non-SIMD core unless a phone is found that needs it, then measure the
  real transfer size and report the number.

Integration order: capture gate green -> palette -> copy.

## Palette module: use v2

`palette-0d134ea6.mjs` (37 KB, zero imports) supersedes `palette-2f48aef6.mjs`.
Keep the v2 file in the repo; do not ship v1.

- Colourless case: twelve curated combinations (navy and gold, charcoal and
  amber, forest and cream, oxblood and bone, ink and lime, slate and coral,
  midnight and cyan, plum and rose, espresso and brass, graphite and ice, sand
  and terracotta, pine and mint), picked deterministically from the project name.
  A white or grey screenshot therefore never reaches the gallery as grey.
- The panel shows the twelve as a picker, and a quiet line when the palette came
  from the fallback, so the user knows why the colours are what they are.
- Every result carries a confidence object: source, hue count, strongest chroma,
  whether lightness had to move.
- Dominant is chroma-weighted, so a saturated logo or button beats a large muted
  photograph.
- Known limit, not a bug: where a photograph in the screenshots is more saturated
  than the brand mark, the palette follows the photograph.

## Scope: 100 templates, categories, z-order

Three additions to the build, recorded so the architecture accounts for them.

1. The registry must scale from 26 to 100 templates (74 more arriving in batches
   of ~10, each with a reference image, a five-slide rhythm and a category fit).
   Gallery cards lazy-render with lightweight covers. The composition check and
   the object-vs-template diff run in batches, not all at once. Report each
   gate's runtime at 26 and again at 100.

2. Templates become category-aware. The app infers one of twelve categories from
   the screenshots: finance, health and fitness, social, photo and video,
   productivity, travel, shopping, food, music, education, utilities, games.
   The gallery leads with the templates that fit, the rest stay behind a filter,
   and the category also drives copy. The gallery ordering is a single input the
   category module sets - do not hard-code the order.

3. z-order is a real per-element property, with the device in the middle of the
   stack rather than always on top. A headline can pass behind the phone and
   interlock with it. The effect must not clip mid-word or leave a ragged edge
   where type meets the device.

Queue unchanged: capture gate -> palette -> copy -> canvas.

## Copy + category module (v2, SIMD-only engine)

Use `launchset-copy-6fb15e9d.zip` (4.7 MB, SIMD-only, down from 5.8). It carries
the real 26 template names and six rhythm families.

Wire three things:
1. Gallery ordering and the category filter come from `templateFit`. Ordering is
   a single input the module sets; do not hard-code it.
2. The classification line appears once, when the screenshots have been analysed:
   what the app thought it was, and when `ambiguous` is true, the runner-up is
   tappable to reorder. Lead with the winner; never pretend there was no doubt.
3. Copy generation uses the category voice (finance talks about bills and who
   owes what; fitness talks about the week and the streak).

Twelve categories: finance, health and fitness, social, photo and video,
productivity, travel, shopping, food, music, education, utilities, games.

A sixth copy version with headline de-duplication is coming; take it when it
lands but do not wait to wire the interface.

Copy rule, same as palette: an untouched text object takes new copy, a touched
one never does.

## Copy engine v3

Use `/downloads/launchset-copy-464dd0a4.zip` (v5, final); it supersedes v2, v3 and v4. Its numbers: 130 positions across five projects, no two sharing a
headline at the same slot, 130/130 unique headlines per project, none over the
type budget, no generic lines outside end cards, deterministic.

v4 clears what v3 could not: 650 slides, 130/130 unique headlines per project,
none over budget, no generic lines outside end cards, no cross-project matches,
no grammar failures, 12/12 distinct fit top fives, deterministic. The project
name is capped at two headlines and two subs per set. v5 adds one field:
`set.shapes` carries the headline construction counts, and a run fails if any
single construction takes more than a third of a set (most-used is 43 of 130
against a cap of 44). Same interface as v4.

Acceptance for this stage: an uploaded set shows real copy in the editor, per
template and per slide, with touched text preserved.

## Template registry: three fields per template, ready for 100

Shape the data now; content lands in a kit later. Do not start placing the new
directions until the capture gate, palette and copy wiring are done.

1. **Art direction** - what the arrangement is.
2. **Rhythm** - the template's own five slide compositions, derived from that
   arrangement. No two templates share a rhythm, and no two share more than one
   of their five slide descriptions.
3. **Count fallback** - what the composition does when the user supplies fewer
   screenshots than the arrangement wants. Per template, stated by the direction;
   never a global rule. Options seen so far: hold the missing slot with the app
   icon lockup; zoom a detail crop of the same screen; step the count down and
   recentre; absorb the gap into an empty cell.

The third field is load-bearing: the app takes one to ten screenshots, so a
nine-device direction with three screenshots must stay composed rather than
repeat a screen or leave holes.

## Queue change: schema before canvas

The six rhythm families go away. One record per template carries:

- the art direction;
- its own five slide descriptors, each with device count, device scale and type
  position, and what fills each slot;
- the count fallback, per template, never a global rule;
- the category fit.

The renderer composes from a template's own descriptors, not a family switch.
The 26 are converted into the same form first: that conversion is the schema's
first real test, and if it cannot express those 26 without special cases it will
not express the 74.

Rewritten movements for 1-26: /downloads/RHYTHMS-1-26-07568cf0.txt (covers
unchanged; only slides 2-5 change).

Order: capture gate green with a runtime -> schema + renderer from descriptors
with the 26 converted -> palette -> copy -> canvas against the final model ->
the hundred.

Acceptance for the schema stage: print one template's full record, and show one
of the 26 rendering correctly through the new path.

## Capture gate: findings and fixes (current)

Gate: structural comparison of the template render against the object render,
fonts settled via document.fonts.ready + two frames, slide advances only after
the comparison resolves. Runtime 11.8s for 130 slides; 66 pass, 64 fail.

Three capture bugs, all real:
1. Rotated and clipped devices captured as their axis-aligned bounding box, so
   they redraw displaced. Capture the element's own layout box and carry
   rotation and clip as fields.
2. End cards lose a text object (count 2 vs 3 on every slide 5): the app name
   and caption are plain divs with no measurement hook.
3. A device inside a crop container has no modelled crop, so the object render
   cannot clip it.

Fix order: layout box + rotation + clip on the object; hooks on the end-card
name and caption; crop as a device field. Then re-run and report pass count and
runtime. Prediction to test: the count mismatches and the large displacements
disappear together. If they do not, the model is still wrong.

Constraint: crop and rotation are stored as fractions of the device box, never
pixels, so a re-render at a different card width needs no re-capture.

## Descriptor vocabulary (settled)

- **Type position** is nine letters: A above, B below, O over, S beside, L left,
  R right, C centred, K caption line, E end card. Not four.
- **Device count 0 is legal** and means no device on that slide (11 slides in the
  1-63 half, where the type is the composition). Never assume one or more.
- **`treat` is ambiguous by design**: device arrangement for templates 1-63, type
  treatment for 64-100. Do not read it as type for the first 63.
- Three fields are coming from the design workers, merged into one file of 100:
  `dir` (art direction line), `roles` (base, type, accent, frame), `screens`
  (which uploaded screens each slide uses, and in what order). Design the record
  assuming they exist. `roles` is what makes recolouring into a user's palette
  possible at all; `screens` is what stops a five-slide set repeating a shot.

Until the merged file lands: capture gate green, then the four axes and the
seven (later eight) fallback primitives.

## Cross-template similarity check (to build)

Tuple uniqueness does not prove the drawings differ. The risk is in the drawing,
so check the drawings.

- Reuse the structural signature the capture gate already collects per slide:
  element kinds, count, positions, sizes, weights, transforms.
- Render all 500 slides (100 templates x 5) and take a signature per slide.
- Compare every pair of slides from *different* templates; flag pairs matching
  above a threshold.
- Weight the comparison toward **device arrangement and type placement**. Surface
  and treatment are allowed to match: two slides sharing a surface and a
  treatment are meant to look related. It is arrangement plus placement matching
  that makes a swipe feel like the same card.
- Tune the threshold until it is quiet on the hundred, then keep it as a test
  that fails the build when a new primitive makes two templates draw alike.

Report it alongside the capture number. This replaces the manual cross-template
review that caught 30 templates moving in 10 ways, then 9 moving in 1.

## Capture: accumulated transform (next change, with the trap)

Gate today: 130 slides, 66 pass, 64 fail, 10-12s.

The remaining displacement is devices inside a crop container whose ancestor
rotates. The element's own layout box is right; its centre is moved by the
ancestor, and the rect is the clipped region, so the centre is wrong.

Capture per element: the accumulated matrix from the element to the slide root,
plus the origin it composes about.

Traps, in order of how expensive they are to discover:
1. Compose around each element's **transform-origin**, not its centre. A parent
   rotation about a top-left origin moves a child differently from the same
   rotation about its centre. Composing about the wrong origin makes the
   displacement smaller and changes its sign, which looks like progress.
2. If any element in the chain sets a non-default transform-origin, it must
   survive into the object.
3. Store the accumulated transform as **fractions of the slide box, never
   pixels**, so a re-render at a different card width needs no re-capture.

Count mismatch (3 vs 4 on end cards) is a separate bug: the object render draws
one element more than the template. Chase whether the icon is captured twice or
the object canvas draws a body the template does not.

Do not run the cross-template similarity check until this gate is green.

## Resolver wiring: acceptance criteria (next deliverable)

The 26 compositions are signed off as they render with the sample copy. Wiring
them through `resolvePlacement` must not move type on a sample render.

1. **Sample-preservation test.** Render all 26 with the sample copy before and
   after the change; report every slide where the type moved by more than ~2% of
   the card. Those are for the parent to look at, not to absorb.
2. **Long copy may move and may fall back.** Preferred box first; if the copy
   does not fit at the floor (4.5% of card width), take the next candidate that
   fits. Report how often the second candidate is taken.
3. **Unfittable slides.** Report slides whose copy fits no candidate at the
   floor. Those need a bigger preferred box or a shorter copy budget, not a
   smaller floor.
4. **Mask ceiling.** About 40 characters for a mask box (Poster's cover circle).
5. Off canvas must reach zero; overlaps and text-on-device must fall with the
   fallback, not by tuning the check.

Current numbers when this was written: composition 155 flagged (115 overlaps,
82 text-on-device, 16 off canvas), capture 260/260 at 19.0s, similar 193 pairs.

## Next deliverable: convert templates 1-6 to the descriptor path

Per template, not as a total:
- bodies from the arrangement primitives,
- headline through the resolver (collision-aware, refusal path),
- sample preservation checked and reported for that template alone (0 slides
  moved is the pass),
- composition check re-run.

Plus the shortfall list: which of 1-6 the fourteen arrangement primitives cannot
express, and what each needs instead. The vocabulary being wrong on six means it
is wrong on a hundred, so this is the cheapest place to find out.

Do not convert 7 onwards until the six are reported.

Known from the last attempt: box fitting cannot fix the collisions (they are
positional), so the resolver needs the bodies the descriptor path produces. That
makes this conversion the blocking step.

## Geometry: measured beats referenced

A template's composition has two possible sources: the render that was signed off, or the reference image a direction was drawn from. They are not the same numbers.

**Rule: for templates 1-26 the measured render wins.** The signed-off render is the approved artefact; the kit's reference geometry is a direction. Where they disagree the render is used, and the kit's numbers are recorded rather than applied. Atlas cover, for example: measured 0.0857 of card width at 0.48 wide, kit 0.105 at 0.34 wide. Both are defensible drawings; only one is what was approved. From 27 onwards the kit's file is the only source and is used as given.

**Rule: kit geometry for slides 2-5 is a rule, not a measurement.** The kit has a reference image per template and that image is the cover. Slides 2-5 were derived from the template's rhythm: device count from the slide list, type position from the placement letter. So a cover is faithful to a reference and the other four are the app's own composition guided by the rhythm. Do not describe a slide 3 as measured, and do not defend one on the grounds that it is.

**Rule: a slide has slots, not a headline.** `src/data/geometry.json` holds, per slide, a list of text slots (role, box, size, weight, line height, tracking, rotation, alignment, transform, italic, family) plus the device boxes. 74 of the 130 slides carry more than one slot, and the kit file shows 102 of 315. Modelling a slide as one headline is how a line ends up wrapped into three inside a box meant for one word: Monolith's cover sets "Stronger" and "every week." as two slots either side of the device, and a single-slot model drew the whole line into the first box.

**Rule: decorations belong to the slot.** Ledger's small-caps headline carries its hairline rule inside the same element, so the slot carries the rule's own box too. A renderer that adds the rule itself will disagree with the approved render by the rule's height.

**Rule: placement O means printed over the device on purpose.** The resolver never asks O for clearance; it returns its first candidate. Every other placement must clear the bodies or refuse.

Where the number is wrong, check the instrument first. Three times in this build the measurement harness was at fault and the layout was not: devices paired by text, a selector that omitted icons and photos, and a single-slot extractor.

## Kit geometry: conventions carried into the merge

Both halves of the kit geometry are in `src/data/kit-geometry.json`, 74 templates (27-100), folded into the same slot shape `src/data/geometry.json` uses for the measured 26. Each slide records `measured: true` only for covers.

**Rotation is a field, not baked into the box.** The second half's boxes for rotated elements are axis-aligned bounds of the rotated block, which is a different thing from a box plus a rotation. Those records carry `bounds: 'axis-aligned'` and their rotation, so a consumer can recompute the true box instead of trusting a bound that has already lost the rotation. Ten text elements are rotated 90 degrees.

**A device is clipped by the card, not by itself.** `crop: null` means the clip is the card edge: a device that looks cropped is cropped because its box runs off the card. This is the convention for both halves. The alternative, clipping inside the device, looks identical in a reference and completely different on a card of another aspect, so it is not used.

**Template 91 changed after the kit was cut.** Its bottom-right caption sat in white over pale snow and ran past the card edge; the fix is dark ink and its reference PNG re-rendered. The PNG in the kit in hand is one revision behind. Nothing else was re-rendered.

## The reference is usually narrower than the thing being measured

Five times in this build a check reported a defect and the defect was in the check. The shape is the same every time: the reference the comparison is made against was narrower than the set it was measuring.

- Devices were paired by their text, so two devices showing the same words counted as one.
- A selector read only elements with a hook, so icons and photographs were invisible to it.
- The extractor took the first headline element, so a cover that sets its headline in two fragments recorded one of them and the other vanished.
- A rotated block's bounding rect was recorded as its box, so a two-line lockup became a square.
- The measurement baseline contained only the slots that drew under the sample copy, so a caption that the sample hid reappeared under other copy and was counted as a collision the copy caused.

Before changing a design because a number looks wrong, check the set the number was taken over. A baseline is every slot, every device, every drawn element the template has, not the subset that happens to draw under one line of sample copy.

## The pictures are the spec

There are two descriptions of every template: the reference image and the canonical text record. They disagree, and every layer built from the text alone has drifted from the picture: geometry from a default, `surf` saying "flat" where the reference is a photograph, screen lists empty where the reference has a phone, a photograph chosen from a sentence rather than from the material it was supposed to match.

**Rule: where the record and the picture disagree, correct the record.** The reference is the artefact the user was shown.

**Rule: a ground's material comes from its reference.** Crop a region of the reference that has no device, no type and no rule over it, composite the generated weave over it at card scale, and export it as WebP at the size the card draws it. Bloom's ground is 18 KB and loads only for Bloom. Generated turbulence alone reads as a gradient with noise; the photograph carries the folds and the directional light, and the generated layer carries the detail that survives at card size.

**Rule: a device on a ground with depth casts a shadow.** On a flat colour field a shadow is decoration; on a photographic or textured ground it is what makes the device look like it is lying on the material rather than pasted over it.

## The order of work for a template that has a reference

1. Measure the device box and scale off the reference.
2. Measure the type block's box off the reference: where the words actually sit, at what size, and where the line breaks fall.
3. Only then sample luminance at those two measured boxes, and grade the ground to match those numbers.
4. Set the type and place the decoration in the block's flow.
5. Add the device shadow wherever the ground has depth.

The grade is last, not second. A fixed zone rectangle borrowed from one template measures empty ground on the next one, and a card graded to a rectangle nothing sits on is worse than an ungraded one. Where a reference's type is thin and low-contrast so its box cannot be measured reliably, say so for that template and use the whole-card luminance as its guide rather than a rectangle in the wrong place.
