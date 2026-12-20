---
title: Wrong dimensions
route: "#/guides/wrong-dimensions"
description: Why a near miss fails, the four pairs people confuse, and why resizing up never fixes it.
updated: 2026-12-20
---

# Wrong dimensions

A screenshot that is the right shape and the wrong size is refused. The App Store takes exact sizes only, and "exact" means every pixel. 1290 by 2796 and 1320 by 2868 are both 9 to 19.5, look identical in a thumbnail, and are different slots.

## The four pairs that catch people

| What you exported | What the slot wanted | What it was for |
| --- | --- | --- |
| 1290 × 2796 | 1320 × 2868 | iPhone 16 Pro against the 6.9 inch slot |
| 1242 × 2688 | 1284 × 2778 | 6.5 inch against the XS Max size |
| 2048 × 2732 | 2064 × 2752 | 12.9 inch iPad against the current 13 inch |
| 1668 × 2388 | 1668 × 2420 | Two different 11 inch iPads, same width, 32 pixels apart |

The last one is the nastiest, because the width matches. A quick check that only looks at one number passes it.

## Why resizing up does not work

Stretching 1290 by 2796 to 1320 by 2868 is a 2.3 per cent enlargement. Small text goes soft, one pixel hairlines break up, and the result still needs to be re-checked for exact size. On a product page that is displayed next to a competitor's crisp set, soft text is the first thing a buyer notices.

If you have lost the original composition, the better repair is to rebuild at the target size. In a design tool that means changing the artboard and re-laying out. In Launchset it means picking the format and exporting again, because the canvas is drawn at the format's real pixel size rather than scaled.

## The one case where resizing is correct

Apple scales screenshots down for smaller device slots by design. Sending a 1320 by 2868 set and letting the 1179 by 2556 slot fill from it is supported, and it is what most teams do. Downscaling is safe because it removes information. Upscaling invents it.

Google Play is different again. It has no fixed size list, only a range and a ratio, so 1080 by 1920 is fine and so is 1440 by 2560. There, "wrong dimensions" almost always means a ratio problem, not a size problem.

## How to check a whole folder in one go

Look at the file properties, or on a Mac select the files and press Command I. What you want is the pixel size of every file, not the DPI, which is meaningless for a store upload.

If you are exporting from Launchset, the export dialog prints the measured width and height of every PNG it produces. Read that list before you open App Store Connect. It is faster than uploading and waiting for a refusal.

## When the store says the size is wrong and it is not

Two things cause this.

- The file is a PNG that has been through a tool which added a one pixel border or a shadow. Some exporters add a 1 pixel transparent margin. That changes both dimensions.
- The image was saved at a scaled size by a phone editor. Phone screenshot editors often save at 75 or 50 per cent to save space.

Open the file, read its actual pixel dimensions, and compare them with the table on the store page. Do not trust the filename.

## Where this comes from

Apple, Screenshot specifications, https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/, and Google Play Console Help, https://support.google.com/googleplay/android-developer/answer/9866151, both checked 20 December 2026.
