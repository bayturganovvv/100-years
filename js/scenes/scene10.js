(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 10: The wedding and family joy (2:34–2:52)
  window.Scenes.scene10 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    P.createCourtyard(layers, { season: "spring", timeOfDay: "day", withWedding: true });

    // Apple tree blossoms first, then bears red apples in quick courtyard montage
    const treeBlossom = P.createAppleTree(layers.mid, 1370, 775, "blossoming");
    const treeFruit = P.createAppleTree(layers.mid, 1370, 775, "fruiting");
    gsap.set(treeFruit.root, { opacity: 0 });

    const clock = P.createWallClock(layers.mid, 520, 445, { scale: 0.65 });
    P.animateClock(tl, clock, 0, 18, 1);

    // Visual musicians (doira / dutar on ayvan)
    const mus1 = C.createCharacter("musician", { parent: layers.chars, stage: "middleAged", expression: "laughing", x: 350, y: 745 });
    S.el("circle", { cx: 355, cy: 675, r: 22, fill: "#E5C48F", stroke: "#1B1426", "stroke-width": "3" }, layers.chars);

    // Part A (0..9s): Wedding Celebration!
    const weddingGroup = S.group({}, layers.chars);
    const jasurWed = C.createCharacter("jasur", { parent: weddingGroup, stage: "youngAdult", scarf: true, expression: "laughing", x: 880, y: 820 });
    const madinaWed = C.createCharacter("madina", { parent: weddingGroup, stage: "youngAdult", outfit: "wedding", expression: "laughing", x: 968, y: 820, flip: true });
    const ota = C.createCharacter("ota", { parent: weddingGroup, stage: "middleAged", expression: "crying", x: 730, y: 815 }); // happy tears
    const ona = C.createCharacter("ona", { parent: weddingGroup, stage: "middleAged", expression: "crying", x: 640, y: 815 });
    const f1 = C.createCharacter("friend1", { parent: weddingGroup, stage: "youngAdult", expression: "laughing", x: 1120, y: 820, flip: true });
    const f3 = C.createCharacter("friend3", { parent: weddingGroup, stage: "youngAdult", expression: "laughing", x: 1215, y: 820, flip: true });

    // Dancing bounce & raised hands
    [jasurWed, madinaWed, f1, f3].forEach(function (ch, idx) {
      tl.to(ch.parts.body, { y: -14, duration: 0.45, yoyo: true, repeat: 14, ease: "sine.inOut" }, idx * 0.12);
      tl.to([ch.parts.armL, ch.parts.armR], { rotation: -115, duration: 0.6, yoyo: true, repeat: 8 }, 0.3 + idx * 0.1);
    });
    C.addIdleBreath(tl, ota, 0, 8.5);
    C.addIdleBreath(tl, ona, 0, 8.5);

    // Part B (9..18s): Quick family montage with Ali & Zuhra around long table & fruiting apple tree!
    const familyGroup = S.group({ opacity: "0" }, layers.chars);
    // Long courtyard table (dastarkhan)
    const dastarkhan = S.group({ transform: "translate(910, 820)" }, familyGroup);
    S.el("rect", { x: -240, y: -42, width: 480, height: 22, rx: 6, fill: "#D96B52", stroke: "#1B1426", "stroke-width": "3" }, dastarkhan);
    S.el("rect", { x: -210, y: -20, width: 18, height: 60, fill: "#7A4C2A", stroke: "#1B1426", "stroke-width": "2.6" }, dastarkhan);
    S.el("rect", { x: 192, y: -20, width: 18, height: 60, fill: "#7A4C2A", stroke: "#1B1426", "stroke-width": "2.6" }, dastarkhan);
    // Plates of apples & teapot
    [-120, 0, 120].forEach(function (px) {
      S.el("ellipse", { cx: px, cy: -44, rx: 22, ry: 7, fill: "#FAF3E4", stroke: "#1B1426", "stroke-width": "2" }, dastarkhan);
      S.el("circle", { cx: px - 5, cy: -50, r: 5, fill: "#D43D37" }, dastarkhan);
      S.el("circle", { cx: px + 5, cy: -50, r: 5, fill: "#D43D37" }, dastarkhan);
    });

    const jasurFam = C.createCharacter("jasur", { parent: familyGroup, stage: "youngAdult", scarf: true, expression: "laughing", x: 760, y: 815 });
    const madinaFam = C.createCharacter("madina", { parent: familyGroup, stage: "youngAdult", outfit: "university", expression: "laughing", x: 860, y: 815 });
    const otaFam = C.createCharacter("ota", { parent: familyGroup, stage: "middleAged", expression: "happy", x: 965, y: 815, flip: true });
    const onaFam = C.createCharacter("ona", { parent: familyGroup, stage: "middleAged", expression: "happy", x: 1065, y: 815, flip: true });
    const ali = C.createCharacter("ali", { parent: familyGroup, stage: "child", expression: "laughing", x: 1240, y: 830 });
    const zuhra = C.createCharacter("zuhra", { parent: familyGroup, stage: "child", expression: "laughing", x: 1460, y: 830, flip: true });

    // Crossfade wedding -> family montage at t=8.8s
    tl.to(weddingGroup, { opacity: 0, duration: 0.9 }, 8.6);
    tl.to(familyGroup, { opacity: 1, duration: 0.9 }, 8.8);
    tl.to(treeBlossom.root, { opacity: 0, duration: 1.0 }, 8.6);
    tl.to(treeFruit.root, { opacity: 1, duration: 1.0 }, 8.6);

    // Ali and Zuhra run playfully around the fruiting apple tree
    C.addWalkCycle(tl, ali, 9.2, 8.2, true);
    C.addWalkCycle(tl, zuhra, 9.2, 8.2, true);
    tl.to(ali.root, { x: 1490, duration: 3.8, ease: "sine.inOut" }, 9.4);
    tl.to(ali.root, { x: 1240, duration: 3.8, ease: "sine.inOut" }, 13.4);
    tl.to(zuhra.root, { x: 1220, duration: 3.8, ease: "sine.inOut" }, 9.4);
    tl.to(zuhra.root, { x: 1480, duration: 3.8, ease: "sine.inOut" }, 13.4);

    // Warmest, brightest color grade + slow joyful camera orbit
    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 8.5, { scale: 1.12, x: -45, y: -20, rotation: -0.9 }, "sine.inOut");
    ctx.camera.move(tl, 8.5, 9.5, { scale: 1.04, x: 55, y: 10, rotation: 0.7 }, "sine.inOut");
    ctx.camera.grade(tl, 0, 1.5, "radial-gradient(ellipse at 50% 42%, rgba(255,217,140,0.28) 0%, rgba(5,6,12,0.18) 100%)");

    return tl;
  };
})();
