---
title: A PNG with an alpha channel
route: "#/guides/transparency-and-alpha"
description: How to tell whether a PNG carries transparency, why both stores refuse it, and three ways to remove it.
updated: 2026-12-20
---

# A PNG with an alpha channel

Both stores refuse screenshots that carry transparency. App Store Connect says images cannot include alpha channels or transparencies. Google Play asks for 24 bit PNG with no alpha, or JPEG.

The confusing part is that a file can have an alpha channel and still look completely solid. Every pixel is opaque, the image looks normal, and the upload is refused anyway. The channel itself is the problem, not what it contains.

## What an alpha channel is

A PNG can store four values per pixel: red, green, blue and alpha. Alpha says how opaque the pixel is. A 24 bit PNG has three values per pixel and no alpha. A 32 bit PNG has four.

Design tools add the fourth channel by default, because they work in layers. So an export from a tool that was set up for UI work usually arrives with alpha, even when the design has a full background.

## How to check

Fastest route: open the file in Preview on a Mac, choose Tools, then Show Inspector, and look at the PNG tab. It reports whether the image has an alpha channel.

On Windows there is no built in inspector that reports this. Open the file in an image editor and look at the channel list. If there is an Alpha channel entry, the file has one. Photopea, GIMP and Photoshop all show this in their channels panel.

You can also check without any tool: drag the PNG into a blank browser tab. If the area around the image is chequered or transparent instead of white, there is alpha. That only proves it when the image has genuinely transparent areas, so it will not catch the solid alpha case.

## Three ways to remove it

1. Flatten in the editor. Merge the image onto an opaque background layer, then export as PNG with transparency disabled. This is the only route that keeps the PNG lossless.
2. Export as JPEG, then convert back to PNG. JPEG has no alpha, so the channel is gone. It costs a little quality, and a second conversion adds a little more. Acceptable for a background photograph, not for small text.
3. Re-export from the tool that made it, with the background switched on and the alpha option off. Best of the three if you still have the project file.

Whichever you pick, check the result the same way you checked the problem. A "fixed" file that still carries the channel fails the same way.

## The other alpha trap

Some tools offer PNG 8 with a single transparent colour. That is still transparency, and it still fails. If a tool offers "PNG with transparency" and "PNG without transparency", pick the second one, not the one with fewer colours.

## In Launchset

Every screen in the editor paints a background before anything else is drawn, so an export comes out opaque with no alpha channel. If you bring your own logo or screenshot as a PNG with transparency, it is drawn onto that background, not exported on its own.

## Where this comes from

Apple, Screenshot specifications, https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/, and Google Play Console Help, https://support.google.com/googleplay/android-developer/answer/9866151, both checked 20 December 2026.
