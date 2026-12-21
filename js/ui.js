(function () {
  "use strict";

  const CFG = window.FilmConfig;

  function initUI() {
    const guardEl = document.getElementById("desktop-guard");
    const loadingEl = document.getElementById("loading-screen");
    const landingEl = document.getElementById("landing-screen");
    const playerEl = document.getElementById("player-shell");
    const endEl = document.getElementById("end-screen");
    const stageEl = document.getElementById("stage");
    const hudEl = document.getElementById("controls-hud");

    const playHeroBtn = document.getElementById("play-film-btn");
    const backHomeBtn = document.getElementById("back-home-btn");
    const btnPlayPause = document.getElementById("btn-play-pause");
    const iconPlay = document.getElementById("icon-play");
    const iconPause = document.getElementById("icon-pause");
    const btnRestart = document.getElementById("btn-restart");
    const btnMute = document.getElementById("btn-mute");
    const iconSoundOn = document.getElementById("icon-sound-on");
    const iconSoundOff = document.getElementById("icon-sound-off");
    const btnFullscreen = document.getElementById("btn-fullscreen");
    const iconFsEnter = document.getElementById("icon-fs-enter");
    const iconFsExit = document.getElementById("icon-fs-exit");

    const seekSlider = document.getElementById("seek-slider");
    const volumeSlider = document.getElementById("volume-slider");
    const chapterTicks = document.getElementById("chapter-ticks");
    const scrubberWrap = document.getElementById("scrubber-wrap");
    const scrubberTooltip = document.getElementById("scrubber-tooltip");

    const timeCurrentEl = document.getElementById("time-current");
    const timeTotalEl = document.getElementById("time-total");
    const sceneLabelEl = document.getElementById("scene-label");
    const srAnnouncer = document.getElementById("sr-announcer");

    const btnRewatch = document.getElementById("btn-rewatch");
    const btnShare = document.getElementById("btn-share");
    const shareFeedback = document.getElementById("share-feedback");

    const authorNameEl = document.getElementById("author-name");
    const endAuthorEl = document.getElementById("end-author");
    const cutMainLink = document.getElementById("cut-main-link");
    const cutExtLink = document.getElementById("cut-extended-link");
    const landingRuntime = document.getElementById("landing-runtime");

    if (authorNameEl) authorNameEl.textContent = CFG.AUTHOR_NAME;
    if (endAuthorEl) endAuthorEl.textContent = CFG.AUTHOR_NAME;

    // Update cut links & labels
    if (cutMainLink && cutExtLink) {
      cutMainLink.classList.toggle("is-active", !CFG.IS_EXTENDED);
      cutExtLink.classList.toggle("is-active", CFG.IS_EXTENDED);
    }
    if (landingRuntime) {
      landingRuntime.textContent = CFG.formatTime(CFG.TOTAL_DURATION) + " · " + CFG.SCENES.length + " scenes";
    }

    // Configure slider range & total time
    seekSlider.max = String(CFG.TOTAL_DURATION);
    seekSlider.style.setProperty("--attr-min", "0");
    seekSlider.style.setProperty("--attr-max", String(CFG.TOTAL_DURATION));
    seekSlider.style.setProperty("--control-value", "0");
    timeTotalEl.textContent = CFG.formatTime(CFG.TOTAL_DURATION);

    volumeSlider.style.setProperty("--attr-min", "0");
    volumeSlider.style.setProperty("--attr-max", "1");
    volumeSlider.style.setProperty("--control-value", volumeSlider.value);

    // Build chapter tick markers along scrubber
    chapterTicks.innerHTML = "";
    CFG.SCENES.forEach(function (scene, idx) {
      if (idx === 0) return;
      const tick = document.createElement("span");
      tick.className = "chapter-tick";
      tick.style.left = ((scene.start / CFG.TOTAL_DURATION) * 100).toFixed(4) + "%";
      chapterTicks.appendChild(tick);
    });

    // ===========================
    // Desktop-only Guard & Stage Scaling
    // ===========================
    let isGuardBlocked = false;

    function checkDesktopGuard() {
      const narrow = window.innerWidth < 1024;
      const touchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches && !window.matchMedia("(pointer: fine)").matches;
      const blocked = narrow || touchOnly;

      if (blocked !== isGuardBlocked) {
        isGuardBlocked = blocked;
        if (blocked) {
          guardEl.hidden = false;
          landingEl.setAttribute("inert", "");
          playerEl.setAttribute("inert", "");
          if (window.FilmEngine && window.FilmEngine.isPlaying) {
            window.FilmEngine.pause();
          }
        } else {
          guardEl.hidden = true;
          if (playerEl.hidden) {
            landingEl.removeAttribute("inert");
          } else {
            playerEl.removeAttribute("inert");
          }
        }
      }
    }

    function scaleStage() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = Math.min(vw / CFG.STAGE_WIDTH, vh / CFG.STAGE_HEIGHT);
      stageEl.style.transform = "scale(" + scale.toFixed(5) + ")";
    }

    function handleResize() {
      checkDesktopGuard();
      scaleStage();
    }

    window.addEventListener("resize", handleResize);
    handleResize();

    // ===========================
    // Landing Background Particle Canvas
    // ===========================
    const landingCanvas = document.getElementById("landing-canvas");
    let landingRaf = null;
    const landingStars = [];
    for (let i = 0; i < 85; i++) {
      landingStars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.00018,
        vy: -0.00012 - Math.random() * 0.0003,
        phase: Math.random() * Math.PI * 2,
        gold: i % 3 === 0
      });
    }

    function renderLandingBg(now) {
      if (!landingCanvas || !playerEl.hidden) {
        landingRaf = null;
        return;
      }
      const w = landingCanvas.width = window.innerWidth;
      const h = landingCanvas.height = window.innerHeight;
      const ctx = landingCanvas.getContext("2d");
      ctx.clearRect(0, 0, w, h);

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const t = (now || 0) * 0.001;

      for (let i = 0; i < landingStars.length; i++) {
        const s = landingStars[i];
        if (!reduceMotion) {
          s.x = (s.x + s.vx + 1) % 1;
          s.y = (s.y + s.vy + 1) % 1;
        }
        const px = s.x * w;
        const py = s.y * h;
        const pulse = reduceMotion ? 0.55 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.gold
          ? "rgba(255, 217, 122, " + pulse.toFixed(3) + ")"
          : "rgba(221, 230, 255, " + (pulse * 0.7).toFixed(3) + ")";
        ctx.fill();
      }

      if (!reduceMotion) {
        landingRaf = window.requestAnimationFrame(renderLandingBg);
      }
    }

    // ===========================
    // Initialize Engine & Particles
    // ===========================
    if (window.Particles) {
      window.Particles.init(
        document.getElementById("particle-canvas"),
        document.getElementById("grain-canvas")
      );
    }

    window.FilmEngine.init();

    // ===========================
    // Controls Auto-Hide after 3s Inactivity
    // ===========================
    let idleTimer = null;
    function resetIdleTimer() {
      playerEl.classList.remove("is-idle");
      if (idleTimer) window.clearTimeout(idleTimer);
      if (window.FilmEngine.isPlaying && endEl.hidden) {
        idleTimer = window.setTimeout(function () {
          playerEl.classList.add("is-idle");
        }, 3000);
      }
    }

    playerEl.addEventListener("mousemove", resetIdleTimer);
    playerEl.addEventListener("mousedown", resetIdleTimer);
    hudEl.addEventListener("focusin", resetIdleTimer);

    // ===========================
    // Theater Enter / Exit Flows
    // ===========================
    function enterTheaterAndPlay() {
      if (isGuardBlocked) return;
      if (window.AudioEngine) {
        window.AudioEngine.init();
      }
      landingEl.hidden = true;
      landingEl.setAttribute("inert", "");
      playerEl.hidden = false;
      playerEl.removeAttribute("inert");
      endEl.hidden = true;
      endEl.setAttribute("inert", "");

      scaleStage();
      window.FilmEngine.seek(0);
      window.FilmEngine.play();
      resetIdleTimer();
      btnPlayPause.focus();
    }

    function returnToLanding() {
      window.FilmEngine.pause();
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(function () {});
      }
      playerEl.hidden = true;
      playerEl.setAttribute("inert", "");
      endEl.hidden = true;
      endEl.setAttribute("inert", "");
      landingEl.hidden = false;
      landingEl.removeAttribute("inert");
      renderLandingBg(performance.now());
      playHeroBtn.focus();
    }

    playHeroBtn.addEventListener("click", enterTheaterAndPlay);
    backHomeBtn.addEventListener("click", returnToLanding);

    // ===========================
    // Playback, Seek, Mute, Fullscreen
    // ===========================
    function syncPlayPauseUI(isPlaying) {
      iconPlay.hidden = isPlaying;
      iconPause.hidden = !isPlaying;
      btnPlayPause.setAttribute("aria-label", isPlaying ? "Pause film (Space)" : "Play film (Space)");
      resetIdleTimer();
    }

    function syncMuteUI(isMuted) {
      iconSoundOn.hidden = isMuted;
      iconSoundOff.hidden = !isMuted;
      btnMute.setAttribute("aria-label", isMuted ? "Unmute audio (M)" : "Mute audio (M)");
    }

    btnPlayPause.addEventListener("click", function () {
      if (!endEl.hidden) {
        endEl.hidden = true;
        endEl.setAttribute("inert", "");
        window.FilmEngine.restart();
      } else {
        window.FilmEngine.togglePlay();
      }
    });

    btnRestart.addEventListener("click", function () {
      endEl.hidden = true;
      endEl.setAttribute("inert", "");
      window.FilmEngine.restart();
    });

    btnMute.addEventListener("click", function () {
      if (!window.AudioEngine) return;
      const muted = window.AudioEngine.toggleMute();
      syncMuteUI(muted);
    });

    volumeSlider.addEventListener("input", function () {
      const val = parseFloat(volumeSlider.value);
      volumeSlider.style.setProperty("--control-value", String(val));
      volumeSlider.setAttribute("aria-valuetext", Math.round(val * 100) + "%");
      if (window.AudioEngine) {
        window.AudioEngine.setVolume(val);
        syncMuteUI(window.AudioEngine.isMuted);
      }
    });

    // Scrubber seek + preview tooltip
    let wasPlayingBeforeScrub = false;
    let isScrubbing = false;

    seekSlider.addEventListener("pointerdown", function () {
      isScrubbing = true;
      wasPlayingBeforeScrub = window.FilmEngine.isPlaying;
      if (wasPlayingBeforeScrub) {
        window.FilmEngine.pause();
      }
    });

    seekSlider.addEventListener("input", function () {
      const val = parseFloat(seekSlider.value);
      seekSlider.style.setProperty("--control-value", String(val));
      if (!endEl.hidden) {
        endEl.hidden = true;
        endEl.setAttribute("inert", "");
      }
      window.FilmEngine.seek(val);
      resetIdleTimer();
    });

    seekSlider.addEventListener("pointerup", function () {
      if (!isScrubbing) return;
      isScrubbing = false;
      if (wasPlayingBeforeScrub) {
        window.FilmEngine.play();
      }
    });

    scrubberWrap.addEventListener("mousemove", function (e) {
      const rect = seekSlider.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const previewTime = ratio * CFG.TOTAL_DURATION;
      const scene = CFG.getSceneAtTime(previewTime);
      scrubberTooltip.textContent = CFG.formatTime(previewTime) + " · " + scene.title;
      scrubberTooltip.style.left = (ratio * 100).toFixed(2) + "%";
      scrubberTooltip.classList.add("is-visible");
    });

    scrubberWrap.addEventListener("mouseleave", function () {
      scrubberTooltip.classList.remove("is-visible");
    });

    // Fullscreen
    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        playerEl.requestFullscreen().catch(function () {});
      } else {
        document.exitFullscreen().catch(function () {});
      }
    }

    btnFullscreen.addEventListener("click", toggleFullscreen);

    document.addEventListener("fullscreenchange", function () {
      const active = Boolean(document.fullscreenElement);
      iconFsEnter.hidden = active;
      iconFsExit.hidden = !active;
      btnFullscreen.setAttribute("aria-label", active ? "Exit fullscreen (F)" : "Enter fullscreen (F)");
      scaleStage();
    });

    // Engine event hooks
    window.FilmEngine.on("timeupdate", function (ev) {
      timeCurrentEl.textContent = CFG.formatTime(ev.time);
      if (!isScrubbing) {
        seekSlider.value = String(ev.time);
        seekSlider.style.setProperty("--control-value", String(ev.time));
      }
      seekSlider.setAttribute(
        "aria-valuetext",
        CFG.formatTime(ev.time) + " of " + CFG.formatTime(ev.duration) + " — Scene " + ev.scene.num + ": " + ev.scene.title
      );
    });

    window.FilmEngine.on("scenechange", function (scene) {
      const label = "Scene " + scene.num + " · " + scene.title;
      sceneLabelEl.textContent = label;
      if (srAnnouncer) {
        srAnnouncer.textContent = label;
      }
    });

    window.FilmEngine.on("statechange", function (st) {
      syncPlayPauseUI(st.isPlaying);
    });

    window.FilmEngine.on("ended", function () {
      playerEl.classList.remove("is-idle");
      endEl.hidden = false;
      endEl.removeAttribute("inert");
      btnRewatch.focus();
    });

    // End screen actions
    btnRewatch.addEventListener("click", function () {
      endEl.hidden = true;
      endEl.setAttribute("inert", "");
      shareFeedback.textContent = "";
      window.FilmEngine.restart();
      btnPlayPause.focus();
    });

    btnShare.addEventListener("click", function () {
      const url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          shareFeedback.textContent = "Havola nusxalandi / Link copied to clipboard";
        }).catch(function () {
          shareFeedback.textContent = url;
        });
      } else {
        shareFeedback.textContent = url;
      }
    });

    // Keyboard shortcuts inside Theater Mode
    document.addEventListener("keydown", function (e) {
      if (isGuardBlocked || playerEl.hidden) return;
      if (e.target && e.target.tagName === "INPUT" && e.target.type === "range" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        // Let native range slider handle fine scrubbing when focused
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        btnPlayPause.click();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        btnRestart.click();
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        btnMute.click();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (!endEl.hidden) {
          endEl.hidden = true;
          endEl.setAttribute("inert", "");
        }
        window.FilmEngine.seek(window.FilmEngine.getTime() - 5);
        resetIdleTimer();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        window.FilmEngine.seek(window.FilmEngine.getTime() + 5);
        resetIdleTimer();
      }
    });

    // Start landing particles & dismiss loading screen cleanly
    renderLandingBg(performance.now());
    const finishLoading = function () {
      window.setTimeout(function () {
        loadingEl.classList.add("is-done");
        window.setTimeout(function () {
          loadingEl.hidden = true;
        }, 420);
      }, 120);
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise(function (resolve) { window.setTimeout(resolve, 450); })
      ]).then(finishLoading);
    } else {
      finishLoading();
    }
  }

  document.addEventListener("DOMContentLoaded", initUI);
})();
