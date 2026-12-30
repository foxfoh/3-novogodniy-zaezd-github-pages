/* Новогодний Заезд — Синтезатор звуковых эффектов на Web Audio API (без внешних файлов) */
(function (global) {
  'use strict';

  function WinterAudio() {
    this.ctx = null;
    this.muted = false;
    this.engineOsc = null;
    this.engineGain = null;
    this.engineRunning = false;
    this.lastBellTime = 0;
  }

  WinterAudio.prototype.init = function () {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
    } catch (e) {
      this.ctx = null;
    }
  };

  WinterAudio.prototype.setMuted = function (flag) {
    this.muted = !!flag;
    if (this.muted && this.engineGain && this.ctx) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
  };

  WinterAudio.prototype.startEngine = function () {
    this.init();
    if (!this.ctx || this.engineRunning) return;
    try {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 55;
      filter.type = 'lowpass';
      filter.frequency.value = 210;
      gain.gain.value = 0.0001;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.engineOsc = osc;
      this.engineFilter = filter;
      this.engineGain = gain;
      this.engineRunning = true;
    } catch (e) {}
  };

  WinterAudio.prototype.stopEngine = function () {
    if (!this.ctx || !this.engineRunning) return;
    try {
      this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    } catch (e) {}
  };

  WinterAudio.prototype.updateEngine = function (speedRatio, gasActive, driverId) {
    if (!this.ctx || !this.engineRunning) return;
    const now = this.ctx.currentTime;
    if (this.muted) {
      this.engineGain.gain.setTargetAtTime(0.0001, now, 0.04);
      return;
    }
    const clamped = Math.min(1.4, Math.max(0, speedRatio));
    if (driverId === 'santa') {
      // Мягкий шорох полозьев и перезвон бубенцов упряжки Санты
      this.engineOsc.type = 'triangle';
      this.engineOsc.frequency.setTargetAtTime(75 + clamped * 85, now, 0.06);
      this.engineGain.gain.setTargetAtTime(gasActive ? 0.025 : 0.008, now, 0.06);
      if ((gasActive || clamped > 0.25) && now - this.lastBellTime > (0.34 - Math.min(0.18, clamped * 0.14))) {
        this.lastBellTime = now;
        this.playSleighBell();
      }
    } else {
      // Кристальный ледовый мотор Деда Мороза
      this.engineOsc.type = 'sawtooth';
      const baseFreq = 52 + clamped * 115 + (gasActive ? 22 : 0);
      this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.05);
      this.engineFilter.frequency.setTargetAtTime(190 + clamped * 260, now, 0.05);
      this.engineGain.gain.setTargetAtTime(gasActive ? 0.048 : 0.018, now, 0.05);
    }
  };

  WinterAudio.prototype.playSleighBell = function () {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = [1760, 2349, 2637];
    const f = freqs[Math.floor(Math.random() * freqs.length)];
    this._tone(f, 'sine', 0.09, 0.022, now);
  };

  WinterAudio.prototype._tone = function (freq, type, duration, vol, startTime) {
    if (this.muted || !this.ctx) return;
    try {
      const t0 = startTime || this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(vol || 0.08, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    } catch (e) {}
  };

  WinterAudio.prototype.playCoin = function () {
    this.init();
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(987.77, 'sine', 0.09, 0.07, t);
    this._tone(1318.51, 'sine', 0.16, 0.07, t + 0.055);
  };

  WinterAudio.prototype.playGift = function () {
    this.init();
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(783.99, 'triangle', 0.11, 0.08, t);
    this._tone(987.77, 'triangle', 0.11, 0.08, t + 0.07);
    this._tone(1174.66, 'triangle', 0.14, 0.08, t + 0.14);
    this._tone(1567.98, 'sine', 0.24, 0.09, t + 0.21);
  };

  WinterAudio.prototype.playFuel = function () {
    this.init();
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(523.25, 'sine', 0.1, 0.08, t);
    this._tone(659.25, 'sine', 0.1, 0.08, t + 0.07);
    this._tone(783.99, 'sine', 0.12, 0.08, t + 0.14);
    this._tone(1046.5, 'sine', 0.22, 0.09, t + 0.21);
  };

  WinterAudio.prototype.playTrick = function () {
    this.init();
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(880, 'triangle', 0.12, 0.08, t);
    this._tone(1108.73, 'triangle', 0.12, 0.08, t + 0.08);
    this._tone(1318.51, 'triangle', 0.22, 0.09, t + 0.16);
  };

  WinterAudio.prototype.playCrash = function () {
    this.init();
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(150, 'sawtooth', 0.28, 0.11, t);
    this._tone(92, 'triangle', 0.36, 0.12, t + 0.06);
  };

  WinterAudio.prototype.playClick = function () {
    this.init();
    if (this.muted || !this.ctx) return;
    this._tone(660, 'sine', 0.06, 0.05);
  };

  WinterAudio.prototype.playUpgrade = function () {
    this.init();
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    this._tone(587.33, 'triangle', 0.09, 0.08, t);
    this._tone(880, 'triangle', 0.18, 0.09, t + 0.07);
  };

  global.WinterAudio = WinterAudio;
})(window);
