(function () {
  'use strict';

  const IS_ZH = /^zh\b/i.test(navigator.language || '');
  const PRESETS = globalThis.X_LIKE_PRESETS || [];
  const DEFAULTS = globalThis.X_LIKE_DEFAULTS;

  const $ = (id) => document.getElementById(id);

  // i18n labels
  if (IS_ZH) {
    $('title').textContent = 'X 点赞动效收藏馆';
    $('subtitle').textContent = '官方限定 & 自定义 Lottie 动效';
    $('presets-title').textContent = '选择点赞动效（悬停可预览）';
    $('static-title').textContent = '已赞主题图标';
    $('static-desc').textContent = '点赞后用当前主题小图标替换默认红心';
    $('custom-title').textContent = '✨ 自定义 Lottie JSON';
    $('custom-input').placeholder = '粘贴 .json 链接或 Lottie JSON 原文...';
    $('btn-apply-custom').textContent = '应用';
    $('upload-text').textContent = '上传本地 .json 文件';
    $('btn-clear-custom').textContent = '清除自定义';
    $('live-tip').textContent = '切换即生效，无需刷新 X 页面';
  }

  let state = { ...DEFAULTS };
  const animInstances = new Map();

  function setStatus(msg, isError = false) {
    const el = $('custom-status');
    el.textContent = msg;
    el.classList.toggle('error', isError);
  }

  function fetchLottie(url) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ type: 'FETCH_LOTTIE', url }, (res) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (res && res.ok && res.data) resolve(res.data);
        else reject(new Error(res?.error || 'Fetch failed'));
      });
    });
  }

  function saveState(patch) {
    state = { ...state, ...patch };
    chrome.storage.local.set(patch);
    updateActiveCards();
  }

  function updateActiveCards() {
    document.querySelectorAll('.preset-card').forEach((card) => {
      card.classList.toggle('active', card.dataset.id === state.activeId);
    });
    $('btn-clear-custom').hidden = !state.customSource;
  }

  function mountPreview(stageEl, id, data) {
    if (animInstances.has(id)) {
      try {
        animInstances.get(id).destroy();
      } catch (_) {}
    }
    stageEl.innerHTML = '';
    const anim = globalThis.lottie.loadAnimation({
      container: stageEl,
      renderer: 'svg',
      loop: false,
      autoplay: false,
      animationData: JSON.parse(JSON.stringify(data)),
    });
    const mid = Math.floor((data.ip || 0) + ((data.op || 60) - (data.ip || 0)) * 0.45);
    anim.goToAndStop(mid, true);
    animInstances.set(id, anim);
    return anim;
  }

  function buildGrid() {
    const grid = $('preset-grid');
    grid.innerHTML = '';

    for (const preset of PRESETS) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'preset-card';
      card.dataset.id = preset.id;

      const stage = document.createElement('div');
      stage.className = 'preset-stage';
      stage.textContent = preset.emoji;

      const name = document.createElement('div');
      name.className = 'preset-name';
      name.textContent = IS_ZH ? preset.nameZh : preset.name;

      card.append(stage, name);
      grid.appendChild(card);

      fetchLottie(preset.lottieUrl)
        .then((data) => {
          const anim = mountPreview(stage, preset.id, data);
          card.addEventListener('mouseenter', () => {
            anim.goToAndPlay(data.ip || 0, true);
          });
          card.addEventListener('click', () => {
            saveState({ activeId: preset.id });
            anim.goToAndPlay(data.ip || 0, true);
          });
        })
        .catch(() => {
          card.addEventListener('click', () => saveState({ activeId: preset.id }));
        });
    }

    if (state.customSource) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'preset-card';
      card.dataset.id = 'custom';

      const stage = document.createElement('div');
      stage.className = 'preset-stage';
      stage.textContent = '✨';

      const name = document.createElement('div');
      name.className = 'preset-name';
      name.textContent = IS_ZH ? '自定义动效' : 'Custom';

      card.append(stage, name);
      grid.appendChild(card);

      const loadCustom = /^https:\/\//i.test(state.customSource)
        ? fetchLottie(state.customSource)
        : Promise.resolve().then(() => JSON.parse(state.customSource));

      loadCustom
        .then((data) => {
          const anim = mountPreview(stage, 'custom', data);
          card.addEventListener('mouseenter', () => anim.goToAndPlay(data.ip || 0, true));
          card.addEventListener('click', () => {
            saveState({ activeId: 'custom' });
            anim.goToAndPlay(data.ip || 0, true);
          });
        })
        .catch(() => {
          card.addEventListener('click', () => saveState({ activeId: 'custom' }));
        });
    }

    updateActiveCards();
  }

  async function applyCustomSource(rawInput) {
    const trimmed = (rawInput || '').trim();
    if (!trimmed) {
      setStatus(IS_ZH ? '请输入 .json 链接或粘贴 Lottie JSON' : 'Enter a .json URL or paste Lottie JSON', true);
      return;
    }

    setStatus(IS_ZH ? '正在校验动效...' : 'Validating...');
    try {
      if (/^https:\/\//i.test(trimmed)) {
        await fetchLottie(trimmed);
      } else {
        const parsed = JSON.parse(trimmed);
        if (!parsed || !Array.isArray(parsed.layers) || parsed.layers.length === 0) {
          throw new Error('Invalid Lottie JSON');
        }
      }
      saveState({ customSource: trimmed, activeId: 'custom' });
      buildGrid();
      setStatus(IS_ZH ? '已启用自定义 Lottie 动效！' : 'Custom Lottie animation active!');
    } catch (err) {
      setStatus(
        IS_ZH ? `导入失败：${err.message}` : `Failed: ${err.message}`,
        true
      );
    }
  }

  $('toggle-enabled').addEventListener('change', (e) => {
    saveState({ enabled: e.target.checked });
  });

  $('toggle-static-icon').addEventListener('change', (e) => {
    saveState({ useCustomStaticIcon: e.target.checked });
  });

  $('btn-apply-custom').addEventListener('click', () => {
    applyCustomSource($('custom-input').value);
  });

  $('custom-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      applyCustomSource(String(reader.result || ''));
    };
    reader.readAsText(file);
  });

  $('btn-clear-custom').addEventListener('click', () => {
    $('custom-input').value = '';
    const nextId = state.activeId === 'custom' ? PRESETS[0].id : state.activeId;
    saveState({ customSource: '', activeId: nextId });
    buildGrid();
    setStatus(IS_ZH ? '已清除自定义动效' : 'Custom animation cleared');
  });

  chrome.storage.local.get(DEFAULTS, (stored) => {
    state = { ...DEFAULTS, ...stored };
    $('toggle-enabled').checked = !!state.enabled;
    $('toggle-static-icon').checked = !!state.useCustomStaticIcon;
    if (state.customSource && /^https:\/\//i.test(state.customSource)) {
      $('custom-input').value = state.customSource;
    }
    buildGrid();
  });
})();
