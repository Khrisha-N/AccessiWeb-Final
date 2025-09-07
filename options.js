const saveButton = document.getElementById('save');
const apiKeyInput = document.getElementById('apiKey');
const statusEl = document.getElementById('status');

saveButton.addEventListener('click', () => {
  const apiKey = apiKeyInput.value;
  chrome.storage.sync.set({ openaiApiKey: apiKey }, () => {
    statusEl.textContent = 'Options saved.';
    setTimeout(() => { statusEl.textContent = ''; }, 1500);
  });
});

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get('openaiApiKey', ({ openaiApiKey }) => {
    if (openaiApiKey) {
      apiKeyInput.value = openaiApiKey;
    }
  });
});
