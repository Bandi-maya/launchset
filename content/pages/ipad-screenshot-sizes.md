---
title: iPad screenshot sizes
route: "#/guides/ipad-screenshot-sizes"
description: The iPad screenshot sizes App Store Connect accepts, which one is required, and how the smaller sizes get filled in.
updated: 2026-12-20
---

# iPad screenshot sizes

If your app runs on iPad, App Store Connect needs at least one iPad screenshot. The required slot is the 13 inch display. Everything below that is optional, and Apple fills the smaller slots by scaling the 13 inch image down.

## The sizes

| Slot | Portrait | Landscape |
| --- | --- | --- |
| 13 inch, required (iPad Pro M5 and M4, iPad Air M4, M3 and M2, older Pro generations) | 2064 × 2752, 2048 × 2732 | 2752 × 2064, 2732 × 2048 |
| 12.9 inch (iPad Pro 2nd generation) | 2048 × 2732 | 2732 × 2048 |
| 11 inch (iPad Pro M5 and M4, iPad Air, iPad A16, iPad 10th generation, iPad mini A20 Pro, A17 Pro and 6th generation) | 1488 × 2266, 1512 × 2316, 1668 × 2420, 1668 × 2388, 1640 × 2360 | 2266 × 1488, 2316 × 1512, 2420 × 1668, 2388 × 1668, 2360 × 1640 |
| 10.5 inch (iPad Pro, iPad Air 3rd generation, iPad 9th, 8th and 7th generation) | 1668 × 2224 | 2224 × 1668 |
| 9.7 inch (older iPad, iPad Air, iPad mini 5th generation and older) | 1536 × 2008, 1536 × 2048, 768 × 1004, 768 × 1024 | 2048 × 1496, 2048 × 1536, 1024 × 748, 1024 × 768 |

Two of the 13 inch sizes are a hair apart: 2064 by 2752 is the current Pro and Air, 2048 by 2732 is the older Pro. Both are accepted in the same slot. Pick one and stay with it, because a set that mixes the two will scale differently on the product page.

The 9.7 inch row differs by the status bar. The smaller height is the crop with no status bar. If your screenshot keeps the status bar, use the larger height.

## One set or five

Apple's rule is that if the interface is the same across sizes, you provide only the highest required resolution and the store scales down. That is fine for most apps, and it is what most teams do.

The reason to make a separate 11 inch or 10.5 inch set is layout. An iPad app that shows a sidebar on 13 inch and drops it on 11 inch needs its own screenshots, or the small sizes will show a layout that does not exist. If your layout only changes at phone width, one iPad set is enough.

## What to show

iPad screenshots get more space and less patience. Show what the width is for: two panes, a document, a canvas, a table with many columns. A portrait iPad screenshot of a single column list looks like a phone screenshot with a wide margin, and buyers scroll past it.

If your app supports landscape on iPad, use it. Landscape is where iPad layouts differ most, and it is the shape the App Store uses in some editorial placements.

## Rules that still apply

- PNG or JPEG, exact sizes above.
- No alpha channel.
- One to ten per device size, per language.
- Text and device frames allowed. A screenshot that is only the title art, a login page or a splash screen is not.
- No prices, rankings or calls to action in the image.

## In Launchset

Setup offers the 13 inch, 12.9 inch, 11 inch and 10.5 inch sizes, portrait, at the exact pixels above, with an opaque background. Landscape iPad is not in the format list yet. If you need a landscape iPad set, rotate the composition by hand or wait for the format to land.

## Where this comes from

Apple, App Store Connect Help, Screenshot specifications, https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/, checked 20 December 2026.
