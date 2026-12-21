(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 13: AFTER 25 YEARS, the realization (3:34–3:48)
  window.Scenes.scene13 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    P.createCourtyard(layers, { season: "autumn", timeOfDay: "day", withBasin: true });
    P.createAppleTree(layers.mid, 1340, 795, "autumn");
    const clock = P.createWallClock(layers.mid, 520, 445, { scale: 0.65 });
    P.animateClock(tl, clock, 0, 14, 1);

    // Year card: AFTER 25 YEARS / 25 yildan keyin
    const card = S.createTitleCard(layers.text, "AFTER 25 YEARS", "25 yildan keyin", {
      x: 960,
      y: 210,
      enSize: 64,
      uzSize: 23,
      backdrop: true
    });
    S.animateTitleCard(tl, card, 0.2, 2.8);

    // Adult Ali & Zuhra with grandchildren in background
    const aliAdult = C.createCharacter("ali", { parent: layers.chars, stage: "middleAged", expression: "happy", x: 1480, y: 780, flip: true });
    const zuhraAdult = C.createCharacter("zuhra", { parent: layers.chars, stage: "middleAged", expression: "happy", x: 1585, y: 780, flip: true });
    const grandkid = C.createCharacter("friend2", { parent: layers.chars, stage: "child", expression: "laughing", x: 1400, y: 790 });
    C.addWalkCycle(tl, grandkid, 1.0, 6.0, true);
    tl.to(grandkid.root, { x: 1620, duration: 6.0, ease: "sine.inOut" }, 1.0);

    // Elderly Madina & unchanged young Jasur beside water basin / copper jug
    const madina = C.createCharacter("madina", { parent: layers.chars, stage: "old", expression: "happy", x: 965, y: 825, flip: true });
    const jasur = C.createCharacter("jasur", { parent: layers.chars, stage: "youngAdult", scarf: true, griefLevel: 0.72, expression: "neutral", x: 875, y: 825 });

    // Water reflection detail showing young face beside old face
    const refl = S.group({ transform: "translate(1080, 822)", opacity: "0" }, layers.fg);
    S.el("ellipse", { cx: 0, cy: 0, rx: 72, ry: 22, fill: "#4C87AB", stroke: "#1B1426", "stroke-width": "2" }, refl);
    S.el("circle", { cx: -18, cy: -1, r: 10, fill: "#E8B98F" }, refl); // smooth young face
    S.el("path", { d: "M-26,-5 Q-18,-14 -10,-5", fill: "none", stroke: "#1A1411", "stroke-width": "4" }, refl);
    S.el("circle", { cx: 18, cy: 1, r: 10, fill: "#E2B28A" }, refl); // old grey-haired face
    S.el("path", { d: "M10,-4 Q18,-13 26,-4", fill: "none", stroke: "#DDD9D0", "stroke-width": "4" }, refl);

    // 3.8..8.2s: Jasur looks at his unchanged hands, then peers into water reflection
    tl.to([jasur.parts.armL, jasur.parts.armR], { rotation: -48, duration: 0.65 }, 3.8);
    tl.to(jasur.parts.head, { rotation: 16, duration: 0.65 }, 3.8);
    C.addWalkCycle(tl, jasur, 5.2, 1.4, false);
    tl.to(jasur.root, { x: 1015, duration: 1.4 }, 5.2);
    tl.to(jasur.parts.torso, { rotation: 18, duration: 0.7 }, 6.6);
    tl.to(refl, { opacity: 0.95, duration: 0.8 }, 6.8);
    C.animateExpression(tl, jasur, "shocked", 7.2);

    // 8.4..13.5s: Thought bubble: the Time Spirit from the kitchen, now with cold, sad blue-grey glow!
    const tb = S.createThoughtBubble(layers.text, 920, 460, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#1B2638" }, inner);
      // Cold pale blue butterfly spirit
      S.el("circle", { cx: 0, cy: 0, r: 44, fill: "rgba(150, 190, 225, 0.25)" }, inner);
      S.el("path", { d: "M0,-4 C-14,-24 -34,-18 -29,0 C-26,12 -10,11 0,4 Z", fill: "#9CB4CC", stroke: "#DDE6FF", "stroke-width": "1.6" }, inner);
      S.el("path", { d: "M0,-4 C14,-24 34,-18 29,0 C26,12 10,11 0,4 Z", fill: "#9CB4CC", stroke: "#DDE6FF", "stroke-width": "1.6" }, inner);
      S.el("ellipse", { cx: 0, cy: 2, rx: 4, ry: 10, fill: "#E8F0F8" }, inner);
    }, { width: 220, height: 145, tailDir: "down-left" });
    S.animateThoughtBubble(tl, tb, 8.4, 4.6);
    C.animateExpression(tl, jasur, "sad", 9.6);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 3.6, 8.5, { scale: 1.24, x: -75, y: -45 }, "power2.inOut");

    return tl;
  };
})();
