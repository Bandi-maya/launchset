---
title: Why the export sizes are what they are
route: "#/guides/why-these-sizes"
description: Where each number in the format list comes from, and why the export renders at 1:1 instead of scaling a big canvas down.
updated: 2026-12-20
---

# Why the export sizes are what they are

Every size in the format list is a number a store published. None of them were chosen for looking good. This page says where each one comes from, so you can check it yourself and so you know what to do when a store changes a number.

## The App Store sizes

Apple publishes an exact size per device class. The editor carries the ones people actually upload:

- 1320 × 2868, the 6.9 inch iPhone. This is the largest current iPhone size, and Apple scales it down to the smaller slots if you do not supply them. It is the sensible default for a new listing.
- 1290 × 2796 and 1179 × 2556, other current iPhones. Included because some teams want to control the medium slot instead of letting it be scaled.
- 1242 × 2688, the 6.5 inch slot. Still accepted, still what older listings use.
- 1242 × 2208, the Plus sized home button slot. Legacy, and still accepted.
- 2064 × 2752 and 2048 × 2732, the 13 inch iPad and the older 12.9 inch. Both sit in the required iPad slot.
- 1668 × 2388, the 11 inch iPad, and 1668 × 2224, the 10.5 inch.

Apple's full list has more rows, including the Duo and the Watch. The editor carries the ones that cover a normal phone and tablet launch.

## The Google Play sizes

Play does not publish a size list. It publishes a range, a ratio and a count. The editor's Play formats are the conventional ones inside that range:

- 1080 × 1920, the standard Android screen. 9:16, inside 320 to 3840, ratio 1.78, well under the 2.3 limit.
- 1200 × 1920 and 1600 × 2560, the 7 inch and 10 inch tablet slots. Both are inside Play's 1080 to 7680 range for large screens.
- 1024 × 500, the feature graphic. Play's own number, not a range.

Because Play accepts a range, you can export at a bigger size and it will still work. 1080 by 1920 is the size that matches what most Android phones actually render, which is why it is the default.

## Why 1:1 and not a big canvas scaled down

The canvas in the editor is the format's real pixel size. Text is laid out at that size, not drawn large and shrunk.

That matters for two reasons:

1. Type does not resample. A headline laid out at 1320 pixels wide and exported at 1320 pixels is crisp. A 2640 pixel canvas exported at 50 per cent is usually fine and occasionally not, depending on the font's hinting and the renderer.
2. What you see is what you get. The canvas on screen is scaled to fit your window, but the node behind it never changes size, so the export matches the preview.

## Why PNG and not JPEG

PNG is lossless, and store screenshots are mostly flat colour and type, which is where JPEG shows its worst artefacts: coloured fringes around letters.

The cost is file size. A 1320 by 2868 PNG of a flat background with text is usually well under a megabyte. Google Play's limit is 8 MB per screenshot, so there is room. Apple does not publish a screenshot size limit on its specification page.

## Why the social and ad sizes are in the same list

They are the other places a screenshot ends up: a link preview, a post, a banner. They are not store slots and no store validates them. They are in the list because the composition is the same and re-exporting at 1200 by 630 takes one click, not a second project.

## When a store changes a size

The list will drift. Apple added the Duo slot and set an April 2027 deadline for it. When a store changes a number, the store's own page is the truth and this list should be updated to match. If you export a size that a store no longer accepts, the upload fails, which is the good failure: it fails before a reviewer sees it.

## Where this comes from

Apple, Screenshot specifications, https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/, and Google Play Console Help, https://support.google.com/googleplay/android-developer/answer/9866151, both checked 20 December 2026. The export behaviour described here is read from the app's own source, not from the stores.
