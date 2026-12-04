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
