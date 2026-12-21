(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 5: Graduation (1:08–1:18)
  window.Scenes.scene05 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    P.createCourtyard(layers, { season: "summer", timeOfDay: "day" });
    P.createAppleTree(layers.mid, 1450, 770, "mature");

    // Teen Jasur + 4 teen friends lined up celebrating
    const f1 = C.createCharacter("friend1", { parent: layers.chars, stage: "teen", expression: "laughing", x: 640, y: 800 });
    const f2 = C.createCharacter("friend2", { parent: layers.chars, stage: "teen", expression: "laughing", x: 790, y: 795 });
    const jasur = C.createCharacter("jasur", { parent: layers.chars, stage: "teen", scarf: true, expression: "laughing", x: 950, y: 805 });
    const f3 = C.createCharacter("friend3", { parent: layers.chars, stage: "teen", expression: "laughing", x: 1110, y: 798 });
    const f4 = C.createCharacter("friend4", { parent: layers.chars, stage: "teen", expression: "laughing", x: 1260, y: 802 });
    const groupChars = [f1, f2, jasur, f3, f4];

    // Graduation caps flying up
    const caps = [];
    groupChars.forEach(function (ch) {
      const cap = S.group({ transform: "translate(" + ch.baseX + "," + (ch.baseY - 210) + ")" }, layers.fg);
      S.el("polygon", { points: "-28,0 0,-12 28,0 0,12", fill: "#1F2638", stroke: "#1B1426", "stroke-width": "2.4" }, cap);
      S.el("rect", { x: -14, y: 2, width: 28, height: 10, fill: "#283147", stroke: "#1B1426", "stroke-width": "2" }, cap);
      S.el("line", { x1: 20, y1: 0, x2: 24, y2: 18, stroke: "#FFD97A", "stroke-width": "2.5" }, cap);
      caps.push({ node: cap, baseX: ch.baseX, baseY: ch.baseY - 210 });
    });

    // 0.8s..3.5s: Raise arms and throw caps!
    groupChars.forEach(function (ch, idx) {
      tl.to([ch.parts.armL, ch.parts.armR], { rotation: -145, duration: 0.45, ease: "back.out(1.4)" }, 0.8 + idx * 0.05);
      tl.to(ch.parts.body, { y: -28, duration: 0.4, yoyo: true, repeat: 1, ease: "power2.out" }, 1.1 + idx * 0.05);
      const cap = caps[idx];
      tl.to(cap.node, {
        y: cap.baseY - 290 - (idx % 2) * 50,
        rotation: idx % 2 === 0 ? 380 : -340,
        duration: 1.5,
        ease: "power2.out"
      }, 1.15);
      tl.to(cap.node, {
        y: cap.baseY + 190,
        opacity: 0,
        duration: 1.4,
        ease: "power2.in"
      }, 2.75);
    });

    // 3.8s..5.8s: Huddle close for group hug & photo
    tl.to(f1.root, { x: 760, duration: 1.1, ease: "sine.inOut" }, 3.8);
    tl.to(f2.root, { x: 855, duration: 1.1, ease: "sine.inOut" }, 3.8);
    tl.to(f3.root, { x: 1045, duration: 1.1, ease: "sine.inOut" }, 3.8);
    tl.to(f4.root, { x: 1140, duration: 1.1, ease: "sine.inOut" }, 3.8);
    groupChars.forEach(function (ch) {
      tl.to([ch.parts.armL, ch.parts.armR], { rotation: -20, duration: 0.8 }, 4.2);
    });

    // 5.9s..7.8s: Camera flash + Paper Photo Border Freeze!
    const photoFrame = S.group({ opacity: "0" }, layers.text);
    S.el("path", {
      d: "M0,0 L1920,0 L1920,1080 L0,1080 Z M170,110 L170,920 L1750,920 L1750,110 Z",
      fill: "#FAF4E6",
      "fill-rule": "evenodd"
    }, photoFrame);
    S.el("rect", { x: 170, y: 110, width: 1580, height: 810, fill: "none", stroke: "#1B1426", "stroke-width": "5" }, photoFrame);
    const flash = S.el("rect", { x: -100, y: -100, width: 2120, height: 1280, fill: "#FFFFFF", opacity: "0" }, layers.text);

    tl.to(flash, { opacity: 0.9, duration: 0.12 }, 5.9);
    tl.set(photoFrame, { opacity: 1 }, 6.0);
    tl.to(flash, { opacity: 0, duration: 0.35 }, 6.02);
    tl.to(photoFrame, { opacity: 0, scale: 1.06, duration: 0.65, ease: "power2.inOut" }, 7.6);

    // 8.0s..10.0s: Wave goodbye as warm light fades
    groupChars.forEach(function (ch) {
      C.addIdleBreath(tl, ch, 8.0, 2.0);
    });

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 5.8, { scale: 1.12, y: -25 }, "power2.inOut");
    return tl;
  };
})();
