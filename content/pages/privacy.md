---
title: Privacy
route: "#/privacy"
description: What Launchset stores, what it never sends, and how the nothing-leaves-your-browser claim was checked.
updated: 2026-12-20
---

# Privacy

Last updated 20 December 2026.

Launchset is a static web page. It has no backend, no database and no account system. This page says exactly what happens to your files and your data, and how that was checked.

## The short version

- The screenshots and logos you add are read in your browser tab. They are not uploaded anywhere.
- The exported PNGs are produced in your browser tab. They are not uploaded anywhere.
- There is no analytics, no advertising script, no error reporting and no third party script on the page.
- Projects are saved in your browser's own storage, on your device.

## What is stored, and where

**Your project.** Each project, including its screenshots, is saved in your browser's IndexedDB database, under the name `launchset`. Images are stored as data URLs. This is local to your browser profile. It is not a cloud save and it is not synced.

**Folder names.** The names you give project folders are saved in your browser's local storage, under the key `launchset-folders`.

**Nothing else.** Launchset sets no cookies of its own. It does not fingerprint your device, and it does not ask for your location. It never reads your clipboard; the only clipboard use is a copy button that puts your own listing text on it.

## What is sent over the network

The page has to be loaded from somewhere. Launchset is served by GitHub Pages, and GitHub, like any web host, keeps standard server logs for the requests it serves. Those logs record the page and the files it serves, such as the script, the stylesheet and the fonts. They do not contain your screenshots.

Inside the page, the app requests only its own files from the same address it was loaded from: its fonts, its stylesheet and its code. There are no calls to other domains.

## How the "never leaves your browser" claim was checked

The source code is public at https://github.com/Bandi-maya/launchset. It was read on 20 December 2026 and checked for these things:

- No upload call. There is no request that carries image data. The only network requests in the built app are for the app's own fonts and styles, from the same origin.
- No analytics or error reporting. No script from Google Analytics, Tag Manager, Sentry, PostHog, Plausible, Mixpanel or any similar service is present in the page or in the bundle.
- No third party script tags. The page loads one module script and one stylesheet, both from its own address.
- No server round trip in the export. Export draws the canvas into a PNG in the tab using the browser's own image APIs, zips the set in the tab, and saves the file through a local object URL.
- No service worker and no background sync.
- Files are read locally through the browser's file reader, downscaled to a working copy, and kept in local storage.

The readme that ships with the content pages records what was checked and how, including the one caveat below.

## The one caveat worth stating

Your screenshots stay in the browser. The page itself is still a web page, and the browser fetches it from GitHub. If your device, browser or network is monitored, that monitoring can see that you visited the page, in the same way it can see any site you visit. What it cannot see, from this app, is your images.

Browser extensions are also outside our control. An extension with permission to read page content can read what the page can read, on any site.

## Deleting your data

Clear the site data for this site in your browser settings, or use the app's own delete action for a project. Either removes it from this device. There is no copy anywhere else to delete, because there is no copy anywhere else.

## Children

Launchset is a tool for people shipping apps. It is not directed at children, and it collects no personal information from anyone.

## Contact

Questions about this page go to the [contact route](#/contact).

## Changes

If this page changes, the date at the top changes. The claim about your files is architectural, not a policy promise, so it will not change without the code changing first.
