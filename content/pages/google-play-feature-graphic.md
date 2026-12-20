---
title: Google Play feature graphic
route: "#/guides/google-play-feature-graphic"
description: The 1024 by 500 banner every Play listing needs, the icon rules next to it, and the mistakes that get the graphic cropped badly.
updated: 2026-12-20
---

# Google Play feature graphic

The feature graphic is the banner at the top of your Play listing. You cannot publish without one. It is also the image Play uses as the cover for your preview video, and in the large format rows where Play groups apps by category.

## The specification

- 1024 by 500 pixels.
- JPEG or 24 bit PNG. No alpha channel.
- Required to publish.

That is the whole hard requirement. 1024 by 500 is a wide 2.05 to 1 banner, and it is the same number on every device, so there is no range to think about.

## The icon, while you are here

Play asks for two graphics and people mix them up.

| Asset | Size | Format | Alpha |
| --- | --- | --- | --- |
| Feature graphic | 1024 × 500 | JPEG or 24 bit PNG | Not allowed |
| App icon | 512 × 512 | 32 bit PNG | Required, max 1024 KB |

The icon takes transparency. The feature graphic does not. That is the reverse of what most people expect, and it is the single most common file failure on this page.

The icon Play wants is not your launcher icon. It is a higher resolution version of the same artwork, and Play asks that it follows their icon design guidance. Do not put badges, rankings, prices or category labels in it.

## What makes a feature graphic work

The banner is shown small and cropped differently in different places. Three rules follow from that.

1. Keep the middle clear. The centre of the banner is what survives every crop. Put your one idea there.
2. Do not repeat your icon. Play's guidance says prominent branding that looks like the icon causes a duplicate when the two are shown together. Use the banner for the idea, the icon for the mark.
3. Avoid fine detail. Thin lines, small screenshots and long text vanish at the size Play displays.

A feature graphic is not a screenshot. It is the one image that says what the app is for. A single product shot, a single line of text, and a background that matches your screenshots will beat a collage of five screens.

## What to leave out

- Prices, discounts, "New", "Best", rankings, awards.
- Calls to action.
- Testimonials or star ratings.
- Any claim you cannot keep.

Play's content rules for preview assets apply to the feature graphic as well, and failing them can cost the listing itself.

## If it looks wrong after upload

The usual complaint is that the banner appears cropped or that the text is unreadable on a phone. Both come from putting the message at the edge or making it small. Redo the file with the message in the middle third and nothing important within 40 pixels of any edge. That is not a Play rule, it is what the crops do in practice.

## In Launchset

The feature graphic is in the format list at 1024 by 500, and the editor's landscape compositions are built for it. The App icon studio renders a 1024 by 1024 master and the standard set from the same artwork, so the icon and the banner can share a palette without being the same picture.

## Where this comes from

Google Play Console Help, Add preview assets to showcase your app, https://support.google.com/googleplay/android-developer/answer/9866151, checked 20 December 2026.
