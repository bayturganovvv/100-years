(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 7: The fear, the night, the morning (1:32–1:54)
  window.Scenes.scene07 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    // Group A: Night bedroom (0..11.5s)
    const nightGroupSky = S.group({}, layers.sky);
    const nightGroupMid = S.group({}, layers.mid);
    const nightGroupGround = S.group({}, layers.ground);
    const nightGroupChars = S.group({}, layers.chars);

    P.createBedroom({ sky: nightGroupSky, mid: nightGroupMid, ground: nightGroupGround }, { mood: "night", showTree: false, bedX: 380, winX: 1220 });
    const clock = P.createWallClock(nightGroupMid, 920, 310, { scale: 0.9 });
    P.animateClock(tl, clock, 0, 11.2, 1.35);

    const jasurBed = C.createCharacter("jasur", {
      parent: nightGroupChars,
      stage: "teen",
      scarf: true,
      expression: "scared",
      pose: "lieInBed",
      x: 520,
      y: 675
    });

    // 3 Sequential picture-only thought bubbles (fear!)
    const tb1 = S.createThoughtBubble(layers.text, 820, 410, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#283246" }, inner);
      // Bobo's empty chair + walking stick
      S.el("path", { d: "M-32,45 L-32,-25 L24,-25 L24,45 M-32,10 L24,10", fill: "none", stroke: "#C58B52", "stroke-width": "7", "stroke-linecap": "round" }, inner);
      S.el("path", { d: "M42,-15 C42,-24 52,-24 52,-15 L52,48", fill: "none", stroke: "#6B4A2F", "stroke-width": "5", "stroke-linecap": "round" }, inner);
    }, { width: 210, height: 135, tailDir: "down-left" });

    const tb2 = S.createThoughtBubble(layers.text, 820, 410, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#131724" }, inner);
      // Dark void swallowing small family silhouettes
      S.el("circle", { cx: 0, cy: 10, r: 44, fill: "#05060C", stroke: "#5C6B7A", "stroke-width": "2" }, inner);
      [-34, -12, 12, 34].forEach(function (px, i) {
        S.el("circle", { cx: px, cy: -14 + (i % 2) * 8, r: 7, fill: "#8E9AAF", opacity: "0.7" }, inner);
        S.el("rect", { x: px - 6, y: -6 + (i % 2) * 8, width: 12, height: 20, rx: 4, fill: "#8E9AAF", opacity: "0.7" }, inner);
      });
    }, { width: 210, height: 135, tailDir: "down-left" });

    const tb3 = S.createThoughtBubble(layers.text, 820, 410, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#1C2438" }, inner);
      // Ticking large clock face
      S.el("circle", { cx: 0, cy: 0, r: 46, fill: "#FAF3E4", stroke: "#1B1426", "stroke-width": "3.5" }, inner);
      S.el("line", { x1: 0, y1: 0, x2: 0, y2: -32, stroke: "#8F1D1F", "stroke-width": "3.2", "stroke-linecap": "round" }, inner);
      S.el("line", { x1: 0, y1: 0, x2: 24, y2: 12, stroke: "#1B1426", "stroke-width": "3.6", "stroke-linecap": "round" }, inner);
    }, { width: 210, height: 135, tailDir: "down-left" });

    S.animateThoughtBubble(tl, tb1, 1.0, 2.5);
    S.animateThoughtBubble(tl, tb2, 4.0, 2.5);
    S.animateThoughtBubble(tl, tb3, 7.0, 2.5);

    // Turns over, cries silently, then sleeps (dots)
    C.animateExpression(tl, jasurBed, "crying", 7.8);
    tl.to(jasurBed.parts.body, { y: -20, duration: 0.9, ease: "sine.inOut" }, 8.5);
    C.animateExpression(tl, jasurBed, "peaceful", 9.8);
    C.addSleepDots(tl, nightGroupChars, 550, 560, 9.8, 1.6);

    // Group B: Morning Sun & Courtyard (11.5..22.0s)
    const daySky = S.group({ opacity: "0" }, layers.sky);
    const dayFar = S.group({ opacity: "0" }, layers.far);
    const dayMid = S.group({ opacity: "0" }, layers.mid);
    const dayGround = S.group({ opacity: "0" }, layers.ground);
    const dayChars = S.group({ opacity: "0" }, layers.chars);
    const dayFg = S.group({ opacity: "0" }, layers.fg);

    P.createCourtyard(
      { sky: daySky, far: dayFar, mid: dayMid, ground: dayGround, chars: dayChars, fg: dayFg },
      { season: "summer", timeOfDay: "morning", withBasin: true }
    );
    P.createAppleTree(dayMid, 1290, 825, "mature");

    const jasurMorning = C.createCharacter("jasur", {
      parent: dayChars,
      stage: "teen",
      scarf: true,
      expression: "neutral",
      x: 1020,
      y: 830
    });

    // Cut at 11.5s
    tl.set([nightGroupSky, nightGroupMid, nightGroupGround, nightGroupChars], { opacity: 0 }, 11.5);
    tl.set([daySky, dayFar, dayMid, dayGround, dayChars, dayFg], { opacity: 1 }, 11.5);

    // 11.8..13.8s: Washes face at basin
    tl.to(jasurMorning.parts.torso, { rotation: 20, duration: 0.5 }, 11.8);
    tl.to([jasurMorning.parts.armL, jasurMorning.parts.armR], { rotation: -65, duration: 0.4, yoyo: true, repeat: 3 }, 12.0);
    tl.to(jasurMorning.parts.torso, { rotation: 0, duration: 0.5 }, 13.8);

    // 14.0..16.5s: Walks to mirror, adjusts scarf firmly, smiles with resolve
    C.addWalkCycle(tl, jasurMorning, 14.0, 1.3, false);
    tl.to(jasurMorning.root, { x: 900, y: 780, duration: 1.3, ease: "sine.inOut" }, 14.0);
    tl.to(jasurMorning.parts.armR, { rotation: -95, duration: 0.45, yoyo: true, repeat: 1 }, 15.5);
    C.animateExpression(tl, jasurMorning, "happy", 16.3);

    // 17.0..22.0s: Walks bravely out the gate while camera rises over rooftops
    C.addWalkCycle(tl, jasurMorning, 17.0, 4.8, false);
    tl.to(jasurMorning.root, { x: 1620, y: 765, scale: 0.85, duration: 4.8, ease: "sine.inOut" }, 17.0);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 11.0, { scale: 1.15, x: 100 }, "sine.inOut");
    ctx.camera.move(tl, 11.5, 0.01, { scale: 1.15, x: -60, y: -30 }, "none");
    ctx.camera.move(tl, 17.0, 5.0, { scale: 0.96, x: -160, y: 120 }, "power2.inOut");

    return tl;
  };
})();
