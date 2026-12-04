# Submitting to the stores

Everything a store asks for is here: texts in [listing.md](listing.md), pictures in
`screenshots/` and `promo/`, packages from `../scripts/build.sh`.

## What is in this folder

| Path | What | Used by |
|---|---|---|
| `screenshots/chrome/*.png` | 1280 × 800 slides | Chrome Web Store, Edge Add-ons, Firefox Add-ons |
| `screenshots/mac/*.png` | 2880 × 1800 slides | Mac App Store |
| `promo/small-tile-440x280.png` | small promo tile (required) | Chrome Web Store; Edge (optional) |
| `promo/marquee-1400x560.png` | marquee (optional) | Chrome Web Store |
| `promo/logo-300x300.png` | store logo | Edge Add-ons |
| `source-pictures/feed-*.png` | LinkedIn with the extension on, made-up people and posts | the slides |
| `stand-in-feed.js` | swaps real people and posts for made-up ones before a screenshot | taking new source pictures |

To make the pictures again: `node scripts/store-assets.mjs` (needs `../digital-habits-planner` for Playwright).

To take new source pictures: open linkedin.com/feed with the extension on, paste
`stand-in-feed.js` into the console, and take the screenshot. Never use a
picture with real people in it: their names, photos and posts are not ours to publish.

## Before any store

- [x] **Privacy policy entry.** Done: live at https://digitalhabits.org/privacy-policy#tools. Add Digital Habits for LinkedIn to the list of tools
  on digitalhabits.org/privacy-policy (in `digital-habits-next`, the "Our Digital
  Focus Tools" section): a browser extension and Mac app that restyles
  linkedin.com, collects nothing, sends nothing (not even the daily ping), and
  keeps its two settings in the browser. Every store asks for this URL.
- [x] **Licence.** None for now: choose "All Rights Reserved" when Firefox asks.
- [x] **Push** the repository, so the GitHub link in the description shows the current code.
- [ ] Build the packages: `./scripts/build.sh` →
  `dist/dh-linkedin-v0.7.0.zip` (Chrome and Firefox) and the Edge zip next to it.

## Chrome Web Store

https://chrome.google.com/webstore/devconsole: the Centre's developer account (the one Focus is under).

1. New item → upload `dist/dh-linkedin-v0.7.0.zip`.
2. Store listing: description, category, language English, the small promo tile,
   the marquee, the two `screenshots/chrome` slides. The icon comes from the package.
3. Privacy: single purpose, permission justifications, remote code "No", data
   usage: all from listing.md. The privacy policy URL.
4. Distribution: Public, all regions.
5. Submit for review. Because it runs on one site and only asks for `storage`, it should go through quickly.

## Edge Add-ons

https://partner.microsoft.com/dashboard/microsoftedge: the Centre's Partner Center account.

1. Create new extension → upload the **Edge** zip (it has no Firefox-only keys).
2. Availability: Public, all markets.
3. Properties: category Productivity, privacy policy URL, website.
4. Store listings → English: description, the 300 × 300 logo, the small tile, the screenshots.
5. Submission options: the certification notes from listing.md. Publish.

## Firefox Add-ons

https://addons.mozilla.org/developers/: the Centre's AMO account.

1. Submit a new add-on → "On this site" → upload `dist/dh-linkedin-v0.7.0.zip`.
   The id `dh-linkedin@digitalhabits.org` comes from the manifest.
2. Source code: "No" (nothing is built or minified).
3. Listing: name, summary, description, categories, licence "All Rights Reserved", support email team@digitalhabits.org, and the privacy URL.
4. Screenshots and the reviewer notes; submit.

## Mac App Store

App Store Connect: team JD647S9RT6.

1. **New app** in App Store Connect: platform macOS, name "Digital Habits for LinkedIn",
   bundle id `org.digitalhabits.linkedin` (register it, and `org.digitalhabits.linkedin.Extension`,
   under Identifiers first if Xcode has not), SKU e.g. `dh-linkedin-mac`.
2. In Xcode, open `safari/Digital Habits for LinkedIn/Digital Habits for LinkedIn.xcodeproj`,
   choose "Any Mac", then **Product → Archive** → Distribute App → App Store Connect → Upload.
   Signing is automatic with the team set in the project.
3. In App Store Connect: subtitle, promotional text, description, keywords, support and
   privacy URLs, category, age rating, price (free), App Privacy "Data Not Collected",
   the two `screenshots/mac` slides, the review notes from listing.md. Pick the build and submit.

### The name

Apple's guideline 5.2.1 does not allow another company's trademark in an app's name in
a way that suggests it comes from them. "… for LinkedIn" says what the app works with, which
Apple usually accepts, and the app and listing say it is not affiliated. If Apple still
objects, reply that it is a Safari extension that only restyles linkedin.com. If that fails,
rename it (e.g. "Digital Habits: Calm Feed") and keep "for LinkedIn" in the subtitle
and description. The Chrome, Edge and Firefox stores allow "for <site>" names.

## After each update

Raise `version` in `extension/manifest.json` and `MARKETING_VERSION` (plus the build
number) in the Xcode project, rebuild the zips and archive again. Make new slides when the look changes.
