# Brand palette from an app icon

An icon in, five roles out, every pair measured against WCAG AA, and a reason for
each choice. It runs entirely on the device: no upload, no server, no
dependencies, no network calls.

This is the honest half of "paste your app and it recolours the templates". The
URL half needs a proxy and this product has no server. Reading the icon's own
colours does not, and it works offline.

## Use

```ts
import { extractBrandPalette } from './brand-palette'

const palette = await extractBrandPalette(file) // File, Blob, ImageBitmap, data URL
palette.roles.background.hex // '#64170C'
palette.roles.accent.hex // '#EA7C6B'
palette.roles.accent.reason // why, with the numbers
palette.contrast.foregroundOnBackground // 12.58
palette.checks // every pair, its ratio, its required ratio, pass/fail
palette.cases // the hard cases that were detected, and what was done about each
palette.fallback.used // false, or true with the reason
```

`extractBrandPaletteWithPath()` returns the same palette plus `path: 'inline' |
'worker'` and the milliseconds it took, which the demo displays.

Two adapters, both structural so nothing here imports the app:

```ts
toLaunchsetPalette(palette) // the Palette shape src/data/palettes.ts already uses
toTemplateRoles(palette)    // { base, type, accent, frame } for a descriptor
```

## The five roles

| role | how it is chosen |
| --- | --- |
| background | the colour covering the most of the icon, unless the icon is a ramp (then its strongest end) and unless the accent would need a long move to be legible on it (then the same hue at a deep shade) |
| foreground | the icon's own colour with the most contrast on the ground; if none clears 4.5:1, white or black by the ground's tone |
| accent | saturation^1.15 × share^0.35 over colours with real area, lifted or dropped in lightness along its own hue until it clears 4.5:1 |
| secondary | the next distinct hue (≥25° and ΔE 18 from the accent), else the accent's hue rotated 32° |
| neutral | the icon's own low-chroma tone, else a mix of ink into ground, lifted to 4.5:1 |

A colour below 0.5% of the icon cannot be the accent. Two pixels never become a
palette.

## The hard cases, and what actually happens

| icon | detected by | what the module does |
| --- | --- | --- |
| flat, one colour | largest cluster ≥ 97% | no second colour exists: ink is black or white by the ground's tone, the accent is that hue at 0.75 saturation, and the ground moves to a deep shade so the accent can clear AA |
| two colours | exactly two clusters ≥ 3% covering ≥ 95% | both recovered and used as ground and accent; the ink becomes white or black because five roles need five colours |
| gradient | ≥ 5 clusters, top ≤ 35%, ≥ 0.2 lightness spread, ≤ 30° hue spread, edge density < 0.03 | the ground is the end furthest from mid-grey, the far end comes back as `backgroundAlt` for a second stop |
| photograph | ≥ 8 clusters, top < 50%, edge density ≥ 0.01 | the dominant cluster is the ground, the ink is the icon's own extreme if it clears AA, else white or black |
| black and white | < 2% of the area carries chroma | no hue is invented: accent and secondary are mixes of ink and ground, stated as derived |
| transparency | > 2% of pixels not fully opaque | pixels under alpha 16 are skipped and every share is of the opaque area, so the margin does not dilute the palette |
| sliver | the most saturated colour covers less than the 0.5% floor | it is reported and excluded; the accent comes from a colour with area |

The cases are all listed in `palette.cases` every time, with `detected` and a
`handling` string carrying the numbers that triggered it, so a caller can show
"not a gradient" as easily as "this is a gradient".

## Contrast, and the fallback

Every shipped pair is measured with the WCAG 2.1 relative-luminance formula
(`(L1 + 0.05) / (L2 + 0.05)`, sRGB linearised at 0.03928) and the numbers are in
`palette.checks`:

- foreground on background ≥ 4.5:1
- accent on background ≥ 4.5:1, and the reverse (a ground-coloured label on an accent pill) too
- neutral on background ≥ 4.5:1
- secondary on background ≥ 3:1 (decorative, AA large)

If a role cannot reach its target, the documented fallback in `FALLBACK_ROLES`
replaces that role, the palette is re-measured, and `fallback.used` says which
role and why. If even that fails, the whole palette is the fallback. `passes` is
false only if something went wrong that the module could not repair.

