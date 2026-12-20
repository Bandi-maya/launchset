---
title: Screenshots worth shipping
route: "#/guides/screenshots-worth-shipping"
description: What to show first, how many to make, what to leave out, and how to crop without cutting the bar that tells people where they are.
updated: 2026-12-20
---

# Screenshots worth shipping

Most store listings are lost on the first two images. The rest of the set rarely gets seen. So the work is not making ten good screenshots, it is making two that answer the only question a stranger has: what does this do for me.

## Start with the outcome, not the entrance

The first screenshot should show the thing your app produces, in the state a happy user sees. A finished list, a filled form, a chart with real data, a document that looks done.

Not the splash screen. Not onboarding. Not a login page. Both stores say so in their rules, and buyers behave the same way without being told: a login screen tells them nothing they cannot guess.

The second screenshot should show the step that matters most, the one that takes the most effort in your app and the least in a competitor's. If your app saves people from retyping something, show the screen where the retyping does not happen.

## How many

Three to six is the useful range. Both stores accept up to ten, and ten is usually a sign that nobody edited.

- Three: a simple utility. One outcome, one detail, one breadth.
- Five: most apps. Outcome, core action, a second use, a trust screen (offline, private, no account), a closer.
- Eight or more: only when the app genuinely has several distinct modes that people choose between, like a camera app with photo, video and edit.

Every extra screenshot costs attention. If a screen does not add information, it subtracts.

## What to leave out

- The keyboard, open and covering half the view.
- Empty states. A list with nothing in it reads as a broken app.
- Loading spinners.
- Debug banners, build numbers, "BETA" labels.
- Real people's names, phone numbers, email addresses, photos. Use your own test account with invented data.
- Notification banners from other apps.
- Low battery, no signal, a VPN icon, a carrier name you do not want to advertise.
- Any feature that is not in the build you are shipping.

The last one matters more than it looks. A screenshot of a feature that shipped behind a flag is a metadata problem, and it is the kind of thing a reviewer notices precisely because the screenshot was so good.

## Why a real screenshot beats a mockup

Three reasons, in order of how much they cost you.

1. The stores require it. Apple's guideline 2.3.3 says screenshots should show the app in use, not merely title art, a login page or a splash screen. A designed illustration of a phone with your logo on it is not the app in use.
2. People compare. The screenshot is a promise, and the app is the delivery. A set that shows a polished interface the app does not have buys you one install and a one star review.
3. The screenshot is proof. A real screen carries small honest details, real spacing, a status bar, the actual typeface. A mockup is smooth in a way that reads as unreal, even to people who cannot say why.

You can still dress a real screenshot: put it in a device frame, add a headline, set it on a coloured ground. The image inside the frame should be a capture, not a drawing.

## Cropping without cutting the nav bar

If you crop, crop from the top.

- Removing the status bar is fine. It removes the time, the battery and the carrier, which are noise.
- Never remove the bottom bar. The tab bar or navigation bar is how a stranger learns the shape of the app. Cutting it makes the screen look like a page from a website.
- Keep the home indicator if the screen has one. It reads as "this is an app", and removing it leaves a strip of empty space at the bottom that looks like a mistake.
- Do not crop into the rounded corners of a device frame. If the frame's corner is cut, the whole image looks misaligned.
- Keep the crop identical on every screen in the set. A set where one image is cropped 40 pixels higher than the rest reads as sloppy even when nobody can point at the difference.

If you cannot crop cleanly, do not crop. A full screen capture with the status bar intact looks better than a tight crop that eats the tab bar.

## Take them properly

- Capture at the largest device size you support, so the image has detail to spare when it is scaled down.
- Use a test account with data that looks real but is invented.
- Set the clock. 9:41 is the convention; any round number works. A set where the time jumps from 10:14 to 10:16 to 10:11 looks like three different sessions.
- Full battery, full signal, wifi on. Small signals of a healthy device.
- If the app has a dark mode, pick one and use it for the whole set.

## The test before you upload

Open the first two images at the size a phone shows them, side by side, and ask a person who has never seen the app what it does. If they guess wrong, the screenshots are wrong, not the person.

## In Launchset

The Inputs step takes three to ten screenshots and the editor keeps them in the order you choose. Layouts set the headline and the device placement, so the crop and the framing stay the same across the set while the words change.

## Where this comes from

Apple App Review Guidelines 2.3.3, https://developer.apple.com/app-store/review/guidelines/, and Google Play Console Help, https://support.google.com/googleplay/android-developer/answer/9866151, both checked 20 December 2026.
