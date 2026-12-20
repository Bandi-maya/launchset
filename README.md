# Launchset

Turn app screenshots into store-ready marketing screens, entirely in the browser.
Static build, no backend, no accounts, no network calls at runtime.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks, then writes dist/
npm run preview  # serves dist/ on :4173
```

`dist/` is plain static files. Host it anywhere that serves files (Netlify, Vercel,
GitHub Pages, S3, nginx). No rewrite rules needed: routing is hash-based.

## What it does

1. **Create** — prompt box, four example chips, eight project types. Screenshot layouts
   is the one wired up in this build; the other seven are shown but marked *Later*.
2. **Inputs** — drop or pick 3 to 10 screenshots. Each file is decoded, downscaled to a
   2000 px working copy and read for platform (iPhone / Android / tablet) from its own
   pixel dimensions. Nothing is uploaded.
3. **Details** — app name, ten themes (plus *Match my screenshots*, which samples the top
   band of the first screen and builds a palette from it), ten layouts, four typefaces.
4. **Setup** — the six store formats at exact pixel sizes, gradient on/off.
5. **Editor** — canvas at the format's true pixel size, per-screen headline and supporting
   line, per-screen layout and theme overrides, add / duplicate / delete / reorder,
   undo and redo, zoom, format switching, export.

## Formats

| id | size |
| --- | --- |
| iOS 6.9" | 1320 x 2868 |
| iOS 6.5" | 1242 x 2688 |
| iOS 5.5" | 1242 x 2208 |
| iPad 13" | 2064 x 2752 |
| Android phone | 1080 x 1920 |
| Android feature graphic | 1024 x 500 |

## How export works

The canvas is a DOM node rendered at the format's real pixel size (a wrapper scales it to
fit the screen, the node itself never changes size). Export clones that node into an SVG
`foreignObject`, embeds the five woff2 files as base64 so the rasteriser cannot fall back
to a system face, and draws it into a canvas at 1:1. What you see is what exports.

- One PNG per screen, plus a ZIP of the whole set (JSZip, in the browser).
- The dialog reports the measured width and height of every file it produced.

## Layouts

Ten compositions that differ in structure, not colour: Spotlight, Panorama, Duo, Bold,
Frame, Band, Split, Cards, Handheld, Label. Each has a portrait composition and a
landscape one for the feature graphic. Long headlines step down a size rather than
overflowing.

## Device frames

`src/assets/frames/*.svg` are hand-authored overlays (transparent screen). One user unit
equals one pixel of the store format, so the screenshot sits at the frame's screen rect
and is clipped to the screen radius. Geometry lives in `src/data/frames.ts`, mirrored from
the frames' `manifest.json`. Swapping a frame is a data change, not a layout change.

## State

One project, persisted to IndexedDB on every change (debounced 450 ms) with images stored
as data URLs. Reload restores the project and the route. Undo/redo keeps 60 steps of the
document; images live outside history.

## Stack

Vite, React 19, TypeScript, Tailwind v4, html-to-image, JSZip, lucide-react.
Fonts: Geist, Inter, Playfair Display, Space Grotesk (all OFL, self-hosted).

## Known limits

- Seven of the eight project types are not built.
- No AI: headlines come from a deterministic bank and are edited by hand.
- One project at a time; there is no project list.
- Exports are PNG only. No Fastlane package, no store upload.
- Uploads are kept as 2000 px working copies to keep IndexedDB small; that is still
  above their display size, so store exports stay sharp.
