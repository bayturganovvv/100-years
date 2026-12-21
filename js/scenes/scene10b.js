(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Extended Cut Scene 10B: The Gift of Time (~60 s)
  window.Scenes.scene10b = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    const card = S.createTitleCard(layers.text, "THE GIFT OF TIME", "Vaqt in’omi", {
      x: 960,
      y: 220,
      enSize: 60,
      uzSize: 22,
      backdrop: true
    });
    S.animateTitleCard(tl, card, 0.4, 3.4);

    // Part 1 (0..25s): Jasur learns to paint in the sunny courtyard
    const p1 = {
      sky: S.group({}, layers.sky),
      far: S.group({}, layers.far),
      mid: S.group({}, layers.mid),
      ground: S.group({}, layers.ground),
      chars: S.group({}, layers.chars),
      fg: S.group({}, layers.fg)
    };
    P.createCourtyard(p1, { season: "summer", timeOfDay: "day" });
    P.createAppleTree(p1.mid, 1360, 795, "fruiting");

    // Wooden painting easel + canvas
    const easel = S.group({ transform: "translate(1060, 720)" }, p1.ground);
    S.el("line", { x1: -28, y1: 100, x2: 0, y2: -70, stroke: "#7A4C2A", "stroke-width": "7", "stroke-linecap": "round" }, easel);
    S.el("line", { x1: 28, y1: 100, x2: 0, y2: -70, stroke: "#7A4C2A", "stroke-width": "7", "stroke-linecap": "round" }, easel);
    S.el("rect", { x: -48, y: -55, width: 96, height: 74, rx: 4, fill: "#FAF4E6", stroke: "#1B1426", "stroke-width": "3" }, easel);
    const paintedSky = S.el("rect", { x: -42, y: -49, width: 84, height: 40, fill: "#FFE3B3", opacity: "0" }, easel);
    const paintedTree = S.el("circle", { cx: 8, cy: -15, r: 16, fill: "#7FB958", opacity: "0" }, easel);

    const jasur1 = C.createCharacter("jasur", { parent: p1.chars, stage: "youngAdult", scarf: true, expression: "happy", x: 960, y: 815 });
    tl.to(jasur1.parts.armR, { rotation: -68, duration: 0.7, repeat: 18, yoyo: true, ease: "sine.inOut" }, 2.0);
    tl.to(paintedSky, { opacity: 1, duration: 3.0 }, 4.0);
    tl.to(paintedTree, { opacity: 1, duration: 3.0 }, 8.0);
    C.animateExpression(tl, jasur1, "laughing", 14.0);

    // Part 2 (25..60s): Travels across golden Silk Road hills & mountains, seasons repeating joyfully
    const p2 = {
      sky: S.group({ opacity: "0" }, layers.sky),
      far: S.group({ opacity: "0" }, layers.far),
      ground: S.group({ opacity: "0" }, layers.ground),
      chars: S.group({ opacity: "0" }, layers.chars)
    };
    S.el("rect", { x: -300, y: -150, width: 2800, height: 1380, fill: "url(#grad-warm-sky)" }, p2.sky);
    S.el("path", { d: "M-300,660 Q280,410 780,580 T1650,460 T2600,620 L2600,1150 L-300,1150 Z", fill: "#C59876", filter: "url(#dof-far)" }, p2.far);
    S.el("rect", { x: -300, y: 760, width: 2800, height: 420, fill: "#8DBF6A" }, p2.ground);

    const jasur2 = C.createCharacter("jasur", { parent: p2.chars, stage: "youngAdult", scarf: true, expression: "happy", x: 240, y: 805 });

    tl.set([p1.sky, p1.far, p1.mid, p1.ground, p1.chars, p1.fg], { opacity: 0 }, 24.5);
    tl.set([p2.sky, p2.far, p2.ground, p2.chars], { opacity: 1 }, 24.5);

    C.addWalkCycle(tl, jasur2, 24.8, 33.0, false);
    tl.to(jasur2.root, { x: 1680, duration: 33.0, ease: "none" }, 24.8);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 24.0, { scale: 1.12, x: -40 }, "sine.inOut");
    ctx.camera.move(tl, 24.5, 0.01, { scale: 1.0, x: 180 }, "none");
    ctx.camera.move(tl, 24.8, 34.0, { x: -240, scale: 1.06 }, "sine.inOut");

    return tl;
  };
})();
