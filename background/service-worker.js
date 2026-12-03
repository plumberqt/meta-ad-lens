// AdSorted / MetaAdLens - Background Service Worker (Manifest V3)
// Handles extension lifecycle, session epoch management, media downloading, and storage routing.

let captureEpoch = 0;
const googlePreviewCache = new Map();

function readVarint(buf, idx) {
  let res = 0;
  let shift = 0;
  while (idx < buf.length) {
    const b = buf[idx++];
    res += (b & 0x7f) * (2 ** shift);
    if (!(b & 0x80)) return [res, idx];
    shift += 7;
  }
  throw new Error('Truncated varint');
}

function* iterProtoFields(buf) {
  let i = 0;
  while (i < buf.length) {
    let key;
    [key, i] = readVarint(buf, i);
    const field = Math.floor(key / 8);
    const wire = key & 7;
    if (wire === 0) {
      let v;
      [v, i] = readVarint(buf, i);
      yield [field, wire, v];
    } else if (wire === 2) {
      let len;
      [len, i] = readVarint(buf, i);
      if (i + len > buf.length) throw new Error('Truncated length');
      yield [field, wire, buf.subarray(i, i + len)];
      i += len;
    } else if (wire === 5) {
      yield [field, wire, null];
      i += 4;
    } else if (wire === 1) {
      yield [field, wire, null];
      i += 8;
    } else {
      throw new Error(`Unsupported wire type ${wire}`);
    }
  }
}

function decodeProtoNamedFields(bytes) {
  const dec = new TextDecoder();
  const out = {};
  for (const [f, w, v] of iterProtoFields(bytes)) {
    if (f !== 9 || w !== 2 || !(v instanceof Uint8Array)) continue;
    let name = '';
    let text = '';
    for (const [f2, w2, v2] of iterProtoFields(v)) {
      if (w2 !== 2 || !(v2 instanceof Uint8Array)) continue;
      if (f2 === 1) name = dec.decode(v2);
      else if (f2 === 2) {
        for (const [f3, w3, v3] of iterProtoFields(v2)) {
          if (f3 === 1 && w3 === 2 && v3 instanceof Uint8Array) {
            text = dec.decode(v3);
            break;
          }
        }
      }
    }
    if (name && text) {
      if (out[name] && name === 'headline') out[name] += ' | ' + text;
      else if (!out[name]) out[name] = text;
    }
  }
  return out;
}

function unescapeHtmlEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function parseGooglePreviewScript(body) {
  const text = String(body || '')
    .replace(/\\+x([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\+u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  const out = {};
  const copy = text.match(/data-p="%\.@\.\[1,\[&quot;(.*?)&quot;,&quot;(.*?)&quot;,&quot;(.*?)&quot;/);
  if (copy) {
    if (copy[1]) out.headline = unescapeHtmlEntities(copy[1]);
    if (copy[2]) out.description = unescapeHtmlEntities(copy[2]);
    if (copy[3]) out.visurl = unescapeHtmlEntities(copy[3]);
  }
  const simgad = text.match(/simgad\/(\d+)/);
  if (simgad) out.simgad = simgad[1];

  const keyMap = {
    video_id: 'videoId',
    headline: 'headline',
    description: 'description',
    body: 'description',
    button_label: 'cta',
    call_to_action: 'cta',
    display_url: 'visurl',
    visible_url: 'visurl'
  };
  const kvRegex = /['"]([a-z_]+)['"]\s*:\s*['"]([^'"]{1,500})['"]/g;
  let m;
  while ((m = kvRegex.exec(text)) !== null) {
    const mapped = keyMap[m[1]];
    if (mapped && !out[mapped]) out[mapped] = unescapeHtmlEntities(m[2]);
  }
  if (!out.videoId) {
    const yt = text.match(/(?:ytimg\.com\/vi\/|youtube\.com\/(?:embed\/|watch\?v=))([\w-]{11})/);
    if (yt) out.videoId = yt[1];
  }
  return out;
}

async function resolveSimgadImageUrl(id) {
  for (const prefix of ['archive/simgad', 'simgad']) {
    const u = `https://tpc.googlesyndication.com/${prefix}/${id}`;
    try {
      const r = await fetch(u, { credentials: 'omit' });
      if (r.ok) return u;
    } catch (_) {}
  }
  return '';
}

async function decodeOverlayParam(url) {
  let raw = null;
  try {
    raw = new URL(url).searchParams.get('overlay');
  } catch (_) {
    return null;
  }
  if (!raw || typeof DecompressionStream === 'undefined') return null;
  try {
    let b64 = raw.replace(/^=+/, '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const decompressed = new Uint8Array(await new Response(stream).arrayBuffer());
    const named = decodeProtoNamedFields(decompressed);
    const pick = (...names) => names.map(n => named[n]).find(Boolean) || '';
    const out = {
      headline: pick('headline', 'title', 'long_headline'),
      description: pick('description', 'body', 'text'),
      visurl: pick('visurl', 'display_url', 'url'),
      cta: pick('call_to_action', 'button_label', 'cta')
    };
    return out.headline || out.description ? out : null;
  } catch (_) {
    return null;
  }
}

async function fetchGoogleAdPreview(url, image) {
  const key = `${url || ''}|${image || ''}`;
  if (googlePreviewCache.has(key)) return googlePreviewCache.get(key);
  const out = { ok: true };
  try {
    if (url) {
      const ov = await decodeOverlayParam(url);
      if (ov) Object.assign(out, ov);
      if (/content\.js/i.test(url) && (!out.headline || !out.description)) {
        const res = await fetch(url, { credentials: 'omit' });
        if (res.ok) {
          const parsed = parseGooglePreviewScript(await res.text());
          Object.entries(parsed).forEach(([k, v]) => {
            if (v && !out[k]) out[k] = v;
          });
        }
      }
    }
    if (typeof out.simgad === 'string' && !out.image) {
      out.image = await resolveSimgadImageUrl(out.simgad);
    }
    delete out.simgad;

    if (image && /simgad\/(\d+)/.test(image) && !out.image) {
      const ok = await fetch(image, { credentials: 'omit' }).then(r => r.ok).catch(() => false);
      if (!ok) {
        out.image = await resolveSimgadImageUrl(image.match(/simgad\/(\d+)/)[1]);
      }
    }
  } catch (err) {
    out.ok = false;
    out.error = err?.message || String(err);
  }
  if (googlePreviewCache.size > 2500) googlePreviewCache.clear();
  googlePreviewCache.set(key, out);
  return out;
}

async function getCaptureEpoch() {
  if (captureEpoch > 0) return captureEpoch;
  try {
    const res = await chrome.storage.session.get(['adsorted_epoch']);
    if (typeof res.adsorted_epoch === 'number') captureEpoch = res.adsorted_epoch;
  } catch (_) {}
  return captureEpoch;
}

async function bumpCaptureEpoch() {
  const cur = await getCaptureEpoch();
  captureEpoch = cur + 1;
  try {
    await chrome.storage.session.set({ adsorted_epoch: captureEpoch });
  } catch (_) {}
  return captureEpoch;
}

chrome.action.onClicked.addListener(async () => {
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

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.type) return false;

  switch (message.type) {
    case 'OPEN_DASHBOARD':
    case 'ss:open-dashboard': {
      openDashboard();
      sendResponse({ success: true, ok: true });
      return true;
    }

    case 'ss:get-epoch': {
      getCaptureEpoch().then((epoch) => {
        sendResponse({ ok: true, epoch });
      });
      return true;
    }

    case 'FETCH_GOOGLE_PREVIEW': {
      fetchGoogleAdPreview(message.url || '', message.image || '').then((res) => {
        sendResponse(res);
      });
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

      getCaptureEpoch().then((activeEpoch) => {
        if (typeof message.epoch === 'number' && message.epoch < activeEpoch) {
          sendResponse({ success: false, ok: false, stale: true, epoch: activeEpoch, total: 0, added: 0 });
          return;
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
            sendResponse({ success: true, ok: true, total: total, added: newCount, epoch: activeEpoch });

            chrome.runtime.sendMessage({
              type: 'ss:library-updated',
              added: newCount,
              total: total,
              epoch: activeEpoch
            }).catch(() => {});
          });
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

    // Complete Session & Storage Reset
    case 'CLEAR_STORED_ADS':
    case 'ss:clear': {
      bumpCaptureEpoch().then((nextEpoch) => {
        chrome.storage.local.remove(['ad_library_items'], () => {
          sendResponse({ success: true, ok: true, epoch: nextEpoch });

          chrome.tabs.query({}, (tabs) => {
            tabs.forEach(t => {
              if (t.id && (!sender.tab || t.id !== sender.tab.id)) {
                chrome.tabs.sendMessage(t.id, { type: 'ss:reset-session', epoch: nextEpoch }).catch(() => {});
              }
            });
          });

          chrome.runtime.sendMessage({
            type: 'ss:reset-session',
            epoch: nextEpoch
          }).catch(() => {});

          chrome.runtime.sendMessage({
            type: 'ss:library-updated',
            added: 0,
            total: 0,
            epoch: nextEpoch
          }).catch(() => {});
        });
      });
      return true;
    }

    default:
      return false;
  }
});
