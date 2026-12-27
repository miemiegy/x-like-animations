// ==UserScript==
// @name         X (Twitter) Custom Like Animations
// @name:zh-CN   X (Twitter) 官方限定点赞动效收藏馆
// @namespace    https://github.com/miemiegy/x-like-animations
// @version      1.3.2
// @description  Bring back official seasonal & event like animations (Christmas Reindeer 2026, New Year, Football) on X (Twitter) across all posts, or load any custom Lottie JSON animation.
// @description:zh-CN 在 X (Twitter) 全站恢复并自由切换官方限定点赞 Lottie 动效（2026 圣诞小驯鹿、跨年烟花、橄榄球等），支持导入任意自定义 Lottie JSON 动效，兼容 2026 新版与旧版前端。
// @author       miemiegy
// @license      MIT
// @homepageURL  https://github.com/miemiegy/x-like-animations
// @supportURL   https://github.com/miemiegy/x-like-animations/issues
// @updateURL    https://raw.githubusercontent.com/miemiegy/x-like-animations/main/x-like-animations.user.js
// @downloadURL  https://raw.githubusercontent.com/miemiegy/x-like-animations/main/x-like-animations.user.js
// @match        https://x.com/*
// @match        https://twitter.com/*
// @icon         https://abs.twimg.com/hashflags/HolidaysCustomLikeAnimation2026/HolidaysCustomLikeAnimation2026.png
// @require      https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie_svg.min.js
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_addStyle
// @connect      abs.twimg.com
// @connect      raw.githubusercontent.com
// @connect      gist.githubusercontent.com
// @connect      lottiefiles.com
// @connect      assets.lottiefiles.com
// @connect      lottie.host
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const IS_ZH = /^zh\b/i.test(navigator.language || '');
  const CUSTOM_ID = 'custom';
  const OVERLAY_SIZE = 66;
  const HALF_SIZE = OVERLAY_SIZE / 2;
  const POOL_SIZE = 2;
  const DEFAULT_ICON_URL =
    'https://abs.twimg.com/hashflags/HolidaysCustomLikeAnimation2026/HolidaysCustomLikeAnimation2026.png';

  /**
   * Official X (Twitter) Custom Like Animations catalog.
   * To add a new official animation, simply append an entry here.
   */
  const ANIMATIONS = [
    {
      id: 'christmas-2026',
      emoji: '🦌',
      name: 'Christmas Reindeer (2026)',
      nameZh: '2026 圣诞小驯鹿',
      lottieUrl: 'https://abs.twimg.com/hashflags/HolidaysCustomLikeAnimation2026/HolidaysCustomLikeAnimation2026_sakura_0.json',
      iconUrl: 'https://abs.twimg.com/hashflags/HolidaysCustomLikeAnimation2026/HolidaysCustomLikeAnimation2026.png',
    },
    {
      id: 'newyear-2027',
      emoji: '🎉',
      name: 'Happy New Year 2027',
      nameZh: '2027 新年限定',
      lottieUrl: 'https://raw.githubusercontent.com/miemiegy/x-like-animations/main/animations/newyear-2027.json',
      iconUrl: 'https://abs.twimg.com/hashflags/HappyNewYear_Custom_Like_2024/HappyNewYear_Custom_Like_2024.png',
    },
    {
      id: 'newyear-2024',
      emoji: '🎆',
      name: 'Happy New Year (2024)',
      nameZh: '2024 跨年烟花',
      lottieUrl: 'https://abs.twimg.com/hashflags/HappyNewYear_Custom_Like_2024/HappyNewYear_Custom_Like_2024_sakura_0.json',
      iconUrl: 'https://abs.twimg.com/hashflags/HappyNewYear_Custom_Like_2024/HappyNewYear_Custom_Like_2024.png',
    },
    {
      id: 'football-2026',
      emoji: '🏈',
      name: 'Football (2026)',
      nameZh: '2026 橄榄球限定',
      lottieUrl: 'https://abs.twimg.com/hashflags/2026FootballCustomLikeEvergreenv3/2026FootballCustomLikeEvergreenv3_sakura_0.json',
      iconUrl: 'https://abs.twimg.com/hashflags/2026FootballCustomLikeEvergreenv3/2026FootballCustomLikeEvergreenv3.png',
    },
  ];

  const ANIM_MAP = Object.fromEntries(ANIMATIONS.map((item) => [item.id, item]));
  const CACHE = {};
  let pool = [];
  let poolIndex = 0;
  let warmingPromise = null;

  let customSource = (GM_getValue('x_like_custom_source', '') || '').trim();
  let currentId = GM_getValue('x_like_anim_id', ANIMATIONS[0].id);
  if (currentId !== CUSTOM_ID && !ANIM_MAP[currentId]) {
    currentId = ANIMATIONS[0].id;
  }
  if (currentId === CUSTOM_ID && !customSource) {
    currentId = ANIMATIONS[0].id;
  }
  let useCustomStaticIcon = GM_getValue('x_like_custom_static_icon', false);

  function getCurrentAnim() {
    if (currentId === CUSTOM_ID && customSource) {
      return {
        id: CUSTOM_ID,
        emoji: '✨',
        name: 'Custom Lottie Animation',
        nameZh: '自定义 Lottie 动效',
        customSource,
        iconUrl: DEFAULT_ICON_URL,
      };
    }
    return ANIM_MAP[currentId] || ANIMATIONS[0];
  }

  function getLabel(item) {
    return IS_ZH ? item.nameZh : item.name;
  }

  function applyDynamicStyle() {
    const cur = getCurrentAnim();
    document.documentElement.style.setProperty('--x-custom-like-icon', `url("${cur.iconUrl}")`);
    document.documentElement.classList.toggle('x-custom-like-static-mode', !!useCustomStaticIcon);
  }

  GM_addStyle(`
    .x-custom-like-overlay {
      position: fixed;
      left: 0;
      top: 0;
      width: ${OVERLAY_SIZE}px;
      height: ${OVERLAY_SIZE}px;
      pointer-events: none;
      z-index: 2147483647;
      visibility: hidden;
      opacity: 0;
      will-change: transform;
      contain: layout style paint;
      transform: translate3d(-9999px, -9999px, 0);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .x-custom-like-overlay.is-playing {
      visibility: visible;
      opacity: 1;
    }
    .x-custom-like-hiding-native svg {
      opacity: 0 !important;
    }
    /* Optional: replace liked heart icon with the active theme's hashmoji icon */
    .x-custom-like-static-mode button[data-testid="unlike"] svg,
    .x-custom-like-static-mode button.x-engagement-button[aria-pressed="true"][class*="magenta"] svg {
      opacity: 0 !important;
    }
    .x-custom-like-static-mode button[data-testid="unlike"] > div > div:first-child {
      background-image: var(--x-custom-like-icon) !important;
      background-size: 18px 18px !important;
      background-repeat: no-repeat !important;
      background-position: center !important;
    }
    .x-custom-like-static-mode button.x-engagement-button[aria-pressed="true"][class*="magenta"] .x-engagement-pill {
      position: relative;
    }
    .x-custom-like-static-mode button.x-engagement-button[aria-pressed="true"][class*="magenta"] .x-engagement-pill::after {
      content: "";
      position: absolute;
      left: 10px;
      top: 50%;
      width: 18px;
      height: 18px;
      transform: translateY(-50%);
      background-image: var(--x-custom-like-icon);
      background-size: contain;
      background-repeat: no-repeat;
      background-position: center;
      pointer-events: none;
    }
  `);

  applyDynamicStyle();

  function isValidLottie(obj) {
    return !!(obj && typeof obj === 'object' && Array.isArray(obj.layers) && obj.layers.length > 0);
  }

  function fetchJson(url) {
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        onload: (res) => {
          if (res.status >= 200 && res.status < 300) {
            try {
              const parsed = JSON.parse(res.responseText);
              if (!isValidLottie(parsed)) {
                reject(new Error('Invalid Lottie JSON (missing layers)'));
                return;
              }
              resolve(parsed);
            } catch (err) {
              reject(err);
            }
          } else {
            reject(new Error(`HTTP ${res.status}`));
          }
        },
        onerror: (err) => reject(err),
      });
    });
  }

  async function configureCustomLottie() {
    const promptMsg = IS_ZH
      ? '请输入 Lottie 动效的 .json 链接（支持 abs.twimg.com / GitHub Raw / LottieFiles），或直接粘贴 Lottie JSON 文本：'
      : 'Paste a Lottie .json URL (abs.twimg.com / GitHub Raw / LottieFiles) or raw Lottie JSON text:';

    const input = window.prompt(promptMsg, customSource.startsWith('http') ? customSource : '');
    if (input === null) return;

    const trimmed = input.trim();
    if (!trimmed) {
      GM_setValue('x_like_custom_source', '');
      if (currentId === CUSTOM_ID) {
        GM_setValue('x_like_anim_id', ANIMATIONS[0].id);
      }
      location.reload();
      return;
    }

    try {
      if (/^https?:\/\//i.test(trimmed)) {
        await fetchJson(trimmed);
      } else {
        const parsed = JSON.parse(trimmed);
        if (!isValidLottie(parsed)) {
          throw new Error('Missing "layers" array');
        }
      }
      GM_setValue('x_like_custom_source', trimmed);
      GM_setValue('x_like_anim_id', CUSTOM_ID);
      location.reload();
    } catch (err) {
      const errMsg = IS_ZH
        ? `导入失败：${err.message || err}\n请确认链接可公开访问，或直接粘贴完整的 Lottie JSON 内容。`
        : `Import failed: ${err.message || err}\nMake sure the URL returns valid Lottie JSON, or paste the raw JSON directly.`;
      window.alert(errMsg);
    }
  }

  function registerMenus() {
    for (const item of ANIMATIONS) {
      const activeMark = item.id === currentId ? '✅ ' : '　 ';
      GM_registerMenuCommand(`${activeMark}${item.emoji} ${getLabel(item)}`, () => {
        if (item.id === currentId) return;
        GM_setValue('x_like_anim_id', item.id);
        location.reload();
      });
    }

    if (customSource) {
      const activeMark = currentId === CUSTOM_ID ? '✅ ' : '　 ';
      const label = IS_ZH ? '自定义 Lottie 动效' : 'Custom Lottie Animation';
      GM_registerMenuCommand(`${activeMark}✨ ${label}`, () => {
        if (currentId === CUSTOM_ID) return;
        GM_setValue('x_like_anim_id', CUSTOM_ID);
        location.reload();
      });
    }

    const customSetupLabel = IS_ZH
      ? '🛠️ 设置自定义 Lottie（粘贴 URL 或 JSON）'
      : '🛠️ Set Custom Lottie (URL or JSON)';
    GM_registerMenuCommand(customSetupLabel, configureCustomLottie);

    const staticLabel = IS_ZH
      ? `🎁 已赞静态图标：${useCustomStaticIcon ? '主题图标' : '默认红心'}（点击切换）`
      : `🎁 Liked Icon: ${useCustomStaticIcon ? 'Theme Icon' : 'Default Heart'} (Toggle)`;

    GM_registerMenuCommand(staticLabel, () => {
      useCustomStaticIcon = !useCustomStaticIcon;
      GM_setValue('x_like_custom_static_icon', useCustomStaticIcon);
      applyDynamicStyle();
      location.reload();
    });
  }
  registerMenus();

  function getLottie() {
    if (typeof lottie !== 'undefined') return lottie;
    if (typeof window !== 'undefined' && window.lottie) return window.lottie;
    if (typeof globalThis !== 'undefined' && globalThis.lottie) return globalThis.lottie;
    return null;
  }

  function loadAnimationData(item) {
    if (CACHE[item.id]) return Promise.resolve(CACHE[item.id]);

    if (item.id === CUSTOM_ID) {
      const src = item.customSource || '';
      if (!src) return Promise.reject(new Error('Empty custom source'));
      if (/^https?:\/\//i.test(src)) {
        return fetchJson(src).then((parsed) => {
          CACHE[item.id] = parsed;
          return parsed;
        });
      }
      try {
        const parsed = JSON.parse(src);
        CACHE[item.id] = parsed;
        return Promise.resolve(parsed);
      } catch (err) {
        return Promise.reject(err);
      }
    }

    return fetchJson(item.lottieUrl).then((parsed) => {
      CACHE[item.id] = parsed;
      return parsed;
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

  // Pre-warm a small pool of Lottie instances during idle time for <1ms click response
  function ensurePoolReady() {
    if (pool.length > 0) return Promise.resolve(pool);
    if (warmingPromise) return warmingPromise;

    warmingPromise = loadAnimationData(getCurrentAnim())
      .then((rawData) => {
        const lottieLib = getLottie();
        if (!lottieLib) throw new Error('lottie-web not available');
        if (pool.length === 0) {
          for (let i = 0; i < POOL_SIZE; i++) {
            pool.push(createSlot(lottieLib, rawData));
          }
        }
        return pool;
      })
      .catch((err) => {
        warmingPromise = null;
        throw err;
      });

    return warmingPromise;
  }

  const scheduleWarm = window.requestIdleCallback || ((cb) => setTimeout(cb, 120));
  scheduleWarm(() => {
    ensurePoolReady().catch((err) => {
      console.warn('[X Like Animations] Pre-warm failed:', err);
    });
  });

  function findLikeButton(target) {
    if (!(target instanceof Element)) return null;

    // 1. Legacy X Web UI (React Native Web)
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
    const svg = buttonEl.querySelector('svg');
    const anchor = svg || buttonEl;
    const rect = anchor.getBoundingClientRect();
    if (!rect.width && !rect.height) return;

    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    // Fast path: pool is already pre-warmed -> synchronous <1ms playback
    if (pool.length > 0) {
      const slot = pool.find((s) => !s.busy) || pool[poolIndex++ % pool.length];
      triggerSlot(slot, buttonEl, cx, cy);
      return;
    }

    // Fallback if user clicked before initial pre-warm completed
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
      const likeBtn = findLikeButton(e.target);
      if (!likeBtn) return;
      playAnimation(likeBtn);
    },
    true
  );

  console.log(`[X Like Animations] v1.3.2 (Pre-warmed Pool) Enabled: ${getLabel(getCurrentAnim())}`);
})();
