// Shows "off" on the toolbar icon while the restyle is switched off.
// (Switching and theme choice happen in the popup; state lives in chrome.storage.)

async function showState() {
  const { enabled = true } = await chrome.storage.local.get('enabled');
  await chrome.action.setBadgeText({ text: enabled ? '' : 'off' });
  await chrome.action.setBadgeBackgroundColor({ color: '#1b3d4a' });
}

chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) showState();
});
chrome.runtime.onInstalled.addListener(showState);
chrome.runtime.onStartup.addListener(showState);
