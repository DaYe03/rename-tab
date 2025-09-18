chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && tab.url) {
    applyAndObserveTitle(tabId, tab.url);
  } else if (changeInfo.status === 'completed' && tab.url) {
    applyAndObserveTitle(tabId, tab.url);
  }
});

function applyAndObserveTitle(tabId, url) {
  try {
    const origin = new URL(url).origin;
    const tabKey = `tab_${tabId}`;
    const urlKey = `url_${origin}`;

    chrome.storage.local.get([tabKey, urlKey], (result) => {
      const newTitle = result[tabKey] || result[urlKey];

      if (newTitle) {
        chrome.scripting.executeScript({
          target: { tabId: tabId },
          func: setTitleAndObserver,
          args: [newTitle],
        });
      }
    });
  } catch (e) {}
}

function setTitleAndObserver(newTitle) {
  document.title = newTitle;

  const titleObserver = new MutationObserver((mutations) => {
    if (document.title !== newTitle) {
      document.title = newTitle;
    }
  });

  const titleElement = document.querySelector('head > title');
  if (titleElement) {
    titleObserver.observe(titleElement, { childList: true });
  }
}

chrome.tabs.onRemoved.addListener((tabId) => {
  const tabKey = `tab_${tabId}`;
  chrome.storage.local.remove(tabKey);
});