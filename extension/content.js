// Decides when timeline.css applies, by setting attributes on <html>:
//   data-lt="feed"        a page that is a list of posts: one centred column
//   data-lt="page"        any other LinkedIn page: the nav rail and page colour
//   data-lt-theme="…"     which theme (cards, twitter)
//   data-lt-dark          LinkedIn itself is in dark mode
// and tags posts: data-lt-promoted / data-lt-house-ad (hidden by the CSS) and
// data-lt-blue on LinkedIn-blue elements (recoloured by the themes).
//
// LinkedIn's class names are machine-generated and change between deploys, so
// everything here and in the CSS hangs off roles, test ids and page structure.

// Firefox and Safari call the extension API `browser`; Chrome and Edge, `chrome`.
const ext = globalThis.browser ?? chrome;
const root = document.documentElement;
let enabled = true;
const THEMES = ['cards', 'twitter'];
let theme = 'cards';

// Falls back to the default for a missing or retired theme name.
function validTheme(name) {
  if (name === 'plain') return 'twitter'; // Plain became Classic Twitter
  return THEMES.includes(name) ? name : 'cards';
}

// The label LinkedIn puts under the author of an ad, in a few UI languages.
const PROMOTED_LABELS = new Set([
  'Promoted', 'Sponsored', 'Sponsoreret', 'Sponset', 'Sponsrad', 'Gesponsert',
  'Gesponsord', 'Sponsorisé', 'Promocionado', 'Patrocinado', 'Sponsorizzato',
]);

// Pages that are a list of posts, and get the one-column feed layout.
const POST_LISTS = [
  /^\/feed(\/|$)/,                       // feed, Network tab, a single post
  /^\/posts\//,                          // a single post, by its share link
  /^\/notifications(\/|$)/,
  /^\/in\/[^/]+\/recent-activity(\/|$)/, // someone's posts, comments…
];

function pageMode() {
  const path = location.pathname;
  return POST_LISTS.some((re) => re.test(path)) ? 'feed' : 'page';
}

// LinkedIn's own dark mode shows as light body text. The colour themes are
// built for light content, so in dark mode fall back to Plain and take the
// page colour from LinkedIn's own post cards (which Plain leaves alone).
function linkedInIsDark() {
  if (!document.body) return false;
  const rgb = getComputedStyle(document.body).color.match(/\d+(\.\d+)?/g);
  if (!rgb) return false;
  const [r, g, b] = rgb.map(Number);
  return 0.299 * r + 0.587 * g + 0.114 * b > 128;
}

function syncTheme() {
  const dark = linkedInIsDark();
  root.setAttribute('data-lt-theme', dark ? 'plain' : theme);
  root.toggleAttribute('data-lt-dark', dark);
  const card = dark && document.querySelector('[componentkey^="container-update-list"] [role="listitem"]');
  if (card) root.style.setProperty('--lt-bg', getComputedStyle(card).backgroundColor);
  else if (!dark) root.style.removeProperty('--lt-bg');
}

const LINKEDIN_BLUE = 'rgb(10, 102, 194)';

// LinkedIn marks the current feed tab only through an underline colour, which
// the themes repaint, so it can't be read back. Go by the address instead:
// the tabs are "For you" (/feed/, /feed/foryou/) and "Network" (/feed/network/).
function markCurrentTab() {
  const lines = document.querySelectorAll(
    '[componentkey="feed-tab-host_tab-bar"] [role="button"] > div[style]'
  );
  const current = location.pathname.startsWith('/feed/network') ? 1 : 0;
  lines.forEach((line, i) => line.toggleAttribute('data-lt-current', i === current));
}

