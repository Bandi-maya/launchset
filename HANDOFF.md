# Handoff

Written for an agent with none of the conversation this work came out of. Read it before touching the repo; it exists so you do not repeat the day that produced it.

## What this is

A static, no-backend clone of AppLaunchFlow's screenshot composer: Vite + React + TypeScript + Tailwind, everything in the browser. Repo at `/home/sandbox/app`, deployed to GitHub Pages at `https://bandi-maya.github.io/launchset/` (base `/launchset/`).

Standing product constraints: no backend, no fake controls (a control that is not wired does not appear in the UI), no pricing, no purple, the phone browser must work, no sign-in. One line on the Details step says publishing, keyword monitoring and accounts are the only parts not carried.

## Where it stands

- 100 templates are specced, 26 exist in the app.
- All 26 are on the "descriptor path": a slide is drawn from data (arrangement, placements, surface, roles, geometry) rather than from a hand-written component per template.
- All 26 preserve the approved render slot for slot - but see the warning below, the approved render was itself built from a default.
- Three data tables exist and are now wired: geometry, device counts, type treatments.
- `npm run build` passes. Nothing is committed beyond `d30f187`. Nothing is pushed.

## The single most important thing

**The pictures are the spec.** Every template has a reference PNG in `refs26/`. The canonical text record (`/downloads/rhythms-100-canonical-2fc28a7a.jsonl`) and the geometry derived from the old renderer are paraphrases of those pictures, and the paraphrases were wrong in every case where they disagreed:

- the geometry had two device boxes across twenty-six templates, to four decimal places. It was a default, not a measurement, and it was extracted from the renderer we were preserving, so preservation tests passed while the cards were wrong.
- `surf` said "flat" on templates whose references are photographs.
- screen lists were empty on covers whose references have a phone.
- the photograph for bloom was chosen from a sentence in the record and turned out to be an orange adobe wall where the reference is green linen.

So: where the record and the picture disagree, correct the record. Where a fix is blocked by two sources for the same fact (geometry vs override, default vs measurement, record vs picture), the picture wins.

## The order of work for a template with a reference

1. Measure the device region's box, count and framed/unframed mode off the reference.
2. Measure the type block's box: where the words sit, how wide, how tall, where the breaks fall.
3. Only then sample luminance at those two measured boxes and grade the ground to match. The grade is last. A fixed zone rectangle borrowed from one template measures empty ground on the next.
4. Set the type from its treatment (face, weight, case, scale, tracking).
5. Put decorations in the block's flow, never absolutely positioned with a computed offset.
6. Device shadow only where the ground has depth.

## The data files and what each drives

| file | drives |
| --- | --- |
| `src/data/geometry.json` | per slide: text slots (role, box, size, weight, line height, tracking, rotation, anchor, alignment, transform, italic, family, decoration) and device boxes. 130 slides, 219 slots, 74 multi-slot. Extracted from the approved renderer. |
| `src/data/kit-geometry.json` | the same shape for templates 27-100, from the kit. Covers are measured; slides 2-5 are rules, not measurements. Records carry `bounds: 'axis-aligned'` where a rotated block's box has lost its rotation. |
| `src/data/device-counts.json` | device count per template, read off the references. Wired. |
| `src/data/type-treatments.json` | kind, face, case, scale, crop, copy shape per template, read off the references. Wired for face/weight/case/style; the copy shape is not consumed yet. |
| `src/data/cover-fixes.json` | measured cover boxes for atlas, tandem, ledger (tandem and ledger detection failed, see defects). |
| `src/data/descriptors.ts` | the descriptor per template: arrangement, placements, surface, roles, geometry, and per-template overrides (`extraBodies`, `dropBodies`, `overrides` with `top`/`size`/`rule`/`drop`/`color`). |

## Checks

- `npm run build` - must pass.
- `npm run check:capture` - 260 slide passes at two copy lengths; text transform and line height gates. Green.
- `npm run check:composition` - separates intended collisions (present in the approved composition) from copy-introduced ones. Currently 52 intended, 76 introduced.
- `npm run check:fit` - **the gate to trust.** Fails on a box leaving the card, a text block overflowing its box, and a type block overlapping a device region. Names template and slot, writes `/tmp/fit.json`, exits 1.
  **Baseline: 26 cards, 11 failing, 9 with a type/device overlap.**
- `node extract.mjs` - re-measures geometry from the renderer (dev page `#/__extract`).
- `node pres.mjs` - slot-to-slot preservation, approved render vs descriptor render (dev page `#/__pres`).
- `node covers.mjs` then the contact-sheet snippet - renders the 26 covers to `shots/covers/`.
- `node budget.mjs` - bisects a character budget per slot at 1320 and 390 and measures contrast per slot; `IDS=` and `OUT=` env vars scope it, because the full set exceeds one 120s call.

