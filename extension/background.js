// Firefox and Safari call the extension API `browser`; Chrome and Edge, `chrome`.
const ext = globalThis.browser ?? chrome;

// Shows "off" on the toolbar icon while the restyle is switched off.
// (Switching and theme choice happen in the popup; state lives in chrome.storage.)

async function showState() {
  const { enabled = true } = await ext.storage.local.get('enabled');
  await ext.action.setBadgeText({ text: enabled ? '' : 'off' });
  await ext.action.setBadgeBackgroundColor({ color: '#1b3d4a' });
}

ext.storage.onChanged.addListener((changes) => {
  if (changes.enabled) showState();
});
ext.runtime.onInstalled.addListener(showState);
ext.runtime.onStartup.addListener(showState);

// Anonymous usage count, so we know roughly how many people use the extension.
// At most once per UTC day, on a day the restyle is on and a LinkedIn page is
// open (content.js tells us), we send { product, platform, key }. The key is a
// random id that is replaced at the start of each calendar month, so no two
// months can be linked. Nothing about LinkedIn, the pages, the settings or the
// person is sent. It can be turned off in the popup. The same as Focus.
// Firefox sends nothing; it is counted from Mozilla's own add-on statistics.
const PING_URL = 'https://plan.digitalhabits.org/api/ping';
const PING_STATE_KEY = 'usagePing';
const PING_ENABLED_KEY = 'usagePingEnabled';
const PING_RETRY_MS = 60 * 60_000;
const BASE_URL = ext.runtime.getURL('');
const IS_FIREFOX = BASE_URL.startsWith('moz-extension://');
const IS_SAFARI = BASE_URL.startsWith('safari-web-extension://');
let pingSentDay = null;
let pingInFlight = false;
let pingLastAttempt = 0;

function pingPlatform() {
  if (IS_SAFARI) return 'safari-mac'; // the Safari app is for the Mac only
  if (/\bEdg\//.test(navigator.userAgent || '')) return 'edge';
  return 'chrome';
}

function randomKey() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

async function pingAllowed() {
  if (IS_FIREFOX) return false;
  // Unpacked developer copies are not counted. getSelf needs no permission.
  try {
    const self = await ext.management?.getSelf?.();
    if (self && self.installType === 'development') return false;
  } catch {
    // Not available here (Safari): count it.
  }
  const stored = await ext.storage.local.get(['enabled', PING_ENABLED_KEY]);
  return stored.enabled !== false && stored[PING_ENABLED_KEY] !== false;
}

async function maybeSendUsagePing() {
  const today = new Date().toISOString().slice(0, 10);
  if (pingSentDay === today || pingInFlight) return;
  if (Date.now() - pingLastAttempt < PING_RETRY_MS) return;
  pingInFlight = true;
  try {
    const state = (await ext.storage.local.get(PING_STATE_KEY))[PING_STATE_KEY] || {};
    if (state.lastDay === today) {
      pingSentDay = today;
      return;
    }
    if (!(await pingAllowed())) return;
    const month = today.slice(0, 7);
    const key = state.month === month && state.key ? state.key : randomKey();
    // Keep the key before sending; if it cannot be saved, send nothing.
    await ext.storage.local.set({ [PING_STATE_KEY]: { month, key } });
    pingLastAttempt = Date.now();
    const res = await fetch(PING_URL, {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ product: 'linkedin', platform: pingPlatform(), key }),
      credentials: 'omit',
    });
    if (!res.ok) return;
    await ext.storage.local.set({ [PING_STATE_KEY]: { month, key, lastDay: today } });
    pingSentDay = today;
  } catch {
    // Offline or blocked: try again later.
  } finally {
    pingInFlight = false;
  }
}

ext.runtime.onMessage.addListener((message) => {
  if (message && message.type === 'usagePing') maybeSendUsagePing();
});
