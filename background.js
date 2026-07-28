const DEFAULTS = { blockedSites: [] };
const pending = new Map();

async function getSites() {
  const { blockedSites = DEFAULTS.blockedSites } = await chrome.storage.sync.get(DEFAULTS);
  return blockedSites;
}

function isHttpUrl(value) {
  return typeof value === "string" && (value.startsWith("http://") || value.startsWith("https://"));
}

function matchesSite(url, sites) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return sites.some((site) => host === site || host.endsWith(`.${site}`));
  } catch {
    return false;
  }
}

chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  if (details.frameId !== 0 || !isHttpUrl(details.url)) return;

  // This is the single navigation released after a correct answer.
  if (pending.get(details.tabId) === details.url) {
    pending.delete(details.tabId);
    return;
  }

  if (matchesSite(details.url, await getSites())) {
    const target = encodeURIComponent(details.url);
    await chrome.tabs.update(details.tabId, {
      url: chrome.runtime.getURL(`challenge.html?target=${target}`),
    });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== "unlock" || !sender.tab?.id || !isHttpUrl(message.target)) return;
  pending.set(sender.tab.id, message.target);
  chrome.tabs.update(sender.tab.id, { url: message.target })
    .then(() => sendResponse({ ok: true }))
    .catch((error) => sendResponse({ ok: false, error: error.message }));
  return true;
});

chrome.tabs.onRemoved.addListener((tabId) => pending.delete(tabId));
