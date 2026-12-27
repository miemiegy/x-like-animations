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
  const HALF_SIZE = 33;
  const POOL_SIZE = 2;
  const CACHE = {};

  let state = { ...DEFAULTS };
  let pool = [];
  let poolKey = '';
  let poolIndex = 0;
  let warmingPromise = null;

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

  function getConfigKey(cfg) {
    if (!cfg) return '';
    return cfg.id === 'custom'
      ? `custom:${cfg.customSource.slice(0, 64)}:${cfg.customSource.length}`
      : cfg.id;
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
    const cacheKey = getConfigKey(cfg);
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

  function finishSlot(slot) {
    if (!slot) return;
    if (slot.timer) {
      clearTimeout(slot.timer);
      slot.timer = null;
    }
    slot.busy = false;
    slot.el.classList.remove('is-playing');
    slot.el.style.transform = 'translate3d(-9999px, -9999px, 0)';
    if (slot.activeBtn) {
      slot.activeBtn.classList.remove('x-custom-like-hiding-native');
      slot.activeBtn = null;
    }
    try {
      slot.anim.stop();
    } catch (_) {}
  }

  function destroyPool() {
    for (const slot of pool) {
      finishSlot(slot);
      try {
        slot.anim.destroy();
      } catch (_) {}
      slot.el.remove();
    }
    pool = [];
    poolKey = '';
    poolIndex = 0;
    warmingPromise = null;
  }

  function createSlot(lottieLib, rawData) {
    const el = document.createElement('div');
    el.className = 'x-custom-like-overlay';
    document.body.appendChild(el);

    const animData = JSON.parse(JSON.stringify(rawData));
    const startFrame = typeof animData.ip === 'number' ? animData.ip : 0;
    const durationMs =
      animData.fr && animData.op > startFrame
        ? Math.ceil(((animData.op - startFrame) / animData.fr) * 1000)
        : 1200;

    const anim = lottieLib.loadAnimation({
      container: el,
      renderer: 'svg',
      loop: false,
      autoplay: false,
      animationData: animData,
    });

    const slot = {
      el,
      anim,
      busy: false,
      timer: null,
      activeBtn: null,
      startFrame,
      durationMs,
    };

    anim.addEventListener('complete', () => finishSlot(slot));
    return slot;
  }

  function ensurePoolReady() {
    const cfg = getActiveConfig();
    const targetKey = getConfigKey(cfg);
    if (pool.length > 0 && poolKey === targetKey) {
      return Promise.resolve(pool);
    }
    if (poolKey && poolKey !== targetKey) {
      destroyPool();
    }
    if (warmingPromise) return warmingPromise;

    warmingPromise = loadAnimationData(cfg)
      .then((rawData) => {
        const lottieLib = globalThis.lottie || window.lottie;
        if (!lottieLib) throw new Error('lottie-web not available');
        // Ensure theme didn't change mid-flight
        if (getConfigKey(getActiveConfig()) !== targetKey) {
          warmingPromise = null;
          return ensurePoolReady();
        }
        if (pool.length === 0) {
          for (let i = 0; i < POOL_SIZE; i++) {
            pool.push(createSlot(lottieLib, rawData));
          }
          poolKey = targetKey;
        }
        return pool;
      })
      .catch((err) => {
        warmingPromise = null;
        throw err;
      });

    return warmingPromise;
  }

  function scheduleWarmPool() {
    if (!state.enabled) return;
    const run = () => {
      ensurePoolReady().catch((err) => {
        console.warn('[X Like Animations] Pre-warm failed:', err);
      });
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run);
    } else {
      setTimeout(run, 100);
    }
  }

  chrome.storage.local.get(DEFAULTS, (stored) => {
    state = { ...DEFAULTS, ...stored };
    applyStaticIconStyle();
    scheduleWarmPool();
  });

  // Live hot-reload when settings change in popup — no page refresh needed!
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    let themeChanged = false;
    for (const [k, v] of Object.entries(changes)) {
      state[k] = v.newValue;
      if (k === 'activeId' || k === 'customSource') themeChanged = true;
    }
    applyStaticIconStyle();
    if (themeChanged) {
      destroyPool();
      scheduleWarmPool();
    } else if (state.enabled && pool.length === 0) {
      scheduleWarmPool();
    }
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

  function triggerSlot(slot, buttonEl, cx, cy) {
    if (slot.busy) finishSlot(slot);

    slot.busy = true;
    slot.activeBtn = buttonEl;
    buttonEl.classList.add('x-custom-like-hiding-native');

    const tx = Math.round(cx - HALF_SIZE);
    const ty = Math.round(cy - HALF_SIZE);
    slot.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    slot.el.classList.add('is-playing');

    slot.anim.goToAndPlay(slot.startFrame, true);
    slot.timer = setTimeout(() => finishSlot(slot), slot.durationMs + 500);
  }

  function playAnimation(buttonEl) {
    if (!state.enabled) return;
    const svg = buttonEl.querySelector('svg');
    const anchor = svg || buttonEl;
    const rect = anchor.getBoundingClientRect();
    if (!rect.width && !rect.height) return;

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const targetKey = getConfigKey(getActiveConfig());

    // Fast path: <1ms synchronous playback from pre-warmed pool
    if (pool.length > 0 && poolKey === targetKey) {
      const slot = pool.find((s) => !s.busy) || pool[poolIndex++ % pool.length];
      triggerSlot(slot, buttonEl, cx, cy);
      return;
    }

    ensurePoolReady()
      .then((readyPool) => {
        if (!readyPool.length) return;
        const slot = readyPool.find((s) => !s.busy) || readyPool[poolIndex++ % readyPool.length];
        triggerSlot(slot, buttonEl, cx, cy);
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
