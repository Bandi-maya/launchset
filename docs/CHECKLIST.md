# Launchset — checklist against AppLaunchFlow

Two lists, merged: the build batches (A–H) and the independent gap audit (G1–G46).
A row is closed only when the thing exists and works in Chrome.

## Closed in this build

| # | Item | How it closes |
| --- | --- | --- |
| G1 | Templates library | 18 named templates with a full-set preview and one-tap Use, on the projects page |
| G2 | Try your own screen | Dialog: one upload, headline, three finished covers, opens the chosen one |
| G3 | Covers vs full sets | Covers / Full sets filter on the gallery |
| G5 | Global shell | Header with Import, Preview my screenshot, Create, search and sort on the projects page |
| G8 | 404 | `#/` unknown routes render a real 404 with Go to projects and Go back |
| G10 | Prompt routes to a type | Prompt still sets style; the type cards now open real surfaces (see G11) |
| G11 | Project types | Screenshots, Graphics, App icon, Store listing, Landing page, Translations, Promo video all exist as working surfaces; Keyword Monitor removed |
| G13 | Device class | Detected Phone / Tablet / Desktop with a manual override that sets the default format |
| G16 | Default platform | iOS / Android on the Details step, drives sizes and frames |
| G18 | Logo | Upload on the Details step, stored with the project |
| G19 | App category | Ten store categories, feeds the copy engine |
| G20 | App context | 4000-character field with counter, feeds the copy engine |
| G21 | Generate step | "Generate screenshots" writes a headline per screen from name, category and context |
| G23 | Left rail | Studio tabs across every product surface, reachable from the projects menu |
| G24 | Layers panel | Layers tab: text and pill elements, per-row select, front/back, delete |
| G25 | Whole-set canvas | "All screens" shows every screen side by side, click to open one |
| G29 | Element model | Text and pill layers with colour role, align, size, position |
| G30 | Direct manipulation | Drag a layer on the canvas, selection outline, click empty space to deselect |
| G31 | Properties panel | Per-element text, size, colour role, align; per-screen background image and opacity; colour roles |
| G32 | Device variants | Frame / Bare, per format override with "use for every format" |
| G33 | Screenshot replacement | Replace screenshot in place, keeping copy, layout and layers |
| G34 | Copy per slide | Deterministic engine: context features, category angles, one line per screen |
| G36 | Bundle export | Download bundle: every store size, folder per language then platform |
| G38 | Format coverage | 25 formats, full store matrix plus social and ads |
| G11 | Type cards | Seven type cards on the create step; picking a non-screenshot type lands in that studio area after the set is built |
| H | Library and tabs | Composed library thumbnails (theme, headline, device), folders with a filter, and the project area tab bar in the editor |
| G39 | Graphics | Studio → Graphics: template, 1–3 screens, 12 social/ad sizes, ZIP export |
| G42 | App icon | 21 sizes from a 1024 master, letters or screenshot artwork, gradient/solid/custom |
| G43 | Store listing | Length-ruled fields with counters, keyword packer, text export |
| G44 | Landing page | Single-file HTML export with embedded screens, live preview |
| G40/G41 | Promo / device video | Canvas + MediaRecorder: full-screen or on-device, 3 sizes, WebM export |
| G4/G26 | Versions | V1 / V2 dropdown in the editor bar, sparkle adds a direction with the next layout and theme, switching restores that direction's style |
| G5 | Global shell | Sidebar drawer with New project, Projects, Templates, Help; header keeps Import, Preview my screenshot, Create |
| G6 | Projects entry | Projects list reachable from the sidebar, plus search, sort, rename, duplicate, delete, import and export |
| G7 | Help | Help and shortcuts panel with the four steps and the keyboard list, from the sidebar |
| G9 | Change type | Step one is a button after you leave it and returns to type selection |
| G28 | Editor platform and device | iOS / Android and Phone / Tablet / Desktop selects in the editor bar, each setting the matching format |
| G22 | Setup contents | Setup carries the language selection; chosen languages persist into the project and the bundle export |
| G27 | Language selector | Translations studio: per-language copy, preview, folder-per-language export |

## Open

| # | Item | What remains |
| --- | --- | --- |
| G14/G15 | Input wording, WebP | Wording only; WebP accepted |
| G17 | Import app details | Backend-only store lookup, left out rather than stubbed |
| G35 | Copy check | Kept |
| G37 | Publish to stores | Backend-only, left out |
| G45 | Keyword monitor | Removed, needs live store data |
| G46 | Accounts | Out of scope by design |
