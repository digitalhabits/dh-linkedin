# Store listing texts

The same words for every store, cut to each store's limits. Character counts
are given where a store has a limit.

## Name

**Digital Habits for LinkedIn** (27 characters; the Mac App Store allows 30)

## Summary

Chrome Web Store (132 at most), Edge "short description", Firefox "summary" (250 at most).
It is the manifest's description, so the stores show the same line:

> A calmer, simpler LinkedIn: a feed in one column, a slim side menu, no sidebars or ads. Not affiliated with or endorsed by LinkedIn.

## Description

For Chrome, Edge, Firefox and the Mac App Store. Plain text: no store shows Markdown.

```
Digital Habits for LinkedIn makes LinkedIn calmer and simpler to read.

• Your feed in one column, in the middle of the page
• A slim side menu in place of the bar at the top
• No sidebars, no ads, no promoted posts
• The same calm frame on every other LinkedIn page: Jobs, Messaging, profiles and search

Pick one of two looks in the extension's menu:
• Digital Habits: a cream page with posts as white cards
• Twitter: white, with thin lines between posts

You can switch it off at any time from the same menu, and LinkedIn looks as it always does.

It collects nothing. The extension only changes how linkedin.com looks in your browser; your choice of look is kept in your browser, and nothing is sent anywhere.

Made by the Centre for Digital Habits, who also make Digital Habits: Focus. The code is open: https://github.com/digitalhabits/dh-linkedin

Not affiliated with or endorsed by LinkedIn. LinkedIn is a trademark of LinkedIn Corporation.
```

For Safari, add as the first paragraph:

```
Works in Safari on the Mac. After you open the app once, turn on Digital Habits for LinkedIn in Safari's settings, under Extensions, and allow it on linkedin.com.
```

## Mac App Store only

| Field | Text | Limit |
|---|---|---|
| Subtitle | A calmer, simpler LinkedIn | 26 / 30 |
| Promotional text | Your LinkedIn feed in one column, a slim side menu, and no sidebars or ads. Pick a cream Digital Habits look or a light, Twitter-like one. | 138 / 170 |
| Keywords | feed,focus,distraction,calm,minimal,clean,social media,ads,sidebar,theme,productivity,attention | 95 / 100 |
| Category | Productivity (secondary: Utilities) | |
| Age rating | 4+: answer "None" to every question | |
| Price | Free | |
| Copyright | 2026 Centre for Digital Habits | |

(Apple does not allow other companies' names in keywords, so "LinkedIn" is not one.)

## Category

- Chrome Web Store: **Productivity → Tools** (or "Social & Communication" if Productivity is refused)
- Edge Add-ons: **Productivity**
- Firefox Add-ons: **Social & Communication** and **Appearance**
- Mac App Store: **Productivity**

## Links

- Website / support: https://github.com/digitalhabits/dh-linkedin (until there is a page at digitalhabits.org/tools/linkedin)
- Support email: the Centre's usual support address
- Privacy policy: https://digitalhabits.org/privacy-policy#tools: **needs an entry for this extension first** (see the checklist)

## Chrome Web Store: privacy tab

**Single purpose**

> Restyles linkedin.com into a calmer layout: the feed in one column, a slim side menu, and no sidebars or ads.

**Permission justifications**

- `storage`: Keeps two settings in the browser: whether the restyle is on, and which of the two looks is chosen.
- Host permission `https://www.linkedin.com/*` (content script): The extension's only job is to change how LinkedIn's pages look, so its style sheet and script run on linkedin.com and nowhere else.

**Remote code:** No. All code is in the package.

**Data usage:** tick none of the data types. Then confirm all three:
- I do not sell or transfer user data to third parties, apart from the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

## Edge Add-ons

- Same description and short description.
- "Does your product access, collect, or transmit personal information?": **No**.
- Privacy policy URL: as above (Edge asks for one only if the answer is yes, but give it anyway).
- Store logo: `promo/logo-300x300.png`. Small promo tile (optional): `promo/small-tile-440x280.png`.
- Notes for certification:
  > Restyles linkedin.com only. Sign in to any LinkedIn account and open https://www.linkedin.com/feed/ to see the one-column feed; click the toolbar button to switch between the two looks or turn it off. No data is collected or sent.

## Firefox Add-ons

- Summary: as above. Description: as above.
- Licence: the repository has none yet. Pick one before submitting: **All Rights Reserved** keeps things as they are now. **MIT** or **MPL 2.0** match an open repository better. Add the same LICENSE file to the repository.
- Data collection: the manifest already says `"data_collection_permissions": { "required": ["none"] }`.
- Source code: not needed. The package is not minified or built.
- Notes to reviewer: the same as for Edge.

## Mac App Store: App Privacy

**Data Not Collected.**

Export compliance: the app uses no encryption. `ITSAppUsesNonExemptEncryption = NO` is set in the project, so App Store Connect does not ask.

Review notes:

> This is a Safari web extension packaged in a Mac app. To test: open the app, then in Safari → Settings → Extensions turn on "Digital Habits for LinkedIn" and allow it on linkedin.com. Sign in to LinkedIn and open https://www.linkedin.com/feed/. The extension only changes how linkedin.com looks; it collects nothing. It is not affiliated with LinkedIn; the name says what it works with, as "for LinkedIn".