function markPosts() {
  for (const post of document.querySelectorAll('[role="listitem"][componentkey^="update-card"]')) {
    // Ads from companies: labelled "Promoted" in the post header.
    if (!post.hasAttribute('data-lt-promoted')) {
      const labels = post.querySelectorAll('p, span');
      const limit = Math.min(labels.length, 60);
      for (let i = 0; i < limit; i++) {
        if (PROMOTED_LABELS.has(labels[i].textContent.trim())) {
          post.setAttribute('data-lt-promoted', '');
          break;
        }
      }
    }

    // LinkedIn's own promos ("Advertise on LinkedIn"): cards with no post text
    // and none of a post's buttons (a real post has like, comment, repost…).
    // Re-checked every pass, so a post that was still loading reappears.
    const buttons = post.querySelectorAll('button').length;
    const houseAd =
      buttons >= 1 && buttons <= 2 && !post.querySelector('[data-testid="expandable-text-box"]');
    post.toggleAttribute('data-lt-house-ad', houseAd);

    // Tag what LinkedIn draws in its blue, once per post, so a theme can
    // recolour it (there are no stable class names to select it by).
    if (!post.hasAttribute('data-lt-tinted') && post.querySelector('p')) {
      for (const el of post.querySelectorAll('a, a *, button, button *')) {
        if (getComputedStyle(el).color === LINKEDIN_BLUE) el.setAttribute('data-lt-blue', '');
      }
      post.setAttribute('data-lt-tinted', '');
    }
  }
}

// LinkedIn's top bar. It used to carry data-testid="primary-nav", which the
// CSS hangs off; newer versions of the page dropped it, so find the same
// element by structure instead and tag it data-lt-nav: the wrapper two levels
// above the main menu (<header> … <div> <div> <nav>), whose first child holds
// the logo and search.
let nav = null;
function markNav() {
  if (nav?.isConnected || document.querySelector('[data-testid="primary-nav"]')) return;
  for (const header of document.querySelectorAll('header')) {
    if (header.closest('.global-nav')) continue;
    const el = header.querySelector('nav')?.parentElement?.parentElement;
    if (el && header.contains(el) && el !== header && el.querySelector(':scope > div > [role="button"]:first-child')) {
      el.setAttribute('data-lt-nav', '');
      // The wrappers LinkedIn added between the header and the menu.
      for (let w = el.parentElement; w && w !== header; w = w.parentElement) {
        w.setAttribute('data-lt-nav-wrap', '');
      }
      nav = el;
      return;
    }
  }
}

function apply() {
  markNav();
  if (enabled) {
    const mode = pageMode();
    root.setAttribute('data-lt', mode);
    syncTheme();
    if (mode === 'feed') markCurrentTab();
    markPosts();
  } else {
    root.removeAttribute('data-lt');
    root.removeAttribute('data-lt-theme');
    root.removeAttribute('data-lt-dark');
    root.style.removeProperty('--lt-bg');
  }
}

// Coalesce bursts of DOM changes (infinite scroll) into one pass.
let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  setTimeout(() => {
    scheduled = false;
    apply();
  }, 250);
}

apply(); // before first paint, so the page doesn't jump
// Tag the menu as soon as LinkedIn draws it, so it never shows at the top.
new MutationObserver(() => {
  if (!nav?.isConnected) markNav();
  schedule();
}).observe(root, { childList: true, subtree: true });

// LinkedIn is a single-page app: catch in-page navigation too.
if (window.navigation) {
  window.navigation.addEventListener('navigatesuccess', apply);
}
window.addEventListener('popstate', apply);

ext.storage.local.get(['enabled', 'theme']).then((stored) => {
  enabled = stored.enabled ?? true;
  theme = validTheme(stored.theme);
  apply();
  // The anonymous daily count (see background.js), only while the restyle is on.
  if (enabled) ext.runtime.sendMessage({ type: 'usagePing' }).catch(() => {});
});
ext.storage.onChanged.addListener((changes) => {
  if (changes.enabled) enabled = changes.enabled.newValue ?? true;
  if (changes.theme) theme = validTheme(changes.theme.newValue);
  apply();
});
