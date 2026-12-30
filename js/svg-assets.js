/* Новогодний Заезд — Векторная SVG-графика персонажей, транспорта и объектов */
(function (global) {
  'use strict';

  function svgToDataUrl(svgString) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString.trim());
  }

  // 1. Дед Мороз — Ледовая машина (шасси + торс водителя)
  const iceCarChassisSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 130" width="240" height="130">
    <defs>
      <linearGradient id="iceBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e0f7ff"/>
        <stop offset="38%" stop-color="#7dd3fc"/>
        <stop offset="75%" stop-color="#0284c7"/>
        <stop offset="100%" stop-color="#0c4a6e"/>
      </linearGradient>
      <linearGradient id="iceFacet" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="#bae6fd" stop-opacity="0.15"/>
      </linearGradient>
      <linearGradient id="coatBlue" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2563eb"/>
        <stop offset="100%" stop-color="#1e3a8a"/>
      </linearGradient>
      <linearGradient id="cryoCore" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#a5f3fc"/>
        <stop offset="50%" stop-color="#22d3ee"/>
        <stop offset="100%" stop-color="#0891b2"/>
      </linearGradient>
    </defs>

    <!-- Выхлопные ледяные трубы -->
    <polygon points="10,64 28,58 30,68 12,74" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
    <polygon points="6,75 26,70 28,79 8,84" fill="#0284c7" stroke="#bae6fd" stroke-width="1.5"/>

    <!-- Подарки в багажнике -->
    <g transform="translate(30, 32)">
      <rect x="0" y="10" width="24" height="22" rx="3" fill="#2563eb" stroke="#93c5fd" stroke-width="1.5"/>
      <rect x="10" y="10" width="4" height="22" fill="#e0f2fe"/>
      <rect x="0" y="19" width="24" height="4" fill="#e0f2fe"/>
      <rect x="18" y="4" width="20" height="26" rx="3" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.5"/>
      <rect x="26" y="4" width="4" height="26" fill="#fde047"/>
      <circle cx="28" cy="4" r="4" fill="#fde047"/>
    </g>

    <!-- Спинка ледяного трона-сиденья -->
    <polygon points="74,26 90,22 96,64 76,64" fill="#0369a1" stroke="#bae6fd" stroke-width="2"/>

    <!-- Торс Деда Мороза за рулём -->
    <g>
      <path d="M84,64 C84,42 108,42 114,58 L124,64 Z" fill="url(#coatBlue)" stroke="#e0f2fe" stroke-width="2"/>
      <!-- Белая меховая оторочка -->
      <path d="M92,46 Q104,53 114,62" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
      <!-- Рука и рукавица на руле -->
      <path d="M102,53 L126,51" stroke="#1d4ed8" stroke-width="7" stroke-linecap="round"/>
      <circle cx="128" cy="51" r="5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5"/>
      <!-- Ледяной руль -->
      <line x1="133" y1="63" x2="126" y2="46" stroke="#bae6fd" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="125" cy="47" rx="4" ry="9" transform="rotate(-22 125 47)" fill="none" stroke="#e0f7ff" stroke-width="3"/>
    </g>

    <!-- Основной кристальный кузов Ледовой Машины -->
    <polygon points="18,62 62,54 78,62 134,62 152,44 206,50 226,66 220,94 196,98 182,82 152,82 138,98 94,98 80,82 48,82 34,96 18,90"
             fill="url(#iceBody)" stroke="#f0f9ff" stroke-width="2.5" stroke-linejoin="round"/>

    <!-- Грани льда (блики) -->
    <polygon points="24,64 62,57 76,65 136,65 153,48 202,53 188,68 42,72" fill="url(#iceFacet)"/>
    <polygon points="94,66 138,66 128,88 86,88" fill="#ffffff" fill-opacity="0.22"/>
    <polyline points="55,66 96,76 144,67 195,62" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.8"/>

    <!-- Крио-двигатель на капоте -->
    <polygon points="164,38 186,36 194,49 158,48" fill="url(#cryoCore)" stroke="#ffffff" stroke-width="1.8"/>
    <circle cx="176" cy="43" r="4" fill="#ffffff"/>

    <!-- Ледяное ветровое стекло-кристалл -->
    <polygon points="134,61 147,33 156,35 148,61" fill="#bae6fd" fill-opacity="0.78" stroke="#ffffff" stroke-width="2"/>

    <!-- Передний бампер из сосулек и ледяная фара -->
    <polygon points="222,63 238,68 223,74" fill="#e0f7ff" stroke="#38bdf8" stroke-width="1.5"/>
    <polygon points="220,74 235,79 220,84" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5"/>
    <circle cx="216" cy="61" r="6" fill="#fef08a" stroke="#ffffff" stroke-width="2"/>

    <!-- Морозный узор на двери -->
    <g stroke="#e0f2fe" stroke-width="1.6" fill="none" opacity="0.85">
      <circle cx="112" cy="77" r="8"/>
      <line x1="112" y1="66" x2="112" y2="88"/>
      <line x1="101" y1="77" x2="123" y2="77"/>
    </g>
  </svg>`;

  // 2. Голова Деда Мороза
  const dedMorozHeadSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 80" width="76" height="80">
    <path d="M24,42 C18,54 24,72 39,75 C54,75 62,59 56,44 C51,39 30,39 24,42 Z"
          fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.8"/>
    <circle cx="40" cy="37" r="13" fill="#fed7aa"/>
    <circle cx="45" cy="40" r="3.5" fill="#fb7185" opacity="0.55"/>
    <circle cx="51" cy="37" r="4" fill="#fca5a5" stroke="#f87171" stroke-width="1"/>
    <circle cx="46" cy="33" r="2" fill="#0f172a"/>
    <path d="M41,29 Q46,26 50,29" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    <path d="M38,43 Q47,40 56,45 Q47,49 38,45 Z" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.2"/>
    <path d="M22,28 C22,8 54,8 54,28 Z" fill="#1d4ed8" stroke="#93c5fd" stroke-width="1.8"/>
    <circle cx="39" cy="18" r="3.5" fill="#bae6fd"/>
    <rect x="19" y="23" width="38" height="9" rx="4.5" fill="#ffffff" stroke="#bae6fd" stroke-width="1.5"/>
  </svg>`;

  // 3. Шипованное ледяное колесо Деда Мороза
  const iceWheelSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 84" width="84" height="84">
    <defs>
      <radialGradient id="iceTire" cx="50%" cy="50%" r="50%">
        <stop offset="55%" stop-color="#0f172a"/>
        <stop offset="85%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#334155"/>
      </radialGradient>
    </defs>
    <g fill="#7dd3fc" stroke="#e0f2fe" stroke-width="1">
      <polygon points="42,1 46,9 38,9"/>
      <polygon points="42,83 46,75 38,75"/>
      <polygon points="1,42 9,46 9,38"/>
      <polygon points="83,42 75,46 75,38"/>
      <polygon points="13,13 21,16 16,21"/>
      <polygon points="71,13 63,16 68,21"/>
      <polygon points="13,71 21,68 16,63"/>
      <polygon points="71,71 63,68 68,63"/>
    </g>
    <circle cx="42" cy="42" r="34" fill="url(#iceTire)" stroke="#38bdf8" stroke-width="2.5"/>
    <circle cx="42" cy="42" r="21" fill="#0284c7" stroke="#e0f2fe" stroke-width="2.5"/>
    <g stroke="#ffffff" stroke-width="3" stroke-linecap="round">
      <line x1="42" y1="23" x2="42" y2="61"/>
      <line x1="25.5" y1="32.5" x2="58.5" y2="51.5"/>
      <line x1="25.5" y1="51.5" x2="58.5" y2="32.5"/>
    </g>
    <circle cx="42" cy="42" r="6" fill="#e0f7ff" stroke="#0369a1" stroke-width="2"/>
  </svg>`;

  // 4. Санта Клаус — Праздничная Повозка-Сани
  const santaSleighSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 135" width="240" height="135">
    <defs>
      <linearGradient id="sleighRed" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ef4444"/>
        <stop offset="55%" stop-color="#dc2626"/>
        <stop offset="100%" stop-color="#7f1d1d"/>
      </linearGradient>
      <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="50%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
    </defs>

    <path d="M18,104 L210,104 C226,104 234,92 228,80" fill="none" stroke="url(#goldTrim)" stroke-width="5" stroke-linecap="round"/>
    <line x1="62" y1="88" x2="62" y2="104" stroke="#fbbf24" stroke-width="4"/>
    <line x1="172" y1="88" x2="172" y2="104" stroke="#fbbf24" stroke-width="4"/>

    <g transform="translate(24, 24)">
      <path d="M8,44 C2,24 14,6 32,8 C50,10 58,28 52,46 Z" fill="#b45309" stroke="#fde68a" stroke-width="2"/>
      <rect x="16" y="0" width="16" height="15" rx="2" fill="#10b981" stroke="#a7f3d0" stroke-width="1.5"/>
      <line x1="24" y1="0" x2="24" y2="15" stroke="#fef08a" stroke-width="3"/>
      <rect x="31" y="4" width="15" height="14" rx="2" fill="#3b82f6" stroke="#bfdbfe" stroke-width="1.5"/>
      <line x1="38.5" y1="4" x2="38.5" y2="18" stroke="#fca5a5" stroke-width="2.5"/>
    </g>

    <g>
      <path d="M88,66 C88,43 114,42 122,60 L128,66 Z" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
      <line x1="104" y1="46" x2="115" y2="66" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
      <path d="M92,61 L122,61" stroke="#0f172a" stroke-width="4.5"/>
      <rect x="110" y="58" width="7" height="6" rx="1" fill="none" stroke="#fbbf24" stroke-width="2"/>
      <path d="M106,53 L132,49" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>
      <circle cx="134" cy="49" r="5" fill="#ffffff"/>
    </g>

    <path d="M18,52 C14,38 30,36 40,48 L78,56 L142,60 C162,60 176,44 194,38 C210,34 222,46 214,62 L204,88 L34,88 Z"
          fill="url(#sleighRed)" stroke="url(#goldTrim)" stroke-width="3.2" stroke-linejoin="round"/>

    <path d="M74,56 L146,59 L142,67 L74,65 Z" fill="#15803d" stroke="#fde047" stroke-width="1.5"/>

    <path d="M52,73 C72,63 92,83 114,72 C134,62 154,82 178,70"
          fill="none" stroke="url(#goldTrim)" stroke-width="3" stroke-linecap="round"/>
    <circle cx="195" cy="50" r="5" fill="#fde047"/>

    <g transform="translate(208, 48)">
      <rect x="0" y="4" width="12" height="15" rx="3" fill="#fef08a" stroke="#b45309" stroke-width="2"/>
      <polygon points="-2,4 14,4 6,-2" fill="#b45309"/>
    </g>
  </svg>`;

  // 5. Голова Санта Клауса
  const santaHeadSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 80" width="76" height="80">
    <path d="M24,41 C20,54 27,69 41,70 C55,70 61,56 56,43 Z"
          fill="#ffffff" stroke="#e2e8f0" stroke-width="1.8"/>
    <circle cx="40" cy="37" r="13" fill="#fed7aa"/>
    <circle cx="45" cy="41" r="3.5" fill="#fb7185" opacity="0.6"/>
    <circle cx="51" cy="37" r="3.8" fill="#fca5a5" stroke="#ef4444" stroke-width="1"/>
    <circle cx="46" cy="33" r="4.2" fill="none" stroke="#fbbf24" stroke-width="1.8"/>
    <circle cx="46" cy="33" r="1.7" fill="#0f172a"/>
    <line x1="37" y1="33" x2="41.8" y2="33" stroke="#fbbf24" stroke-width="1.6"/>
    <path d="M38,43 Q47,39 56,44 Q47,49 38,45 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
    <path d="M21,27 C23,10 47,9 51,26 L26,27 Z" fill="#dc2626" stroke="#991b1b" stroke-width="1.5"/>
    <path d="M24,18 Q13,18 11,27" fill="none" stroke="#dc2626" stroke-width="7" stroke-linecap="round"/>
    <circle cx="10" cy="29" r="5.5" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
    <rect x="20" y="23" width="37" height="8.5" rx="4.2" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
  </svg>`;

  // 6. Колесо повозки Санты
  const sleighWheelSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 84" width="84" height="84">
    <circle cx="42" cy="42" r="35" fill="#1e293b" stroke="#fbbf24" stroke-width="3"/>
    <circle cx="42" cy="42" r="26" fill="#991b1b" stroke="#fde047" stroke-width="2.5"/>
    <g stroke="#fde047" stroke-width="3" stroke-linecap="round">
      <line x1="42" y1="16" x2="42" y2="68"/>
      <line x1="16" y1="42" x2="68" y2="42"/>
      <line x1="23.6" y1="23.6" x2="60.4" y2="60.4"/>
      <line x1="60.4" y1="23.6" x2="23.6" y2="60.4"/>
    </g>
    <circle cx="42" cy="42" r="7" fill="#16a34a" stroke="#fef08a" stroke-width="2.2"/>
  </svg>`;

  // 7. Северный Олень Санты
  const reindeerBodySvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96" width="120" height="96">
    <path d="M18,48 Q8,42 12,55 Q18,57 22,52 Z" fill="#fef3c7" stroke="#92400e" stroke-width="1.5"/>
    <ellipse cx="48" cy="54" rx="28" ry="15" fill="#b45309" stroke="#78350f" stroke-width="2"/>
    <ellipse cx="48" cy="60" rx="20" ry="7" fill="#fde68a" opacity="0.65"/>
    <path d="M66,48 L80,26 L94,32 L78,57 Z" fill="#b45309" stroke="#78350f" stroke-width="2" stroke-linejoin="round"/>
    <g fill="none" stroke="#fde68a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M83,24 C78,12 68,8 61,10"/>
      <path d="M75,14 L77,5"/>
      <path d="M69,11 L68,3"/>
      <path d="M88,24 C88,13 96,8 103,9"/>
      <path d="M94,13 L95,5"/>
    </g>
    <ellipse cx="79" cy="26" rx="6" ry="3.2" transform="rotate(-28 79 26)" fill="#92400e"/>
    <ellipse cx="92" cy="30" rx="13" ry="8.5" fill="#b45309" stroke="#78350f" stroke-width="2"/>
    <circle cx="94" cy="27" r="2.2" fill="#0f172a"/>
    <circle cx="94.7" cy="26.3" r="0.8" fill="#ffffff"/>
    <circle cx="106" cy="30" r="4.8" fill="#ef4444" stroke="#fecaca" stroke-width="1.5"/>
    <path d="M67,43 L81,56" stroke="#dc2626" stroke-width="6" stroke-linecap="round"/>
    <circle cx="71" cy="47" r="3.2" fill="#fbbf24" stroke="#78350f" stroke-width="1"/>
    <circle cx="77" cy="53" r="3.2" fill="#fbbf24" stroke="#78350f" stroke-width="1"/>
    <path d="M36,41 Q48,49 60,41 L57,54 Q48,59 39,54 Z" fill="#15803d" stroke="#fbbf24" stroke-width="1.8"/>
  </svg>`;

  // 8. SVG-превью для карточек меню выбора персонажа
  const previewDedMorozSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 155">
    <g transform="translate(18, 12)">
      <g transform="translate(82, -2) scale(0.76)">${dedMorozHeadSvg.replace(/<\/?svg[^>]*>/g, '')}</g>
      ${iceCarChassisSvg.replace(/<\/?svg[^>]*>/g, '')}
      <g transform="translate(22, 66) scale(0.72)">${iceWheelSvg.replace(/<\/?svg[^>]*>/g, '')}</g>
      <g transform="translate(148, 66) scale(0.72)">${iceWheelSvg.replace(/<\/?svg[^>]*>/g, '')}</g>
    </g>
  </svg>`;

  const previewSantaSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 155">
    <g transform="translate(8, 10) scale(0.88)">
      <g transform="translate(88, -2) scale(0.76)">${santaHeadSvg.replace(/<\/?svg[^>]*>/g, '')}</g>
      ${santaSleighSvg.replace(/<\/?svg[^>]*>/g, '')}
      <g transform="translate(28, 72) scale(0.72)">${sleighWheelSvg.replace(/<\/?svg[^>]*>/g, '')}</g>
      <g transform="translate(148, 72) scale(0.72)">${sleighWheelSvg.replace(/<\/?svg[^>]*>/g, '')}</g>
      <path d="M134,50 Q196,64 275,54" fill="none" stroke="#fde047" stroke-width="3" stroke-dasharray="5 3"/>
      <g transform="translate(216, 18)">
        <line x1="34" y1="62" x2="24" y2="92" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
        <line x1="44" y1="62" x2="48" y2="92" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
        <line x1="64" y1="60" x2="60" y2="90" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
        <line x1="72" y1="60" x2="86" y2="86" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
        ${reindeerBodySvg.replace(/<\/?svg[^>]*>/g, '')}
      </g>
    </g>
  </svg>`;

  // 9. Предметы на трассе
  const coinSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48">
    <circle cx="24" cy="24" r="20" fill="#f59e0b" stroke="#fef08a" stroke-width="3"/>
    <circle cx="24" cy="24" r="14" fill="#fbbf24" stroke="#d97706" stroke-width="1.5"/>
    <g stroke="#fef9c3" stroke-width="2.2" stroke-linecap="round">
      <line x1="24" y1="13" x2="24" y2="35"/>
      <line x1="14.5" y1="18.5" x2="33.5" y2="29.5"/>
      <line x1="14.5" y1="29.5" x2="33.5" y2="18.5"/>
    </g>
  </svg>`;

  const giftSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" width="52" height="52">
    <rect x="8" y="18" width="36" height="28" rx="4" fill="#ef4444" stroke="#fecaca" stroke-width="2"/>
    <rect x="6" y="13" width="40" height="8" rx="3" fill="#dc2626" stroke="#fecaca" stroke-width="2"/>
    <rect x="22" y="13" width="8" height="33" fill="#fbbf24"/>
    <rect x="8" y="28" width="36" height="6" fill="#fbbf24"/>
    <path d="M26,13 C18,3 11,9 18,13 C25,13 26,13 26,13 Z" fill="#fde047" stroke="#b45309" stroke-width="1.5"/>
    <path d="M26,13 C34,3 41,9 34,13 C27,13 26,13 26,13 Z" fill="#fde047" stroke="#b45309" stroke-width="1.5"/>
  </svg>`;

  const fuelSvg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 56" width="52" height="56">
    <rect x="10" y="14" width="32" height="36" rx="6" fill="#10b981" stroke="#a7f3d0" stroke-width="2.5"/>
    <path d="M16,14 L16,7 L28,7 L28,14" fill="none" stroke="#a7f3d0" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="34,14 41,6 45,10 38,16" fill="#fbbf24"/>
    <circle cx="26" cy="32" r="10" fill="#065f46" stroke="#6ee7b7" stroke-width="1.8"/>
    <path d="M27,24 L21,33 L26,33 L25,40 L31,31 L26,31 Z" fill="#fef08a"/>
  </svg>`;

  // 10. Векторные иконки интерфейса (строго SVG без эмодзи)
  const uiIcons = {
    snowflake: `<svg viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>`,
    coin: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#fbbf24" stroke="#fef08a" stroke-width="2"/><path d="M12 7v10M8 10l8 4M16 10l-8 4" stroke="#92400e" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    flag: `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
    fuel: `<svg viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    tree: `<svg viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 5 11 9 11 4 18 20 18 15 11 19 11 12 2"/><line x1="12" y1="18" x2="12" y2="22"/></svg>`,
    mountain: `<svg viewBox="0 0 24 24" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    winterCloud: `<svg viewBox="0 0 24 24" fill="none" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 17H7a4.5 4.5 0 0 1-.8-8.93A6 6 0 0 1 17.8 9.5 3.75 3.75 0 0 1 17.5 17Z"/><circle cx="8" cy="20.5" r="1"/><circle cx="12" cy="21" r="1"/><circle cx="16" cy="20.5" r="1"/></svg>`,
    iceSkate: `<svg viewBox="0 0 24 24" fill="none" stroke="#67e8f9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h5v6l4 3a3 3 0 0 1 2 2.8V16H6V3Z"/><path d="M3 19h16a2.5 2.5 0 0 0 2.5-2.5"/><line x1="8" y1="16" x2="8" y2="19"/><line x1="15" y1="16" x2="15" y2="19"/></svg>`,
    slushDrop: `<svg viewBox="0 0 24 24" fill="none" stroke="#d6d3d1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><path d="M3 21c3-1 5-1 8 0s5 1 10 0" stroke="#a8a29e"/></svg>`,
    roadSurface: `<svg viewBox="0 0 24 24" fill="none" stroke="#93c5fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19L8 5"/><path d="M20 19L16 5"/><line x1="12" y1="6" x2="12" y2="8"/><line x1="12" y1="11" x2="12" y2="13"/><line x1="12" y1="16" x2="12" y2="19"/></svg>`,
    gasPedal: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="4" width="14" height="24" rx="4"/><line x1="13" y1="10" x2="19" y2="10"/><line x1="13" y1="16" x2="19" y2="16"/><line x1="13" y1="22" x2="19" y2="22"/></svg>`,
    brakePedal: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="8" width="22" height="16" rx="4"/><line x1="11" y1="12" x2="11" y2="20"/><line x1="16" y1="12" x2="16" y2="20"/><line x1="21" y1="12" x2="21" y2="20"/></svg>`,
    spring: `<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12M6 20h12M7 7l10 3-10 3 10 3-10 2"/></svg>`,
    wheel: `<svg viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="9"/><line x1="12" y1="15" x2="12" y2="21"/><line x1="3" y1="12" x2="9" y2="12"/><line x1="15" y1="12" x2="21" y2="12"/></svg>`
  };

  const spriteSources = {
    iceCarChassis: iceCarChassisSvg,
    dedMorozHead: dedMorozHeadSvg,
    iceWheel: iceWheelSvg,
    santaSleigh: santaSleighSvg,
    santaHead: santaHeadSvg,
    sleighWheel: sleighWheelSvg,
    reindeerBody: reindeerBodySvg,
    coin: coinSvg,
    gift: giftSvg,
    fuel: fuelSvg
  };

  function loadSprites() {
    const sprites = {};
    const promises = Object.keys(spriteSources).map(function (key) {
      return new Promise(function (resolve) {
        const img = new Image();
        img.onload = function () {
          sprites[key] = img;
          resolve();
        };
        img.onerror = function () {
          sprites[key] = img;
          resolve();
        };
        img.src = svgToDataUrl(spriteSources[key]);
      });
    });
    return Promise.all(promises).then(function () {
      return sprites;
    });
  }

  global.WinterAssets = {
    loadSprites: loadSprites,
    previews: {
      dedMoroz: previewDedMorozSvg,
      santa: previewSantaSvg
    },
    icons: uiIcons
  };
})(window);
