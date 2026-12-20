# Reference walk: AppLaunchFlow, as a visitor

Walked 20 Dec 2026 on the live site with a signed-out browser. Every screen below was read from the live DOM and photographed; screenshots are in /downloads/cloud-browser-20261220-04*.png.

## Shell

- Marketing site: centred nav (logo left; Features, Examples, Inspiration, Pricing, Blog; Log in; black "Start Free" pill right). Wide 1440 container, generous vertical rhythm, serif display type for headings with an italic word ("Store-ready assets in minutes.").
- App shell: 56px header, hamburger left, page title "Create new project", search-settings icon right. No sidebar until the hamburger opens.
- Stepper: centred pills with connector rules. Done steps are green with a check, current is a blue pill with an icon, future steps are grey. Step one reads "Screenshot layouts" with a chevron that reopens creation type.
- Footer of every wizard step: Back (ghost, left) and a blue primary (right), on a white bar.

## 1. Templates library (/inspiration/templates)

- Display heading "App Store screenshot *templates*", sub-line, two text links ("Read 12 app breakdowns", "Explore 20 Studio examples").
- Right: black pill "Preview my screenshot" plus a caption "Try three layouts without signing up."
- Tab row: Gallery, Categories, Styles, Templates (active, underlined), App studies, Top charts, Design awards, Saved.
- Toolbar: "All templates 26", search box, Covers / Full layouts filter, grid/list toggle.
- Each card: a full-set preview strip of five screens side by side, each screen its own composition; then name, one-line art direction ("Slate — Oversized type and angled phones"), a bookmark, and "Use template".
- Use template goes to /upload?create=screenshots&templateId=<id>. The 26 names: Slate, Journal, Palm, Duet, Bento, Travel, Sunset, Acclaim, Bold, Finance, Clean, Glam, Care, Story, Wellness, Neon Card, Service, Studio, Zen, Shout, Icon, Coral, Chip, Beauty, Marketplace, Default.

## 2. Try your own screen (modal)

- Centred modal on a dimmed page, close X top right.
- Left column: heading, sub-line, dashed upload button ("Choose PNG, JPEG or WebP"), "Cover headline" field, black "Use <template> in Studio" button, footnote.
- Right: three cover previews side by side (Coral, Story, Slate), each a full cover with the uploaded screen, name under it; the selected one has a blue border and blue name.
- Preview images update live with the typed headline.

## 3. Create and inputs (/upload?create=screenshots)

- Heading "Upload your app screenshots", sub "Use at least 3 real screenshots from your app, then choose a style to customize."
- Empty state: one large dashed dropzone, upload icon, "Drop screenshots or browse", "Min 3 • Max 10 screenshots".
- With files: the dropzone collapses to a slim bar ("Drop more screenshots or browse / 4 of 10 added · up to 6 more"), below it a row of plain thumbnails with a remove button each.
- Then a bordered detection bar: "Detected: Phone" pill on the left; Phone / Tablet / Desktop buttons right-aligned, current one outlined blue.
- Continue is disabled until 3.

## 4. Details

- Heading "About your app", sub "Optional: add your app name, category, or store listing to personalize your Screenshot layouts."
- DEFAULT PLATFORM: two large segmented cards (iOS with the Apple mark, Android with the Play mark), selected one outlined blue.
- APP NAME (optional): full-width field, placeholder "Enter a working name".
- Blue link row with a small app icon: "Already published? Import app details".
- Collapsible "Add more details / Category, logo, and app context" with a chevron; open by default is false, opens to:
  - two columns: LOGO dropzone ("Drop your app logo or browse / PNG, JPG up to 2MB") and APP CATEGORY select ("Select a category…");
  - APP CONTEXT textarea with placeholder and a 0 / 4,000 counter.
- Primary action reads "Generate screenshots" with a sparkle, not Continue.

## 5. Sign-in gate (not reproduced)

Centred modal, logo, "Sign in to continue", "Create an account or sign in to generate your assets", four provider buttons, "Or continue with email", email and password, blue Sign in, "Don't have an account? Sign up". The user has said no accounts, so we keep the action and drop the gate.

## 6. Editor

Not reachable without an account. Their own marketing screenshot shows: left icon rail (Hub, Screenshots, Graphics, Promo Video, Mockups, App Icon, ASO Copy, Keywords), Layers panel with + Group and + Add Element, the whole set side by side on one canvas, a floating text toolbar (B/I/U, align, font, size, LH, colour, delete), and a Properties panel (Add Element, Element/Theme tabs, Overflow, Layer order, Edit Text, Width, Rotation, Background Fill, Opacity, Drop Shadow, Delete Element). The remaining editor detail has to come from that screenshot and from behaviour we can infer, and I will mark anything inferred as inferred rather than presenting it as observed.

## What we change to match

1. Our create step drops the type-card grid and matches theirs: step one is the chosen type with a chevron, then Inputs, Details, Setup. Type choice moves to the projects page and the marketing entry.
2. Inputs: slim drop bar with "N of 10 added · up to M more", plain thumbnails with remove, and the detection bar with the three device buttons right-aligned.
3. Details: platform as two large segmented cards, then app name, then the import link row, then the collapsible "Add more details" with logo and category side by side and the context field with its counter. Primary action becomes "Generate screenshots".
4. Templates: 26 named combinations, each with a five-screen strip preview, a bookmark, and Use template that loads that combination into the editor.
5. Studio becomes their left icon rail; the Translations tab becomes the editor's language control; the bundle dialog becomes a single "Download Bundle" action.
