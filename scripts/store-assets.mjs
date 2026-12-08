/**
 * Make the pictures for the store listings.
 *
 *   node scripts/store-assets.mjs
 *
 * Writes store-listing/screenshots/{chrome,mac}/ and store-listing/promo/.
 *
 * Each slide is a small HTML page: a heading, a line of text, a plain browser
 * window with a picture of LinkedIn, and the popup. The popup is drawn here
 * from the real popup.html, with a stand-in for the browser's extension API,
 * so a slide is never older than the popup.
 *
 * The LinkedIn pictures are in store-listing/source-pictures/: Ulrik's real
 * feed, before and with the extension on, with everyone but him and the
 * Centre blurred out (store-listing/blur-feed.js).
 *
 * Sizes:
 *   chrome  1280 x 800   Chrome Web Store, Edge Add-ons and Firefox Add-ons
 *   mac     2880 x 1800  Mac App Store
 *   promo   440 x 280 small tile and 1400 x 560 marquee (Chrome Web Store),
 *           300 x 300 logo (Edge Add-ons)
 *
 * Playwright comes from DH Planner (../digital-habits-planner), as this
 * repository has no node_modules. Set DH_PLANNER to use another copy.
 * Fonts: Georgia and the system font, which a Mac has. Run this on a Mac.
 */

import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXT = path.join(ROOT, "extension");
const OUT = path.join(ROOT, "store-listing/screenshots");
const PROMO = path.join(ROOT, "store-listing/promo");
const SRC = path.join(ROOT, "store-listing/source-pictures");
const require = createRequire(process.env.DH_PLANNER ?? path.join(ROOT, "../digital-habits-planner/package.json"));
const { chromium } = require("playwright");

const TARGETS = {
  chrome: { width: 1440, height: 900, scale: 1280 / 1440 }, // 1280 x 800
  mac: { width: 1440, height: 900, scale: 2 }, // 2880 x 1800
};

const CREAM = "#f5f1ea";
const INK = "#1b3d4a";
const GREEN = "#005d53";

/** Playwright's headless shell, or the newest one in its cache. */
function shellPath() {
  if (process.env.PW_CHROMIUM) return process.env.PW_CHROMIUM;
  const cache = path.join(os.homedir(), "Library/Caches/ms-playwright");
  const dirs = fs.existsSync(cache) ? fs.readdirSync(cache).sort().reverse() : [];
  for (const dir of dirs.filter((d) => d.startsWith("chromium_headless_shell-"))) {
    const exe = path.join(cache, dir, "chrome-headless-shell-mac-arm64/chrome-headless-shell");
    if (fs.existsSync(exe)) return exe;
  }
  return undefined;
}

const fileUri = (file) => `data:image/${file.endsWith(".svg") ? "svg+xml" : "png"};base64,${fs.readFileSync(file).toString("base64")}`;
const pngUri = (buffer) => `data:image/png;base64,${buffer.toString("base64")}`;
const ICON = fileUri(path.join(EXT, "icons/icon.svg"));
const TOOLBAR = fileUri(path.join(EXT, "icons/toolbar.svg")); // the toolbar button: the mark, no tile

// ---------------------------------------------------------------------------
// The popup
// ---------------------------------------------------------------------------

/** The browser API, as much of it as popup.js uses, over a store in memory. */
function fakeExtensionApi(store) {
  const local = { ...store };
  const read = (keys) => Object.fromEntries([].concat(keys).filter((k) => k in local).map((k) => [k, local[k]]));
  window.chrome = {
    runtime: { getURL: (p) => "chrome-extension://store-assets/" + p },
    storage: {
      local: {
        get: (keys) => Promise.resolve(read(keys)),
        set: (values) => (Object.assign(local, values), Promise.resolve()),
      },
    },
  };
}

/** The popup with this theme chosen: its picture and its size in CSS pixels. */
async function popupPicture(browser, theme) {
  const context = await browser.newContext({ viewport: { width: 300, height: 600 }, deviceScaleFactor: 3 });
  await context.addInitScript(fakeExtensionApi, { enabled: true, theme });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.warn("popup:", e.message));
  await page.goto("file://" + path.join(EXT, "popup.html"));
  await page.waitForTimeout(500);
  const height = await page.evaluate(() => Math.ceil(document.body.getBoundingClientRect().height));
  const picture = await page.screenshot({ clip: { x: 0, y: 0, width: 300, height } });
  await context.close();
  return { picture, width: 300, height };
}

// ---------------------------------------------------------------------------
// Frames
// ---------------------------------------------------------------------------

