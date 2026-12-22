# Digital Habits: Calm LinkedIn

A browser extension for Chrome, Edge, Firefox and Safari on the Mac that makes LinkedIn calmer and simpler: no news, trends or suggestions beside your feed, and the menu on the left, like Twitter.

Made by the not-for-profit [Centre for Digital Habits](https://digitalhabits.org).

> Not affiliated with or endorsed by LinkedIn. LinkedIn is a trademark of LinkedIn Corporation.

## What it does

On every LinkedIn page, the extension moves LinkedIn's menu into a slim rail on the left and gives the page the theme's colour.

Pages that are lists of posts (the feed's For you and Network tabs, a single post, Notifications, and someone's activity) also:

- show the posts in a single column in the middle of the page
- hide the left and right sidebars

Other pages (profiles, Jobs, My Network, search, Messaging, company pages) keep LinkedIn's own layout beside the rail. Their right-hand sidebar is hidden; a left-hand sidebar used for navigation, as on Jobs and My Network, stays.

LinkedIn's own fonts are kept.

## Themes

Click the toolbar icon to switch the extension on or off and to choose a theme:

- **Digital Habits**: a cream page, with posts as white cards. This is the default.
- **Twitter**: white posts separated by hairlines, on a faint grey page, modelled on Twitter in light mode.

If LinkedIn is in dark mode, the extension keeps the layout and leaves LinkedIn's dark colours alone.

## Digital Habits: Focus

This extension changes how LinkedIn looks. To hide the LinkedIn feed altogether, show only a few posts, or limit your time on LinkedIn and other sites, use [Digital Habits: Focus](https://digitalhabits.org/tools/focus). The two can run together.

## Install

The extension is not yet in the browsers' add-on stores. To install it from this repository, first download or clone it. Then:

- **Chrome or Edge:** open `chrome://extensions` (or `edge://extensions`), switch on **Developer mode**, click **Load unpacked** and choose the `extension` folder.
- **Firefox** (version 128 or later): open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and choose `extension/manifest.json`. A temporary add-on is removed when Firefox closes.
- **Safari** (macOS 14 or later): open `safari/Digital Habits for LinkedIn/Digital Habits for LinkedIn.xcodeproj` in Xcode and run it. The app tells Safari about the extension. Then turn it on in Safari's settings, under Extensions, and allow it on linkedin.com.

After you change the code, reload the extension from the same page, then reload LinkedIn.

## Building for the stores

```bash
./scripts/build.sh
```

This writes two zips to `dist/`:

- `dh-linkedin-v<version>.zip` for the Chrome Web Store and Firefox Add-ons
- `dh-linkedin-edge-v<version>.zip` for Microsoft Edge Add-ons, which rejects the Firefox-only manifest keys

The version comes from `extension/manifest.json`.

For the Mac App Store, archive the Xcode project in `safari/` (Product → Archive). Its version is set in the project (`MARKETING_VERSION`); keep it in step with the manifest.

## Layout of this repository

- `extension/`: the extension itself, shared by every browser
- `safari/`: the Mac app that carries the extension into Safari. The Xcode project uses the files in `extension/` directly, so there is only one copy.
- `scripts/build.sh`: builds the store zips

## How it works

- `content.js` runs on linkedin.com. It sets attributes on `<html>`: `data-lt="feed"` on lists of posts, `data-lt="page"` elsewhere, and `data-lt-theme` for the theme. It also marks ads, so that the stylesheet can hide them.
- `timeline.css` holds the layout and the themes. LinkedIn's class names are generated and change between releases, so the selectors use roles, test ids and page structure instead.
- `popup.html`, `popup.css` and `popup.js` make up the toolbar popup. Settings are kept in the extension's local storage.
- `background.js` shows an "off" badge on the icon while the extension is switched off.
- The scripts use `browser` where it exists (Firefox, Safari) and `chrome` otherwise.

Because LinkedIn changes its pages often, parts of the layout can break after a LinkedIn update. Issues are welcome.

## Privacy

The extension runs entirely in your browser. It needs no account, collects no data and sends nothing anywhere. Its only permission is `storage`, which it uses to remember your settings.

## Credits

The popup uses [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), under the SIL Open Font License (see `extension/fonts/OFL.txt`). The settings icon is from [Lucide](https://lucide.dev) (see `extension/icons/lucide-LICENSE.txt`).

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md)
first: we ask you to accept a short contributor agreement.

## Licence

Copyright © Centre for Digital Habits CIC and contributors.

The code is licensed under the GNU General Public License, version 3 only
(`GPL-3.0-only`). See [`LICENSE`](LICENSE). The licence does not cover our name,
logos and icons, or those of others. See [`NOTICE.md`](NOTICE.md).
