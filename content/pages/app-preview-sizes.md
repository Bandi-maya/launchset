---
title: App preview video sizes
route: "#/guides/app-preview-sizes"
description: Apple's app preview specification, Google Play's YouTube rule, and why a screen animation is not an app preview.
updated: 2026-12-20
---

# App preview video sizes

A preview video sits above your screenshots on the product page and plays on mute. Both stores accept one, both have rules about what it may show, and the two rule sets are different enough that one file will not serve both.

## Apple app previews

App previews are optional. You can upload up to three per device size, per language.

| Item | Requirement |
| --- | --- |
| Length | 15 to 30 seconds |
| File size | Up to 500 MB |
| Formats | .mov, .m4v, .mp4 in H.264, or .mov in ProRes 422 HQ |
| Frame rate | Up to 30 frames per second |
| Bit rate | 10 to 12 Mbps for H.264, about 220 Mbps variable for ProRes |
| Audio | Stereo, AAC 256 kbps, 44.1 or 48 kHz |
| Orientation | Portrait or landscape for iOS. Landscape only for Mac and TV |
| iPhone resolution | 886 × 1920 portrait, 1920 × 886 landscape |

Every current iPhone size uses the same accepted video resolution, 886 by 1920. That is not the screen resolution of the phone. Apple accepts a standard video size per display class instead of an exact per device match, so you do not have to record at native pixels.

App previews always appear before screenshots on the product page, even if you reorder them. If the video's aspect ratio differs from your screenshots, it moves into the "A Closer Look" section instead of the top row.

## What Apple allows in an app preview

Guideline 2.3.4 is short and strict: previews may only use video screen captures of the app itself. Narration and text overlays are allowed, to explain something the video cannot show on its own. Stock footage, actors holding a phone, and animated marketing graphics are not.

That single sentence rules out most of what people try first. A promo made in a video editor from your marketing screenshots is not an app preview.

## Google Play preview videos

- One preview video per listing, added as a YouTube URL.
- Use the video's URL, not a playlist or channel URL, and no timecodes or extra parameters.
- Not required, but recommended, and effectively required for games if you want them featured.
- The feature graphic is used as the cover image for the video.

Play does not publish a length or bit rate for the video itself. The video is hosted on YouTube, so the YouTube upload limits apply, and the content rules for preview assets apply to what it shows.

## Why a screen animation is not an app preview

Launchset's promo video exports as WebM, recorded frame by frame from your marketing screens. It is a good fit for a landing page, a social post or a press kit. It is not an App Store app preview, for two reasons: the format is WebM and Apple wants H.264 in .mov, .m4v or .mp4, and the content is a marketing animation rather than a screen capture of the app running.

If you want an Apple app preview, record the app on a device or simulator for 15 to 30 seconds. Trim it so the first frame is a real screen, keep the audio stereo and quiet, and export at 886 by 1920.

For Play, convert the file to MP4, upload it to YouTube as unlisted or public, and paste the video URL into the listing. Play does not host the file.

## What to show in 15 seconds

- The core loop, once, without a cut in the middle of it.
- The result. People watch for the outcome more than the taps.
- One screen that only exists in your app, not a settings page.

Leave out: the splash screen, the login flow, the onboarding, and any screen where the keyboard covers half the view.

## Where this comes from

Apple, App Store Connect Help, App preview specifications, https://developer.apple.com/help/app-store-connect/reference/app-preview-specifications/, and App Review Guidelines 2.3.4, both checked 20 December 2026. Google Play Console Help, Add preview assets to showcase your app, https://support.google.com/googleplay/android-developer/answer/9866151.
