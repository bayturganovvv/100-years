(function () {
  "use strict";

  const CFG = window.FilmConfig;
  const MAX_PARTICLES = 280;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function ParticleEngine() {
    this.canvas = null;
    this.ctx = null;
    this.grainCanvas = null;
    this.grainFrames = [];
    this.grainFrameIdx = 0;
    this.lastGrainSwitch = 0;
    this.particles = [];
    this.activeSceneId = null;
    this.lastTime = 0;
  }

  ParticleEngine.prototype.init = function (particleCanvas, grainCanvas) {
    this.canvas = particleCanvas;
    this.ctx = particleCanvas ? particleCanvas.getContext("2d") : null;
    this.grainCanvas = grainCanvas;
    this.buildGrainFrames();
  };

  ParticleEngine.prototype.buildGrainFrames = function () {
    if (!this.grainCanvas) return;
    this.grainFrames = [];
    for (let f = 0; f < 4; f++) {
      const off = document.createElement("canvas");
      off.width = 256;
      off.height = 256;
      const octx = off.getContext("2d");
      const img = octx.createImageData(256, 256);
      const data = img.data;
      const rand = mulberry32(101 + f * 7919);
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.floor(rand() * 255);
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      this.grainFrames.push(off);
    }
    this.drawGrain();
  };

  ParticleEngine.prototype.drawGrain = function () {
    if (!this.grainCanvas || !this.grainFrames.length) return;
    const gctx = this.grainCanvas.getContext("2d");
    const frame = this.grainFrames[this.grainFrameIdx % this.grainFrames.length];
    gctx.clearRect(0, 0, this.grainCanvas.width, this.grainCanvas.height);
    for (let x = 0; x < this.grainCanvas.width; x += 256) {
      for (let y = 0; y < this.grainCanvas.height; y += 256) {
        gctx.drawImage(frame, x, y);
      }
    }
  };

  ParticleEngine.prototype.getProfile = function (t, scene) {
    const mode = scene ? scene.particles : "dustGold";
    const localT = scene ? Math.max(0, t - scene.start) : 0;
    const ratio = scene && scene.duration ? localT / scene.duration : 0;

    if (mode === "seasonsCycle") {
      if (ratio < 0.28) return "petals";
      if (ratio < 0.54) return "dustGold";
      if (ratio < 0.82) return "leaves";
      return "snow";
    }
    if (mode === "seasonsFast") {
      const sub = (localT * 0.45) % 4;
      if (sub < 1) return "petals";
      if (sub < 2) return "leaves";
      if (sub < 3) return "snow";
      return "rain";
    }
    if (mode === "nightThenMorning") {
      return localT < 11.5 ? "starsOnly" : "dustGold";
    }
    if (mode === "dawnRelease") {
      const k = scene.duration / 38.0;
      if (localT < 21.0 * k) return "dustGold";
      return "dawnPetalsAndSparkles";
    }
    if (scene && scene.id === "scene15") {
      return localT < 4.8 ? "rainHeavy" : "dustDim";
    }
    if (scene && scene.id === "scene11") {
      return localT >= 22.0 ? "rain" : "dustDim";
    }
    return mode;
  };

  ParticleEngine.prototype.seedForProfile = function (scene, profile) {
    const seed = (scene ? scene.index + 1 : 1) * 4999 + profile.length * 131;
    const rand = mulberry32(seed);
    const list = [];

    let count = 90;
    if (profile === "rain" || profile === "rainHeavy") count = profile === "rainHeavy" ? 260 : 190;
    else if (profile === "snow") count = 160;
    else if (profile === "starsOnly") count = 75;
    else if (profile === "riverNight") count = 135;
    else if (profile === "petals" || profile === "petalsJoy") count = 110;
    else if (profile === "dawnPetalsAndSparkles") count = 160;
    else if (profile === "spiritSparkles") count = 140;
    else if (profile === "singleLeaf" || profile === "dustDim") count = 45;

    count = Math.min(MAX_PARTICLES, count);

    for (let i = 0; i < count; i++) {
      let kind = profile;
      if (profile === "riverNight") {
        kind = i < 85 ? "star" : "firefly";
      } else if (profile === "dawnPetalsAndSparkles") {
        kind = i < 75 ? "petal" : "sparkle";
      } else if (profile === "starsOnly") {
        kind = "star";
      } else if (profile === "petals" || profile === "petalsJoy") {
        kind = "petal";
      } else if (profile === "leaves") {
        kind = "leaf";
      } else if (profile === "snow") {
        kind = "snow";
      } else if (profile === "rain" || profile === "rainHeavy") {
        kind = "rain";
      } else if (profile === "spiritSparkles") {
        kind = "sparkle";
      } else if (profile === "mist") {
        kind = "mist";
      } else {
        kind = "dust";
      }

      list.push({
        kind: kind,
        x0: rand() * CFG.STAGE_WIDTH,
        y0: rand() * CFG.STAGE_HEIGHT,
        x: 0,
        y: 0,
        vx: (rand() - 0.5) * 45,
        vy: 30 + rand() * 75,
        size: 1.5 + rand() * 4.5,
        phase: rand() * Math.PI * 2,
        rot: rand() * Math.PI * 2,
        rotSpeed: (rand() - 0.5) * 2.2,
        colorPick: rand()
      });
    }
    return list;
  };

  ParticleEngine.prototype.resync = function (t, scene) {
    const profile = this.getProfile(t, scene);
    this.activeSceneId = (scene ? scene.id : "") + ":" + profile;
    this.particles = this.seedForProfile(scene, profile);
    this.lastTime = t;
    this.computeDeterministicPositions(t, scene);
    this.render();
  };

  ParticleEngine.prototype.computeDeterministicPositions = function (t, scene) {
    const localT = scene ? Math.max(0, t - scene.start) : t;
    const W = CFG.STAGE_WIDTH;
    const H = CFG.STAGE_HEIGHT;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.kind === "star") {
        p.x = p.x0;
        p.y = p.y0 * 0.56;
        p.alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(localT * 1.6 + p.phase));
      } else if (p.kind === "firefly") {
        p.x = (p.x0 + Math.sin(localT * 0.65 + p.phase) * 42 + localT * 12) % W;
        p.y = 580 + ((p.y0 * 0.42 + Math.cos(localT * 0.8 + p.phase) * 28) % 440);
        p.alpha = 0.25 + 0.75 * Math.max(0, Math.sin(localT * 1.4 + p.phase));
      } else if (p.kind === "dust") {
        p.x = (p.x0 + localT * (p.vx * 0.45) + W * 4) % W;
        p.y = (p.y0 - localT * 14 + H * 4) % H;
        p.alpha = 0.2 + 0.38 * (0.5 + 0.5 * Math.sin(localT + p.phase));
      } else if (p.kind === "petal") {
        p.x = (p.x0 + localT * (48 + Math.abs(p.vx)) + Math.sin(localT * 1.5 + p.phase) * 35) % W;
        p.y = (p.y0 + localT * (38 + p.vy * 0.45)) % H;
        p.rotNow = p.rot + localT * p.rotSpeed;
        p.alpha = 0.75;
      } else if (p.kind === "leaf") {
        p.x = (p.x0 + localT * 52 + Math.sin(localT * 1.9 + p.phase) * 48) % W;
        p.y = (p.y0 + localT * (45 + p.vy * 0.5)) % H;
        p.rotNow = p.rot + localT * p.rotSpeed;
        p.alpha = 0.86;
      } else if (p.kind === "snow") {
        p.x = (p.x0 + Math.sin(localT * 1.1 + p.phase) * 26 + localT * 14) % W;
        p.y = (p.y0 + localT * (48 + p.vy * 0.4)) % H;
        p.alpha = 0.65;
      } else if (p.kind === "rain") {
        const speed = 780 + p.vy * 4;
        p.x = (p.x0 - localT * 160 + W * 10) % W;
        p.y = (p.y0 + localT * speed) % H;
        p.alpha = 0.42;
      } else if (p.kind === "sparkle") {
        const swirlR = 60 + p.size * 50;
        const cx = (scene && scene.id === "scene09") ? 990 : 1260;
        const cy = (scene && scene.id === "scene09") ? 550 : 420;
        p.x = (cx + Math.cos(localT * 0.9 + p.phase) * swirlR * 2.2 + (p.x0 - W / 2) * 0.45 + W) % W;
        p.y = (cy + Math.sin(localT * 0.7 + p.phase) * swirlR - localT * 22 + H) % H;
        p.alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(localT * 3.1 + p.phase));
      } else if (p.kind === "mist") {
        p.x = (p.x0 + localT * 18 + W) % W;
        p.y = 620 + (p.y0 % 380);
        p.alpha = 0.08;
      }
    }
  };

  ParticleEngine.prototype.update = function (t, scene, isPlaying) {
    if (!this.ctx) return;
    const profile = this.getProfile(t, scene);
    const key = (scene ? scene.id : "") + ":" + profile;
    if (key !== this.activeSceneId || Math.abs(t - this.lastTime) > 0.6) {
      this.resync(t, scene);
      return;
    }

    this.lastTime = t;
    this.computeDeterministicPositions(t, scene);
    this.render();

    if (isPlaying && t - this.lastGrainSwitch > 0.085) {
      this.grainFrameIdx = (this.grainFrameIdx + 1) % 4;
      this.lastGrainSwitch = t;
      this.drawGrain();
    }
  };

  ParticleEngine.prototype.render = function () {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.alpha <= 0.01) continue;

      if (p.kind === "star") {
        ctx.fillStyle = "rgba(221, 230, 255, " + p.alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.48, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "firefly") {
        ctx.fillStyle = "rgba(255, 224, 130, " + (p.alpha * 0.35).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 246, 190, " + p.alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "dust") {
        ctx.fillStyle = "rgba(255, 230, 175, " + p.alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "petal") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotNow || 0);
        ctx.fillStyle = p.colorPick > 0.35 ? "rgba(246, 193, 209, 0.85)" : "rgba(255, 245, 248, 0.85)";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "leaf") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotNow || 0);
        ctx.fillStyle = p.colorPick > 0.5 ? "rgba(218, 126, 62, 0.88)" : "rgba(230, 176, 84, 0.88)";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.8, p.size * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "snow") {
        ctx.fillStyle = "rgba(242, 248, 255, " + p.alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "rain") {
        ctx.strokeStyle = "rgba(182, 206, 228, " + p.alpha.toFixed(2) + ")";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 7, p.y + 26);
        ctx.stroke();
      } else if (p.kind === "sparkle") {
        ctx.fillStyle = "rgba(255, 225, 138, " + p.alpha.toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === "mist") {
        const rad = p.size * 52;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        grad.addColorStop(0, "rgba(205, 218, 232, " + (p.alpha * 1.4).toFixed(2) + ")");
        grad.addColorStop(1, "rgba(205, 218, 232, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  window.Particles = new ParticleEngine();
})();
