(function () {
  "use strict";

  const CFG = window.FilmConfig;

  function FilmEngine() {
    this.masterTl = null;
    this.sceneGroups = [];
    this.cameraRig = {
      x: 0,
      y: 0,
      scale: 1,
      rotation: 0,
      breathX: 0,
      breathY: 0
    };
    this.isPlaying = false;
    this.isEnded = false;
    this.currentSceneIndex = -1;
    this.rafId = null;
    this.lastFrameTime = 0;
    this.listeners = {
      timeupdate: [],
      scenechange: [],
      statechange: [],
      ended: []
    };
    this.blinkTimer = 0;
    this.nextBlinkAt = 3.2;
  }

  FilmEngine.prototype.on = function (event, cb) {
    if (this.listeners[event]) {
      this.listeners[event].push(cb);
    }
  };

  FilmEngine.prototype.emit = function (event, payload) {
    const list = this.listeners[event] || [];
    for (let i = 0; i < list.length; i++) {
      list[i](payload);
    }
  };

  FilmEngine.prototype.init = function () {
    const svg = document.getElementById("film-svg");
    if (!svg || !window.gsap) return;

    if (window.SVGUtils && typeof window.SVGUtils.initGlobalDefs === "function") {
      window.SVGUtils.initGlobalDefs(document.getElementById("global-defs"));
    }

    this.layers = {
      sky: document.getElementById("layer-sky"),
      far: document.getElementById("layer-far"),
      mid: document.getElementById("layer-mid"),
      ground: document.getElementById("layer-ground"),
      chars: document.getElementById("layer-chars"),
      fg: document.getElementById("layer-fg"),
      text: document.getElementById("layer-text")
    };
    this.cameraGroup = document.getElementById("camera-group");
    this.lightOverlay = document.getElementById("light-overlay");

    // Clear existing scene nodes if re-initialized
    Object.keys(this.layers).forEach((k) => {
      this.layers[k].innerHTML = "";
    });

    this.buildMasterTimeline();
  };

  FilmEngine.prototype.buildMasterTimeline = function () {
    const gsap = window.gsap;
    const self = this;

    if (this.masterTl) {
      this.masterTl.kill();
    }

    this.masterTl = gsap.timeline({
      paused: true,
      smoothChildTiming: true
    });

    this.sceneGroups = [];
    const ns = "http://www.w3.org/2000/svg";

    CFG.SCENES.forEach(function (sceneDef, idx) {
      // Create per-scene groups inside each depth layer so parallax stays exact
      const containers = {};
      Object.keys(self.layers).forEach(function (layerName) {
        const g = document.createElementNS(ns, "g");
        g.setAttribute("id", sceneDef.id + "-" + layerName);
        g.setAttribute("data-scene", sceneDef.id);
        g.style.display = idx === 0 ? "inline" : "none";
        g.style.opacity = idx === 0 ? "1" : "0";
        self.layers[layerName].appendChild(g);
        containers[layerName] = g;
      });

      self.sceneGroups.push(containers);

      // Build scene timeline if module exists
      const sceneFn = window.Scenes && window.Scenes[sceneDef.id];
      const ctx = {
        scene: sceneDef,
        layers: containers,
        camera: self.createCameraHelper(sceneDef),
        duration: sceneDef.duration,
        isExtended: CFG.IS_EXTENDED
      };

      let sceneTl;
      if (typeof sceneFn === "function") {
        sceneTl = sceneFn(ctx);
      } else {
        sceneTl = gsap.timeline();
        sceneTl.to({}, { duration: sceneDef.duration });
      }

      // Ensure exact scene duration on master timeline
      if (sceneTl.totalDuration() < sceneDef.duration) {
        sceneTl.to({}, { duration: sceneDef.duration - sceneTl.totalDuration() });
      } else if (sceneTl.totalDuration() > sceneDef.duration + 0.01) {
        sceneTl.duration(sceneDef.duration);
      }

      // Ensure every scene begins with clean default camera & light grade when seeking arbitrarily
      self.masterTl.set(self.cameraRig, { x: 0, y: 0, scale: 1, rotation: 0 }, sceneDef.start);
      if (self.lightOverlay) {
        self.masterTl.set(self.lightOverlay, {
          background: "radial-gradient(ellipse at 50% 50%, transparent 56%, rgba(5, 6, 12, 0.45) 100%)"
        }, sceneDef.start);
      }

      // Add scene timeline at absolute start position
      self.masterTl.add(sceneTl, sceneDef.start);
    });

    // Ensure master timeline spans full exact duration
    this.masterTl.to({}, { duration: 0.001 }, CFG.TOTAL_DURATION - 0.001);
    this.masterTl.time(0);
    this.syncVisibilityAt(0);
  };

  FilmEngine.prototype.createCameraHelper = function (sceneDef) {
    const self = this;
    const gsap = window.gsap;

    return {
      // Animate virtual camera pan/zoom/rotation onto a scene timeline
      move: function (tl, at, dur, props, ease) {
        const target = Object.assign({}, props);
        if (!target.ease) target.ease = ease || "power2.inOut";
        target.duration = dur;
        tl.to(self.cameraRig, target, at);
      },
      reset: function (tl, at) {
        tl.set(self.cameraRig, { x: 0, y: 0, scale: 1, rotation: 0 }, at || 0);
      },
      grade: function (tl, at, dur, cssGradient) {
        if (!self.lightOverlay) return;
        tl.to(self.lightOverlay, {
          background: cssGradient,
          duration: dur,
          ease: "sine.inOut"
        }, at);
      }
    };
  };

  FilmEngine.prototype.applyCameraTransform = function (t) {
    // Subtle ±3px slow breathing drift on every frame
    const bx = Math.sin(t * 0.55) * 2.6;
    const by = Math.cos(t * 0.42) * 2.4;
    const rig = this.cameraRig;

    // Layer parallax: sky 0, far 0.2, mid 0.5, ground/chars 1.0, fg 1.3
    const cx = rig.x + bx;
    const cy = rig.y + by;
    const s = rig.scale || 1;
    const r = rig.rotation || 0;

    if (this.cameraGroup) {
      this.cameraGroup.setAttribute(
        "transform",
        "translate(960, 540) rotate(" + r.toFixed(3) + ") scale(" + s.toFixed(4) + ") translate(" + (-960 + cx).toFixed(2) + ", " + (-540 + cy).toFixed(2) + ")"
      );
    }

    // Parallax offset on far/mid/fg layers relative to world (ground = 1.0)
    if (this.layers.sky) {
      this.layers.sky.setAttribute("transform", "translate(" + (-cx * 0.92).toFixed(2) + "," + (-cy * 0.92).toFixed(2) + ")");
    }
    if (this.layers.far) {
      this.layers.far.setAttribute("transform", "translate(" + (-cx * 0.78).toFixed(2) + "," + (-cy * 0.78).toFixed(2) + ")");
    }
    if (this.layers.mid) {
      this.layers.mid.setAttribute("transform", "translate(" + (-cx * 0.48).toFixed(2) + "," + (-cy * 0.48).toFixed(2) + ")");
    }
    if (this.layers.fg) {
      this.layers.fg.setAttribute("transform", "translate(" + (cx * 0.3).toFixed(2) + "," + (cy * 0.25).toFixed(2) + ")");
    }
  };

  FilmEngine.prototype.syncVisibilityAt = function (t) {
    const activeScene = CFG.getSceneAtTime(t);
    const activeIdx = activeScene.index;

    for (let i = 0; i < this.sceneGroups.length; i++) {
      const show = i === activeIdx;
      const groups = this.sceneGroups[i];
      Object.keys(groups).forEach(function (k) {
        const g = groups[k];
        if (show) {
          g.style.display = "inline";
          g.style.opacity = "1";
        } else {
          g.style.display = "none";
          g.style.opacity = "0";
        }
      });
    }

    if (activeIdx !== this.currentSceneIndex) {
      this.currentSceneIndex = activeIdx;
      this.emit("scenechange", activeScene);
    }

    return activeScene;
  };

  FilmEngine.prototype.updateBlink = function (t) {
    // Deterministic blink pulse every ~3.8 seconds for natural life
    const cycle = t % 3.8;
    const isBlinking = cycle > 3.64 && cycle < 3.78;
    const scaleY = isBlinking ? 0.12 : 1;
    const activeGroup = this.sceneGroups[this.currentSceneIndex];
    if (!activeGroup || !activeGroup.chars) return;
    const blinks = activeGroup.chars.querySelectorAll(".eye-blink");
    for (let i = 0; i < blinks.length; i++) {
      blinks[i].style.transform = isBlinking ? "scaleY(0.12)" : "";
    }
  };

  FilmEngine.prototype.renderFrame = function (t, forceParticleResync) {
    if (!this.masterTl) return;
    const clamped = Math.max(0, Math.min(t, CFG.TOTAL_DURATION));

    this.masterTl.time(clamped, false);
    const scene = this.syncVisibilityAt(clamped);
    this.applyCameraTransform(clamped);
    this.updateBlink(clamped);

    if (window.Particles) {
      if (forceParticleResync) {
        window.Particles.resync(clamped, scene);
      } else {
        window.Particles.update(clamped, scene, this.isPlaying);
      }
    }

    if (window.AudioEngine && this.isPlaying) {
      window.AudioEngine.update(clamped, scene);
    }

    this.emit("timeupdate", {
      time: clamped,
      duration: CFG.TOTAL_DURATION,
      scene: scene
    });
  };

  FilmEngine.prototype.tick = function (now) {
    if (!this.isPlaying) return;

    if (!this.lastFrameTime) {
      this.lastFrameTime = now;
    }
    const dt = Math.min(0.1, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;

    const current = this.masterTl ? this.masterTl.time() : 0;
    const nextTime = current + dt;

    if (nextTime >= CFG.TOTAL_DURATION) {
      this.renderFrame(CFG.TOTAL_DURATION, false);
      this.pause();
      this.isEnded = true;
      this.emit("ended", {});
      return;
    }

    this.renderFrame(nextTime, false);
    this.rafId = window.requestAnimationFrame(this.tick.bind(this));
  };

  FilmEngine.prototype.play = function () {
    if (this.isEnded) {
      this.seek(0);
      this.isEnded = false;
    }
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.lastFrameTime = performance.now();

    if (window.AudioEngine) {
      window.AudioEngine.resume();
      const t = this.masterTl ? this.masterTl.time() : 0;
      window.AudioEngine.syncToTime(t, CFG.getSceneAtTime(t), true);
    }

    this.emit("statechange", { isPlaying: true });
    this.rafId = window.requestAnimationFrame(this.tick.bind(this));
  };

  FilmEngine.prototype.pause = function () {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (window.AudioEngine) {
      window.AudioEngine.pause();
    }
    this.emit("statechange", { isPlaying: false });
  };

  FilmEngine.prototype.togglePlay = function () {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  };

  FilmEngine.prototype.seek = function (timeSec) {
    const clamped = Math.max(0, Math.min(timeSec, CFG.TOTAL_DURATION));
    this.isEnded = clamped >= CFG.TOTAL_DURATION;
    this.lastFrameTime = performance.now();
    this.renderFrame(clamped, true);

    if (window.AudioEngine) {
      window.AudioEngine.syncToTime(clamped, CFG.getSceneAtTime(clamped), this.isPlaying);
    }
  };

  FilmEngine.prototype.restart = function () {
    this.isEnded = false;
    this.seek(0);
    this.play();
  };

  FilmEngine.prototype.getTime = function () {
    return this.masterTl ? this.masterTl.time() : 0;
  };

  window.FilmEngine = new FilmEngine();
})();
