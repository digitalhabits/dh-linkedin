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

// The anonymous daily count (see background.js). Firefox sends none, so it
// shows no switch.
const usage = document.getElementById('usage');
const usageBox = document.getElementById('usage-ping');
if (!ext.runtime.getURL('').startsWith('moz-extension://')) {
  usage.hidden = false;
  ext.storage.local.get('usagePingEnabled').then((stored) => {
    usageBox.checked = stored.usagePingEnabled !== false;
  });
  usageBox.addEventListener('change', () => {
    ext.storage.local.set({ usagePingEnabled: usageBox.checked });
  });
}
