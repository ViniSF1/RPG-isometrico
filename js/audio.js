(function (RPG) {
  'use strict';

  const Audio = {
    ctx: null,
    master: null,
    noiseBuffer: null,
    muted: false,
    ready: false,

    init() {
      if (this.ctx) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.3;
        this.master.connect(this.ctx.destination);

        const len = this.ctx.sampleRate * 1.2;
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

        try {
          this.muted = localStorage.getItem('rpg_muted') === '1';
        } catch (e) { /* ignore */ }
        this.ready = true;
      } catch (e) {
        this.ready = false;
      }
    },

    ensure() {
      if (!this.ready) this.init();
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    },

    toggleMute() {
      this.muted = !this.muted;
      try { localStorage.setItem('rpg_muted', this.muted ? '1' : '0'); } catch (e) { /* ignore */ }
      return this.muted;
    },

    tone(freq, dur, type, vol, slideTo, delay) {
      if (!this.ctx || this.muted) return;
      const ctx = this.ctx;
      const t = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(Math.max(20, freq), t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.08), t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    },

    noise(dur, vol, freq, type, delay) {
      if (!this.ctx || this.muted || !this.noiseBuffer) return;
      const ctx = this.ctx;
      const t = ctx.currentTime + (delay || 0);
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = type || 'lowpass';
      filter.frequency.setValueAtTime(freq || 1200, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol || 0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(t);
      src.stop(t + dur + 0.02);
    },

    play(name) {
      this.ensure();
      if (!this.ready || this.muted) return;
      switch (name) {
        case 'ui':
          this.tone(420, 0.05, 'sine', 0.05, 520);
          break;
        case 'click':
          this.tone(620, 0.04, 'triangle', 0.04, 700);
          break;
        case 'hit':
          this.noise(0.09, 0.16, 1400, 'lowpass');
          this.tone(120, 0.08, 'square', 0.05, 70);
          break;
        case 'swing':
          this.noise(0.1, 0.1, 900, 'bandpass');
          break;
        case 'dodge':
          this.noise(0.16, 0.09, 1500, 'bandpass');
          this.tone(300, 0.12, 'sine', 0.03, 620);
          break;
        case 'arrow':
          this.noise(0.06, 0.08, 2400, 'highpass');
          this.tone(700, 0.05, 'triangle', 0.03, 300);
          break;
        case 'trap':
          this.noise(0.08, 0.1, 1800, 'bandpass');
          this.tone(240, 0.12, 'square', 0.05, 120);
          break;
        case 'bolt':
          this.tone(640, 0.14, 'sine', 0.05, 1100);
          this.tone(1280, 0.1, 'sine', 0.025, 900, 0.02);
          break;
        case 'fire':
          this.noise(0.3, 0.13, 700, 'lowpass');
          this.tone(180, 0.28, 'sawtooth', 0.05, 70);
          break;
        case 'whirl':
          this.noise(0.22, 0.12, 600, 'bandpass');
          this.tone(240, 0.18, 'triangle', 0.04, 90);
          break;
        case 'volley':
          this.noise(0.08, 0.08, 2600, 'highpass');
          this.noise(0.08, 0.07, 2600, 'highpass', 0.09);
          this.noise(0.08, 0.06, 2600, 'highpass', 0.18);
          break;
        case 'coin':
          this.tone(980, 0.07, 'triangle', 0.05);
          this.tone(1460, 0.09, 'triangle', 0.04, 1460, 0.055);
          break;
        case 'pickup':
          this.tone(520, 0.07, 'sine', 0.05);
          this.tone(780, 0.09, 'sine', 0.04, 780, 0.06);
          break;
        case 'potion':
          this.tone(320, 0.14, 'sine', 0.05, 190);
          break;
        case 'heal':
          this.tone(660, 0.1, 'sine', 0.04);
          this.tone(880, 0.14, 'sine', 0.04, 880, 0.07);
          break;
        case 'level':
          [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.05, f, i * 0.09));
          break;
        case 'relic':
          [440, 554, 659, 880, 1108].forEach((f, i) => this.tone(f, 0.35, 'sine', 0.06, f * 1.02, i * 0.08));
          break;
        case 'secret':
          this.noise(0.65, 0.14, 220, 'lowpass');
          this.tone(110, 0.5, 'sine', 0.06, 55);
          break;
        case 'death':
          this.tone(160, 0.7, 'sawtooth', 0.06, 50);
          this.noise(0.5, 0.08, 400, 'lowpass');
          break;
        case 'door':
          this.noise(0.35, 0.1, 300, 'lowpass');
          this.tone(90, 0.3, 'sine', 0.04, 60);
          break;
        case 'error':
          this.tone(190, 0.12, 'square', 0.04, 150);
          break;
        case 'skill':
          this.tone(300, 0.1, 'triangle', 0.04, 500);
          break;
        default:
          break;
      }
    }
  };

  RPG.Audio = Audio;
})(window.RPG = window.RPG || {});
