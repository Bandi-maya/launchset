---
title: Google Play screenshot sizes
route: "#/guides/google-play-screenshot-sizes"
description: The screenshot rules for every Google Play device type, with counts, pixel ranges, aspect limits and the alpha rule.
updated: 2026-12-20
---

# Google Play screenshot sizes

Google Play is looser than the App Store about pixels and stricter about what the image shows. There is no fixed list of accepted sizes. There is a range, a ratio limit, a count, and a set of content rules that decide whether the listing stays up.

## The rules that apply everywhere

- Format: JPEG or 24 bit PNG. No alpha channel.
- Minimum side: 320 pixels. Maximum side: 3840 pixels for phone screenshots.
- File size: up to 8 MB per screenshot.
- Count: you need at least two screenshots across different device types before you can publish a listing. Each device type has its own minimum and maximum below.
- Ratio: for standard phone and tablet screenshots, the longest side cannot be more than 2.3 times the shortest. That is roughly 1 to 2.3, which covers 9:16, 9:19.5 and 3:4 but rules out a long panoramic strip.

Those five are hard requirements. The rest of this page is per device type.

## Phones

- Two to eight screenshots.
- Each side between 320 and 3840 pixels.
- 9:16 portrait, 16:9 landscape, or both. Both is better: Play shows the shape that fits the device being used.
- The default Android screen is 1080 by 1920, which is the size most sets use.

Eight is the maximum, and three to five is what most listings actually upload. The first two are the ones people see without scrolling.

## Tablets and Chromebooks

- A minimum of four screenshots. The maximum is eight.
- Each side between 1080 and 7680 pixels.
- 16:9 for landscape, 9:16 for portrait.
- Play's own guidance says to leave out extra text that is not part of the app, because it gets cut off on Play home pages at some screen sizes.

Four is a real minimum here, not a suggestion. A tablet build with two screenshots will not be shown the way a full set is.

## Foldables

Foldables are a separate section on the store listing, and they are the closest thing Play has to Apple's Duo slot.

- Three to eight screenshots.
- Each side between 960 and 3840 pixels.
- At least one screenshot of the unfolded square inner screen, 1:1.
- For apps: at least one landscape screenshot of the wide inner screen at 4:3, and at least one portrait screenshot of the folded outer screen at 10:16.
- Optional: up to five more at 4:3, 3:4, 16:10, 10:16, 1:1, 16:9 or 9:16.
- Play asks you to capture them with the Foldable 1:1 and Foldable 4:3 emulator profiles, so the screenshots are real device output rather than crops.

The 1:1 inner screen is the one people check. A phone layout centred in a square reads as a phone app pretending to be a foldable app.

## Wear OS

- At least one screenshot, showing the current version of the app.
- 1:1 aspect ratio, minimum 384 by 384 pixels.
- App interface only. No device frames, no added text, no graphics, no backgrounds that are not part of the app.
- No transparency or masking.

Watch faces follow the same rules, plus: if the face is customisable, show more than one permutation.

## Android TV

- At least one TV screenshot before you can publish.
- A TV banner image is also required.
- TV screenshots only appear on TV devices.

## Android Automotive

- Required unless your app is in one of the parked categories.
- Must show generic system UI, not a specific car maker's interface.
- If you supply them, provide at least two portrait at 800 by 1280 and two landscape at 1024 by 768.

## Android XR

- Four to eight screenshots.
- 8:5 aspect ratio.
- 3840 by 2400 recommended, 1920 by 1200 minimum.

## What the image may contain

These are content rules, and they apply to every device type.

- Show the app. Play's guidance is that screenshots must demonstrate the actual in app experience, focusing on core features.
- Taglines are allowed but should not take up more than 20 per cent of the image.
- No awards, rankings, testimonials, prices, discounts or promotional claims. The words Play names as examples are "Best", "#1", "Top", "New", "Discount", "Sale" and "Million Downloads".
- No calls to action. Not "Download now", not "Install now", not "Try now".
- No people touching the device, unless the app itself is used off device.
- Stylised screenshots that break the interface across several images are allowed, but keep the interface in the first three.
- Avoid small text and busy backgrounds. They disappear on a phone.

Play states that failing a requirement can lead to removal or suspension, which is a different consequence from a rejected upload. Treat the content rules as the strict part.

## In Launchset

The editor exports the Play phone size at 1080 by 1920, the 7 inch tablet at 1200 by 1920, the 10 inch tablet at 1600 by 2560, and the feature graphic at 1024 by 500. All of them are opaque PNGs, inside the pixel range and inside the 2.3 ratio. Foldable, Wear OS, TV, car and XR sizes are not in the format list yet.

## Where this comes from

Google Play Console Help, Add preview assets to showcase your app, https://support.google.com/googleplay/android-developer/answer/9866151, checked 20 December 2026.
