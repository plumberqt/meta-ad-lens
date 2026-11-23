// AdSorted / MetaAdLens - Background Service Worker (Manifest V3)
// Handles extension lifecycle, media downloading (CORS bypass), and storage routing.

// Open dashboard when action icon is clicked
chrome.action.onClicked.addListener(async (tab) => {
  openDashboard();
});

async function openDashboard() {
  const dashboardUrl = chrome.runtime.getURL('dashboard/index.html');
  const tabs = await chrome.tabs.query({ url: dashboardUrl + '*' });
  if (tabs.length > 0) {
    chrome.tabs.update(tabs[0].id, { active: true });
    if (tabs[0].windowId !== undefined) {
      chrome.windows.update(tabs[0].windowId, { focused: true }).catch(() => {});
    }
  } else {
    chrome.tabs.create({ url: dashboardUrl });
  }
}

// Message listener for content scripts & dashboard
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.type) return false;

  switch (message.type) {
    case 'OPEN_DASHBOARD':
    case 'ss:open-dashboard': {
      openDashboard();
      sendResponse({ success: true, ok: true });
      return true;
    }

    case 'DOWNLOAD_MEDIA': {
      const { url, filename } = message;
      if (!url) {
        sendResponse({ success: false, error: 'No URL provided' });
        return true;
      }

      chrome.downloads.download({
        url: url,
        filename: filename || 'ad_creative.mp4',
        saveAs: false,
        conflictAction: 'uniquify'
      }, (downloadId) => {
        if (chrome.runtime.lastError) {
          sendResponse({ success: false, error: chrome.runtime.lastError.message });
        } else {
          sendResponse({ success: true, downloadId });
        }
      });
      return true;
    }

    case 'SAVE_ADS_BATCH':
    case 'ss:items': {
      const ads = message.ads || message.items || [];
      if (!ads || !Array.isArray(ads)) {
        sendResponse({ success: false, count: 0, added: 0 });
        return true;
      }

      chrome.storage.local.get(['ad_library_items'], (res) => {
        const existing = res.ad_library_items || {};
        let newCount = 0;
        ads.forEach(ad => {
          const id = String(ad.ad_archive_id || ad.id);
          if (id) {
            if (!existing[id]) {
              existing[id] = ad;
              newCount++;
            } else {
              existing[id] = { ...existing[id], ...ad };
            }
          }
        });

        chrome.storage.local.set({ ad_library_items: existing }, () => {
          const total = Object.keys(existing).length;
          sendResponse({ success: true, ok: true, total: total, added: newCount });

          // Broadcast to any open dashboard tabs
          chrome.runtime.sendMessage({
            type: 'ss:library-updated',
            added: newCount,
            total: total
          }).catch(() => {});
        });
      });
      return true;
    }

    case 'GET_STORED_ADS':
    case 'ss:get-items': {
      chrome.storage.local.get(['ad_library_items'], (res) => {
        const items = res.ad_library_items || {};
        sendResponse({ success: true, ok: true, ads: Object.values(items), items: Object.values(items) });
      });
      return true;
    }

    case 'CLEAR_STORED_ADS':
    case 'ss:clear': {
      chrome.storage.local.remove(['ad_library_items'], () => {
        sendResponse({ success: true, ok: true });
        chrome.runtime.sendMessage({
          type: 'ss:library-updated',
          added: 0,
          total: 0
        }).catch(() => {});
      });
      return true;
    }

    default:
      return false;
  }
});
