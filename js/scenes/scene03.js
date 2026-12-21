(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 3: Birth and the apple tree (0:28–0:44)
  window.Scenes.scene03 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    P.createCourtyard(layers, { season: "summer", timeOfDay: "morning" });

    // Golden sunbeams across courtyard
    const beam = S.el("polygon", {
      points: "1280,-60 1940,-60 1320,1080 620,1080",
      fill: "url(#grad-sunbeam)",
      opacity: "0.7"
    }, layers.fg);
    tl.to(beam, { opacity: 0.9, duration: 4, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0);

    // Wall clock ticking inside ayvan
    const clock = P.createWallClock(layers.mid, 520, 445, { scale: 0.65 });
    P.animateClock(tl, clock, 0, 16, 1);

    // Fresh soil mound & sapling (starts low in hole, rises as Bobo plants it)
    const sapling = P.createAppleTree(layers.ground, 1290, 825, "sapling");
    gsap.set(sapling.root, { scale: 0.25, opacity: 0.2, y: 845 });
    S.el("ellipse", { cx: 1290, cy: 828, rx: 46, ry: 14, fill: "#6B4A2F", stroke: "#1B1426", "stroke-width": "2.6" }, layers.ground);

    // Family around Ona & baby Jasur
    const ota = C.createCharacter("ota", { parent: layers.chars, stage: "youngAdult", expression: "happy", x: 640, y: 810 });
    const ona = C.createCharacter("ona", { parent: layers.chars, stage: "youngAdult", expression: "happy", pose: "carryBaby", x: 750, y: 815 });
    const buvi = C.createCharacter("buvi", { parent: layers.chars, stage: "old", expression: "laughing", x: 870, y: 810, flip: true });
    const bobo = C.createCharacter("bobo", { parent: layers.chars, stage: "old", expression: "happy", x: 1185, y: 820, flip: true });

    // Baby Jasur (no scarf at first, then receives red wool scarf at t=9.8)
    const babyNoScarf = C.createCharacter("jasur", { parent: layers.chars, stage: "baby", scarf: false, expression: "happy", x: 752, y: 745 });
    const babyWithScarf = C.createCharacter("jasur", { parent: layers.chars, stage: "baby", scarf: true, expression: "laughing", x: 752, y: 745 });
    gsap.set(babyWithScarf.root, { opacity: 0 });

    // Shovel beside Bobo
    const shovel = S.group({ transform: "translate(1225, 755)" }, layers.ground);
    S.el("line", { x1: 0, y1: -55, x2: 18, y2: 68, stroke: "#6B4A2F", "stroke-width": "6", "stroke-linecap": "round" }, shovel);
    S.el("path", { d: "M8,64 L26,64 L22,88 L12,88 Z", fill: "#7C8594", stroke: "#1B1426", "stroke-width": "2.4" }, shovel);

    // Idle breaths
    C.addIdleBreath(tl, ota, 0, 16);
    C.addIdleBreath(tl, ona, 0, 16);
    C.addIdleBreath(tl, buvi, 0, 16);

    // 0-6.5s: Bobo plants sapling
    tl.to(bobo.parts.torso, { rotation: 16, duration: 1.2, yoyo: true, repeat: 2, ease: "sine.inOut" }, 0.8);
    tl.to(shovel, { rotation: -18, y: 748, duration: 1.2, yoyo: true, repeat: 2, ease: "sine.inOut" }, 0.8);
    tl.to(sapling.root, { scale: 1, opacity: 1, y: 825, duration: 3.0, ease: "back.out(1.2)" }, 2.2);

    // 6.5-10s: Bobo walks over to baby Jasur & wraps red scarf
    C.addWalkCycle(tl, bobo, 6.4, 2.8, false);
    tl.to(bobo.root, { x: 820, y: 815, duration: 2.8, ease: "sine.inOut" }, 6.4);
    tl.to(bobo.parts.armR, { rotation: -48, duration: 0.7, ease: "sine.out" }, 9.3);
    tl.to(babyNoScarf.root, { opacity: 0, duration: 0.4 }, 9.8);
    tl.to(babyWithScarf.root, { opacity: 1, duration: 0.5 }, 9.8);
    C.animateExpression(tl, bobo, "laughing", 10.2);
    C.animateExpression(tl, ota, "laughing", 10.2);
    C.animateExpression(tl, ona, "laughing", 10.2);

    // Camera: gentle crane-up from close on baby/family to wide courtyard + sapling
    ctx.camera.reset(tl, 0);
    tl.set(ctx.camera, {}, 0);
    ctx.camera.move(tl, 0, 0.01, { scale: 1.25, x: 185, y: -110 }, "none");
    ctx.camera.move(tl, 2.0, 12.5, { scale: 1.0, x: 0, y: 0 }, "power2.inOut");
    ctx.camera.grade(tl, 0, 1.5, "radial-gradient(ellipse at 65% 30%, rgba(255,217,160,0.22) 0%, rgba(5,6,12,0.25) 100%)");

    // Soft crossfade end
    const curtain = S.el("rect", { x: -200, y: -200, width: 2320, height: 1480, fill: "#05060C", opacity: "0" }, layers.text);
    tl.fromTo(curtain, { opacity: 0.85 }, { opacity: 0, duration: 0.9, ease: "sine.out" }, 0);
    tl.to(curtain, { opacity: 0.5, duration: 0.8, ease: "sine.in" }, 15.2);

    return tl;
  };
})();
