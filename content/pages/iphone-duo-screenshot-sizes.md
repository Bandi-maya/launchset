---
title: iPhone Duo screenshot sizes
route: "#/guides/iphone-duo-screenshot-sizes"
description: The two iPhone Duo screens, their exact pixel sizes, and the April 2027 deadline for apps built with the iOS 27.1 SDK.
updated: 2026-12-20
---

# iPhone Duo screenshot sizes

iPhone Duo is Apple's foldable. It opens to a larger inner screen and closes to an outer screen that works like a normal phone. App Store Connect treats it as its own device size, so it gets its own screenshots, separate from the iPhone rows you already fill.

## The sizes

| Screen | Portrait | Landscape |
| --- | --- | --- |
| Outer display | 1398 × 2034 | 2034 × 1398 |
| Inner display | 2007 × 2853 | 2853 × 2007 |

Four numbers, two slots. You can upload one to ten screenshots for each.

The outer screen is close to square, 1.46 to 1. The inner screen is 1.42 to 1. Neither matches the tall 9 to 19.5 of a normal iPhone, which is the point of the slot: Apple wants to see that your layout survives a wider screen.

## When it becomes required

Today it is optional. From April 2027, screenshots are required for any app using the iOS 27.1 SDK or later. If you ship a new build after that date, a missing Duo set blocks you the same way a missing 6.9 inch set does now.

You can add Duo screenshots before then. Apple shows a badge on your product page that says your app is made for iPhone Duo. That badge is the visible benefit of supplying the set early.

## What to put in each one

The inner screen is the one that sells the foldable. Show the layout that uses the width: a two column list, a split view, a canvas, a reading pane. If your app is a single column feed at every width, the Duo screenshots will look like phone screenshots with wider margins, and the set will not earn the badge much.

The outer screen should look like your phone screenshot. People use it for quick checks, so show the glanceable screen: today's summary, the inbox, the next step.

## Rules that still apply

- PNG or JPEG, exact sizes above.
- No alpha channel, no transparency.
- One to ten per screen, per language.
- Text and device frames are allowed, same as any other iPhone slot.
- Screenshots must show the app in use, not a splash screen or a login page.

## Before you can make them

You cannot fake these by resizing a phone export. 1320 by 2868 stretched to 2007 by 2853 changes the aspect ratio, and the text will be wrong in a way anyone can see. Take the screenshots on the Duo simulator, or in a browser window set to those pixel sizes if your app is a web app wrapped for iOS.

If you take them on the simulator, check the status bar before you save. Simulators often show a carrier name, a full battery and a time of 9:41. Set the override you want, or crop the bar off, but do it the same way across the whole set.

## In Launchset

The editor does not export the two Duo sizes yet. Setup lists the iPhone and iPad slots that App Store Connect accepts today, and Duo is not among them. Until it is, use the editor for the rest of the set and take the Duo pair on the device.

## Where this comes from

Apple, App Store Connect Help, Screenshot specifications, https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications/, checked 20 December 2026. The April 2027 date and the badge are stated on that page.
