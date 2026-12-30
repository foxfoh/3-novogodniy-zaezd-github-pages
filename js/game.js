/* Новогодний Заезд — Основной игровой цикл, 6 карт (Зима, Каток, Реалистичная зима и др.), широкие хитбоксы колёс, прогрессия бонусов/топлива и JSON сохранения */
(function () {
  'use strict';

  const STORAGE_KEY = 'novogodniy_zaezd_save_v1';
  const MAX_UPGRADE_LEVEL = 6;
  const ALL_TRACKS = window.WinterPhysics.TRACK_ORDER;

  const UPGRADE_DEFS = [
    {
      key: 'engine',
      title: 'Тяга и скорость',
      descDed: 'Крио-турбина ледового мотора для крутых подъёмов и болот.',
      descSanta: 'Волшебный овёс и бодрость северного оленя.',
      baseCost: 90,
      costStep: 75,
      iconKey: 'fuel'
    },
    {
      key: 'suspension',
      title: 'Зимняя подвеска',
      descDed: 'Усиленные кристальные амортизаторы без раскачки.',
      descSanta: 'Гибкие золотые рессоры праздничной повозки.',
      baseCost: 80,
      costStep: 70,
      iconKey: 'spring'
    },
    {
      key: 'tires',
      title: 'Сцепление и прижим переда',
      descDed: 'Шипы + прижим передней оси (+8% за ур.): гасит козление в гору и цепляет лёд и болото.',
      descSanta: 'Подковы + прижим передка упряжки (+8% за ур.): меньше задирает нос на подъёмах и держит каток.',
      baseCost: 85,
      costStep: 70,
      iconKey: 'wheel'
    },
    {
      key: 'fuel',
      title: 'Новогодний заряд',
      descDed: 'Увеличенный крио-бак для дальних перегонов между канистрами.',
      descSanta: 'Большой запас эликсира для дальних дистанций.',
      baseCost: 95,
      costStep: 80,
      iconKey: 'snowflake'
    }
  ];

  function createDefaultSave() {
    const bests = {};
    ALL_TRACKS.forEach(function (tId) {
      bests[tId] = 0;
    });
    return {
      version: 1,
      coins: 200,
      selectedDriver: 'dedMoroz',
      selectedTrack: 'winter',
      muted: false,
      upgrades: {
        dedMoroz: { engine: 0, suspension: 0, tires: 0, fuel: 0 },
        santa: { engine: 0, suspension: 0, tires: 0, fuel: 0 }
      },
      bestDistances: bests,
      stats: {
        totalRuns: 0,
        totalGifts: 0,
        totalFlips: 0
      }
    };
  }

  function clampInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.floor(n)));
  }

  function sanitizeSaveData(raw) {
    const base = createDefaultSave();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return base;
    }
    base.coins = clampInt(raw.coins, 0, 99999999, base.coins);
    if (raw.selectedDriver === 'dedMoroz' || raw.selectedDriver === 'santa') {
      base.selectedDriver = raw.selectedDriver;
    }
    if (ALL_TRACKS.indexOf(raw.selectedTrack) !== -1) {
      base.selectedTrack = raw.selectedTrack;
    }
    base.muted = Boolean(raw.muted);

    if (raw.upgrades && typeof raw.upgrades === 'object') {
      ['dedMoroz', 'santa'].forEach(function (dId) {
        const src = raw.upgrades[dId];
        if (src && typeof src === 'object') {
          UPGRADE_DEFS.forEach(function (u) {
            base.upgrades[dId][u.key] = clampInt(src[u.key], 0, MAX_UPGRADE_LEVEL, 0);
          });
        }
      });
    }

    if (raw.bestDistances && typeof raw.bestDistances === 'object') {
      ALL_TRACKS.forEach(function (tId) {
        base.bestDistances[tId] = clampInt(raw.bestDistances[tId], 0, 9999999, 0);
      });
    }

    if (raw.stats && typeof raw.stats === 'object') {
      base.stats.totalRuns = clampInt(raw.stats.totalRuns, 0, 9999999, 0);
      base.stats.totalGifts = clampInt(raw.stats.totalGifts, 0, 9999999, 0);
      base.stats.totalFlips = clampInt(raw.stats.totalFlips, 0, 9999999, 0);
    }

    return base;
  }

  function loadSaveFromStorage() {
    try {
      const text = window.localStorage.getItem(STORAGE_KEY);
      if (!text) return createDefaultSave();
      const parsed = JSON.parse(text);
      return sanitizeSaveData(parsed);
    } catch (e) {
      return createDefaultSave();
    }
  }

  function persistSaveToStorage(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  const saveData = loadSaveFromStorage();
  const audio = new window.WinterAudio();
  audio.setMuted(saveData.muted);

  let sprites = {};
  let gameState = 'menu';
  let activeTab = 'race';
  let resetConfirmArmed = false;
  let resetConfirmTimer = null;
  let toastTimer = null;

  const controls = {
    gas: false,
    brake: false,
    tiltForward: false,
    tiltBackward: false
  };

  let terrain = window.WinterPhysics.createTerrain(saveData.selectedTrack);
  let vehicle = window.WinterPhysics.createVehicle(
    saveData.selectedDriver,
    saveData.upgrades[saveData.selectedDriver],
    terrain
  );

  let camX = 0;
  let camY = 260;
  let runCoins = 0;
  let runDistance = 0;
  let runMaxX = 120;
  let runTricksCount = 0;
  let runGiftsCount = 0;
  let generatedUntilX = 240;
  let nextFuelX = 780;
  let items = [];
  let particles = [];
  let floatingTexts = [];
  let snowflakes = [];
  let stars = [];

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;

  const el = {
    hudLayer: document.getElementById('hud-layer'),
    hudDistance: document.getElementById('hud-distance'),
    hudCoins: document.getElementById('hud-coins'),
    hudFuelFill: document.getElementById('hud-fuel-fill'),
    hudFuelBar: document.getElementById('hud-fuel-bar'),
    hudNextFuel: document.getElementById('hud-next-fuel'),
    hudSurfaceDot: document.getElementById('hud-surface-dot'),
    hudSurfaceName: document.getElementById('hud-surface-name'),
    hudSpeed: document.getElementById('hud-speed'),
    hudBest: document.getElementById('hud-best'),
    fuelWarning: document.getElementById('fuel-warning'),
    trickFeed: document.getElementById('trick-feed'),
    btnHudSound: document.getElementById('btn-hud-sound'),
    btnHudPause: document.getElementById('btn-hud-pause'),
    btnPedalGas: document.getElementById('btn-pedal-gas'),
    btnPedalBrake: document.getElementById('btn-pedal-brake'),

    menuModal: document.getElementById('menu-modal'),
    menuWalletCoins: document.getElementById('menu-wallet-coins'),
    btnMenuSound: document.getElementById('btn-menu-sound'),
    tabBtnRace: document.getElementById('tab-btn-race'),
    tabBtnGarage: document.getElementById('tab-btn-garage'),
    tabBtnSave: document.getElementById('tab-btn-save'),
    tabPanelRace: document.getElementById('tab-panel-race'),
    tabPanelGarage: document.getElementById('tab-panel-garage'),
    tabPanelSave: document.getElementById('tab-panel-save'),
    driverGrid: document.getElementById('driver-grid'),
    trackGrid: document.getElementById('track-grid'),
    garageDriverLabel: document.getElementById('garage-driver-label'),
    upgradesGrid: document.getElementById('upgrades-grid'),
    btnStartRace: document.getElementById('btn-start-race'),

    saveStatCoins: document.getElementById('save-stat-coins'),
    saveStatBest: document.getElementById('save-stat-best'),
    saveStatRuns: document.getElementById('save-stat-runs'),
    btnExportFile: document.getElementById('btn-export-file'),
    btnCopyJson: document.getElementById('btn-copy-json'),
    inputImportFile: document.getElementById('input-import-file'),
    btnImportText: document.getElementById('btn-import-text'),
    btnResetSave: document.getElementById('btn-reset-save'),
    jsonTextarea: document.getElementById('json-textarea'),
    jsonFeedback: document.getElementById('json-feedback'),

    pauseModal: document.getElementById('pause-modal'),
    btnResumeRace: document.getElementById('btn-resume-race'),
    btnPauseRestart: document.getElementById('btn-pause-restart'),
    btnPauseMenu: document.getElementById('btn-pause-menu'),

    gameoverModal: document.getElementById('gameover-modal'),
    gameoverReason: document.getElementById('gameover-reason'),
    resDistance: document.getElementById('res-distance'),
    resBest: document.getElementById('res-best'),
    resCoins: document.getElementById('res-coins'),
    resTricks: document.getElementById('res-tricks'),
    btnRetryRace: document.getElementById('btn-retry-race'),
    btnGameoverGarage: document.getElementById('btn-gameover-garage'),

    toastMsg: document.getElementById('toast-msg')
  };

  function injectStaticIcons() {
    const ic = window.WinterAssets.icons;
    document.getElementById('brand-emblem').innerHTML = ic.snowflake;
    document.getElementById('menu-icon-coin').innerHTML = ic.coin;
    document.getElementById('hud-icon-flag').innerHTML = ic.flag;
    document.getElementById('hud-icon-coin').innerHTML = ic.coin;
    document.getElementById('hud-icon-fuel').innerHTML = ic.fuel;
    document.getElementById('btn-hud-pause').innerHTML = ic.pause;
    document.getElementById('icon-pedal-gas').innerHTML = ic.gasPedal;
    document.getElementById('icon-pedal-brake').innerHTML = ic.brakePedal;
    document.getElementById('tab-icon-race').innerHTML = ic.flag;
    document.getElementById('tab-icon-garage').innerHTML = ic.wrench;
    document.getElementById('tab-icon-save').innerHTML = ic.star;
    document.getElementById('icon-start-play').innerHTML = ic.play;
    syncSoundButtons();
  }

  function syncSoundButtons() {
    const ic = window.WinterAssets.icons;
    const markup = saveData.muted ? ic.soundOff : ic.soundOn;
    el.btnHudSound.innerHTML = markup;
    el.btnMenuSound.innerHTML = markup;
    el.btnHudSound.setAttribute('aria-pressed', String(!saveData.muted));
    el.btnMenuSound.setAttribute('aria-pressed', String(!saveData.muted));
  }

  function showToast(text) {
    el.toastMsg.textContent = text;
    el.toastMsg.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.toastMsg.classList.add('hidden');
    }, 3200);
  }

  function resizeCanvas() {
    viewW = Math.max(320, window.innerWidth);
    viewH = Math.max(320, window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbientSky() {
    snowflakes = [];
    for (let i = 0; i < 85; i++) {
      snowflakes.push({
        x: Math.random() * 1600,
        y: Math.random() * 900,
        r: 1.4 + Math.random() * 2.8,
        vy: 30 + Math.random() * 54,
        vx: -18 - Math.random() * 24,
        phase: Math.random() * Math.PI * 2
      });
    }
    stars = [];
    for (let j = 0; j < 65; j++) {
      stars.push({
        rx: Math.random(),
        ry: Math.random() * 0.56,
        r: 0.8 + Math.random() * 1.7,
        twinkle: Math.random() * Math.PI * 2
      });
    }
  }

  // Прогрессивная генерация:
  // Чем дальше по трассе — тем больше бонусов (длинные гирлянды монет, больше подарков и выше номинал),
  // но тем РЕЖЕ появляется топливо (расстояние между канистрами плавно растёт)!
  function generateItemsUpTo(targetX) {
    while (generatedUntilX < targetX) {
      const distM = Math.max(0, (generatedUntilX - 120) / 22);

      // Плотность и размер групп бонусов растут с дистанцией
      const clusterGap = Math.max(85, Math.round(180 - Math.min(95, distM * 0.11)));
      const groupStart = generatedUntilX + clusterGap;
      const baseCount = 4 + Math.min(9, Math.floor(distM / 115));
      const count = baseCount + (Math.floor(groupStart / 130) % 3);

      // Рост ценности монет и подарков вдали от старта
      const coinValue = Math.round(10 + Math.floor(distM / 150) * 5);
      const giftValue = Math.round(35 + Math.floor(distM / 120) * 20);
      const giftChanceMod = distM > 650 ? 2 : 3;

      for (let i = 0; i < count; i++) {
        const ix = groupStart + i * 42;
        const gy = terrain.getHeight(ix);
        const isGift =
          (i === Math.floor(count / 2) && (Math.floor(groupStart / 260) % giftChanceMod === 0)) ||
          (distM > 350 && i === count - 1 && (Math.floor(groupStart / 190) % 2 === 0));

        // На больших дистанциях добавляем верхнюю дугу бонусов для прыжков
        const arcLift = distM > 220 ? Math.sin((i / Math.max(1, count - 1)) * Math.PI) * Math.min(36, distM * 0.03) : 0;

        items.push({
          type: isGift ? 'gift' : 'coin',
          x: ix,
          y: gy - (isGift ? 42 : 36) - arcLift,
          value: isGift ? giftValue : coinValue,
          collected: false,
          bobOffset: i * 0.55
        });
      }

      generatedUntilX = groupStart + count * 42 + Math.max(70, 135 - Math.floor(distM * 0.07));

      // Расстояние между канистрами топлива увеличивается с каждым километром!
      while (nextFuelX <= generatedUntilX) {
        const fx = nextFuelX;
        const fuelDistM = Math.max(0, (fx - 120) / 22);
        const fgy = terrain.getHeight(fx);
        items.push({
          type: 'fuel',
          x: fx,
          y: fgy - 40,
          value: 100,
          collected: false,
          bobOffset: 0
        });
        // Стартовый шаг ~820 px (~37 м), далее шаг растёт всё сильнее (на 500 м ~130 м, на 1000 м ~250 м+)
        const nextGapPx = Math.round(820 + fuelDistM * 2.1 + Math.pow(fuelDistM / 110, 1.35) * 195);
        nextFuelX += nextGapPx;
      }
    }
  }

  function findNextUncollectedFuelMeters() {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it.collected && it.type === 'fuel' && it.x >= vehicle.x - 40) {
        return Math.max(1, Math.round((it.x - vehicle.x) / 22));
      }
    }
    return Math.max(1, Math.round((nextFuelX - vehicle.x) / 22));
  }

  function setupPreviewOrRace(isPlaying) {
    terrain = window.WinterPhysics.createTerrain(saveData.selectedTrack);
    vehicle = window.WinterPhysics.createVehicle(
      saveData.selectedDriver,
      saveData.upgrades[saveData.selectedDriver],
      terrain
    );
    controls.gas = false;
    controls.brake = false;
    controls.tiltForward = false;
    controls.tiltBackward = false;
    el.btnPedalGas.classList.remove('pressed');
    el.btnPedalBrake.classList.remove('pressed');

    runCoins = 0;
    runDistance = 0;
    runMaxX = vehicle.x;
    runTricksCount = 0;
    runGiftsCount = 0;
    generatedUntilX = 250;
    nextFuelX = 820;
    items = [];
    particles = [];
    floatingTexts = [];
    el.trickFeed.innerHTML = '';
    generateItemsUpTo(2600);

    camX = vehicle.x - viewW * 0.28;
    camY = vehicle.y - viewH * 0.52;

    if (isPlaying) {
      gameState = 'playing';
      el.menuModal.classList.add('hidden');
      el.pauseModal.classList.add('hidden');
      el.gameoverModal.classList.add('hidden');
      el.hudLayer.classList.remove('hidden');
      el.hudBest.textContent = (saveData.bestDistances[saveData.selectedTrack] || 0) + ' м';
      audio.startEngine();
      updateHud();
    } else {
      gameState = 'menu';
      el.hudLayer.classList.add('hidden');
      el.pauseModal.classList.add('hidden');
      el.gameoverModal.classList.add('hidden');
      el.menuModal.classList.remove('hidden');
      audio.stopEngine();
      renderMenuUI();
    }
  }

  function getMaxBestDistance() {
    let maxVal = 0;
    ALL_TRACKS.forEach(function (tId) {
      const v = saveData.bestDistances[tId] || 0;
      if (v > maxVal) maxVal = v;
    });
    return maxVal;
  }

  function renderMenuUI() {
    el.menuWalletCoins.textContent = String(saveData.coins);

    const tabs = [
      { id: 'race', btn: el.tabBtnRace, panel: el.tabPanelRace },
      { id: 'garage', btn: el.tabBtnGarage, panel: el.tabPanelGarage },
      { id: 'save', btn: el.tabBtnSave, panel: el.tabPanelSave }
    ];
    tabs.forEach(function (t) {
      const isAct = activeTab === t.id;
      t.btn.classList.toggle('active', isAct);
      t.btn.setAttribute('aria-selected', String(isAct));
      t.panel.classList.toggle('hidden-tab', !isAct);
    });

    // Персонажи
    const drivers = ['dedMoroz', 'santa'];
    el.driverGrid.innerHTML = '';
    drivers.forEach(function (dId) {
      const cfg = window.WinterPhysics.DRIVER_CONFIGS[dId];
      const isSel = saveData.selectedDriver === dId;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'driver-card' + (isSel ? ' selected' : '');
      card.setAttribute('aria-pressed', String(isSel));
      card.innerHTML =
        '<div class="driver-preview">' + window.WinterAssets.previews[dId] + '</div>' +
        '<div class="driver-top-row">' +
          '<span class="driver-name">' + cfg.name + '</span>' +
          '<span class="driver-badge">' + (isSel ? 'Выбран' : cfg.badge) + '</span>' +
        '</div>' +
        '<div class="driver-vehicle-title">' + cfg.vehicleName + '</div>' +
        '<p class="driver-desc">' + cfg.description + '</p>' +
        '<div class="stat-bars">' +
          '<div class="mini-bar-row"><span>Скорость</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:' + cfg.uiStats.speed + '%"></div></div></div>' +
          '<div class="mini-bar-row"><span>Проходимость</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:' + cfg.uiStats.grip + '%"></div></div></div>' +
          '<div class="mini-bar-row"><span>Контроль</span><div class="mini-bar-track"><div class="mini-bar-fill" style="width:' + cfg.uiStats.air + '%"></div></div></div>' +
        '</div>';
      card.addEventListener('click', function () {
        audio.playClick();
        saveData.selectedDriver = dId;
        persistSaveToStorage(saveData);
        vehicle = window.WinterPhysics.createVehicle(
          saveData.selectedDriver,
          saveData.upgrades[saveData.selectedDriver],
          terrain
        );
        renderMenuUI();
      });
      el.driverGrid.appendChild(card);
    });

    // Карточки 6 карт
    const trackIcons = {
      winter: window.WinterAssets.icons.winterCloud,
      rink: window.WinterAssets.icons.iceSkate,
      slush: window.WinterAssets.icons.slushDrop,
      forest: window.WinterAssets.icons.tree,
      glacier: window.WinterAssets.icons.mountain,
      village: window.WinterAssets.icons.star
    };
    el.trackGrid.innerHTML = '';
    ALL_TRACKS.forEach(function (tId) {
      const tCfg = window.WinterPhysics.TRACK_CONFIGS[tId];
      const isSel = saveData.selectedTrack === tId;
      const tagsHtml = (tCfg.tags || []).map(function (tg) {
        return '<span class="surface-chip' + (tg.cls ? ' ' + tg.cls : '') + '">' + tg.text + '</span>';
      }).join('');

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'track-card' + (isSel ? ' selected' : '');
      card.setAttribute('aria-pressed', String(isSel));
      card.innerHTML =
        '<div class="track-head">' +
          '<span class="track-name">' + tCfg.name + '</span>' +
          (trackIcons[tId] || window.WinterAssets.icons.snowflake) +
        '</div>' +
        '<div class="track-surface-tags">' + tagsHtml + '</div>' +
        '<p class="track-meta">' + tCfg.subtitle + '</p>' +
        '<div class="track-best">Рекорд: ' + (saveData.bestDistances[tId] || 0) + ' м</div>';
      card.addEventListener('click', function () {
        audio.playClick();
        saveData.selectedTrack = tId;
        persistSaveToStorage(saveData);
        terrain = window.WinterPhysics.createTerrain(saveData.selectedTrack);
        vehicle = window.WinterPhysics.createVehicle(
          saveData.selectedDriver,
          saveData.upgrades[saveData.selectedDriver],
          terrain
        );
        renderMenuUI();
      });
      el.trackGrid.appendChild(card);
    });

    // Мастерская
    const activeDriverCfg = window.WinterPhysics.DRIVER_CONFIGS[saveData.selectedDriver];
    el.garageDriverLabel.textContent = 'Мастерская: ' + activeDriverCfg.name + ' — ' + activeDriverCfg.vehicleName;
    el.upgradesGrid.innerHTML = '';
    const driverUpgrades = saveData.upgrades[saveData.selectedDriver];

    UPGRADE_DEFS.forEach(function (u) {
      const lvl = driverUpgrades[u.key] || 0;
      const isMax = lvl >= MAX_UPGRADE_LEVEL;
      const cost = u.baseCost + lvl * u.costStep;
      const canAfford = !isMax && saveData.coins >= cost;

      let pipsHtml = '';
      for (let p = 0; p < MAX_UPGRADE_LEVEL; p++) {
        pipsHtml += '<span class="pip' + (p < lvl ? ' filled' : '') + '"></span>';
      }

      const desc = saveData.selectedDriver === 'santa' ? u.descSanta : u.descDed;
      const box = document.createElement('div');
      box.className = 'upgrade-card';
      box.innerHTML =
        '<div class="upgrade-top">' +
          '<div class="upgrade-icon">' + window.WinterAssets.icons[u.iconKey] + '</div>' +
          '<div>' +
            '<div class="upgrade-title">' + u.title + '</div>' +
            '<div class="upgrade-lvl">Уровень ' + lvl + ' / ' + MAX_UPGRADE_LEVEL + (u.key === 'tires' ? ' • Прижим переда +' + (lvl * 8) + '%' : '') + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="upgrade-desc">' + desc + '</p>' +
        '<div class="upgrade-pips">' + pipsHtml + '</div>';

      const buyBtn = document.createElement('button');
      buyBtn.type = 'button';
      buyBtn.className = 'buy-btn';
      buyBtn.disabled = !canAfford;
      buyBtn.textContent = isMax ? 'Максимум' : ('Улучшить за ' + cost + ' монет');
      buyBtn.addEventListener('click', function () {
        if (driverUpgrades[u.key] >= MAX_UPGRADE_LEVEL || saveData.coins < cost) return;
        saveData.coins -= cost;
        driverUpgrades[u.key] += 1;
        persistSaveToStorage(saveData);
        audio.playUpgrade();
        vehicle = window.WinterPhysics.createVehicle(
          saveData.selectedDriver,
          saveData.upgrades[saveData.selectedDriver],
          terrain
        );
        renderMenuUI();
      });

      box.appendChild(buyBtn);
      el.upgradesGrid.appendChild(box);
    });

    el.saveStatCoins.textContent = String(saveData.coins);
    el.saveStatBest.textContent = getMaxBestDistance() + ' м';
    el.saveStatRuns.textContent = String(saveData.stats.totalRuns);

    if (activeTab === 'save' && document.activeElement !== el.jsonTextarea) {
      el.jsonTextarea.value = JSON.stringify(saveData, null, 2);
    }
  }

  function setJsonFeedback(msg, isError) {
    el.jsonFeedback.textContent = msg;
    el.jsonFeedback.className = 'json-feedback ' + (isError ? 'error' : 'success');
  }

  function exportSaveFile() {
    audio.playClick();
    const jsonStr = JSON.stringify(saveData, null, 2);
    el.jsonTextarea.value = jsonStr;
    try {
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'novogodniy-zaezd-progress.json';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1500);
      setJsonFeedback('Файл novogodniy-zaezd-progress.json готов к сохранению!', false);
      showToast('JSON-файл прогресса экспортирован');
    } catch (e) {
      setJsonFeedback('JSON обновлён в поле ниже — скопируйте его кнопкой.', false);
    }
  }

  function copySaveJson() {
    audio.playClick();
    const jsonStr = JSON.stringify(saveData, null, 2);
    el.jsonTextarea.value = jsonStr;

    function onCopied() {
      setJsonFeedback('JSON-код прогресса скопирован в буфер обмена!', false);
      showToast('Прогресс скопирован в буфер обмена');
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(jsonStr).then(onCopied).catch(function () {
        fallbackCopy();
      });
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      try {
        el.jsonTextarea.focus();
        el.jsonTextarea.select();
        document.execCommand('copy');
        onCopied();
      } catch (err) {
        setJsonFeedback('Выделите текст в поле и нажмите Ctrl+C.', false);
      }
    }
  }

  function applyImportedJsonString(rawText) {
    const trimmed = (rawText || '').trim();
    if (!trimmed) {
      setJsonFeedback('Поле JSON пустое. Вставьте данные сохранения или выберите файл.', true);
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      setJsonFeedback('Ошибка чтения JSON: проверьте кавычки и скобки.', true);
      return;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setJsonFeedback('Неверный формат данных: ожидается JSON-объект сохранения.', true);
      return;
    }
    const hasKnownField =
      'coins' in parsed ||
      'upgrades' in parsed ||
      'bestDistances' in parsed ||
      'selectedDriver' in parsed;
    if (!hasKnownField) {
      setJsonFeedback('В этом JSON нет полей прогресса игры (coins, upgrades, bestDistances).', true);
      return;
    }

    const clean = sanitizeSaveData(parsed);
    Object.keys(clean).forEach(function (k) {
      saveData[k] = clean[k];
    });
    audio.setMuted(saveData.muted);
    syncSoundButtons();
    persistSaveToStorage(saveData);

    terrain = window.WinterPhysics.createTerrain(saveData.selectedTrack);
    vehicle = window.WinterPhysics.createVehicle(
      saveData.selectedDriver,
      saveData.upgrades[saveData.selectedDriver],
      terrain
    );
    el.jsonTextarea.value = JSON.stringify(saveData, null, 2);
    renderMenuUI();
    setJsonFeedback('Прогресс успешно импортирован и сохранён в localStorage!', false);
    showToast('Прогресс успешно импортирован!');
    audio.playUpgrade();
  }

  function handleResetProgress() {
    audio.playClick();
    if (!resetConfirmArmed) {
      resetConfirmArmed = true;
      el.btnResetSave.textContent = 'Нажмите ещё раз для подтверждения';
      if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
      resetConfirmTimer = setTimeout(function () {
        resetConfirmArmed = false;
        el.btnResetSave.textContent = 'Сбросить прогресс';
      }, 4000);
      return;
    }
    resetConfirmArmed = false;
    el.btnResetSave.textContent = 'Сбросить прогресс';
    const fresh = createDefaultSave();
    fresh.muted = saveData.muted;
    Object.keys(fresh).forEach(function (k) {
      saveData[k] = fresh[k];
    });
    persistSaveToStorage(saveData);
    terrain = window.WinterPhysics.createTerrain(saveData.selectedTrack);
    vehicle = window.WinterPhysics.createVehicle(
      saveData.selectedDriver,
      saveData.upgrades[saveData.selectedDriver],
      terrain
    );
    el.jsonTextarea.value = JSON.stringify(saveData, null, 2);
    renderMenuUI();
    setJsonFeedback('Прогресс сброшен к начальным значениям.', false);
    showToast('Прогресс сброшен');
  }

  // Трюки масштабируются с пройденной дистанцией!
  function addTrickPopup(title, baseBonusCoins) {
    const distScale = 1 + Math.floor(runDistance / 250) * 0.45;
    const bonusCoins = Math.round(baseBonusCoins * distScale);
    runCoins += bonusCoins;
    runTricksCount++;
    saveData.stats.totalFlips++;
    audio.playTrick();

    const badge = document.createElement('div');
    badge.className = 'trick-badge';
    badge.textContent = title + ' +' + bonusCoins;
    el.trickFeed.appendChild(badge);
    setTimeout(function () {
      if (badge.parentNode) badge.parentNode.removeChild(badge);
    }, 1300);
  }

  function finishRace(reasonText) {
    if (gameState === 'gameover') return;
    gameState = 'gameover';
    controls.gas = false;
    controls.brake = false;
    controls.tiltForward = false;
    controls.tiltBackward = false;
    el.btnPedalGas.classList.remove('pressed');
    el.btnPedalBrake.classList.remove('pressed');
    audio.stopEngine();
    audio.playCrash();

    const surfColor = vehicle.currentSurface ? vehicle.currentSurface.particleColor : '#f8fafc';
    for (let i = 0; i < 22; i++) {
      particles.push({
        x: vehicle.x + (Math.random() - 0.5) * 70,
        y: vehicle.y + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 220,
        vy: -50 - Math.random() * 170,
        r: 3 + Math.random() * 5,
        life: 0.7 + Math.random() * 0.5,
        maxLife: 1.2,
        color: surfColor
      });
    }

    const prevBest = saveData.bestDistances[saveData.selectedTrack] || 0;
    const isNewRecord = runDistance > prevBest;
    if (isNewRecord) {
      saveData.bestDistances[saveData.selectedTrack] = runDistance;
    }
    saveData.coins += runCoins;
    saveData.stats.totalRuns += 1;
    saveData.stats.totalGifts += runGiftsCount;
    persistSaveToStorage(saveData);

    el.gameoverReason.textContent = isNewRecord
      ? reasonText + ' — НОВЫЙ РЕКОРД КАРТЫ!'
      : reasonText;
    el.resDistance.textContent = runDistance + ' м';
    el.resBest.textContent = saveData.bestDistances[saveData.selectedTrack] + ' м';
    el.resCoins.textContent = '+' + runCoins;
    el.resTricks.textContent = String(runTricksCount + runGiftsCount);

    setTimeout(function () {
      if (gameState === 'gameover') {
        el.hudLayer.classList.add('hidden');
        el.gameoverModal.classList.remove('hidden');
      }
    }, 550);
  }

  function updateHud() {
    el.hudDistance.textContent = runDistance + ' м';
    el.hudCoins.textContent = String(saveData.coins + runCoins);
    const fuelPct = Math.max(0, Math.min(100, (vehicle.fuel / vehicle.maxFuel) * 100));
    el.hudFuelFill.style.width = fuelPct.toFixed(1) + '%';
    el.hudFuelFill.classList.toggle('low', fuelPct < 26);
    el.hudFuelBar.setAttribute('aria-valuenow', String(Math.round(fuelPct)));
    el.fuelWarning.classList.toggle('hidden', !(fuelPct < 24 && gameState === 'playing'));

    // Индикатор расстояния до следующей канистры топлива
    const metersToFuel = findNextUncollectedFuelMeters();
    el.hudNextFuel.textContent = 'до бака ' + metersToFuel + ' м';

    // Индикатор текущего покрытия под колёсами (Снег / Гололёд / Слякоть / Болото)
    const surf = vehicle.currentSurface || window.WinterPhysics.SURFACE_TYPES.snow;
    el.hudSurfaceName.textContent = surf.label;
    el.hudSurfaceDot.style.backgroundColor = surf.badgeColor;
    el.hudSurfaceDot.style.color = surf.badgeColor;

    const kmh = Math.round(Math.abs(vehicle.vx) * 0.16);
    el.hudSpeed.textContent = String(kmh);
  }

  // Расширенные хитбоксы поимки монет, подарков и канистр (включая заднее и переднее колесо, бамперы, крышу и оленя!)
  function updateGameplayExtras() {
    if (vehicle.x > runMaxX) {
      runMaxX = vehicle.x;
      runDistance = Math.max(0, Math.floor((runMaxX - 120) / 22));
    }

    generateItemsUpTo(vehicle.x + viewW + 1200);

    const cosA = Math.cos(vehicle.angle);
    const sinA = Math.sin(vehicle.angle);
    const wheelHitR = vehicle.driver.wheelRadius + 30; // ~59 px вокруг каждого колеса!

    const hitCircles = [
      // Центр кузова
      { x: vehicle.x, y: vehicle.y, rSq: 70 * 70 },
      // Заднее колесо (чтобы заднее колесо уверенно подбирало все монеты!)
      { x: vehicle.rearWheel.x, y: vehicle.rearWheel.y, rSq: wheelHitR * wheelHitR },
      // Переднее колесо
      { x: vehicle.frontWheel.x, y: vehicle.frontWheel.y, rSq: wheelHitR * wheelHitR },
      // Задний бампер / багажник с подарками
      { x: vehicle.x - cosA * 86, y: vehicle.y - sinA * 86, rSq: 58 * 58 },
      // Передний бампер / капот
      { x: vehicle.x + cosA * 88, y: vehicle.y + sinA * 88, rSq: 58 * 58 },
      // Верх шапки водителя
      { x: vehicle.x + sinA * 42, y: vehicle.y - cosA * 42, rSq: 52 * 52 }
    ];

    if (vehicle.driver.id === 'santa') {
      // Туловище и копыта оленя + упряжка между повозкой и оленем
      hitCircles.push({ x: vehicle.reindeer.x, y: vehicle.reindeer.y, rSq: 66 * 66 });
      hitCircles.push({
        x: (vehicle.x + vehicle.reindeer.x) * 0.5,
        y: (vehicle.y + vehicle.reindeer.y) * 0.5,
        rSq: 54 * 54
      });
    }

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.collected || it.x < camX - 280) continue;
      if (it.x > vehicle.x + 340) break;

      let hit = false;
      for (let c = 0; c < hitCircles.length; c++) {
        const hc = hitCircles[c];
        const dx = it.x - hc.x;
        const dy = it.y - hc.y;
        if (dx * dx + dy * dy <= hc.rSq) {
          hit = true;
          break;
        }
      }

      if (hit) {
        it.collected = true;
        if (it.type === 'coin') {
          runCoins += it.value;
          audio.playCoin();
          spawnPickupBurst(it.x, it.y, '#fde047', '+' + it.value);
        } else if (it.type === 'gift') {
          runCoins += it.value;
          runGiftsCount++;
          audio.playGift();
          spawnPickupBurst(it.x, it.y, '#f87171', 'ПОДАРОК +' + it.value);
        } else if (it.type === 'fuel') {
          vehicle.fuel = vehicle.maxFuel;
          audio.playFuel();
          spawnPickupBurst(it.x, it.y, '#34d399', 'ЗАРЯД 100%!');
        }
      }
    }

    if (items.length > 180) {
      items = items.filter(function (it) {
        return !it.collected && it.x > camX - 420;
      });
    }

    // Брызги снега, ледяной крошки, слякоти или болотной грязи из-под обоих колёс
    const surf = vehicle.currentSurface || window.WinterPhysics.SURFACE_TYPES.snow;
    const wheelSpray = (controls.gas || controls.brake) && Math.abs(vehicle.vx) > 25;
    if (wheelSpray && Math.random() < 0.82) {
      const activeWheel = vehicle.rearWheel.grounded ? vehicle.rearWheel : (vehicle.frontWheel.grounded ? vehicle.frontWheel : null);
      if (activeWheel) {
        let pColor = surf.particleColor;
        if (surf.id === 'snow' && vehicle.driver.id === 'dedMoroz') {
          pColor = '#bae6fd';
        }
        particles.push({
          x: activeWheel.x - Math.cos(vehicle.angle) * 14,
          y: activeWheel.y + vehicle.driver.wheelRadius - 3,
          vx: -vehicle.vx * 0.25 - 30 + (Math.random() - 0.5) * 55,
          vy: -38 - Math.random() * 72,
          r: surf.id === 'mud' ? (3.2 + Math.random() * 4.2) : (2.4 + Math.random() * 3.6),
          life: 0.45,
          maxLife: 0.45,
          color: pColor
        });
      }
    }

    if (vehicle.driver.id === 'santa' && controls.gas && Math.random() < 0.55) {
      const rSurf = terrain.getSurface(vehicle.reindeer.x);
      particles.push({
        x: vehicle.reindeer.x - 16,
        y: vehicle.reindeer.y + 22,
        vx: -40 - Math.random() * 60,
        vy: -15 - Math.random() * 45,
        r: 2.2 + Math.random() * 2.6,
        life: 0.48,
        maxLife: 0.48,
        color: rSurf.id === 'mud' ? '#92400e' : '#fde047'
      });
    }
  }

  function spawnPickupBurst(x, y, color, label) {
    floatingTexts.push({ x: x, y: y - 10, text: label, color: color, life: 0.95 });
    for (let i = 0; i < 10; i++) {
      const ang = (Math.PI * 2 * i) / 10;
      const spd = 45 + Math.random() * 75;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        r: 2.2 + Math.random() * 2.5,
        life: 0.5,
        maxLife: 0.5,
        color: color
      });
    }
  }

  function updateParticlesAndSnow(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let j = floatingTexts.length - 1; j >= 0; j--) {
      const ft = floatingTexts[j];
      ft.y -= 42 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(j, 1);
    }

    const isSleet = terrain.config.weatherMode === 'sleet';
    for (let s = 0; s < snowflakes.length; s++) {
      const sf = snowflakes[s];
      sf.phase += dt * 1.8;
      const speedMult = isSleet ? 1.85 : 1.0;
      sf.x += (sf.vx * speedMult + Math.sin(sf.phase) * (isSleet ? 5 : 14)) * dt;
      sf.y += sf.vy * speedMult * dt;
      if (sf.y > viewH + 10) {
        sf.y = -10;
        sf.x = Math.random() * viewW;
      }
      if (sf.x < -10) sf.x = viewW + 10;
    }
  }

  // ===================== РЕНДЕРИНГ СЦЕНЫ НА CANVAS =====================
  function drawSkyAndAurora(timeSec) {
    const tCfg = terrain.config;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
    skyGrad.addColorStop(0, tCfg.skyTop);
    skyGrad.addColorStop(1, tCfg.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    if (tCfg.weatherMode === 'sleet') {
      // Пасмурные низкие зимние тучи для «Реалистичной Зимы»
      ctx.fillStyle = 'rgba(100, 116, 139, 0.24)';
      for (let c = 0; c < 6; c++) {
        const cx = ((c * 310 - camX * 0.05) % (viewW + 320) + (viewW + 320)) % (viewW + 320) - 160;
        const cy = 55 + (c % 3) * 34;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 150, 38, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const alpha = 0.35 + 0.55 * Math.abs(Math.sin(timeSec * 1.7 + st.twinkle));
        ctx.fillStyle = 'rgba(248, 250, 252, ' + alpha.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(st.rx * viewW, st.ry * viewH, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (tCfg.hasAurora) {
      ctx.save();
      const auroraGrad = ctx.createLinearGradient(0, viewH * 0.06, 0, viewH * 0.44);
      auroraGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
      auroraGrad.addColorStop(0.45, 'rgba(45, 212, 191, 0.16)');
      auroraGrad.addColorStop(0.8, 'rgba(56, 189, 248, 0.11)');
      auroraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = auroraGrad;
      ctx.beginPath();
      ctx.moveTo(0, viewH * 0.42);
      for (let x = 0; x <= viewW; x += 40) {
        const wave = Math.sin(x * 0.006 + timeSec * 0.7) * 26 + Math.cos(x * 0.013 - timeSec * 0.5) * 16;
        ctx.lineTo(x, viewH * 0.18 + wave);
      }
      ctx.lineTo(viewW, viewH * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = tCfg.id === 'slush' ? 'rgba(51, 65, 85, 0.55)' : 'rgba(30, 58, 95, 0.52)';
    ctx.beginPath();
    ctx.moveTo(0, viewH);
    const pShift = camX * 0.14;
    for (let sx = -40; sx <= viewW + 40; sx += 45) {
      const wx = sx + pShift;
      const mh = Math.sin(wx * 0.0032) * 58 + Math.cos(wx * 0.0071) * 34;
      ctx.lineTo(sx, viewH * 0.62 - Math.abs(mh));
    }
    ctx.lineTo(viewW, viewH);
    ctx.closePath();
    ctx.fill();
  }

  function drawTrackProps(startX, endX, timeSec) {
    const trackId = terrain.config.id;
    const firstSlot = Math.floor(startX / 210);
    const lastSlot = Math.ceil(endX / 210);

    for (let slot = firstSlot; slot <= lastSlot; slot++) {
      if (slot < 1) continue;
      const px = slot * 210 + ((slot * 73) % 65);
      const py = terrain.getHeight(px);
      const surf = terrain.getSurface(px);
      const kind = Math.abs(slot * 31) % 5;

      if (trackId === 'slush') {
        // Реалистичная зима: голые зимние берёзы, болотные камыши в низинах и серые фонарные столбы
        if (surf.id === 'mud') {
          drawMarshReeds(px, py);
        } else if (kind === 0 || kind === 2 || kind === 3) {
          drawBirchTree(px, py, 0.88 + (slot % 3) * 0.14);
        } else {
          drawLanternPost(px, py);
        }
      } else if (trackId === 'rink') {
        // Каток: красно-белые бортики катка вдоль ледяных зон, прожекторы и ёлки
        if (surf.id === 'ice' && kind !== 4) {
          drawRinkBarrier(px, py);
        } else if (kind === 1) {
          drawSnowman(px, py);
        } else {
          drawFestiveTree(px, py, 0.86 + (slot % 3) * 0.14, timeSec + slot);
        }
      } else {
        if (kind === 0 || kind === 3) {
          drawFestiveTree(px, py, 0.85 + (slot % 3) * 0.16, timeSec + slot);
        } else if (kind === 1) {
          drawSnowman(px, py);
        } else if (kind === 2) {
          drawWinterCabin(px, py);
        } else {
          drawLanternPost(px, py);
        }
      }
    }

    const firstHundred = Math.max(1, Math.floor((startX - 120) / 2200));
    const lastHundred = Math.ceil((endX - 120) / 2200);
    for (let h = firstHundred; h <= lastHundred; h++) {
      if (h < 1) continue;
      const signX = 120 + h * 2200;
      const signY = terrain.getHeight(signX);
      drawDistanceSign(signX, signY, h * 100 + ' м', '#0284c7');
    }

    const bestM = saveData.bestDistances[saveData.selectedTrack] || 0;
    if (bestM >= 20) {
      const recX = 120 + bestM * 22;
      if (recX >= startX - 100 && recX <= endX + 100) {
        drawDistanceSign(recX, terrain.getHeight(recX), 'РЕКОРД ' + bestM + ' м', '#d97706');
      }
    }
  }

  function drawRinkBarrier(x, y) {
    ctx.save();
    ctx.translate(x, y);
    const norm = terrain.getNormal(x);
    ctx.rotate(norm.slopeAngle);
    // Бортик катка
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.fillRect(-38, -26, 76, 24);
    ctx.strokeRect(-38, -26, 76, 24);
    // Красная верхняя полоса и жёлтая отбойная полоса
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-38, -26, 76, 5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-38, -8, 76, 4);
    ctx.restore();
  }

  function drawBirchTree(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    // Белый берёзовый ствол
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-4, -45, 2, -92);
    ctx.stroke();
    // Чёрные чечевички коры
    ctx.fillStyle = '#1e293b';
    [-16, -32, -48, -64, -78].forEach(function (by, idx) {
      ctx.fillRect(idx % 2 === 0 ? -3 : 0, by, 4, 2.5);
    });
    // Тонкие зимние ветки
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-1, -55);
    ctx.lineTo(-22, -74);
    ctx.moveTo(1, -68);
    ctx.lineTo(21, -86);
    ctx.moveTo(1, -82);
    ctx.lineTo(-15, -100);
    ctx.stroke();
    ctx.restore();
  }

  function drawMarshReeds(x, y) {
    ctx.save();
    ctx.translate(x, y + 4);
    const offsets = [-16, -6, 5, 15];
    for (let i = 0; i < offsets.length; i++) {
      const ox = offsets[i];
      const tilt = (i - 1.5) * 3;
      ctx.strokeStyle = '#4d5d3b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ox, 2);
      ctx.lineTo(ox + tilt, -32 - (i % 2) * 8);
      ctx.stroke();
      // Коричневый початок рогоза (камыша)
      ctx.strokeStyle = '#5c2d16';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ox + tilt * 0.7, -20 - (i % 2) * 6);
      ctx.lineTo(ox + tilt * 0.9, -29 - (i % 2) * 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFestiveTree(x, y, scale, phase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(-6, -18, 12, 20);

    const tiers = [
      { w: 38, top: -54, bot: -16 },
      { w: 30, top: -82, bot: -44 },
      { w: 21, top: -106, bot: -70 }
    ];
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      ctx.fillStyle = '#065f46';
      ctx.beginPath();
      ctx.moveTo(0, t.top);
      ctx.lineTo(-t.w, t.bot);
      ctx.lineTo(t.w, t.bot);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(0, t.top);
      ctx.lineTo(-t.w * 0.45, t.top + (t.bot - t.top) * 0.42);
      ctx.lineTo(0, t.top + (t.bot - t.top) * 0.34);
      ctx.lineTo(t.w * 0.45, t.top + (t.bot - t.top) * 0.42);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -109, 5, 0, Math.PI * 2);
    ctx.fill();

    const lights = [
      { x: -12, y: -32, c: '#ef4444' },
      { x: 10, y: -28, c: '#fbbf24' },
      { x: -7, y: -58, c: '#38bdf8' },
      { x: 9, y: -54, c: '#f472b6' },
      { x: 0, y: -80, c: '#fde047' }
    ];
    for (let l = 0; l < lights.length; l++) {
      const glow = 0.55 + 0.45 * Math.sin(phase * 3 + l * 1.4);
      ctx.globalAlpha = glow;
      ctx.fillStyle = lights[l].c;
      ctx.beginPath();
      ctx.arc(lights[l].x, lights[l].y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSnowman(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(0, -14, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -35, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -51, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-9, -45, 18, 4);
    ctx.fillRect(3, -44, 4, 10);

    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(2, -51);
    ctx.lineTo(13, -49);
    ctx.lineTo(2, -47);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(-7, -66, 14, 10);
    ctx.restore();
  }

  function drawWinterCabin(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(14, -64, 9, 18);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.fillRect(-28, -40, 56, 42);
    ctx.strokeRect(-28, -40, 56, 42);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-36, -38);
    ctx.lineTo(0, -64);
    ctx.lineTo(36, -38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-17, -28, 12, 12);
    ctx.fillRect(5, -28, 12, 12);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-17, -28, 12, 12);
    ctx.strokeRect(5, -28, 12, 12);
    ctx.restore();
  }

  function drawLanternPost(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(0, -64);
    ctx.lineTo(12, -64);
    ctx.stroke();

    const halo = ctx.createRadialGradient(12, -57, 2, 12, -57, 22);
    halo.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(12, -57, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(8, -61, 8, 9);
    ctx.restore();
  }

  function drawDistanceSign(x, y, label, bg) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-2, -46, 4, 48);
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.8;
    const w = Math.max(60, label.length * 8 + 16);
    ctx.beginPath();
    ctx.roundRect(-w / 2, -66, w, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -54);
    ctx.restore();
  }

  // Сегментированная отрисовка поверхности: Снег, Зеркальный Лёд (Каток), Слякоть и Болото
  function drawTerrainPolygon(startX, endX) {
    const tCfg = terrain.config;
    const bottomY = camY + viewH + 220;
    const step = 10;
    const alignedStart = Math.floor(startX / step) * step;

    const snowGrad = ctx.createLinearGradient(0, camY + 120, 0, bottomY);
    snowGrad.addColorStop(0, tCfg.snowMid);
    snowGrad.addColorStop(0.35, tCfg.snowDeep);
    snowGrad.addColorStop(1, tCfg.id === 'slush' ? '#14110f' : '#071124');

    ctx.fillStyle = snowGrad;
    ctx.beginPath();
    ctx.moveTo(alignedStart, bottomY);
    for (let x = alignedStart; x <= endX; x += step) {
      ctx.lineTo(x, terrain.getHeight(x));
    }
    ctx.lineTo(endX, terrain.getHeight(endX));
    ctx.lineTo(endX, bottomY);
    ctx.closePath();
    ctx.fill();

    // Рисуем участки покрытия (снег / гололёд / мокрый снег / слякоть / болото)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let segStart = alignedStart;
    let curSurf = terrain.getSurface(alignedStart);

    for (let x = alignedStart + step; x <= endX + step; x += step) {
      const nextSurf = x <= endX ? terrain.getSurface(x) : null;
      if (!nextSurf || nextSurf.id !== curSurf.id) {
        drawSurfaceSegment(segStart, Math.min(x, endX), step, curSurf);
        segStart = x - step;
        curSurf = nextSurf;
      }
    }
  }

  function drawSurfaceSegment(x0, x1, step, surf) {
    // Подложка кромки
    ctx.strokeStyle = surf.subColor;
    ctx.lineWidth = surf.id === 'mud' ? 16 : 13;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += step) {
      const y = terrain.getHeight(x) + 3;
      if (x === x0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Верхний слой покрытия
    ctx.strokeStyle = surf.topColor;
    ctx.lineWidth = surf.id === 'mud' ? 12 : 9.5;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += step) {
      const y = terrain.getHeight(x);
      if (x === x0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Спецэффекты для Катка (зеркальные блики льда) и Болота/Слякоти (лужи)
    if (surf.id === 'ice') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let x = x0; x <= x1; x += step) {
        const y = terrain.getHeight(x) - 2.5;
        if (x === x0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Косые ледяные отблески на поверхности катка
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.lineWidth = 2;
      for (let gx = Math.ceil(x0 / 45) * 45; gx < x1 - 12; gx += 45) {
        const gy = terrain.getHeight(gx);
        ctx.beginPath();
        ctx.moveTo(gx, gy + 3);
        ctx.lineTo(gx + 12, terrain.getHeight(gx + 12) - 1);
        ctx.stroke();
      }
    } else if (surf.id === 'mud' || surf.id === 'slush') {
      ctx.strokeStyle = surf.id === 'mud' ? 'rgba(148, 163, 184, 0.42)' : 'rgba(226, 232, 240, 0.38)';
      ctx.lineWidth = 2.5;
      for (let px = Math.ceil(x0 / 55) * 55; px < x1 - 18; px += 55) {
        const py = terrain.getHeight(px) + 1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + 18, terrain.getHeight(px + 18) + 1);
        ctx.stroke();
      }
    }
  }

  function drawCollectibles(startX, endX, timeSec) {
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.collected || it.x < startX - 60 || it.x > endX + 60) continue;
      const bob = Math.sin(timeSec * 3.6 + it.bobOffset) * 4.5;
      const img = sprites[it.type];
      if (img && img.complete) {
        const size = it.type === 'coin' ? 35 : 43;
        ctx.drawImage(img, it.x - size / 2, it.y - size / 2 + bob, size, size);
      }
    }
  }

  function drawVehicle() {
    const dCfg = vehicle.driver;
    const isSanta = dCfg.id === 'santa';

    if (isSanta) {
      const r = vehicle.reindeer;
      const cosV = Math.cos(vehicle.angle);
      const sinV = Math.sin(vehicle.angle);
      const sleighFrontX = vehicle.x + cosV * 82 + sinV * 10;
      const sleighFrontY = vehicle.y + sinV * 82 - cosV * 10;
      const collarX = r.x - Math.cos(r.angle) * 10;
      const collarY = r.y - Math.sin(r.angle) * 10 + 4;

      ctx.save();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sleighFrontX, sleighFrontY);
      const midX = (sleighFrontX + collarX) * 0.5;
      const midY = (sleighFrontY + collarY) * 0.5 + 14;
      ctx.quadraticCurveTo(midX, midY, collarX, collarY);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.angle);

      const ph = r.gallopPhase;
      const legPairs = [
        { ox: -16, oy: 10, ang: Math.sin(ph) * 0.55, color: '#78350f' },
        { ox: -8, oy: 10, ang: Math.sin(ph + 0.8) * 0.55, color: '#92400e' },
        { ox: 14, oy: 8, ang: -Math.sin(ph) * 0.58, color: '#78350f' },
        { ox: 22, oy: 8, ang: -Math.sin(ph + 0.8) * 0.58, color: '#92400e' }
      ];
      ctx.lineCap = 'round';
      for (let l = 0; l < legPairs.length; l++) {
        const lp = legPairs[l];
        const footX = lp.ox + Math.sin(lp.ang) * 24;
        const footY = lp.oy + Math.cos(lp.ang) * 25;
        ctx.strokeStyle = lp.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(lp.ox, lp.oy);
        ctx.lineTo(footX, footY);
        ctx.stroke();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(footX, footY, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (sprites.reindeerBody && sprites.reindeerBody.complete) {
        ctx.drawImage(sprites.reindeerBody, -58, -52, 118, 94);
      }

      const noseGlow = ctx.createRadialGradient(48, -22, 1, 48, -22, 16);
      noseGlow.addColorStop(0, 'rgba(239, 68, 68, 0.75)');
      noseGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = noseGlow;
      ctx.beginPath();
      ctx.arc(48, -22, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const cosA = Math.cos(vehicle.angle);
    const sinA = Math.sin(vehicle.angle);
    const rearArchX = vehicle.x - cosA * (dCfg.wheelBase * 0.5) - sinA * dCfg.mountY;
    const rearArchY = vehicle.y - sinA * (dCfg.wheelBase * 0.5) + cosA * dCfg.mountY;
    const frontArchX = vehicle.x + cosA * (dCfg.wheelBase * 0.5) - sinA * dCfg.mountY;
    const frontArchY = vehicle.y + sinA * (dCfg.wheelBase * 0.5) + cosA * dCfg.mountY;

    ctx.strokeStyle = isSanta ? '#fbbf24' : '#7dd3fc';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rearArchX, rearArchY);
    ctx.lineTo(vehicle.rearWheel.x, vehicle.rearWheel.y);
    ctx.moveTo(frontArchX, frontArchY);
    ctx.lineTo(vehicle.frontWheel.x, vehicle.frontWheel.y);
    ctx.stroke();

    ctx.save();
    ctx.translate(vehicle.x, vehicle.y);
    ctx.rotate(vehicle.angle);

    const beamGrad = ctx.createLinearGradient(95, -5, 255, 25);
    beamGrad.addColorStop(0, isSanta ? 'rgba(254, 240, 138, 0.36)' : 'rgba(186, 230, 253, 0.38)');
    beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(96, -8);
    ctx.lineTo(260, -34);
    ctx.lineTo(260, 42);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.translate(-16, -24);
    ctx.rotate(vehicle.headBobAngle);
    const headImg = isSanta ? sprites.santaHead : sprites.dedMorozHead;
    if (headImg && headImg.complete) {
      ctx.drawImage(headImg, -28, -46, 56, 58);
    }
    ctx.restore();

    const bodyImg = isSanta ? sprites.santaSleigh : sprites.iceCarChassis;
    if (bodyImg && bodyImg.complete) {
      ctx.drawImage(bodyImg, -118, -70, 236, 128);
    }
    ctx.restore();

    const wheelImg = isSanta ? sprites.sleighWheel : sprites.iceWheel;
    const rSize = dCfg.wheelRadius * 2.22;
    [vehicle.rearWheel, vehicle.frontWheel].forEach(function (w) {
      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(vehicle.wheelAngle);
      if (wheelImg && wheelImg.complete) {
        ctx.drawImage(wheelImg, -rSize / 2, -rSize / 2, rSize, rSize);
      }
      ctx.restore();
    });
  }

  function drawParticlesAndPopups() {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let j = 0; j < floatingTexts.length; j++) {
      const ft = floatingTexts[j];
      ctx.globalAlpha = Math.min(1, ft.life * 1.4);
      ctx.fillStyle = '#0f172a';
      ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawScreenSnow() {
    const isSleet = terrain.config.weatherMode === 'sleet';
    if (isSleet) {
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < snowflakes.length; i++) {
        const sf = snowflakes[i];
        ctx.moveTo(sf.x, sf.y);
        ctx.lineTo(sf.x - 5, sf.y + 11);
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
      for (let i = 0; i < snowflakes.length; i++) {
        const sf = snowflakes[i];
        ctx.beginPath();
        ctx.arc(sf.x, sf.y, sf.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // ===================== ГЛАВНЫЙ ЦИКЛ И СОБЫТИЯ =====================
  let lastFrameTime = performance.now();

  function mainLoop(now) {
    const dt = Math.min(0.04, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    const timeSec = now * 0.001;

    if (gameState === 'playing') {
      window.WinterPhysics.stepVehicle(vehicle, terrain, controls, dt, {
        onTrick: addTrickPopup,
        onGameOver: finishRace
      });
      updateGameplayExtras();

      const leadOffset = Math.min(viewW * 0.34, 240 + Math.max(0, vehicle.vx) * 0.16);
      const targetCamX = vehicle.x - leadOffset;
      const targetCamY = vehicle.y - viewH * 0.54;
      camX += (targetCamX - camX) * Math.min(1, 9 * dt);
      camY += (targetCamY - camY) * Math.min(1, 7 * dt);

      audio.updateEngine(Math.abs(vehicle.vx) / vehicle.maxSpeed, controls.gas && vehicle.fuel > 0, vehicle.driver.id);
      updateHud();
    } else if (gameState === 'menu') {
      camX = vehicle.x - viewW * 0.32;
      camY = vehicle.y - viewH * 0.54;
      vehicle.headBobAngle = Math.sin(timeSec * 2.2) * 0.05;
      if (vehicle.driver.id === 'santa') {
        vehicle.reindeer.x = vehicle.x + 148;
        vehicle.reindeer.y = terrain.getHeight(vehicle.reindeer.x) - 36;
        vehicle.reindeer.gallopPhase = timeSec * 2.4;
      }
    }

    updateParticlesAndSnow(dt);

    drawSkyAndAurora(timeSec);

    ctx.save();
    ctx.translate(-camX, -camY);
    const visStart = camX - 120;
    const visEnd = camX + viewW + 160;
    drawTrackProps(visStart, visEnd, timeSec);
    drawTerrainPolygon(visStart, visEnd);
    drawCollectibles(visStart, visEnd, timeSec);
    drawVehicle();
    drawParticlesAndPopups();
    ctx.restore();

    drawScreenSnow();

    window.requestAnimationFrame(mainLoop);
  }

  function bindPedal(buttonEl, keyName) {
    function setPressed(state, ev) {
      if (ev && ev.cancelable) ev.preventDefault();
      if (gameState !== 'playing' && state) return;
      if (state) audio.init();
      controls[keyName] = state;
      buttonEl.classList.toggle('pressed', state);
    }

    buttonEl.addEventListener('pointerdown', function (e) { setPressed(true, e); });
    buttonEl.addEventListener('pointerup', function (e) { setPressed(false, e); });
    buttonEl.addEventListener('pointercancel', function (e) { setPressed(false, e); });
    buttonEl.addEventListener('pointerleave', function (e) {
      if (controls[keyName]) setPressed(false, e);
    });
  }

  function bindEvents() {
    window.addEventListener('resize', resizeCanvas);

    bindPedal(el.btnPedalGas, 'gas');
    bindPedal(el.btnPedalBrake, 'brake');

    window.addEventListener('keydown', function (e) {
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'textarea' || tag === 'input') return;

      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (gameState === 'playing') {
          e.preventDefault();
          controls.gas = true;
          el.btnPedalGas.classList.add('pressed');
        }
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (gameState === 'playing') {
          e.preventDefault();
          controls.brake = true;
          el.btnPedalBrake.classList.add('pressed');
        }
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (gameState === 'playing') {
          e.preventDefault();
          controls.tiltForward = true;
        }
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (gameState === 'playing') {
          e.preventDefault();
          controls.tiltBackward = true;
        }
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (gameState === 'playing') {
          togglePause(true);
        } else if (gameState === 'paused') {
          togglePause(false);
        }
      } else if (e.code === 'KeyM') {
        toggleSound();
      } else if (e.code === 'Space' || e.code === 'Enter') {
        if (gameState === 'gameover') {
          e.preventDefault();
          setupPreviewOrRace(true);
        }
      }
    });

    window.addEventListener('keyup', function (e) {
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        controls.gas = false;
        el.btnPedalGas.classList.remove('pressed');
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        controls.brake = false;
        el.btnPedalBrake.classList.remove('pressed');
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        controls.tiltForward = false;
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        controls.tiltBackward = false;
      }
    });

    function toggleSound() {
      audio.init();
      saveData.muted = !saveData.muted;
      audio.setMuted(saveData.muted);
      persistSaveToStorage(saveData);
      syncSoundButtons();
      if (!saveData.muted) audio.playClick();
    }

    function togglePause(pauseNow) {
      audio.playClick();
      if (pauseNow && gameState === 'playing') {
        gameState = 'paused';
        controls.gas = false;
        controls.brake = false;
        controls.tiltForward = false;
        controls.tiltBackward = false;
        el.btnPedalGas.classList.remove('pressed');
        el.btnPedalBrake.classList.remove('pressed');
        audio.stopEngine();
        el.pauseModal.classList.remove('hidden');
      } else if (!pauseNow && gameState === 'paused') {
        gameState = 'playing';
        el.pauseModal.classList.add('hidden');
        audio.startEngine();
      }
    }

    el.btnHudSound.addEventListener('click', toggleSound);
    el.btnMenuSound.addEventListener('click', toggleSound);
    el.btnHudPause.addEventListener('click', function () { togglePause(true); });
    el.btnResumeRace.addEventListener('click', function () { togglePause(false); });
    el.btnPauseRestart.addEventListener('click', function () {
      audio.playClick();
      setupPreviewOrRace(true);
    });
    el.btnPauseMenu.addEventListener('click', function () {
      audio.playClick();
      setupPreviewOrRace(false);
    });

    el.tabBtnRace.addEventListener('click', function () {
      audio.playClick();
      activeTab = 'race';
      renderMenuUI();
    });
    el.tabBtnGarage.addEventListener('click', function () {
      audio.playClick();
      activeTab = 'garage';
      renderMenuUI();
    });
    el.tabBtnSave.addEventListener('click', function () {
      audio.playClick();
      activeTab = 'save';
      setJsonFeedback('Прогресс автоматически сохраняется в браузере (localStorage).', false);
      renderMenuUI();
    });

    el.btnStartRace.addEventListener('click', function () {
      audio.init();
      audio.playClick();
      setupPreviewOrRace(true);
    });

    el.btnRetryRace.addEventListener('click', function () {
      audio.playClick();
      setupPreviewOrRace(true);
    });

    el.btnGameoverGarage.addEventListener('click', function () {
      audio.playClick();
      activeTab = 'garage';
      setupPreviewOrRace(false);
    });

    el.btnExportFile.addEventListener('click', exportSaveFile);
    el.btnCopyJson.addEventListener('click', copySaveJson);
    el.btnImportText.addEventListener('click', function () {
      audio.playClick();
      applyImportedJsonString(el.jsonTextarea.value);
    });
    el.inputImportFile.addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (ev) {
        const content = String(ev.target && ev.target.result ? ev.target.result : '');
        applyImportedJsonString(content);
        el.inputImportFile.value = '';
      };
      reader.onerror = function () {
        setJsonFeedback('Не удалось прочитать выбранный файл.', true);
        el.inputImportFile.value = '';
      };
      reader.readAsText(file);
    });
    el.btnResetSave.addEventListener('click', handleResetProgress);
  }

  window.addEventListener('load', function () {
    if (!CanvasRenderingContext2D.prototype.roundRect) {
      CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
        const rad = Math.min(r, w / 2, h / 2);
        this.moveTo(x + rad, y);
        this.arcTo(x + w, y, x + w, y + h, rad);
        this.arcTo(x + w, y + h, x, y + h, rad);
        this.arcTo(x, y + h, x, y, rad);
        this.arcTo(x, y, x + w, y, rad);
        this.closePath();
        return this;
      };
    }

    resizeCanvas();
    initAmbientSky();
    injectStaticIcons();
    bindEvents();

    window.WinterAssets.loadSprites().then(function (loaded) {
      sprites = loaded;
      setupPreviewOrRace(false);
      lastFrameTime = performance.now();
      window.requestAnimationFrame(mainLoop);
    });
  });
})();
