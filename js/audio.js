(function () {
  "use strict";

  // D minor: D4, F4, A4, G4, F4, E4, D4
  const THEME_MINOR = [293.66, 349.23, 440.00, 392.00, 349.23, 329.63, 293.66];
  // D major: D4, F#4, A4, B4, A4, F#4, D4
  const THEME_MAJOR = [293.66, 369.99, 440.00, 493.88, 440.00, 369.99, 293.66];

  function AudioEngine() {
    this.ctx = null;
    this.masterGain = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.ambienceBus = null;
    this.reverbNode = null;
    this.noiseBuffer = null;

    this.isMuted = false;
    this.volume = 0.85;
    this.lastBeat = -1;
    this.lastTickSec = -1;
    this.lastHeartbeatSec = -1;
    this.lastBirdSec = -1;
    this.lastCricketSec = -1;
    this.activeAmbienceMode = null;
    this.ambienceNodes = [];
    this.triggeredCues = {};
    this.inSilence = false;
  }

  AudioEngine.prototype.init = function () {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
    this.masterGain.connect(this.ctx.destination);

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 0.72;
    this.musicBus.connect(this.masterGain);

    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = 0.9;
    this.sfxBus.connect(this.masterGain);

    this.ambienceBus = this.ctx.createGain();
    this.ambienceBus.gain.value = 0.55;
    this.ambienceBus.connect(this.masterGain);

    // Procedural Reverb Impulse Response (2.4 s warm decay)
    this.reverbNode = this.ctx.createConvolver();
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * 2.4);
    const ir = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
      }
    }
    this.reverbNode.buffer = ir;
    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.34;
    this.reverbNode.connect(wetGain);
    wetGain.connect(this.musicBus);

    // Reusable 2s white noise buffer for wind, water, rain, footsteps, cheers
    const nLen = rate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, nLen, rate);
    const nd = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      nd[i] = Math.random() * 2 - 1;
    }
  };

  AudioEngine.prototype.resume = function () {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(function () {});
    }
  };

  AudioEngine.prototype.pause = function () {
    this.stopAmbience();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.04);
    }
  };

  AudioEngine.prototype.toggleMute = function () {
    this.isMuted = !this.isMuted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, now, 0.04);
    }
    return this.isMuted;
  };

  AudioEngine.prototype.setVolume = function (val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.volume > 0 && this.isMuted) {
      this.isMuted = false;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, now, 0.04);
    }
  };

  AudioEngine.prototype.duckMusic = function (targetGain, holdSec) {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(targetGain, now, 0.05);
    this.musicBus.gain.setTargetAtTime(0.72, now + holdSec, 0.35);
  };

  AudioEngine.prototype.syncToTime = function (t, scene, isPlaying) {
    this.lastBeat = Math.floor(t) - 1;
    this.lastTickSec = Math.floor(t) - 1;
    this.lastHeartbeatSec = Math.floor(t) - 1;
    this.lastBirdSec = Math.floor(t) - 1;
    this.lastCricketSec = Math.floor(t) - 1;
    this.triggeredCues = {};
    this.stopAmbience();

    if (!this.ctx || !isPlaying) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, now, 0.05);
    this.update(t, scene);
  };

  // Piano-like voice (sine + triangle with fast attack, long decay)
  AudioEngine.prototype.playPiano = function (freq, duration, gainLevel, bright) {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;
    const g = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = bright ? 2200 : 1200;

    const osc1 = this.ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = freq;

    const osc2 = this.ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = freq * 2;
    const subGain = this.ctx.createGain();
    subGain.gain.value = bright ? 0.18 : 0.1;

    osc1.connect(filter);
    osc2.connect(subGain);
    subGain.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);
    if (this.reverbNode) g.connect(this.reverbNode);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainLevel || 0.22, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0008, now + (duration || 2.2));

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + (duration || 2.2) + 0.05);
    osc2.stop(now + (duration || 2.2) + 0.05);
  };

  // Warm string pad (two detuned saw oscillators through low-pass filter)
  AudioEngine.prototype.playPad = function (freqs, duration, gainLevel, cutoff) {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;
    const g = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff || 640;

    g.connect(this.musicBus);
    if (this.reverbNode) g.connect(this.reverbNode);
    filter.connect(g);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainLevel || 0.06, now + 0.65);
    g.gain.setValueAtTime(gainLevel || 0.06, now + Math.max(0.7, duration - 0.8));
    g.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    const self = this;
    freqs.forEach(function (f) {
      [-6, 6].forEach(function (detune) {
        const osc = self.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = f;
        osc.detune.value = detune;
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + duration + 0.05);
      });
    });
  };

  AudioEngine.prototype.playClockTick = function (strong) {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(strong ? 1150 : 920, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);
    g.gain.setValueAtTime(strong ? 0.18 : 0.065, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.06);
  };

  AudioEngine.prototype.playHeartbeat = function () {
    if (!this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    [0, 0.24].forEach(function (offset, idx) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(idx === 0 ? 64 : 52, now + offset);
      osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.18);
      g.gain.setValueAtTime(idx === 0 ? 0.32 : 0.22, now + offset);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(now + offset);
      osc.stop(now + offset + 0.22);
    }, this);
  };

  AudioEngine.prototype.playSchoolBell = function () {
    if (!this.ctx || !this.sfxBus) return;
    this.duckMusic(0.32, 1.4);
    const now = this.ctx.currentTime;
    for (let i = 0; i < 8; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 1480 + (i % 2) * 140;
      g.gain.setValueAtTime(0.11, now + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.14);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.15);
    }
  };

  AudioEngine.prototype.playWeddingBell = function () {
    if (!this.ctx || !this.sfxBus) return;
    this.duckMusic(0.45, 2.2);
    const now = this.ctx.currentTime;
    [587.33, 880, 1174.66].forEach(function (f, idx) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.14 / (idx + 1), now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 2.6);
      osc.connect(g);
      g.connect(this.sfxBus);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(now);
      osc.stop(now + 2.7);
    }, this);
  };

  AudioEngine.prototype.playSpiritShimmer = function () {
    if (!this.ctx || !this.sfxBus) return;
    this.duckMusic(0.42, 1.8);
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    const now = this.ctx.currentTime;
    notes.forEach(function (f, idx) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      const t0 = now + idx * 0.11;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.1, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + 1.4);
      osc.connect(g);
      g.connect(this.sfxBus);
      if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(t0);
      osc.stop(t0 + 1.45);
    }, this);
  };

  AudioEngine.prototype.playCrowdCheerSwell = function () {
    if (!this.ctx || !this.noiseBuffer || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 620;
    filter.Q.value = 1.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.1, now + 0.8);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 2.6);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxBus);
    src.start(now);
    src.stop(now + 2.7);
  };

  AudioEngine.prototype.playBirdChirp = function () {
    if (!this.ctx || !this.ambienceBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const base = 1800 + Math.random() * 900;
    osc.type = "sine";
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(base * 0.9, now + 0.16);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.04, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(this.ambienceBus);
    osc.start(now);
    osc.stop(now + 0.2);
  };

  AudioEngine.prototype.playFootstep = function (soft) {
    if (!this.ctx || !this.noiseBuffer || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = soft ? 220 : 340;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(soft ? 0.045 : 0.075, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxBus);
    src.start(now);
    src.stop(now + 0.1);
  };

  AudioEngine.prototype.playCricket = function () {
    if (!this.ctx || !this.ambienceBus) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 4150;
      const t0 = now + i * 0.055;
      g.gain.setValueAtTime(0.018, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.04);
      osc.connect(g);
      g.connect(this.ambienceBus);
      osc.start(t0);
      osc.stop(t0 + 0.045);
    }
  };

  AudioEngine.prototype.ensureAmbience = function (mode) {
    if (this.activeAmbienceMode === mode || !this.ctx || !this.noiseBuffer) return;
    this.stopAmbience();
    this.activeAmbienceMode = mode;
    if (!mode || mode === "none") return;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    if (mode === "river") {
      filter.type = "bandpass";
      filter.frequency.value = 480;
      filter.Q.value = 0.8;
      g.gain.value = 0.08;
    } else if (mode === "rain") {
      filter.type = "highpass";
      filter.frequency.value = 1400;
      g.gain.value = 0.085;
    } else if (mode === "wind") {
      filter.type = "lowpass";
      filter.frequency.value = 340;
      g.gain.value = 0.075;
    } else {
      return;
    }

    src.connect(filter);
    filter.connect(g);
    g.connect(this.ambienceBus);
    src.start(now);
    this.ambienceNodes.push(src, g);
  };

  AudioEngine.prototype.stopAmbience = function () {
    this.activeAmbienceMode = null;
    for (let i = 0; i < this.ambienceNodes.length; i++) {
      try {
        if (this.ambienceNodes[i].stop) this.ambienceNodes[i].stop();
        if (this.ambienceNodes[i].disconnect) this.ambienceNodes[i].disconnect();
      } catch (e) {}
    }
    this.ambienceNodes = [];
  };

  AudioEngine.prototype.isInDeathSilence = function (t, scene) {
    if (!scene) return false;
    const lt = t - scene.start;
    if (scene.id === "scene06" && lt >= 6.45 && lt < 7.0) return true;
    if (scene.id === "scene11" && ((lt >= 7.25 && lt < 7.75) || (lt >= 24.1 && lt < 24.6))) return true;
    if (scene.id === "scene14" && lt >= 3.35 && lt < 3.85) return true;
    return false;
  };

  AudioEngine.prototype.update = function (t, scene) {
    if (!this.ctx || !scene) return;
    const localT = t - scene.start;

    // Enforce real half-second total silence right after deaths
    const silent = this.isInDeathSilence(t, scene);
    if (silent !== this.inSilence) {
      this.inSilence = silent;
      const now = this.ctx.currentTime;
      const target = silent ? 0.0001 : (this.isMuted ? 0 : this.volume);
      this.masterGain.gain.setTargetAtTime(target, now, silent ? 0.02 : 0.06);
    }
    if (silent) return;

    // Continuous ambience selection
    if (scene.id === "scene01" || scene.id === "scene16") this.ensureAmbience("river");
    else if (scene.id === "scene11" && localT >= 22) this.ensureAmbience("rain");
    else if (scene.id === "scene15" || scene.id === "scene15b") this.ensureAmbience("rain");
    else if (scene.id === "scene07" && localT < 11.5) this.ensureAmbience("wind");
    else if (scene.id === "scene09" || scene.id === "scene12") this.ensureAmbience("wind");
    else this.ensureAmbience("none");

    const beat = Math.floor(t);
    if (beat > this.lastBeat) {
      this.lastBeat = beat;
      const idx = beat % THEME_MINOR.length;

      // Scene-tailored music orchestration (60 BPM)
      const isMajor = ["scene03", "scene05", "scene08", "scene10", "scene10b", "scene17"].indexOf(scene.id) >= 0
        || (scene.id === "scene02" && localT >= 2.8)
        || (scene.id === "scene04" && localT < 13.5)
        || (scene.id === "scene07" && localT >= 11.5);

      if (scene.id === "scene01" || scene.id === "scene16") {
        // Lonely repeating piano note / sparse minor motif
        if (beat % 2 === 0) {
          this.playPiano(THEME_MINOR[idx % 3], 2.8, 0.16, false);
        }
        if (beat % 6 === 0) {
          this.playPad([146.83, 220.0], 5.5, 0.04, 420);
        }
      } else if (scene.id === "scene13" && localT >= 8.5 && localT < 11.0) {
        // Single slow, heavy piano chord on realization
        if (!this.triggeredCues["s13_heavy"]) {
          this.triggeredCues["s13_heavy"] = true;
          this.playPiano(146.83, 4.0, 0.3, false);
          this.playPiano(220.0, 4.0, 0.24, false);
          this.playPiano(261.63, 4.0, 0.2, false);
        }
      } else if (scene.id === "scene17") {
        const k = scene.duration / 38.0;
        if (localT >= 35.0 * k) {
          if (!this.triggeredCues["s17_resolve"]) {
            this.triggeredCues["s17_resolve"] = true;
            // Final chord resolves in D major with high bell-like note (D6)
            this.playPad([146.83, 220.0, 293.66, 369.99], 4.5, 0.075, 920);
            this.playPiano(293.66, 4.5, 0.24, true);
            this.playPiano(369.99, 4.5, 0.2, true);
            this.playPiano(587.33, 4.5, 0.18, true);
            this.playPiano(1174.66, 4.8, 0.16, true);
          }
        } else if (beat % 2 === 0) {
          this.playPiano(THEME_MAJOR[idx], 2.5, 0.2, true);
          if (beat % 4 === 0) {
            this.playPad([146.83, 293.66, 369.99], 3.8, 0.055, 760);
          }
        }
      } else if (beat % 2 === 0) {
        const scale = isMajor ? THEME_MAJOR : THEME_MINOR;
        this.playPiano(scale[idx], 2.4, isMajor ? 0.19 : 0.16, isMajor);
        if (beat % 6 === 0) {
          const rootChord = isMajor ? [146.83, 220.0, 369.99] : [146.83, 220.0, 349.23];
          this.playPad(rootChord, 5.4, 0.048, isMajor ? 740 : 480);
        }
        // Subtle ominous low note hidden under end of Scene 9
        if (scene.id === "scene09" && localT > 19.5 && beat % 4 === 0) {
          this.playPiano(73.42, 3.0, 0.18, false);
        }
      }
    }

    // Clock ticking (stops completely in Scene 15 empty house!)
    const sec = Math.floor(t);
    if (scene.hasClock && sec > this.lastTickSec) {
      this.lastTickSec = sec;
      const inFearClock = scene.id === "scene07" && localT >= 6.5 && localT <= 10.5;
      if (!(scene.id === "scene06" && localT > 6.4)) {
        this.playClockTick(inFearClock);
      }
    }

    // Heartbeat in Scene 7 fear sequence
    if (scene.id === "scene07" && localT < 10.0 && sec > this.lastHeartbeatSec) {
      this.lastHeartbeatSec = sec;
      this.playHeartbeat();
    }

    // Morning birds
    if ((scene.id === "scene03" || (scene.id === "scene07" && localT >= 11.5) || (scene.id === "scene17" && localT >= 20)) && sec > this.lastBirdSec) {
      this.lastBirdSec = sec;
      if (sec % 2 === 0) this.playBirdChirp();
    }

    // Night crickets
    if ((scene.id === "scene01" || scene.id === "scene16") && sec > this.lastCricketSec) {
      this.lastCricketSec = sec;
      if (sec % 3 === 0) this.playCricket();
    }

    // Soft footsteps during key walking/running moments
    const halfStep = Math.floor(t * 2);
    if (halfStep !== this.lastFootstepHalf) {
      this.lastFootstepHalf = halfStep;
      if (
        (scene.id === "scene04" && localT < 10.5) ||
        (scene.id === "scene07" && localT >= 17.0 && localT <= 21.5) ||
        (scene.id === "scene09" && localT >= 0.6 && localT <= 3.6) ||
        (scene.id === "scene11" && localT >= 21.3 && localT <= 23.5) ||
        (scene.id === "scene17" && localT >= 9.2 * (scene.duration / 38.0) && localT <= 11.2 * (scene.duration / 38.0))
      ) {
        this.playFootstep(scene.id === "scene09");
      }
    }

    // Discrete one-shot scene SFX
    if (scene.id === "scene04" && localT >= 7.0 && !this.triggeredCues["s04_bell"]) {
      this.triggeredCues["s04_bell"] = true;
      this.playSchoolBell();
    }
    if (scene.id === "scene05" && localT >= 1.2 && !this.triggeredCues["s05_cheer"]) {
      this.triggeredCues["s05_cheer"] = true;
      this.playCrowdCheerSwell();
    }
    if (scene.id === "scene09" && localT >= 6.0 && !this.triggeredCues["s09_spirit"]) {
      this.triggeredCues["s09_spirit"] = true;
      this.playSpiritShimmer();
    }
    if (scene.id === "scene10" && localT >= 0.8 && !this.triggeredCues["s10_wed"]) {
      this.triggeredCues["s10_wed"] = true;
      this.playWeddingBell();
      this.playCrowdCheerSwell();
    }
    if (scene.id === "scene17") {
      const k = scene.duration / 38.0;
      if (localT >= 22.8 * k && !this.triggeredCues["s17_spirit"]) {
        this.triggeredCues["s17_spirit"] = true;
        this.playSpiritShimmer();
      }
    }
  };

  window.AudioEngine = new AudioEngine();
})();
