(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 8: University and Madina (1:54–2:10)
  window.Scenes.scene08 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    P.createUniversityGarden(layers);

    // Year card: AFTER 4 YEARS / 4 yildan keyin
    const card = S.createTitleCard(layers.text, "AFTER 4 YEARS", "4 yildan keyin", {
      x: 960,
      y: 230,
      enSize: 64,
      uzSize: 23,
      backdrop: true
    });
    S.animateTitleCard(tl, card, 0.3, 3.0);

    // Jasur (youngAdult, red scarf) studying on bench with friends
    const jasur = C.createCharacter("jasur", {
      parent: layers.chars,
      stage: "youngAdult",
      scarf: true,
      expression: "happy",
      pose: "sit",
      x: 895,
      y: 840
    });
    const f1 = C.createCharacter("friend1", {
      parent: layers.chars,
      stage: "youngAdult",
      expression: "happy",
      pose: "sit",
      x: 1020,
      y: 840,
      flip: true
    });

    // Madina in green dress entering from right carrying books
    const madina = C.createCharacter("madina", {
      parent: layers.chars,
      stage: "youngAdult",
      outfit: "university",
      expression: "happy",
      x: 1580,
      y: 880,
      flip: true
    });

    // Stack of books
    const books = S.group({ transform: "translate(1545, 750)" }, layers.chars);
    S.el("rect", { x: -18, y: -18, width: 36, height: 10, rx: 2, fill: "#4E6A8F", stroke: "#1B1426", "stroke-width": "2" }, books);
    S.el("rect", { x: -16, y: -28, width: 34, height: 10, rx: 2, fill: "#C8302E", stroke: "#1B1426", "stroke-width": "2" }, books);
    S.el("rect", { x: -19, y: -8, width: 38, height: 10, rx: 2, fill: "#D1A64A", stroke: "#1B1426", "stroke-width": "2" }, books);

    // 2.0..4.5s: Madina walks along path, drops books at x=1160
    C.addWalkCycle(tl, madina, 2.0, 2.6, false);
    tl.to(madina.root, { x: 1170, duration: 2.6, ease: "sine.inOut" }, 2.0);
    tl.to(books, { x: 1135, duration: 2.6, ease: "sine.inOut" }, 2.0);

    // Books drop & scatter
    tl.to(books, { y: 865, rotation: 24, duration: 0.45, ease: "bounce.out" }, 4.65);
    C.animateExpression(tl, madina, "shocked", 4.65);

    // 5.2..7.8s: Jasur stands, picks up books, eyes meet -> blush!
    C.animatePose(tl, jasur, "stand", 5.1, 0.35);
    C.addWalkCycle(tl, jasur, 5.4, 1.4, false);
    tl.to(jasur.root, { x: 1075, y: 880, duration: 1.4, ease: "sine.inOut" }, 5.4);
    tl.to(jasur.parts.torso, { rotation: 22, duration: 0.45, yoyo: true, repeat: 1 }, 6.8);
    tl.to(books, { y: 745, rotation: 0, duration: 0.55 }, 7.0);
    C.animateExpression(tl, jasur, "blush", 7.3);
    C.animateExpression(tl, madina, "blush", 7.3);

    // Friend waves goodbye and steps out
    tl.to(f1.root, { opacity: 0, x: 1320, duration: 1.4 }, 7.2);

    // 8.5..15.5s: Quick montage walking together holding hands across seasons
    const autWash = S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "rgba(230, 165, 80, 0.22)", opacity: "0" }, layers.fg);
    tl.to(autWash, { opacity: 1, duration: 1.8, yoyo: true, repeat: 1 }, 9.2);

    C.addWalkCycle(tl, jasur, 8.6, 5.4, false);
    C.addWalkCycle(tl, madina, 8.6, 5.4, false);
    tl.set(books, { opacity: 0 }, 8.6);
    tl.to(madina.scaleWrap, { scaleX: madina.baseScale, duration: 0.25 }, 8.6);
    tl.to(jasur.root, { x: 1340, duration: 5.4, ease: "sine.inOut" }, 8.6);
    tl.to(madina.root, { x: 1415, duration: 5.4, ease: "sine.inOut" }, 8.6);
    tl.to(jasur.parts.armR, { rotation: -26, duration: 0.5 }, 8.7);
    tl.to(madina.parts.armL, { rotation: 26, duration: 0.5 }, 8.7);
    C.animateExpression(tl, jasur, "laughing", 10.5);
    C.animateExpression(tl, madina, "laughing", 10.5);

    // Thought bubble: wedding arch + two small children (picture-only)
    const tb = S.createThoughtBubble(layers.text, 1280, 480, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#FFF4DC" }, inner);
      // Flower wedding arch
      S.el("path", { d: "M-58,48 L-58,-12 A58,52 0 0 1 58,-12 L58,48", fill: "none", stroke: "#D1A64A", "stroke-width": "6" }, inner);
      [-52, -26, 0, 26, 52].forEach(function (fx, idx) {
        S.el("circle", { cx: fx, cy: -22 - (idx === 2 ? 22 : (idx === 1 || idx === 3 ? 14 : 0)), r: 7, fill: idx % 2 === 0 ? "#F6C1D1" : "#FFD97A" }, inner);
      });
      // Two small children silhouettes holding hands
      [-16, 16].forEach(function (cx, idx) {
        S.el("circle", { cx: cx, cy: 14, r: 9, fill: idx === 0 ? "#4E6A8F" : "#D8738E" }, inner);
        S.el("rect", { x: cx - 7, y: 24, width: 14, height: 22, rx: 5, fill: idx === 0 ? "#4E6A8F" : "#D8738E" }, inner);
      });
    }, { width: 220, height: 145, tailDir: "down-left" });
    S.animateThoughtBubble(tl, tb, 10.8, 4.3);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 15.0, { x: -140, scale: 1.08 }, "power2.inOut");
    return tl;
  };
})();
