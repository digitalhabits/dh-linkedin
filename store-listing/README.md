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
| `source-pictures/feed-*.png` | Ulrik's real feed, before and with the extension on, everyone else blurred | the slides |
| `blur-feed.js` | blurs people (names, headlines, photos) and ads out of a real LinkedIn page | taking new source pictures and the demo video |
| `stand-in-feed.js` | older: swaps people and posts for made-up ones | not used now |

To make the pictures again: `node scripts/store-assets.mjs` (needs `../digital-habits-planner` for Playwright).

To take new source pictures: open linkedin.com/feed, set
`window.BLUR_FEED_KEEP = ['/in/ulrik-lyngs/', '/company/digitalhabits/']` and paste
`blur-feed.js` into the console, then take the screenshots. Only Ulrik and the
Centre may be shown sharp (Ulrik's OK, 8 Dec 2026): everyone else's name, headline
and photo must be blurred, as they are not ours to publish.

Before you publish a picture or video, look at it at full size and shrunk to a
quarter: a weak blur becomes readable when it is shrunk. Look for names in plain
text too (a comment that greets someone, an advert that names a contact), and
hide them with `window.BLUR_FEED_HIDE` (see `blur-feed.js`).

## Before any store

- [x] **Privacy policy entry.** Live at https://digitalhabits.org/privacy-policy#tools
  (from `digital-habits-next`, the "Our Digital Focus Tools" section). Every store asks for this URL.
- [x] **Licence.** GPL-3.0-only: choose "GNU General Public License v3.0" when Firefox asks.
- [x] **Support email:** team@digitalhabits.org.
- [x] **Push** the repository, so the GitHub link in the description shows the current code.
- [x] Build the packages: `./scripts/build.sh` →
  `dist/dh-linkedin-v0.7.0.zip` (Chrome and Firefox) and the Edge zip next to it.

## Chrome Web Store

https://chrome.google.com/webstore/devconsole: the Centre's developer account (the one Focus is under).

1. New item → upload `dist/dh-linkedin-v0.7.0.zip`.
2. Store listing: description, category, language English, the small promo tile,
   the marquee, the two `screenshots/chrome` slides, and the store icon
   `extension/icons/icon-128.png` (the store does not take it from the package).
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
3. Listing: name, summary, description, categories, licence "GNU General Public License v3.0", support email team@digitalhabits.org, and the privacy URL.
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

From 0.7.1 the extension is called "Digital Habits: Calm LinkedIn" (29 characters, within
the Mac App Store's 30). 0.7.0 went out as "Digital Habits for LinkedIn". "Better LinkedIn" was
passed over: two small extensions already use it in the Chrome and Firefox stores.

Apple's guideline 5.2.1 does not allow another company's trademark in an app's name in
a way that suggests it comes from them. The Digital Habits prefix and the "not affiliated"
line in the app and listing are there for that. If Apple still objects, reply that it is a
Safari extension that only restyles linkedin.com; if that fails, use "Digital Habits for
LinkedIn" in the App Store, as 0.7.0 did.

## After each update

Raise `version` in `extension/manifest.json` and `MARKETING_VERSION` (plus the build
number) in the Xcode project, rebuild the zips and archive again. Make new slides when the look changes.

Then submit to Chrome and Firefox with GitHub Actions (below), and the Mac app from Xcode.
Edge is not submitted from the workflow: Edge installs from the Chrome Web Store.
If the description, tiles or screenshots changed, update those in each store's dashboard
as well: the workflow only sends the package.

## Submitting with GitHub Actions

`.github/workflows/release.yml`, run by hand: Actions → "Submit to add-on stores" → Run
workflow. It builds the version in the manifest with `scripts/build.sh` and submits the
zip to Chrome and/or Firefox, as Focus and Phone-Free 2FA do. Optionally type what's new
for the Firefox listing.

- It skips Chrome or Firefox if that store already has the version, so a failed run can be run again.
- The name and summary come from the manifest and update with it. The description, tiles
  and screenshots do not.

### One-time setup

The keys belong to the Centre's store accounts, not to this extension, so they are the
same ones Focus and Phone-Free 2FA use. GitHub never shows a saved secret again, so
paste them from where you keep them (for Chrome, the service account's JSON key file).

1. Settings → Environments → New environment `store-release`. Add yourself as a required
   reviewer, so each run waits for your approval before it touches a store.
2. In that environment, add these secrets:

| Secret | Where it comes from |
|---|---|
| `CHROME_PUBLISHER_ID` | Chrome Web Store dashboard → Account (same as Focus) |
| `CHROME_SERVICE_ACCOUNT_CLIENT_EMAIL` | `client_email` in the service account's JSON key |
| `CHROME_SERVICE_ACCOUNT_PRIVATE_KEY` | `private_key` in the same file, the whole PEM block |
| `FIREFOX_JWT_ISSUER` | addons.mozilla.org → Tools → Manage API Keys |
| `FIREFOX_JWT_SECRET` | the same page |

The store ids (Chrome `agdgillnjpajlpmlkpkejjjigoppckpj`, Firefox
`dh-linkedin@digitalhabits.org`) are public and set in the workflow itself.

The Chrome service account must be linked to the publisher account (Chrome Web Store
dashboard → Account → service accounts). It already is if Focus submits with it.