const SHADOW = "box-shadow: 0 0 0 1.5px rgba(27,61,74,0.2), 0 18px 44px rgba(20,30,45,0.2);";

/**
 * A browser window, drawn plainly so that it is no one browser: lights, an
 * address, and the extension's button, with `popup` hanging from it.
 *
 * `site` is a picture of the nav and feed (1456 px wide = 883 CSS px of
 * LinkedIn). The window shows a page `viewport` CSS px wide, with the feed in
 * the middle and the page colour around it, as LinkedIn looks with the
 * extension on.
 */
function browserWindow({ x, y, width, height, site, pageColour, viewport = 1280, popup, siteWidth = 883, feedCentre = 0.634 }) {
  const bar = 42;
  const k = width / viewport; // window px per LinkedIn CSS px
  const siteW = siteWidth * k; // siteWidth: the picture's width in LinkedIn CSS px
  // feedCentre: the middle of the feed, as a share of the picture's width
  const siteX = width / 2 - siteW * feedCentre;
  const pop = popup
    ? `<div style="position:absolute; right:14px; top:${bar - 4}px; width:${popup.width}px; height:${popup.height}px;
         border-radius:10px; overflow:hidden; ${SHADOW}"><img src="${pngUri(popup.picture)}" style="width:100%; display:block"></div>`
    : "";
  return `<div style="position:absolute; left:${x}px; top:${y}px; width:${width}px; height:${height}px; border-radius:12px; overflow:hidden; background:${pageColour}; ${SHADOW}">
      <div style="height:${bar}px; background:#eceef1; display:flex; align-items:center; gap:14px; padding:0 14px; border-bottom:1px solid #d9dce1">
        <span style="display:flex; gap:7px">${["#ee6a5f", "#f5bd4f", "#61c454"].map((c) => `<i style="width:11px;height:11px;border-radius:50%;background:${c};display:block"></i>`).join("")}</span>
        <span style="flex:1; height:26px; border-radius:13px; background:#fff; color:#4a5565; font:14px/26px -apple-system, 'Helvetica Neue', sans-serif; padding:0 14px">linkedin.com/feed</span>
        <span style="width:30px; height:30px; border-radius:8px; display:grid; place-items:center; background:${popup ? "#d7dbe1" : "transparent"}"><img src="${TOOLBAR}" style="width:18px"></span>
      </div>
      <img src="${site}" style="position:absolute; left:${siteX}px; top:${bar}px; width:${siteW}px; display:block">
    </div>${pop ? `<div style="position:absolute; left:${x}px; top:${y}px; width:${width}px; height:${height}px">${pop}</div>` : ""}`;
}

/** A page of `width` x `height`, the drawing in a `stage` scaled to fill it. */
function page({ width = 1440, height = 900, background = CREAM, colour = INK, body, css = "" }) {
  return `<!doctype html><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; }
    body { background: ${background}; color: ${colour}; font-family: -apple-system, "Helvetica Neue", sans-serif; -webkit-font-smoothing: antialiased; }
    .stage { position: absolute; left: 50%; top: 50%; width: ${width}px; height: ${height}px; margin: -${height / 2}px 0 0 -${width / 2}px; }
    h1, h2 { font-family: Georgia, "Times New Roman", serif; font-weight: 400; letter-spacing: -0.01em; }
    ${css}
  </style><div class="stage">${body}</div>`;
}

// ---------------------------------------------------------------------------
// Slides (1440 x 900)
// ---------------------------------------------------------------------------

const heading = (title, line) => `
  <h1 style="position:absolute; left:0; right:0; top:58px; text-align:center; font-size:56px">${title}</h1>
  <p style="position:absolute; left:0; right:0; top:138px; text-align:center; font-size:25px; opacity:0.78">${line}</p>`;

async function slideBeforeAfter(browser) {
  const popup = await popupPicture(browser, "cards");
  const label = (x, text) => `<p style="position:absolute; left:${x}px; width:600px; top:214px; text-align:center; font-size:22px; font-weight:600; opacity:0.7">${text}</p>`;
  return page({
    body: `${heading("The same feed, without the noise", "Before and after switching on Calm LinkedIn.")}
      ${label(100, "Before")}${label(740, "After")}
      ${browserWindow({ x: 100, y: 254, width: 600, height: 600, site: fileUri(path.join(SRC, "feed-before.png")), pageColour: "#f4f2ee", siteWidth: 1280, feedCentre: 0.5 })}
      ${browserWindow({ x: 740, y: 254, width: 600, height: 600, site: fileUri(path.join(SRC, "feed-cards.png")), pageColour: CREAM })}`,
  });
}

