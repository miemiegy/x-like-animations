(function () {
  'use strict';

  const PRESETS = globalThis.X_LIKE_PRESETS || [];
  const DEFAULTS = globalThis.X_LIKE_DEFAULTS || {
    enabled: true,
    activeId: 'christmas-2026',
    useCustomStaticIcon: false,
    customSource: '',
  };
  const PRESET_MAP = Object.fromEntries(PRESETS.map((p) => [p.id, p]));
  const DEFAULT_ICON_URL = PRESETS[0]?.iconUrl || '';
  const CACHE = {};

  let state = { ...DEFAULTS };

  function getActiveConfig() {
    if (state.activeId === 'custom' && state.customSource) {
      return {
        id: 'custom',
        customSource: state.customSource,
        iconUrl: DEFAULT_ICON_URL,
      };
    }
    return PRESET_MAP[state.activeId] || PRESETS[0];
  }

  function applyStaticIconStyle() {
    const active = getActiveConfig();
    const shouldShow = !!(state.enabled && state.useCustomStaticIcon && active?.iconUrl);
    document.documentElement.style.setProperty('--x-custom-like-icon', `url("${active?.iconUrl || DEFAULT_ICON_URL}")`);
    document.documentElement.classList.toggle('x-custom-like-static-mode', shouldShow);
  }

  function fetchLottieViaBackground(url) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ type: 'FETCH_LOTTIE', url }, (res) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (res && res.ok && res.data) {
          resolve(res.data);
        } else {
          reject(new Error(res?.error || 'Failed to load Lottie JSON'));
        }
      });
    });
  }

  function loadAnimationData(cfg) {
    if (!cfg) return Promise.reject(new Error('No animation config'));
    const cacheKey = cfg.id === 'custom' ? `custom:${cfg.customSource.slice(0, 64)}:${cfg.customSource.length}` : cfg.id;
    if (CACHE[cacheKey]) return Promise.resolve(CACHE[cacheKey]);

    if (cfg.id === 'custom') {
      const src = (cfg.customSource || '').trim();
      if (/^https:\/\//i.test(src)) {
        return fetchLottieViaBackground(src).then((data) => {
          CACHE[cacheKey] = data;
          return data;
        });
      }
      try {
        const parsed = JSON.parse(src);
        CACHE[cacheKey] = parsed;
        return Promise.resolve(parsed);
      } catch (err) {
        return Promise.reject(err);
      }
    }

    return fetchLottieViaBackground(cfg.lottieUrl).then((data) => {
      CACHE[cacheKey] = data;
      return data;
    });
  }

  function preloadActive() {
    if (!state.enabled) return;
    loadAnimationData(getActiveConfig()).catch((err) => {
      console.warn('[X Like Animations] Preload failed:', err);
    });
  }

  chrome.storage.local.get(DEFAULTS, (stored) => {
    state = { ...DEFAULTS, ...stored };
    applyStaticIconStyle();
    preloadActive();
  });

  // Live hot-reload when settings change in popup — no page refresh needed!
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    for (const [k, v] of Object.entries(changes)) {
      state[k] = v.newValue;
    }
    applyStaticIconStyle();
    preloadActive();
  });

  function findLikeButton(target) {
    if (!(target instanceof Element)) return null;

    // 1. Legacy X Web UI
    const legacyBtn = target.closest('button[data-testid="like"]');
    if (legacyBtn) return legacyBtn;

    // 2. New 2026 X Web UI (Base UI + Tailwind)
    const newBtn = target.closest('button.x-engagement-button');
    if (newBtn && newBtn.getAttribute('aria-pressed') === 'false') {
      const hasHeartUse = !!newBtn.querySelector('use[href*="heart"], use[xlink\\:href*="heart"]');
      const hasMagenta = (newBtn.className || '').includes('magenta');
      const aria = newBtn.getAttribute('aria-label') || '';
      const hasLikeAria = /点赞|喜欢|like/i.test(aria);
      if (hasHeartUse || hasMagenta || hasLikeAria) {
        return newBtn;
      }
    }
    return null;
  }

  function playAnimation(buttonEl) {
    if (!state.enabled) return;
    const svg = buttonEl.querySelector('svg');
    const anchor = svg || buttonEl;
    const rect = anchor.getBoundingClientRect();
    if (!rect.width && !rect.height) return;

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    loadAnimationData(getActiveConfig())
      .then((rawData) => {
        const lottieLib = globalThis.lottie || window.lottie;
        if (!lottieLib) return;

        const animData = JSON.parse(JSON.stringify(rawData));
        const overlay = document.createElement('div');
        overlay.className = 'x-custom-like-overlay';
        overlay.style.left = `${cx}px`;
        overlay.style.top = `${cy}px`;
        document.body.appendChild(overlay);

        buttonEl.classList.add('x-custom-like-hiding-native');

        const anim = lottieLib.loadAnimation({
          container: overlay,
          renderer: 'svg',
          loop: false,
          autoplay: true,
          animationData: animData,
        });

        let cleaned = false;
        const cleanup = () => {
          if (cleaned) return;
          cleaned = true;
          try {
            anim.destroy();
          } catch (_) {}
          overlay.remove();
          buttonEl.classList.remove('x-custom-like-hiding-native');
        };

        const durationMs =
          animData.fr && animData.op > animData.ip
            ? Math.ceil(((animData.op - animData.ip) / animData.fr) * 1000)
            : 1500;
        anim.addEventListener('complete', cleanup);
        setTimeout(cleanup, durationMs + 800);
      })
      .catch((err) => {
        console.warn('[X Like Animations] Playback failed:', err);
      });
  }

  document.addEventListener(
    'click',
    (e) => {
      if (!state.enabled) return;
      const likeBtn = findLikeButton(e.target);
      if (!likeBtn) return;
      playAnimation(likeBtn);
    },
    true
  );
})();
