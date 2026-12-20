---
title: Why submissions get rejected
route: "#/guides/why-submissions-get-rejected"
description: The screenshot mistakes that come back as a rejection, what each store actually says, and how to fix them.
updated: 2026-12-20
---

# Why submissions get rejected

A screenshot problem can fail in three places: the upload, the review, or the listing itself after it is live. Each has a different fix.

## At upload

The file does not match the specification, so it never reaches a reviewer.

- Wrong pixel size. App Store Connect accepts only its published sizes.
- Alpha channel present. Both stores refuse transparency.
- Wrong format. Apple takes PNG and JPEG. Play takes JPEG and 24 bit PNG.
- Too few screenshots. Play needs at least two across device types before a listing can publish, and four for tablets and Chromebooks.

This is the good kind of failure. It is mechanical, it happens in seconds, and the store tells you which file.

## At review

The file fits, but the image breaks a content rule. On Apple this comes back as a metadata rejection, which means the binary is fine and the listing is not.

Apple's rules that bite:

- Guideline 2.3.3: screenshots must show the app in use, not merely the title art, a login page or a splash screen.
- Guideline 2.3.7: metadata such as app names, subtitles, screenshots and previews should not include prices or terms that are not specific to that metadata type.
- Guideline 2.3: metadata, screenshots included, must accurately reflect the app's core experience and be kept up to date with new versions. A screenshot of a design that shipped differently, or of a different platform's interface, fails this.
- Guideline 2.3.1(a): marketing that promotes content or services the app does not actually offer is grounds for removal. A screenshot of a hidden or planned feature does exactly that.
- Guideline 2.3.2: if the app sells items, levels or subscriptions, the screenshots and description must say that the featured items need an extra purchase.

A rejected listing costs a review cycle, and review is not instant. The fix is usually one image.

## After the listing is live

Google Play states that failing a requirement can lead to removal or suspension, which is worse than a rejected upload. That applies to the content rules on its preview assets page:

- Awards, rankings, testimonials, prices, discounts, "Best", "#1", "Top", "New", "Sale", "Million Downloads".
- Calls to action: "Download now", "Install now", "Try now".
- Taglines that take more than 20 per cent of the image.
- People touching the device, when the app is not used off device.
- On Wear OS: device frames, added text, added graphics, added backgrounds.

A suspension is worse than a rejection because it can affect the app itself, not only the listing.

## The three things both stores dislike

Strip the rules down and the same three problems sit underneath most of them.

1. A file that does not match the spec. Mechanical, fixable in minutes.
2. An image that misrepresents the app. A design that shipped differently, a feature that is not there, another platform's interface.
3. An image that adds a claim. A price, an award, a ranking, a call to action, a comparison.

## How to avoid all of it

- Export from a tool that carries the store's exact sizes, so the numbers are not your job.
- Screenshot the build you are submitting. Not last week's, not a design file.
- Keep text on the image to one short line per screen. Taglines are allowed, and the smaller they are the fewer rules they touch.
- No prices, no awards, no rankings, no "download now".
- Check the first two images against 2.3.3. Do they show the app in use?

## When you are rejected

Read the exact guideline number. Fix that one thing. Do not rewrite the whole set, and do not resubmit without changing the file the reviewer named, because the same reviewer will look again.

If the rejection says the metadata is inaccurate and you cannot see why, compare your screenshots with the build you submitted, screen by screen. The mismatch is usually one screen that changed after the screenshots were taken.

## Where this comes from

Apple App Review Guidelines, 2.3.1, 2.3.2, 2.3.3 and 2.3.7, https://developer.apple.com/app-store/review/guidelines/, and Apple Screenshot specifications, https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/, plus Google Play Console Help, https://support.google.com/googleplay/android-developer/answer/9866151. All checked 20 December 2026.
