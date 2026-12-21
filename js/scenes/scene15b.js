(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Extended Cut Scene 15B: Empty Years (~90 s)
  window.Scenes.scene15b = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    const card = S.createTitleCard(layers.text, "EMPTY YEARS", "Bo’sh yillar", {
      x: 960,
      y: 200,
      enSize: 58,
      uzSize: 22,
      backdrop: true
    });
    S.animateTitleCard(tl, card, 0.4, 3.6);

    // Quiet park bench where Jasur tries to make new friends, watches them grow old & vanish
    const sky = S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "url(#grad-autumn-sky)" }, layers.sky);
    S.el("rect", { x: -200, y: 740, width: 2320, height: 480, fill: "#69776D" }, layers.ground);

    // Park bench
    const bench = S.group({ transform: "translate(960, 790)" }, layers.ground);
    S.el("rect", { x: -190, y: -55, width: 380, height: 22, rx: 5, fill: "#8B5A32", stroke: "#1B1426", "stroke-width": "3" }, bench);
    S.el("rect", { x: -200, y: -15, width: 400, height: 18, rx: 5, fill: "#8B5A32", stroke: "#1B1426", "stroke-width": "3" }, bench);

    const jasur = C.createCharacter("jasur", {
      parent: layers.chars,
      stage: "youngAdult",
      scarf: true,
      griefLevel: 0.95,
      expression: "neutral",
      pose: "sit",
      x: 865,
      y: 840
    });

    // Friend 1 arrives young -> ages to old -> fades away (0..42s)
    const nfYoung = C.createCharacter("friend2", { parent: layers.chars, stage: "youngAdult", expression: "happy", x: 1480, y: 860, flip: true });
    const nfOld = C.createCharacter("friend2", { parent: layers.chars, stage: "old", expression: "peaceful", pose: "sit", x: 1035, y: 840, flip: true });
    gsap.set(nfOld.root, { opacity: 0 });

    C.addWalkCycle(tl, nfYoung, 3.0, 4.0, false);
    tl.to(nfYoung.root, { x: 1035, y: 840, duration: 4.0, ease: "sine.inOut" }, 3.0);
    C.animatePose(tl, nfYoung, "sit", 7.2, 0.5);
    C.animateExpression(tl, jasur, "happy", 8.0);

    // Ages into nfOld and fades into mist
    tl.to(nfYoung.root, { opacity: 0, duration: 4.0 }, 16.0);
    tl.to(nfOld.root, { opacity: 1, duration: 4.0 }, 16.0);
    C.animateExpression(tl, jasur, "sad", 22.0);
    tl.to(nfOld.root, { opacity: 0, y: 815, duration: 5.0 }, 28.0);

    // 42..90s: Jasur stops trying, sits slumped while seasons spin faster around him
    C.animatePose(tl, jasur, "sitHuggingKnees", 44.0, 1.5);
    C.animateExpression(tl, jasur, "crying", 46.0);
    tl.to(sky, { attr: { fill: "#3B4754" }, duration: 6.0 }, 46.0);

    // Rapid pulsing light shifts simulating dizzying passage of seasons
    for (let i = 0; i < 6; i++) {
      tl.to(sky, { opacity: 0.72, duration: 3.0, yoyo: true, repeat: 1 }, 54.0 + i * 6.0);
    }

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 44.0, 44.0, { scale: 1.2, x: 40, y: -30 }, "power2.inOut");
    return tl;
  };
})();
