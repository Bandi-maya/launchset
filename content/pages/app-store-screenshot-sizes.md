---
title: App Store screenshot sizes
route: "#/guides/app-store-screenshot-sizes"
description: Every screenshot size App Store Connect accepts, how many you need, and the rules that get a file refused at upload.
updated: 2026-12-20
---

# App Store screenshot sizes

App Store Connect accepts one to ten screenshots for each device size, in PNG or JPEG. It accepts only the exact pixel sizes listed below. A file that is a few pixels off is refused at upload, before it ever reaches a reviewer.

## What you must provide

- At least one iPhone screenshot. The required slot is the one Apple calls iPhone with Dynamic Island (medium display), which is 1179 by 2556 or 1206 by 2622.
- At least one iPad 13 inch screenshot if your app runs on iPad.
- Nothing else is required. Mac, TV, Watch and Vision Pro sizes are only needed if you ship those apps.

You do not have to make a set for every iPhone size. Apple scales your highest resolution screenshot down to the smaller slots. If you want the small sizes to look right rather than merely fit, upload each one.

## iPhone sizes

Apple groups phones by display class, not by inch. A current phone sits in one row, an older one in another. The device names in each row are the current examples; Apple's page lists every model.

| Slot | Accepted sizes, portrait | Landscape |
| --- | --- | --- |
| iPhone Duo, outer display | 1398 × 2034 | 2034 × 1398 |
| iPhone Duo, inner display | 2007 × 2853 | 2853 × 2007 |
| Dynamic Island, large (iPhone Air, 18 Pro Max, 17 Pro Max, 16 Pro Max, 15 Pro Max) | 1260 × 2736, 1290 × 2796, 1320 × 2868 | 2736 × 1260, 2796 × 1290, 2868 × 1320 |
| Face ID, large (iPhone 14 Plus, 13 Pro Max, 12 Pro Max, 11 Pro Max, XS Max, XR) | 1284 × 2778, 1242 × 2688 | 2778 × 1284, 2688 × 1242 |
| Dynamic Island, medium (iPhone 18 Pro, 17 Pro, 17, 16 Pro, 16, 15 Pro, 15, 14 Pro) | 1179 × 2556, 1206 × 2622 | 2556 × 1179, 2622 × 1206 |
| Face ID, medium (iPhone 17e, 16e, 14, 13, 12, 11 Pro, XS, X) | 1170 × 2532, 1125 × 2436, 1080 × 2340 | 2532 × 1170, 2436 × 1125, 2340 × 1080 |
| Home button, large (8 Plus, 7 Plus, 6s Plus) | 1242 × 2208 | 2208 × 1242 |
| Home button, medium (SE 2nd and 3rd gen, 8, 7, 6s) | 750 × 1334 | 1334 × 750 |
| Home button, 4 inch (SE 1st gen, 5s, 5c, 5) | 640 × 1096 or 640 × 1136 | 1136 × 600 or 1136 × 640 |
| Home button, 3.5 inch (4s, 4) | 640 × 920 or 640 × 960 | 960 × 600 or 960 × 640 |

The two Home button rows differ only by the status bar. If your screenshot includes the status bar, use the larger height.

## iPad sizes

See [iPad screenshot sizes](#/guides/ipad-screenshot-sizes) for the full table. The required one is the 13 inch slot, 2064 by 2752 or 2048 by 2732.

## The rules that decide whether a file is accepted

- Format: `.png`, `.jpg` or `.jpeg`. Nothing else.
- Transparency: not allowed. Apple's page says images cannot include alpha channels or transparencies, and a file that carries an alpha channel is treated as transparent even if every pixel is opaque.
- Colour: RGB, 8 bit per channel. Not CMYK.
- Count: one to ten per device size, per language.
- Orientation: portrait and landscape are both accepted, but each size is fixed. A 1320 by 2868 file is portrait only. The landscape version is 2868 by 1320.
- Text and device frames: allowed. Guideline 2.3.3 says screenshots may include text and image overlays, for example to explain an input. What is not allowed is a screenshot that shows only the title art, the login page or the splash screen.
- Prices, rankings and calls to action: keep them out. Guideline 2.3.7 says metadata such as screenshots should not include prices or terms that are not specific to that metadata type.
- Accuracy: Guideline 2.3 says metadata, including screenshots, must accurately reflect the app's core experience and be kept up to date with new versions. Guideline 2.3.1(a) makes misleading marketing, such as promoting content the app does not actually offer, grounds for removal.
- In-app purchases: Guideline 2.3.2 says that if the app sells items, levels or subscriptions, the screenshots and description must make clear that those featured items need an extra purchase.

## iPhone Duo

The Duo is Apple's foldable. It has two screens and Apple wants a screenshot for each. Both are listed above. The slot is optional today and becomes required in April 2027 for apps built with the iOS 27.1 SDK or later. Apple shows a "made for iPhone Duo" badge on your product page once you supply them. Full detail is on [iPhone Duo screenshot sizes](#/guides/iphone-duo-screenshot-sizes).

## What gets refused, in practice

Two failures happen far more than the rest.

1. The file is the right shape but the wrong size. 1290 by 2796 looks like 1320 by 2868 on a screen and is a different slot. It gets refused.
2. The file came out of a design tool with a transparent background, or with the alpha channel still attached from an export preset. It looks fine and is refused.

Both are fixed in seconds if you know which one you hit. See [Wrong dimensions](#/guides/wrong-dimensions) and [A PNG with an alpha channel](#/guides/transparency-and-alpha).

## In Launchset

The editor exports every iPhone and iPad size above except the two Duo sizes, at the exact pixels, with an opaque background. Setup lists the sizes in the order Apple lists them, and the export dialog prints the measured width and height of each file it writes, so you can confirm the numbers before you upload.

## Where this comes from

Apple, App Store Connect Help, Screenshot specifications, https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/, checked 20 December 2026. Content rules from the App Review Guidelines, 2.3.3 and 2.3.7, https://developer.apple.com/app-store/review/guidelines/.