## The worker

Above `WORKER_PIXEL_THRESHOLD` (1,000,000 source pixels) the file goes to a Web
Worker, which decodes, draws and quantises it, so the main thread never touches
its pixels. The size is read from the file header (PNG IHDR, JPEG SOF) before any
decode, because deciding after a decode would already have paid the cost. A
blocked worker (strict CSP, no module workers) falls back to the inline path.

Measured in headless Chrome on the development machine, inline path, warm:

| source | decode | quantise | total inline |
| --- | --- | --- | --- |
| 256 px | 1.9 ms | 8–14 ms | 18–24 ms |
| 512 px | 5.8 ms | 14 ms | 24 ms |
| 1024 px | 17.7 ms | 8.5 ms | 26 ms |
| 2048 px | 70.5 ms | 10.3 ms | 81 ms |
| 4096 px | 244 ms | 9.4 ms | 254 ms |

A 4096 px icon would freeze the editor for a quarter of a second, which is why the
switch sits at a megapixel. A store icon is 512 or 1024 px; both are read off the
main thread.

## The demo page

`npm run dev`, then open `/src/brand-palette/demo.html`. It is its own entry, not
a route in the app: this module has to be wireable by the editor owner without
touching `main.tsx`. Drop an icon or click one of the six, and you get the five
role cards with their reasons, the measured contrast table, the detected cases,
the diagnostics, and the same palette drawn on three real templates.

The templates are drawn by the existing `DescriptorSlide` with a different
`roles` map handed in. The renderer is not modified: the demo imports it and
passes data.

The six icons in `icons/` are generated by `icons/make-icons.mjs` (no
dependencies, node's zlib only): a flat one, a gradient, a photographic one, a
black-and-white one, a transparent one and a two-colour one. `icons/fixtures.ts`
holds the same six at 96 px as base64 RGBA so the tests can run on real pixels in
Node.

## Tests

```bash
npx vite build --ssr src/brand-palette/palette.test.ts --outDir tmp/test --emptyOutDir false
node tmp/test/palette.test.mjs
```

No test framework: a failure throws, so the run exits non-zero. The bundle is
built with the Vite that is already here because Node cannot resolve the
extensionless TypeScript imports on its own.

Seventeen tests. The ones that matter:

- the WCAG formula against published values (21:1, #767676 on white at 4.48:1)
- the documented fallback is legible on its own
- each of the six hard cases, on the real icons, including that the five roles
  come back as five distinct colours
- the quantiser recovers two colours exactly
- a three-pixel magenta highlight never becomes the accent
- the same pixels give the same palette twice
- 60 generated icons: none may ship a pair below its target
- PNG and JPEG header sizes are read without decoding

## Files

| file | what it is |
| --- | --- |
| `color.ts` | sRGB, HSL, ΔE, the WCAG luminance and contrast functions, the lightness walk |
| `quantise.ts` | area-weighted histogram, median cut, k-means, deterministic |
| `palette.ts` | the types, the measurement, the case detection, the gate and the fallback |
| `roles.ts` | the five role decisions |
| `decode.ts` | image to RGBA at 256 px, and header-only size reading |
| `worker.ts` | the worker entry |
| `index.ts` | the public API and the worker switch |
| `adapter.ts` | the editor's Palette shape and the template role map |
| `demo.html`, `demo.tsx` | the demo page |
| `palette.test.ts` | the tests |
| `icons/` | the six test icons, their generator, and the pixel fixtures |

Nothing outside this directory is touched: not the renderer, not the descriptors,
not the editor's components, nothing under `src/data`, not `main.tsx`.

## Known limits

- The quantiser works in sRGB. Two colours that differ in hue but not in sRGB
  distance (rare in icons) can merge.
- The neutral is sometimes an antialiased rim colour rather than a designed grey,
  because that is a colour the icon really has. Its reason says which it is.
- A one-colour icon cannot give a second colour, so its accent is the same hue at
  0.75 saturation. The reason says so instead of pretending otherwise.
- A two-colour icon's accent and ink are the same colour by nature; the module
  keeps the accent and moves the ink to black or white so the five roles stay
  five colours.
- No colour management: the pixels are read as sRGB, and an icon with an embedded
  Display P3 profile is not converted.