async function slideCalmer(browser) {
  const popup = await popupPicture(browser, "cards");
  return page({
    body: `${heading("A calmer LinkedIn", "No news, trends or suggestions. Just your feed, with the menu on the left.")}
      ${browserWindow({ x: 130, y: 220, width: 1180, height: 760, site: fileUri(path.join(SRC, "feed-cards.png")), pageColour: CREAM, popup })}`,
  });
}

async function slideTwitter(browser) {
  const popup = await popupPicture(browser, "twitter");
  return page({
    body: `${heading("Or make it actually look like Twitter", "Pick a look in the extension’s menu, or switch it off for a moment.")}
      ${browserWindow({ x: 130, y: 220, width: 1180, height: 760, site: fileUri(path.join(SRC, "feed-twitter.png")), pageColour: "#f3f5f7", popup })}`,
  });
}

const SLIDES = [
  { id: "00-before-after", make: slideBeforeAfter },
  { id: "01-calmer-linkedin", make: slideCalmer },
  { id: "02-twitter-look", make: slideTwitter },
];

// ---------------------------------------------------------------------------
// Promotional pictures
// ---------------------------------------------------------------------------

const name = (size) => `<h2 style="font-size:${size}px; line-height:1.05">Digital Habits<br><span style="font-family:-apple-system, sans-serif; font-size:${size * 0.52}px; opacity:0.75">Calm LinkedIn</span></h2>`;

const PROMOS = [
  {
    file: "small-tile-440x280.png",
    width: 440,
    height: 280,
    html: () =>
      page({
        width: 440,
        height: 280,
        background: INK,
        colour: CREAM,
        body: `<div style="position:absolute; inset:0; display:flex; align-items:center; gap:22px; padding:0 36px">
          <img src="${ICON}" style="width:104px; border-radius:22px; box-shadow:0 8px 24px rgba(0,0,0,0.25)">
          <div>${name(36)}<p style="margin-top:12px; font-size:16px; opacity:0.85">Makes it more readable,<br>like old-school Twitter</p></div></div>`,
      }),
  },
  {
    file: "marquee-1400x560.png",
    width: 1400,
    height: 560,
    html: () =>
      page({
        width: 1400,
        height: 560,
        background: INK,
        colour: CREAM,
        body: `<div style="position:absolute; left:80px; top:0; bottom:0; width:480px; display:flex; flex-direction:column; justify-content:center; gap:22px">
            <img src="${ICON}" style="width:96px; border-radius:20px; box-shadow:0 8px 24px rgba(0,0,0,0.25)">
            ${name(54)}
            <p style="font-size:22px; line-height:1.4; opacity:0.85">No news, trends or suggestions.<br>Just your feed, with the menu on the left.</p></div>
          ${browserWindow({ x: 620, y: 70, width: 900, height: 560, viewport: 1100, site: fileUri(path.join(SRC, "feed-cards.png")), pageColour: CREAM })}`,
      }),
  },
  {
    file: "logo-300x300.png",
    width: 300,
    height: 300,
    html: () => page({ width: 300, height: 300, background: "transparent", body: `<img src="${ICON}" style="width:300px; display:block">` }),
    transparent: true,
  },
];

// ---------------------------------------------------------------------------

const browser = await chromium.launch({ executablePath: shellPath() });
const shrink = (...args) => new Promise((ok, fail) => execFile("sips", args, (e) => (e ? fail(e) : ok())));

/** Draws `html` at twice the size, then shrinks it: cleaner text than drawing small. */
async function render(html, { width, height, scale, file, transparent }) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale * 2 });
  const tab = await context.newPage();
  await tab.setContent(html, { waitUntil: "load" });
  await tab.waitForTimeout(300);
  await tab.screenshot({ path: file + ".big.png", omitBackground: !!transparent });
  await context.close();
  await shrink("-z", String(Math.round(height * scale)), String(Math.round(width * scale)), file + ".big.png", "--out", file);
  fs.rmSync(file + ".big.png");
  console.log(path.relative(ROOT, file));
}

for (const [store, target] of Object.entries(TARGETS)) {
  const dir = path.join(OUT, store);
  fs.mkdirSync(dir, { recursive: true });
  for (const slide of SLIDES) {
    await render(await slide.make(browser), { ...target, file: path.join(dir, `${slide.id}.png`) });
  }
}

fs.mkdirSync(PROMO, { recursive: true });
for (const promo of PROMOS) {
  await render(promo.html(), { ...promo, scale: 1, file: path.join(PROMO, promo.file) });
}

await browser.close();