Dev pages are wired in `src/main.tsx` by hash: `#/__check`, `#/__diff`, `#/__similar`, `#/__boxes`, `#/__desc`, `#/__pres`, `#/__extract`, `#/__budget`, `#/__kit`, `#/__all`.

## The eleven failing cards

`atlas`, `ledger`, `halo`, `monolith`, `frame`, `column`, `foundry`, `mosaic`, `signal`, `atelier`, `cascade`.

- Nine are type-on-device: the type block and the device region are placed independently and neither knows the other exists.
- `frame` is off-canvas: vertical type clipped at the top.
- `cascade` overflows its box: headline wider than the box it was given.
- `atlas` and `ledger` may be intended overprints (their references put type over device); the intent rule is not built, so they are counted as failures.

## The next three steps

1. **Intent from the picture.** For each template, measure whether the reference's own type sits over its own device region. If it does, the overlap is by design; if not, our overlap is a defect. Do not hand-set an exception list.
2. **The type box field.** Measure the type block's box off all twenty-six references and place type in its box and devices in theirs. Mark any reference whose type is too thin or low-contrast to bound reliably, and use the card minus the device region for that one rather than inventing a number.
3. **Re-render and re-run `check:fit`.** If the type box clears seven of the nine, the placement model is sound and the rest is data. If it clears two, the model is wrong at a deeper level and that is worth knowing before any more templates are converted.

## Checks that were voided, and why

`#/__all`, the board that draws all hundred cards, is 288,800 px tall. Chrome refuses to screenshot an element that far off-screen, so a render pass over it silently produced images for the first rows only: the pass reported "100 rendered" with 46 files on disk, because the loop counted iterations rather than files. Every verdict passed on the missing cards was passed without an image.

**Voided on that basis:** the batch 1 sixteen-card verdicts ("9 of 16 do not ship"), the "4 ship, 3 ship with a note, 9 do not" verdict, and any record change that came out of them. Re-take them on a complete render pass; where a fix addressed a problem that turns out not to exist, revert it rather than leaving it in because it is harmless.

**Fixed:** `npm run check:renders` compares the record count with the files on disk, requires every file to exist and to be larger than a trivial size, and exits non-zero when either fails. A render pass is not complete until that passes. The card-by-card render route (`#/__one?id=<slug>&s=<n>`) exists because a single card at the origin is the only thing a browser will screenshot reliably.

## Vendored files with local changes

`src/lib/sample-screens.js` is vendored and is **not** to be edited casually, with one exception that is already in place:

- Line 8 is the library's CSS reset. It shipped as `*,*::before,*::after{...}`, unscoped, and the library injects it into the main document the first time any card draws. Being unlayered it beat every Tailwind spacing utility, so in the built app `px-4` computed to zero, cards lost their padding and the Use button was clipped. It is scoped here to `.scr,.scr *,.scr *::before,.scr *::after`.

**A re-vendor must reapply that scope**, or the layout break returns silently and looks exactly as it did. Do not move the scope into a wrapper stylesheet: a wrapper would need `!important` to beat a rule the library injects at mount, and that arms race is worse than one documented edit.

## Mistakes that cost the most, so you do not repeat them

**The instrument was wrong seven times, the design never.** In order: devices paired by their text; a selector that omitted icons and photos; an extractor that took the first headline element so split covers lost half their type; a rotated block's bounding rect recorded as its box; a measurement baseline that contained only the slots that drew under the sample copy; a capture page that stacked five slides on top of each other so every "slide match" compared a card with itself; and a union-of-text-boxes measure that reported a dropped caption as movement.

**A clean sheet is not evidence.** A green gate that cannot fail is worse than no gate. Break every check deliberately once and record the broken number next to the fixed one.

**Written is not wired.** Three tables existed on disk for two runs and nothing read them; fourteen cards kept the wrong device count while the count file said otherwise. Before believing a table, `rg` for its import.

**Do not tune a threshold until a check goes quiet.** Report the pairs and let a human decide.

**Do not report a number from memory.** Read it out of the file you just wrote. Prose said orbit slide 2 was 13 characters when the file said 96, and the file was right.

**Never re-baseline a falsified prediction silently.** State the correction and the real cause.

**A budget slightly too generous is worse than one slightly tight.** Bisect against the real copy pool, at the narrow card as well as the design card; the phone number is the one that binds.

## Environment

- `/memory/` is read-only context, never edited.
- The tools box has no internet; the workspace box does (Wikimedia Commons reachable, rate-limited; Openverse throttles anonymous callers to nothing, and its cloth results are flat swatch scans with no folds, which is the wrong material for a photographic ground).
- Reference PNGs are 600x800. That is the only copy; a full-card crop from one is a 4x upscale.
