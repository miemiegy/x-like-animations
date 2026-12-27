// Background Service Worker: proxies Lottie JSON fetches to avoid page CORS/CSP limits
const MEMORY_CACHE = new Map();

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.type !== 'FETCH_LOTTIE') return false;

  const url = msg.url;
  if (!url || typeof url !== 'string' || !/^https:\/\//i.test(url)) {
    sendResponse({ ok: false, error: 'Only HTTPS URLs are supported.' });
    return false;
  }

  if (MEMORY_CACHE.has(url)) {
    sendResponse({ ok: true, data: MEMORY_CACHE.get(url) });
    return false;
  }

  fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      if (!data || !Array.isArray(data.layers) || data.layers.length === 0) {
        throw new Error('Invalid Lottie JSON (missing layers)');
      }
      MEMORY_CACHE.set(url, data);
      sendResponse({ ok: true, data });
    })
    .catch((err) => {
      sendResponse({ ok: false, error: err?.message || String(err) });
    });

  return true; // keep message channel open for async response
});
