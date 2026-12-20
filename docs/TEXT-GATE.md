# The type gate

`node scripts/text-gate.mjs` — six assertions over the text on every rendered
slide. It measures glyphs, not boxes.

## Why it exists

Three cards looked at in one evening produced three text faults, and the person
looking carefully found one:

| card | what was wrong | why nothing caught it |
| --- | --- | --- |
| terrace (021) | a headline fragment laid across the first phone | the box was exactly where the record put it |
| loom (017) | the first line's last glyph past its own box edge | a box-to-box check cannot see a glyph leave a box |
| bloom (002) | a headline that says "total balance" twice | no assertion looked at the copy |

The existing gates all compare boxes. The box is the one thing that was always
right, so a box-to-box check passes while the card is visibly broken. This gate
rasterises each block in isolation, reads the bounding box of the ink it paints,
and decides from that.

## What it asserts

| # | assertion | decided from | fails when |
| --- | --- | --- | --- |
| 1 | `clipping` | glyph ink vs the block's own box | ink crosses the box's left or right edge by more than `TOL` |
| 2 | `duplication` | text block quads | two blocks on a slide overlap by more than 1px² |
| 3 | `text-over-device` | text block quad vs device quads | they intersect by more than 1px² |
| 4 | `safe-margin` | text block quad vs the card's margin | a block crosses the 3.5% margin; reports the edge and the distance |
| 5 | `repetition` | the block's own copy | a phrase of two or more words occurs twice inside one block |
| 6 | `placeholder` | the block's own copy | empty, whitespace, `{{token}}`, `undefined`/`null`/`NaN`, lorem |

Repetition is deliberately scoped to one element: a headline and a caption may
share a word, and two slides may share a line. Only a block that repeats itself
inside itself fails.

## How the ink is measured

For each `[data-text]` block:

1. the block's own box is read with its rotation removed, so the box is the one
   the record placed, sub-pixel exact;
2. the block is cloned into an opaque white probe with the same inline styles,
   rotation off, ink forced to black, and any `data-rule` decoration removed;
3. the probe is sized to the block's *content* (`scrollWidth`/`scrollHeight`),
   not to its box, so a word wider than its box is measured in full instead of
   being cropped by the probe;
4. the probe is screenshotted and the bounding box of every pixel darker than
   240 luminance is the ink box;
5. the ink box is mapped back into the block's frame, and rotated with the block
   for the assertions that work on the card.

Vertical ink outside the content box is **reported, not failed**: a line height
below 1 puts ascenders and descenders outside the content box on purpose, on
every card that uses a tight line height. It is in each slide's JSON as
`verticalInkOverflow`.

## Nothing is skipped silently

A block that cannot be measured is written into the slide's `unresolved` list
with a reason: no ink, a zero-size box, a block too large to isolate, a
screenshot that failed. A card the renderer refuses to draw is unresolved with
the renderer's own reason. A card with no text blocks at all is unresolved too.

## Fixtures

`node scripts/text-gate.mjs --fixtures` renders `#/__textfixtures` and checks
each fixture's verdict against what it declares:

- four cards that must pass, including a near-miss for repetition across two
  elements and a near-miss for tight line heights;
- one card per assertion that must fail it, plus three placeholder variants.

A fixture that cannot fail is not evidence. If the gate stops catching one of
them, the gate is wrong and the fixtures say so.

## Cross-check

`node scripts/text-gate.mjs --cross-check atlas-2,halo-3,...` measures the same
blocks twice: once through the probe, once by screenshotting the real card with
one block hidden and taking the bounding box of the pixels that changed. Two
independent measurements of the same glyphs. Where they disagree, the reason is
written next to the numbers.

## Running it

```bash
npm run dev                     # the gate drives the dev server
node scripts/text-gate.mjs                      # all 500 slides
node scripts/text-gate.mjs --from 1 --to 20     # a slice, by template ordinal
node scripts/text-gate.mjs --fixtures           # the fixture set
node scripts/text-gate.mjs --images terrace-1   # also write card PNGs
```

Writes `out/text-gate/slides/<card>.json` (one per slide), `summary.json`,
`failures.json`, `unresolved.json`, and `fixtures.json` / `cross-check.json`
when those modes run. Exits 1 when any card fails.

Thresholds: `TOL` (1.0px), `MARGIN` (0.035 of card width), `OUT`, `BASE_URL`.
They are not tuned to quiet the gate; a pair of numbers closer than the
threshold is reported, and a human decides.
