# Digital Habits for LinkedIn

A Chrome extension that makes the LinkedIn feed calmer and simpler: one column, with no sidebars or ads.

Made by the not-for-profit [Centre for Digital Habits](https://digitalhabits.org).

> Not affiliated with or endorsed by LinkedIn. LinkedIn is a trademark of LinkedIn Corporation.

## What it does

On the LinkedIn feed (For you and Network), the extension:

- shows the posts in a single column in the middle of the page
- moves LinkedIn's menu into a slim rail on the left
- hides the left and right sidebars
- hides promoted posts and LinkedIn's own adverts

It changes only how the feed looks. Profiles, messaging, jobs and other pages are left alone. LinkedIn's own fonts are kept.

## Themes

Click the toolbar icon to switch the extension on or off and to choose a theme:

- **Digital Habits**: a cream page, with posts as white cards. This is the default.
- **Twitter**: white posts separated by hairlines, on a faint grey page, modelled on Twitter in light mode.

If LinkedIn is in dark mode, the extension keeps the layout and leaves LinkedIn's dark colours alone.

## Digital Habits: Focus

This extension changes how LinkedIn looks. To hide the LinkedIn feed altogether, show only a few posts, or limit your time on LinkedIn and other sites, use [Digital Habits: Focus](https://digitalhabits.org/tools/focus). The two can run together.

## Install

The extension is not yet in the Chrome Web Store. To install it from this repository:

1. Download or clone this repository.
2. In Chrome, open `chrome://extensions` and switch on **Developer mode**.
3. Click **Load unpacked** and choose the repository folder.

After you change the code, click the reload button on the extension's card at `chrome://extensions`, then reload LinkedIn.

## How it works

- `content.js` runs on linkedin.com. On feed pages it sets attributes on `<html>` (`data-lt`, `data-lt-theme`) and marks ads, so that the stylesheet can apply.
- `timeline.css` holds the layout and the themes. LinkedIn's class names are generated and change between releases, so the selectors use roles, test ids and page structure instead.
- `popup.html`, `popup.css` and `popup.js` make up the toolbar popup. Settings are kept in `chrome.storage.local`.
- `background.js` shows an "off" badge on the icon while the extension is switched off.

Because LinkedIn changes its pages often, parts of the layout can break after a LinkedIn update. Issues are welcome.

## Privacy

The extension runs entirely in your browser. It needs no account, collects no data and sends nothing anywhere. Its only permission is `storage`, which it uses to remember your settings.

## Credits

The popup uses [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), under the SIL Open Font License (see `fonts/OFL.txt`).
