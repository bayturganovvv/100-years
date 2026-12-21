(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 9: The Time Spirit and the wish (2:10–2:34)
  window.Scenes.scene09 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    // Dark small house interior (kitchen + doorway)
    S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "#101528" }, layers.sky);
    S.el("rect", { x: -200, y: 760, width: 2320, height: 420, fill: "#0B0E1B", stroke: "#1B1426", "stroke-width": "3" }, layers.ground);

    // Night window
    S.el("rect", { x: 1290, y: 190, width: 270, height: 290, rx: 8, fill: "#090E22", stroke: "#1B1426", "stroke-width": "4" }, layers.mid);
    S.el("circle", { cx: 1480, cy: 260, r: 34, fill: "#DDE6FF", opacity: "0.7" }, layers.mid);

    // Wedding suit hanging on a hook (left wall)
    const suit = S.group({ transform: "translate(360, 290)" }, layers.mid);
    S.el("circle", { cx: 0, cy: -12, r: 6, fill: "#D1A64A" }, suit);
    S.el("path", { d: "M-32,12 L0,-6 L32,12", fill: "none", stroke: "#8B5A32", "stroke-width": "5", "stroke-linecap": "round" }, suit);
    S.el("path", { d: "M-38,14 L-12,10 L0,38 L12,10 L38,14 L46,145 L-46,145 Z", fill: "#282E3D", stroke: "#1B1426", "stroke-width": "3" }, suit);
    S.el("polygon", { points: "-12,10 12,10 0,44", fill: "#FAF4E6" }, suit);

    // Wall clock ticking quietly
    const clock = P.createWallClock(layers.mid, 680, 270, { scale: 0.78 });
    P.animateClock(tl, clock, 0, 24, 1);

    // Kitchen wooden table, pitcher & glass
    const table = S.group({ transform: "translate(960, 670)" }, layers.ground);
    S.el("rect", { x: -165, y: 0, width: 330, height: 22, rx: 6, fill: "#7A4C2A", stroke: "#1B1426", "stroke-width": "3.2" }, table);
    S.el("rect", { x: -130, y: 22, width: 18, height: 110, fill: "#5C371D", stroke: "#1B1426", "stroke-width": "2.8" }, table);
    S.el("rect", { x: 112, y: 22, width: 18, height: 110, fill: "#5C371D", stroke: "#1B1426", "stroke-width": "2.8" }, table);
    // Pitcher
    const pitcherWrap = S.group({ transform: "translate(-70, -42)" }, table);
    const pitcher = S.group({}, pitcherWrap);
    if (window.gsap) window.gsap.set(pitcher, { svgOrigin: "0 0" });
    S.el("path", { d: "M-16,42 L-20,-10 Q0,-22 20,-10 L16,42 Z", fill: "#9FBAD1", stroke: "#1B1426", "stroke-width": "2.6" }, pitcher);
    // Glass
    S.el("path", { d: "M-14,-28 L14,-28 L10,0 L-10,0 Z", fill: "rgba(210, 232, 248, 0.45)", stroke: "#1B1426", "stroke-width": "2.2" }, table);
    const waterFill = S.el("rect", { x: -9, y: -2, width: 18, height: 0, fill: "#7EC2E6" }, table);

    // Jasur (youngAdult, red scarf) enters quietly
    const jasur = C.createCharacter("jasur", {
      parent: layers.chars,
      stage: "youngAdult",
      scarf: true,
      expression: "neutral",
      x: 490,
      y: 800
    });

    // Time Spirit (butterfly lantern) hidden until 6.0s
    const spirit = P.createTimeSpirit(layers.fg, 990, 560, { scale: 1.0 });
    gsap.set(spirit.root, { opacity: 0, scale: 0.1 });
    P.animateSpiritFlutter(tl, spirit, 6.0, 14.5);

    // 0.5..3.8s: Tiptoes to kitchen table
    C.addWalkCycle(tl, jasur, 0.5, 3.2, false);
    tl.to(jasur.root, { x: 785, duration: 3.2, ease: "sine.inOut" }, 0.5);

    // 3.9..5.8s: Pours water into glass
    tl.to(jasur.parts.armR, { rotation: -68, duration: 0.6 }, 3.9);
    tl.to(pitcher, { rotation: 36, y: -20, x: 35, duration: 0.7 }, 4.1);
    tl.to(waterFill, { attr: { y: -22, height: 20 }, duration: 1.1 }, 4.3);
    tl.to(pitcher, { rotation: 0, y: 0, x: 0, duration: 0.6 }, 5.5);
    tl.to(jasur.parts.armR, { rotation: 0, duration: 0.6 }, 5.5);

    // 6.0s: Time Spirit emerges in golden swirl!
    tl.to(spirit.root, { opacity: 1, scale: 1.05, duration: 1.1, ease: "back.out(1.6)" }, 6.0);
    C.animateExpression(tl, jasur, "shocked", 6.2);
    tl.to(jasur.root, { x: 745, duration: 0.5, ease: "power2.out" }, 6.3);
    C.animateExpression(tl, jasur, "neutral", 7.6);

    // 8.2..12.6s: Thought bubble 1 (Jasur): growing old & gravestone crossed/faded
    const tb1 = S.createThoughtBubble(layers.text, 690, 420, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#283244" }, inner);
      // Old couple + gravestone fading
      S.el("circle", { cx: -45, cy: -10, r: 12, fill: "#DDD9D0" }, inner);
      S.el("rect", { x: -55, y: 4, width: 20, height: 34, rx: 6, fill: "#5D6B7D" }, inner);
      S.el("circle", { cx: -15, cy: -8, r: 11, fill: "#DDD9D0" }, inner);
      S.el("rect", { x: -24, y: 6, width: 18, height: 32, rx: 6, fill: "#8E7A84" }, inner);
      // Gravestone on right with X slash
      S.el("path", { d: "M35,38 L35,-12 Q52,-28 68,-12 L68,38 Z", fill: "#6F584A", stroke: "#1B1426", "stroke-width": "2" }, inner);
      S.el("path", { d: "M28,-22 L76,34 M76,-22 L28,34", stroke: "#C8302E", "stroke-width": "5", "stroke-linecap": "round" }, inner);
    }, { width: 225, height: 145, tailDir: "down-left" });
    S.animateThoughtBubble(tl, tb1, 8.2, 4.1);

    // 12.8..17.4s: Thought bubble 2 (Time Spirit): endless sunrise while Jasur stands young forever
    const tb2 = S.createThoughtBubble(layers.text, 1140, 390, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#FFE4A8" }, inner);
      // Rising glowing sun + young silhouette
      S.el("circle", { cx: 30, cy: -12, r: 36, fill: "#FFD97A", filter: "url(#glow-gold)" }, inner);
      S.el("rect", { x: -120, y: 34, width: 240, height: 50, fill: "#7FB958" }, inner);
      S.el("circle", { cx: -32, cy: -6, r: 13, fill: "#1A1411" }, inner);
      S.el("rect", { x: -42, y: 8, width: 20, height: 32, rx: 5, fill: "#3A3F4F" }, inner);
      S.el("rect", { x: -42, y: 8, width: 20, height: 6, fill: "#C8302E" }, inner);
    }, { width: 225, height: 145, tailDir: "down-right" });
    S.animateThoughtBubble(tl, tb2, 12.8, 4.3);

    // 17.5s: Wonder + nod
    C.animateExpression(tl, jasur, "happy", 17.4);
    tl.to(jasur.parts.head, { rotation: 16, duration: 0.35, yoyo: true, repeat: 1 }, 17.8);

    // 18.8..20.4s: Time Spirit flies into Jasur's chest & dissolves in warm flash
    tl.to(spirit.root, { x: 750, y: 655, scale: 0.25, opacity: 0, duration: 1.3, ease: "power2.in" }, 18.8);
    const chestFlash = S.el("circle", { cx: 750, cy: 655, r: 75, fill: "url(#grad-spirit-halo)", opacity: "0" }, layers.fg);
    tl.to(chestFlash, { opacity: 0.9, scale: 1.6, duration: 0.45 }, 19.9);
    tl.to(chestFlash, { opacity: 0, duration: 0.85 }, 20.35);

    // 20.6..24.0s: Looks at hands, laughs silently, returns toward bed while ominous vignette creeps
    C.animateExpression(tl, jasur, "laughing", 20.6);
    tl.to([jasur.parts.armL, jasur.parts.armR], { rotation: -45, duration: 0.55, yoyo: true, repeat: 1 }, 20.7);
    C.addWalkCycle(tl, jasur, 21.8, 2.0, false);
    tl.to(jasur.scaleWrap, { scaleX: -jasur.baseScale, duration: 0.2 }, 21.7);
    tl.to(jasur.root, { x: 520, duration: 2.0, ease: "sine.inOut" }, 21.8);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 5.5, 11.0, { scale: 1.18, x: 40, y: -25 }, "power2.inOut");
    ctx.camera.move(tl, 19.5, 4.5, { scale: 0.96, x: 0, y: 0 }, "power2.inOut");
    ctx.camera.grade(tl, 20.5, 3.5, "radial-gradient(ellipse at 50% 50%, rgba(11,16,38,0.12) 0%, rgba(5,6,12,0.75) 100%)");

    return tl;
  };
})();
