/* Новогодний Заезд — Генерация зимнего рельефа, карт (Зима, Каток, Реалистичная зима) и сбалансированная аркадная 2D-физика */
(function (global) {
  'use strict';

  const SURFACE_TYPES = {
    snow: {
      id: 'snow',
      label: 'Снег',
      badgeColor: '#e2e8f0',
      topColor: '#f8fafc',
      subColor: '#bae6fd',
      frictionMult: 1.0,
      rollingDrag: 0.52,
      sinkPx: 0,
      particleColor: '#f8fafc'
    },
    ice: {
      id: 'ice',
      label: 'Гололёд',
      badgeColor: '#67e8f9',
      topColor: '#67e8f9',
      subColor: '#0284c7',
      frictionMult: 0.38,
      rollingDrag: 0.07,
      sinkPx: 0,
      particleColor: '#a5f3fc'
    },
    wet_snow: {
      id: 'wet_snow',
      label: 'Мокрый снег',
      badgeColor: '#cbd5e1',
      topColor: '#cbd5e1',
      subColor: '#64748b',
      frictionMult: 0.90,
      rollingDrag: 0.82,
      sinkPx: 1,
      particleColor: '#cbd5e1'
    },
    slush: {
      id: 'slush',
      label: 'Слякоть',
      badgeColor: '#d6d3d1',
      topColor: '#8c8279',
      subColor: '#57534e',
      frictionMult: 0.70,
      rollingDrag: 1.60,
      sinkPx: 3,
      particleColor: '#a8a29e'
    },
    mud: {
      id: 'mud',
      label: 'Болото',
      badgeColor: '#fdba74',
      topColor: '#5c3317',
      subColor: '#3b1d0a',
      frictionMult: 0.58,
      rollingDrag: 2.85,
      sinkPx: 6.5,
      particleColor: '#78350f'
    }
  };

  const TRACK_ORDER = ['winter', 'rink', 'slush', 'forest', 'glacier', 'village'];

  const TRACK_CONFIGS = {
    winter: {
      id: 'winter',
      name: 'Зима',
      subtitle: 'Классические пушистые сугробы, крутые снежные горки и трамплины',
      tags: [{ text: 'Снег', cls: '' }],
      surfaceMode: 'pure_snow',
      weatherMode: 'snow',
      friction: 0.98,
      gravity: 960,
      ampScale: 1.08,
      freqScale: 1.04,
      skyTop: '#081b38',
      skyBottom: '#1c4175',
      snowTop: '#ffffff',
      snowMid: '#dbeafe',
      snowDeep: '#1e3a5f',
      hasAurora: true
    },
    rink: {
      id: 'rink',
      name: 'Каток',
      subtitle: 'Часть трассы в снегу, а часть покрыта скользким зеркальным льдом',
      tags: [{ text: 'Снег', cls: '' }, { text: 'Лёд', cls: 'ice' }],
      surfaceMode: 'mixed_ice',
      weatherMode: 'snow',
      friction: 0.96,
      gravity: 950,
      ampScale: 1.10,
      freqScale: 1.02,
      skyTop: '#051833',
      skyBottom: '#0d4a6e',
      snowTop: '#f8fafc',
      snowMid: '#93c5fd',
      snowDeep: '#0f2f57',
      hasAurora: true
    },
    slush: {
      id: 'slush',
      name: 'Реалистичная Зима',
      subtitle: 'Оттепель, ухабистая снежная каша, серая слякоть и вязкое болото',
      tags: [{ text: 'Слякоть', cls: 'mud' }, { text: 'Болото', cls: 'mud' }],
      surfaceMode: 'slush_mud',
      weatherMode: 'sleet',
      friction: 0.95,
      gravity: 985,
      ampScale: 1.06,
      freqScale: 1.08,
      skyTop: '#1e2631',
      skyBottom: '#475563',
      snowTop: '#cbd5e1',
      snowMid: '#57534e',
      snowDeep: '#27221e',
      hasAurora: false
    },
    forest: {
      id: 'forest',
      name: 'Новогодняя Тайга',
      subtitle: 'Снежные холмы, ёлки с гирляндами и лесные избушки',
      tags: [{ text: 'Снег', cls: '' }],
      surfaceMode: 'pure_snow',
      weatherMode: 'snow',
      friction: 0.97,
      gravity: 960,
      ampScale: 1.12,
      freqScale: 1.06,
      skyTop: '#040d21',
      skyBottom: '#102a54',
      snowTop: '#f8fafc',
      snowMid: '#bae6fd',
      snowDeep: '#1e3a5f',
      hasAurora: true
    },
    glacier: {
      id: 'glacier',
      name: 'Хрустальный Ледник',
      subtitle: 'Высокие ледяные трамплины и экстремальные горные пики',
      tags: [{ text: 'Снег', cls: '' }, { text: 'Лёд', cls: 'ice' }],
      surfaceMode: 'glacier_ice',
      weatherMode: 'snow',
      friction: 0.90,
      gravity: 900,
      ampScale: 1.28,
      freqScale: 1.00,
      skyTop: '#06152d',
      skyBottom: '#0e4166',
      snowTop: '#e0f7ff',
      snowMid: '#7dd3fc',
      snowDeep: '#0c4a6e',
      hasAurora: true
    },
    village: {
      id: 'village',
      name: 'Полярная Ярмарка',
      subtitle: 'Крутые праздничные американские горки, фонарики и огни',
      tags: [{ text: 'Снег', cls: '' }],
      surfaceMode: 'pure_snow',
      weatherMode: 'snow',
      friction: 0.96,
      gravity: 970,
      ampScale: 1.20,
      freqScale: 1.15,
      skyTop: '#0b0726',
      skyBottom: '#26174a',
      snowTop: '#fffbeb',
      snowMid: '#cbd5e1',
      snowDeep: '#1e293b',
      hasAurora: true
    }
  };

  const DRIVER_CONFIGS = {
    dedMoroz: {
      id: 'dedMoroz',
      name: 'Дед Мороз',
      vehicleName: 'Ледовая машина «Стужа-4х4»',
      badge: 'Мощная тяга',
      description: 'Кристальный внедорожник с ледяными шипами. Мощный подхват приподнимает нос на крутых горках — балансируйте газом и тормозом в прыжках!',
      uiStats: { speed: 78, grip: 94, air: 84 },
      wheelBase: 124,
      wheelRadius: 29,
      mountY: 20,
      restLen: 26,
      maxTravel: 24,
      mass: 1.14,
      invInertia: 0.00026,
      driveLeverY: 41,
      basePower: 1560,
      baseMaxSpeed: 720,
      baseSpring: 126,
      baseDamp: 16.5,
      baseGrip: 1.12,
      baseFuelSeconds: 36,
      airTorque: 7.4
    },
    santa: {
      id: 'santa',
      name: 'Санта Клаус',
      vehicleName: 'Оленья упряжка «Северный Экспресс»',
      badge: 'Скорость и сальто',
      description: 'Лёгкая повозка с резвым северным оленем! Легко крутит сальто и взлетает с трамплинов, но требует точного баланса при посадке.',
      uiStats: { speed: 94, grip: 84, air: 96 },
      wheelBase: 120,
      wheelRadius: 28,
      mountY: 21,
      restLen: 27,
      maxTravel: 25,
      mass: 0.98,
      invInertia: 0.00029,
      driveLeverY: 38,
      basePower: 1500,
      baseMaxSpeed: 785,
      baseSpring: 114,
      baseDamp: 15.2,
      baseGrip: 1.04,
      baseFuelSeconds: 34,
      airTorque: 8.2
    }
  };

  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function createTerrain(trackId) {
    const cfg = TRACK_CONFIGS[trackId] || TRACK_CONFIGS.winter;
    const amp = cfg.ampScale;
    const fq = cfg.freqScale;

    function getHeight(x) {
      const base = 420;
      if (x <= 200) {
        return base;
      }
      const dist = x - 200;
      const ramp = Math.min(1, dist / 720);
      const difficulty = 1 + Math.min(1.55, dist / 9500);

      if (cfg.id === 'rink') {
        const r1 = Math.sin(dist * 0.0042 * fq) * 64;
        const r2 = Math.cos(dist * 0.0021 * fq - 0.5) * 80;
        const r3 = Math.sin(dist * 0.0102 * fq + 0.9) * 28;
        const kicker = Math.sin(dist * 0.019 * fq) * 12;
        return base + ramp * amp * difficulty * (r1 + r2 + r3 + kicker);
      }

      if (cfg.id === 'slush') {
        const s1 = Math.sin(dist * 0.0044 * fq) * 65;
        const s2 = Math.cos(dist * 0.0022 * fq - 0.4) * 76;
        const s3 = Math.sin(dist * 0.0142 * fq + 1.7) * 25;
        const ruts = Math.sin(dist * 0.031) * 7.5;
        return base + ramp * amp * difficulty * (s1 + s2 + s3) + ramp * ruts;
      }

      const h1 = Math.sin(dist * 0.0044 * fq) * 67;
      const h2 = Math.sin(dist * 0.0100 * fq + 1.1) * 38;
      const h3 = Math.cos(dist * 0.0022 * fq - 0.6) * 84;
      const h4 = Math.sin(dist * 0.0190 * fq + 2.4) * 17;

      return base + ramp * amp * difficulty * (h1 + h2 + h3 + h4);
    }

    function getSurface(x) {
      if (cfg.surfaceMode === 'mixed_ice') {
        if (x < 290) return SURFACE_TYPES.snow;
        const wave = Math.sin(x * 0.0092) + 0.35 * Math.cos(x * 0.0041);
        return wave > -0.08 ? SURFACE_TYPES.ice : SURFACE_TYPES.snow;
      }

      if (cfg.surfaceMode === 'slush_mud') {
        if (x < 280) return SURFACE_TYPES.wet_snow;
        const h = getHeight(x);
        const mix = Math.sin(x * 0.0085 + 0.7) + (h - 420) * 0.0075;
        if (mix > 0.40) return SURFACE_TYPES.mud;
        if (mix > -0.32) return SURFACE_TYPES.slush;
        return SURFACE_TYPES.wet_snow;
      }

      if (cfg.surfaceMode === 'glacier_ice') {
        const patch = Math.sin(x * 0.0065 + 1.4);
        return patch > 0.55 ? SURFACE_TYPES.ice : SURFACE_TYPES.snow;
      }

      return SURFACE_TYPES.snow;
    }

    function getNormal(x) {
      const dx = 3;
      const dy = getHeight(x + dx) - getHeight(x - dx);
      const len = Math.hypot(2 * dx, dy);
      return {
        nx: dy / len,
        ny: -(2 * dx) / len,
        tx: (2 * dx) / len,
        ty: dy / len,
        slopeAngle: Math.atan2(dy, 2 * dx)
      };
    }

    return {
      config: cfg,
      getHeight: getHeight,
      getSurface: getSurface,
      getNormal: getNormal
    };
  }

  function createVehicle(driverId, upgrades, terrain) {
    const dCfg = DRIVER_CONFIGS[driverId] || DRIVER_CONFIGS.dedMoroz;
    const upg = upgrades || { engine: 0, suspension: 0, tires: 0, fuel: 0 };
    const tiresLvl = upg.tires || 0;

    const powerMult = 1 + upg.engine * 0.12;
    const speedMult = 1 + upg.engine * 0.075;
    const suspMult = 1 + upg.suspension * 0.10;
    const fuelMult = 1 + upg.fuel * 0.16;

    // ПЕРЕРАБОТАННЫЙ АПГРЕЙД «СЦЕПЛЕНИЕ И ПРИЖИМ ПЕРЕДА» (tiresLvl 0..6):
    // 1) Не раздувает паразитное козление на сухом снегу, а наоборот снижает опрокидывающее плечо до -51%!
    // 2) Переносит часть тяги на передние ведущие колёса (сумма = 1.06 остаётся сбалансированной, но перед тянет в гору)!
    // 3) Добавляет +8% прижима передней части за уровень (до +48% на 6 ур.) + гасит подброс передней стойки на кочках!
    // 4) Резко повышает зацеп именно там, где скользко и вязко: в гору, на гололёде, в слякоти и в болоте!
    const startX = 120;
    const groundY = terrain.getHeight(startX);
    const staticSag = 5;

    return {
      driver: dCfg,
      tiresLevel: tiresLvl,
      frontDownforcePct: tiresLvl * 8,
      effectiveDriveLeverY: dCfg.driveLeverY * (1 - tiresLvl * 0.085),
      rearDriveShare: 0.66 - tiresLvl * 0.025,
      frontDriveShare: 0.40 + tiresLvl * 0.025,
      frontShockBonus: 1 + tiresLvl * 0.12,

      x: startX,
      y: groundY - dCfg.wheelRadius - (dCfg.restLen - staticSag) - dCfg.mountY,
      vx: 0,
      vy: 0,
      angle: 0,
      omega: 0,
      wheelAngle: 0,
      wheelSpinSpeed: 0,
      rearWheel: { x: startX - dCfg.wheelBase * 0.5, y: groundY - dCfg.wheelRadius, grounded: true, comp: staticSag },
      frontWheel: { x: startX + dCfg.wheelBase * 0.5, y: groundY - dCfg.wheelRadius, grounded: true, comp: staticSag },
      currentSurface: terrain.getSurface(startX),

      headBobAngle: 0,
      headBobVel: 0,

      reindeer: {
        x: startX + 150,
        y: groundY - 38,
        angle: 0,
        gallopPhase: 0
      },

      airTime: 0,
      airAccumAngle: 0,
      lastAirAngle: 0,
      flipsInJump: 0,

      maxDriveAccel: dCfg.basePower * powerMult,
      maxSpeed: dCfg.baseMaxSpeed * speedMult,
      kSpring: dCfg.baseSpring * suspMult,
      cDamp: dCfg.baseDamp * (1 + upg.suspension * 0.08),
      baseGrip: dCfg.baseGrip * terrain.config.friction,
      maxFuel: dCfg.baseFuelSeconds * fuelMult,
      fuel: dCfg.baseFuelSeconds * fuelMult,

      crashed: false,
      outOfFuelTimer: 0
    };
  }

  function stepVehicle(v, terrain, controls, dt, callbacks) {
    if (v.crashed) return;

    const subSteps = 4;
    const h = Math.min(0.033, dt) / subSteps;
    const dCfg = v.driver;
    const gravity = terrain.config.gravity;
    const hasFuel = v.fuel > 0;
    const gas = hasFuel && controls.gas;
    const brake = controls.brake;

    if (hasFuel) {
      const burnRate = gas ? 1.12 : (brake ? 0.78 : 0.44);
      v.fuel = Math.max(0, v.fuel - burnRate * dt);
    }

    for (let step = 0; step < subSteps; step++) {
      const cosA = Math.cos(v.angle);
      const sinA = Math.sin(v.angle);
      const fx = cosA;
      const fy = sinA;
      const dx = -sinA;
      const dy = cosA;

      let totalFx = 0;
      let totalFy = gravity * dCfg.mass;
      let angularAccel = 0;

      const mounts = [
        { sign: -1, state: v.rearWheel, isRear: true },
        { sign: 1, state: v.frontWheel, isRear: false }
      ];

      let groundedCount = 0;

      for (let i = 0; i < mounts.length; i++) {
        const m = mounts[i];
        const localX = m.sign * dCfg.wheelBase * 0.5;
        const localY = dCfg.mountY;

        const mx = v.x + fx * localX + dx * localY;
        const my = v.y + fy * localX + dy * localY;

        const wxFull = mx + dx * dCfg.restLen;
        const wyFull = my + dy * dCfg.restLen;

        const surf = terrain.getSurface(wxFull);
        if (m.isRear) {
          v.currentSurface = surf;
        }

        const sinkFactor = 1 - v.tiresLevel * 0.08;
        const groundY = terrain.getHeight(wxFull) + surf.sinkPx * sinkFactor;
        const pen = (wyFull + dCfg.wheelRadius) - groundY;

        if (pen > 0) {
          groundedCount++;
          m.state.grounded = true;
          const clampedComp = Math.min(dCfg.maxTravel + 8, pen);
          m.state.comp = clampedComp;
          m.state.x = wxFull;
          m.state.y = groundY - dCfg.wheelRadius;

          const norm = terrain.getNormal(wxFull);
          const rMx = mx - v.x;
          const rMy = my - v.y;
          const vMx = v.vx - v.omega * rMy;
          const vMy = v.vy + v.omega * rMx;

          const vRelN = vMx * norm.nx + vMy * norm.ny;
          const wheelDamp = m.isRear ? v.cDamp : (v.cDamp * v.frontShockBonus);
          const bumpExtra = pen > dCfg.maxTravel ? (pen - dCfg.maxTravel) * 310 : 0;
          const springForce = (v.kSpring * Math.min(pen, dCfg.maxTravel) + bumpExtra - wheelDamp * vRelN) * dCfg.mass;
          const fn = Math.max(0, springForce);

          // Зацеп на льду, слякоти, болоте и крутых подъёмах растёт от перка шин
          const uphillFactor = norm.slopeAngle < -0.12 ? Math.min(0.30, -norm.slopeAngle * 0.45) : 0;
          const uphillTireBonus = uphillFactor * (v.tiresLevel * 0.08);
          const surfaceTireBonus = surf.id === 'ice'
            ? v.tiresLevel * 0.075
            : (surf.id === 'mud' ? v.tiresLevel * 0.060 : (surf.id === 'slush' ? v.tiresLevel * 0.042 : v.tiresLevel * 0.020));

          const effectiveGrip = v.baseGrip * (surf.frictionMult + surfaceTireBonus + uphillTireBonus);

          const vRelT = vMx * norm.tx + vMy * norm.ty;
          let ft = 0;
          let torqueFt = 0;

          if (gas) {
            const mudRelief = 1 + v.tiresLevel * 0.045;
            const bogCap = surf.id === 'mud'
              ? Math.min(v.maxSpeed, v.maxSpeed * 0.66 * mudRelief)
              : (surf.id === 'slush' ? Math.min(v.maxSpeed, v.maxSpeed * 0.85 * mudRelief) : v.maxSpeed);
            const speedFactor = Math.max(0.16, 1 - vRelT / bogCap);
            const wheelWeight = m.isRear ? v.rearDriveShare : v.frontDriveShare;

            ft = v.maxDriveAccel * wheelWeight * speedFactor * effectiveGrip;
            torqueFt = v.maxDriveAccel * wheelWeight * speedFactor * (v.baseGrip * surf.frictionMult);

            if (surf.rollingDrag > 1.2) {
              const bogDragMult = 1 - v.tiresLevel * 0.075;
              ft -= vRelT * (surf.rollingDrag * 0.40 * bogDragMult);
            }
          } else if (brake) {
            // Тормоза с прокачанным сцеплением схватывают цепче и увереннее держат на склоне
            const brakeGrip = effectiveGrip * (1 + v.tiresLevel * 0.04);
            if (vRelT > 30) {
              ft = -v.maxDriveAccel * 0.78 * brakeGrip;
              torqueFt = -v.maxDriveAccel * 0.78 * (v.baseGrip * surf.frictionMult);
            } else if (hasFuel) {
              const revFactor = Math.max(0.14, 1 + vRelT / (v.maxSpeed * 0.50));
              ft = -v.maxDriveAccel * 0.52 * revFactor * brakeGrip;
              torqueFt = -v.maxDriveAccel * 0.52 * revFactor * (v.baseGrip * surf.frictionMult);
            }
          } else {
            const rollRelief = surf.rollingDrag > 1.2 ? (1 - v.tiresLevel * 0.065) : 1;
            ft = -vRelT * surf.rollingDrag * rollRelief;
            torqueFt = ft;
          }

          const normFx = fn * norm.nx;
          const normFy = fn * norm.ny;
          const tangFx = ft * norm.tx;
          const tangFy = ft * norm.ty;

          totalFx += normFx + tangFx;
          totalFy += normFy + tangFy;

          const suspTorque = rMx * normFy - rMy * normFx;

          const rDx = fx * localX + dx * v.effectiveDriveLeverY;
          const rDy = fy * localX + dy * v.effectiveDriveLeverY;
          const torqueTangFx = torqueFt * norm.tx;
          const torqueTangFy = torqueFt * norm.ty;
          const driveTorque = rDx * torqueTangFy - rDy * torqueTangFx;

          angularAccel += (suspTorque + driveTorque) * dCfg.invInertia;

          if (m.isRear) {
            const slipSpin = gas && (surf.frictionMult + surfaceTireBonus) < 0.65 ? 8.5 : 0;
            v.wheelSpinSpeed = vRelT / dCfg.wheelRadius + slipSpin;
          }
        } else {
          m.state.grounded = false;
          m.state.comp = Math.max(0, m.state.comp - 135 * h);
          m.state.x = mx + dx * (dCfg.restLen - m.state.comp);
          m.state.y = my + dy * (dCfg.restLen - m.state.comp);
        }
      }

      // ПРИЖИМ ПЕРЕДНЕЙ ЧАСТИ НА ОПОРЕ (+8% за уровень перка «Сцепление и прижим переда»):
      // Действует строго когда машина касается трассы (не портит баллистику прыжков!),
      // прижимая передние колёса к склону и удерживая нос от опрокидывания назад в крутую гору!
      if (v.tiresLevel > 0 && groundedCount > 0) {
        const slopeNorm = terrain.getNormal(v.x);
        const downforceRatio = v.frontDownforcePct / 100; // 0.08 .. 0.48
        const speedRatio = Math.min(1.15, Math.abs(v.vx) / 360);

        // Нормальный прижим к полотну дороги (улучшает контакт пружин на перегибах рельефа)
        const roadPress = gravity * dCfg.mass * downforceRatio * (0.30 + 0.45 * speedRatio);
        totalFx += -slopeNorm.nx * roadPress * 0.45;
        totalFy += -slopeNorm.ny * roadPress * 0.45;

        // Прижимающий момент на переднюю часть, когда нос начинает отрываться вверх над склоном
        const relNoseLift = normalizeAngle(slopeNorm.slopeAngle - v.angle);
        if (relNoseLift > 0.04) {
          angularAccel += relNoseLift * (v.tiresLevel * 2.45);
        }
      }

      totalFx -= v.vx * 0.12;
      totalFy -= v.vy * 0.04;

      const leanBack = controls.gas || controls.tiltBackward;
      const leanForward = controls.brake || controls.tiltForward;

      if (groundedCount === 0) {
        if (leanBack && !leanForward) {
          angularAccel -= dCfg.airTorque;
        } else if (leanForward && !leanBack) {
          angularAccel += dCfg.airTorque * 1.12;
        }
      }

      const prevVx = v.vx;
      v.vx += (totalFx / dCfg.mass) * h;
      v.vy += (totalFy / dCfg.mass) * h;

      if (v.vx > v.maxSpeed * 1.28) v.vx = v.maxSpeed * 1.28;
      if (v.vx < -v.maxSpeed * 0.55) v.vx = -v.maxSpeed * 0.55;

      v.x += v.vx * h;
      if (v.x < 50) {
        v.x = 50;
        if (v.vx < 0) v.vx = 0;
      }
      v.y += v.vy * h;

      v.omega += angularAccel * h;
      const airAngDrag = groundedCount > 0 ? 0.962 : 0.988;
      v.omega *= Math.pow(airAngDrag, h * 60);
      v.omega = Math.max(-6.2, Math.min(6.2, v.omega));
      v.angle += v.omega * h;

      if (groundedCount === 0) {
        if (gas) v.wheelSpinSpeed = Math.min(30, v.wheelSpinSpeed + 38 * h);
        else if (brake) v.wheelSpinSpeed = Math.max(-20, v.wheelSpinSpeed - 38 * h);
        else v.wheelSpinSpeed *= 0.985;
      }
      v.wheelAngle += v.wheelSpinSpeed * h;

      const accelX = (v.vx - prevVx) / h;
      const targetHeadTilt = Math.max(-0.42, Math.min(0.42, -accelX * 0.00052 - sinA * 0.20));
      const headSpring = (targetHeadTilt - v.headBobAngle) * 62 - v.headBobVel * 7.2;
      v.headBobVel += headSpring * h;
      v.headBobAngle += v.headBobVel * h;

      if (groundedCount === 0) {
        if (v.airTime === 0) {
          v.lastAirAngle = v.angle;
          v.airAccumAngle = 0;
          v.flipsInJump = 0;
        }
        v.airTime += h;
        const deltaAng = v.angle - v.lastAirAngle;
        v.lastAirAngle = v.angle;
        v.airAccumAngle += deltaAng;

        if (Math.abs(v.airAccumAngle) >= Math.PI * 1.78) {
          const isBackflip = v.airAccumAngle < 0;
          v.airAccumAngle = 0;
          v.flipsInJump++;
          if (callbacks && callbacks.onTrick) {
            callbacks.onTrick(isBackflip ? 'САЛЬТО НАЗАД!' : 'САЛЬТО ВПЕРЁД!', 150);
          }
        }
      } else {
        if (v.airTime >= 0.85 && callbacks && callbacks.onTrick) {
          const bonus = Math.floor(v.airTime * 55);
          callbacks.onTrick('ВОЗДУШНЫЙ ПРЫЖОК!', bonus);
        }
        v.airTime = 0;
        v.airAccumAngle = 0;
      }

      if (dCfg.id === 'santa') {
        const harnessDist = 148;
        const targetRx = v.x + cosA * harnessDist;
        const rSurf = terrain.getSurface(targetRx);
        const groundAtReindeer = terrain.getHeight(targetRx) + rSurf.sinkPx * 0.7;
        const sleighLift = Math.max(0, (terrain.getHeight(v.x) - dCfg.wheelRadius - dCfg.restLen - dCfg.mountY) - v.y);
        const targetRy = groundAtReindeer - 36 - sleighLift * 0.72;
        const rNorm = terrain.getNormal(targetRx);
        const targetRangle = groundedCount === 0 ? v.angle * 0.65 : rNorm.slopeAngle;

        v.reindeer.x += (targetRx - v.reindeer.x) * Math.min(1, 22 * h);
        v.reindeer.y += (targetRy - v.reindeer.y) * Math.min(1, 18 * h);
        v.reindeer.angle += (targetRangle - v.reindeer.angle) * Math.min(1, 14 * h);
        const gallopRate = Math.max(2.2, Math.abs(v.vx) * 0.032 + (gas ? 6 : 0));
        v.reindeer.gallopPhase += gallopRate * h;
      }

      const headWorldX = v.x + fx * (-10) - dx * 47;
      const headWorldY = v.y + fy * (-10) - dy * 47;
      const headGroundY = terrain.getHeight(headWorldX);
      const headSlope = terrain.getNormal(headWorldX).slopeAngle;
      const relCos = Math.cos(v.angle - headSlope);

      if (headWorldY >= headGroundY - 2 && relCos < -0.10) {
        v.crashed = true;
        if (callbacks && callbacks.onGameOver) {
          const crashMsg = terrain.config.id === 'slush'
            ? 'Увязли вверх колёсами в зимней слякоти!'
            : (terrain.config.id === 'rink' ? 'Поскользнулись и перевернулись на катке!' : 'Шапка в сугробе! Водитель перевернулся!');
          callbacks.onGameOver(crashMsg);
        }
        return;
      }
    }

    if (v.fuel <= 0 && Math.abs(v.vx) < 22) {
      v.outOfFuelTimer += dt;
      if (v.outOfFuelTimer > 1.4) {
        v.crashed = true;
        if (callbacks && callbacks.onGameOver) {
          callbacks.onGameOver('Закончился новогодний заряд топлива!');
        }
      }
    } else {
      v.outOfFuelTimer = 0;
    }
  }

  global.WinterPhysics = {
    SURFACE_TYPES: SURFACE_TYPES,
    TRACK_ORDER: TRACK_ORDER,
    TRACK_CONFIGS: TRACK_CONFIGS,
    DRIVER_CONFIGS: DRIVER_CONFIGS,
    createTerrain: createTerrain,
    createVehicle: createVehicle,
    stepVehicle: stepVehicle
  };
})(window);
