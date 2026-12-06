// Firefox and Safari call the extension API `browser`; Chrome and Edge, `chrome`.
const ext = globalThis.browser ?? chrome;

const enabledBox = document.getElementById('enabled');
const themes = document.getElementById('themes');

ext.storage.local.get(['enabled', 'theme']).then((stored) => {
  const enabled = stored.enabled ?? true;
  enabledBox.checked = enabled;
  themes.disabled = !enabled;
  // Falls back to the default for a missing or retired theme name.
  const current =
    themes.querySelector(`input[value="${stored.theme}"]`) ??
    themes.querySelector('input[value="cards"]');
  current.checked = true;
});

enabledBox.addEventListener('change', () => {
  themes.disabled = !enabledBox.checked;
  ext.storage.local.set({ enabled: enabledBox.checked });
});

themes.addEventListener('change', (event) => {
  ext.storage.local.set({ theme: event.target.value });
});

// Settings, behind the gear: for now only the anonymous daily count (see
// background.js). Firefox sends no count, so it shows no gear.
const settingsButton = document.getElementById('settings-button');
const settings = document.getElementById('settings');
const usageBox = document.getElementById('usage-ping');

function showSettings(open) {
  settings.hidden = !open;
  themes.hidden = open;
  settingsButton.setAttribute('aria-expanded', String(open));
}

if (!ext.runtime.getURL('').startsWith('moz-extension://')) {
  settingsButton.hidden = false;
  const version = ext.runtime.getManifest?.().version;
  if (version) document.getElementById('version').textContent = 'Version ' + version;
  ext.storage.local.get('usagePingEnabled').then((stored) => {
    usageBox.checked = stored.usagePingEnabled !== false;
  });
  usageBox.addEventListener('change', () => {
    ext.storage.local.set({ usagePingEnabled: usageBox.checked });
  });
  settingsButton.addEventListener('click', () => showSettings(settings.hidden));
  document.getElementById('settings-done').addEventListener('click', () => showSettings(false));
}
