const enabledBox = document.getElementById('enabled');
const themes = document.getElementById('themes');

chrome.storage.local.get(['enabled', 'theme']).then((stored) => {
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
  chrome.storage.local.set({ enabled: enabledBox.checked });
});

themes.addEventListener('change', (event) => {
  chrome.storage.local.set({ theme: event.target.value });
});
