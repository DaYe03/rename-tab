document.getElementById('name').addEventListener('keyup', function(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
    document.getElementById('save').click();
  }
});

async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

document.addEventListener('DOMContentLoaded', async () => {
  const tab = await getCurrentTab();
  if (!tab || !tab.url) return;

  const tabKey = `tab_${tab.id}`;
  const urlKey = `url_${new URL(tab.url).origin}`;

  chrome.storage.local.get([tabKey, urlKey], (result) => {
    let currentTitle = '';
    if (result[tabKey]) {
      currentTitle = result[tabKey];
      document.querySelector('input[name="renameOption"][value="tab"]').checked = true;
    } else if (result[urlKey]) {
      currentTitle = result[urlKey];
      document.querySelector('input[name="renameOption"][value="url"]').checked = true;
    }
    document.getElementById('name').value = currentTitle;
  });
});

document.getElementById('save').addEventListener('click', async () => {
  const newTitle = document.getElementById('name').value.trim();
  const tab = await getCurrentTab();
  if (!tab || !tab.url) return;

  if (!newTitle) {
    document.getElementById('reset').click();
    return;
  }

  const renameMode = document.querySelector('input[name="renameOption"]:checked').value;
  const origin = new URL(tab.url).origin;
  const tabKey = `tab_${tab.id}`;
  const urlKey = `url_${origin}`;

  chrome.storage.local.remove([tabKey, urlKey], () => {
    if (renameMode === 'tab') {
      chrome.storage.local.set({ [tabKey]: newTitle }, () => {
        chrome.tabs.reload(tab.id, {}, () => window.close());
      });
    } else if (renameMode === 'url') {
      chrome.storage.local.set({ [urlKey]: newTitle }, async () => {
        const tabsToUpdate = await chrome.tabs.query({ url: `${origin}/*` });
        for (const t of tabsToUpdate) {
          chrome.tabs.reload(t.id);
        }
        window.close();
      });
    }
  });
});

document.getElementById('reset').addEventListener('click', async () => {
  const tab = await getCurrentTab();
  if (!tab || !tab.url) return;

  const tabKey = `tab_${tab.id}`;
  const urlKey = `url_${new URL(tab.url).origin}`;

  chrome.storage.local.remove([tabKey, urlKey], () => {
    chrome.tabs.reload(tab.id, {}, () => {
      window.close();
    });
  });
});