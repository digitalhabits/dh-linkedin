# Store listing texts

The same words for every store, cut to each store's limits. Character counts
are given where a store has a limit.

## Name

**Digital Habits: Calm LinkedIn** (29 characters; the Mac App Store allows 30). Until 0.7.0 it was "Digital Habits for LinkedIn".

## Summary

Chrome Web Store (132 at most), Edge "short description", Firefox "summary" (250 at most).
It is the manifest's description, so the stores show the same line. Safari allows only 112 characters here (102 used):

> A calmer, more readable LinkedIn. Makes it more like old-school Twitter. Not affiliated with LinkedIn.

## Description

For Chrome, Edge, Firefox and the Mac App Store. Plain text: no store shows Markdown.

```
Digital Habits: Calm LinkedIn makes LinkedIn quieter and easier to read.

• No news, trends or suggestions: just your feed
• The menu moves to the left, like Twitter, in place of the busy bar at the top
• Unread counts in a calm colour instead of alarm red
• The same calm frame on every other LinkedIn page: Jobs, Messaging, profiles and search

Pick one of two looks in the extension's menu:
• Digital Habits: a cream page with posts as white cards
• Twitter: makes LinkedIn actually look like Twitter, white with thin lines between posts

You can switch it off at any time from the same menu, and LinkedIn looks as it always does.

Private by design. The extension only changes how linkedin.com looks in your browser, and your choice of look is kept in your browser. To know how many people use it, it sends one anonymous count a day: a random number that changes every month, with nothing about you, your LinkedIn or your settings. You can turn the count off in the extension's menu.

Made by the Centre for Digital Habits, who also make Digital Habits: Focus. The code is open: https://github.com/digitalhabits/dh-linkedin

Not affiliated with or endorsed by LinkedIn. LinkedIn is a trademark of LinkedIn Corporation.
```

For Safari, add as the first paragraph:

```
Works in Safari on the Mac. After you open the app once, turn on Digital Habits: Calm LinkedIn in Safari's settings, under Extensions, and allow it on linkedin.com.
```

## Mac App Store only

| Field | Text | Limit |
|---|---|---|
| Subtitle | Simpler and easier to read | 26 / 30 |
| Promotional text | No news, trends or suggestions: just your feed, with the menu on the left like Twitter. Pick a calm Digital Habits look or make it look like Twitter. | 149 / 170 |
| Keywords | feed,focus,distraction,calm,minimal,clean,social media,reading,sidebar,theme,productivity,attention | 99 / 100 |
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

- Website / support: https://github.com/digitalhabits/dh-linkedin (no page on digitalhabits.org for now)
- Support email: team@digitalhabits.org
- Privacy policy: https://digitalhabits.org/privacy-policy#tools: **needs an entry for this extension first** (see the checklist)

## Chrome Web Store: privacy tab

**Single purpose**

> Restyles linkedin.com into a calmer layout: the menu moves to the left, and the news, trends and suggestions beside the feed are removed.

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
  > Restyles linkedin.com only. Sign in to any LinkedIn account and open https://www.linkedin.com/feed/ to see the calmer feed, with the menu on the left; click the toolbar button to switch between the two looks or turn it off. No personal data is collected. Once a day it sends an anonymous count (a random id that changes every month) to plan.digitalhabits.org, which can be turned off in the menu.

## Firefox Add-ons

- Summary: as above. Description: as above.
- Licence: **All Rights Reserved** (no explicit licence for now; the repository has no LICENSE file).
- Data collection: the manifest already says `"data_collection_permissions": { "required": ["none"] }`.
- Source code: not needed. The package is not minified or built.
- Notes to reviewer: the same as for Edge, but end with "No data is collected or sent." Firefox sends no count (`pingAllowed` in background.js returns false there), so the manifest keeps `required: ["none"]`.

## Mac App Store: App Privacy

**Data Not Collected.** The daily count is anonymous: a random id that changes every month, not linked to the person, and not used for tracking, so Apple's definition of collected data should not cover it: check Focus's answer there and give the same.

Export compliance: the app uses no encryption. `ITSAppUsesNonExemptEncryption = NO` is set in the project, so App Store Connect does not ask.

Review notes:

> This is a Safari web extension packaged in a Mac app. To test: open the app, then in Safari → Settings → Extensions turn on "Digital Habits: Calm LinkedIn" and allow it on linkedin.com. Sign in to LinkedIn and open https://www.linkedin.com/feed/. The extension only changes how linkedin.com looks; it collects no personal data, and sends only an anonymous daily count that can be turned off. It is not affiliated with LinkedIn; the name says which site it works on.
