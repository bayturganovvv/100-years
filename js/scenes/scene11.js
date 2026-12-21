(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 11: AFTER 40 YEARS, Ota and Ona (2:52–3:20)
  window.Scenes.scene11 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    // Year card at 0.2s
    const card = S.createTitleCard(layers.text, "AFTER 40 YEARS", "40 yildan keyin", {
      x: 960,
      y: 220,
      enSize: 64,
      uzSize: 23,
      backdrop: true
    });
    S.animateTitleCard(tl, card, 0.2, 3.0);

    // PART A (0..11s): Ota's death at home
    const partA = {
      sky: S.group({}, layers.sky),
      mid: S.group({}, layers.mid),
      ground: S.group({}, layers.ground),
      chars: S.group({}, layers.chars)
    };
    P.createBedroom(partA, { mood: "warm", showTree: true, bedX: 440, winX: 1240 });
    const clockA = P.createWallClock(partA.mid, 960, 290, { scale: 0.78 });
    P.animateClock(tl, clockA, 0, 7.2, 1);

    const ota = C.createCharacter("ota", { parent: partA.chars, stage: "old", expression: "peaceful", pose: "lieInBed", x: 575, y: 675 });
    const jasurA = C.createCharacter("jasur", { parent: partA.chars, stage: "youngAdult", scarf: true, griefLevel: 0.35, expression: "sad", pose: "sit", x: 755, y: 785, flip: true });
    const onaA = C.createCharacter("ona", { parent: partA.chars, stage: "old", expression: "crying", x: 920, y: 795, flip: true });
    const madinaA = C.createCharacter("madina", { parent: partA.chars, stage: "middleAged", expression: "sad", x: 1030, y: 795, flip: true });
    const coolWashA = S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "#2E3A46", opacity: "0" }, partA.mid);

    C.addIdleBreath(tl, ota, 0, 7.0);
    // Ota passes peacefully at t=7.2s; half second stillness, then Jasur & Ona cry
    C.animateExpression(tl, jasurA, "crying", 7.8);
    tl.to(coolWashA, { opacity: 0.45, duration: 2.8 }, 7.5);

    // PART B (11..18.5s): Hospital visits for weak Ona
    const partB = {
      sky: S.group({ opacity: "0" }, layers.sky),
      mid: S.group({ opacity: "0" }, layers.mid),
      ground: S.group({ opacity: "0" }, layers.ground),
      chars: S.group({ opacity: "0" }, layers.chars)
    };
    const hospB = P.createHospitalRoom(partB);
    const onaB = C.createCharacter("ona", { parent: partB.chars, stage: "old", expression: "tired", pose: "lieInBed", x: 675, y: 675 });
    const jasurB = C.createCharacter("jasur", { parent: partB.chars, stage: "youngAdult", scarf: true, griefLevel: 0.48, expression: "sad", x: 920, y: 785, flip: true });
    // Small flower bouquet
    const bouquet = S.group({ transform: "translate(860, 685)" }, partB.chars);
    S.el("polygon", { points: "-12,26 12,26 0,0", fill: "#D4B68C", stroke: "#1B1426", "stroke-width": "2" }, bouquet);
    S.el("circle", { cx: -6, cy: -4, r: 8, fill: "#F6C1D1", stroke: "#1B1426", "stroke-width": "2" }, bouquet);
    S.el("circle", { cx: 6, cy: -2, r: 8, fill: "#FFD97A", stroke: "#1B1426", "stroke-width": "2" }, bouquet);

    tl.set([partA.sky, partA.mid, partA.ground, partA.chars], { opacity: 0 }, 11.0);
    tl.set([partB.sky, partB.mid, partB.ground, partB.chars], { opacity: 1 }, 11.0);
    C.addIdleBreath(tl, onaB, 11.0, 7.0);
    C.addIdleBreath(tl, jasurB, 11.0, 7.0);
    tl.to(jasurB.parts.armR, { rotation: -45, duration: 0.9, yoyo: true, repeat: 1 }, 12.2);

    // PART C (18.5..28s): Night phone alert -> running corridor -> Doctor & empty white-sheet bed
    const partC = {
      sky: S.group({ opacity: "0" }, layers.sky),
      mid: S.group({ opacity: "0" }, layers.mid),
      ground: S.group({ opacity: "0" }, layers.ground),
      chars: S.group({ opacity: "0" }, layers.chars)
    };
    P.createBedroom(partC, { mood: "night", showTree: false, bedX: 420, winX: 1240 });
    const jasurSleep = C.createCharacter("jasur", { parent: partC.chars, stage: "youngAdult", scarf: true, griefLevel: 0.48, expression: "peaceful", pose: "lieInBed", x: 540, y: 675 });
    const madinaSleep = C.createCharacter("madina", { parent: partC.chars, stage: "middleAged", expression: "peaceful", pose: "lieInBed", x: 580, y: 695 });
    // Phone on bedside table lighting up & vibrating visually
    const phone = S.group({ transform: "translate(900, 725)" }, partC.ground);
    S.el("rect", { x: -16, y: -6, width: 32, height: 14, rx: 4, fill: "#283244", stroke: "#1B1426", "stroke-width": "2" }, phone);
    const phoneGlow = S.el("ellipse", { cx: 0, cy: -8, rx: 28, ry: 18, fill: "#9FD5F7", opacity: "0" }, phone);

    tl.set([partB.sky, partB.mid, partB.ground, partB.chars], { opacity: 0 }, 18.5);
    tl.set([partC.sky, partC.mid, partC.ground, partC.chars], { opacity: 1 }, 18.5);

    // Phone rings visually (19.0..20.8s)
    tl.to(phoneGlow, { opacity: 0.85, duration: 0.3, repeat: 4, yoyo: true }, 19.0);
    tl.to(phone, { x: 904, duration: 0.08, repeat: 12, yoyo: true }, 19.0);
    C.animateExpression(tl, jasurSleep, "scared", 19.6);

    // PART D (21.2..28s): Rushing corridor -> Empty hospital bed + doctor bowing head
    const partD = {
      sky: S.group({ opacity: "0" }, layers.sky),
      mid: S.group({ opacity: "0" }, layers.mid),
      ground: S.group({ opacity: "0" }, layers.ground),
      chars: S.group({ opacity: "0" }, layers.chars)
    };
    P.createHospitalRoom(partD);
    const doctor = C.createCharacter("doctor", { parent: partD.chars, stage: "middleAged", expression: "sad", x: 1120, y: 785, flip: true });
    const jasurD = C.createCharacter("jasur", { parent: partD.chars, stage: "youngAdult", scarf: true, griefLevel: 0.55, expression: "shocked", x: 240, y: 790 });

    tl.set([partC.sky, partC.mid, partC.ground, partC.chars], { opacity: 0 }, 21.2);
    tl.set([partD.sky, partD.mid, partD.ground, partD.chars], { opacity: 1 }, 21.2);

    // Jasur rushes in (21.3..23.6s), stops before empty white bed, doctor lowers head
    C.addWalkCycle(tl, jasurD, 21.3, 2.3, true);
    tl.to(jasurD.root, { x: 960, duration: 2.3, ease: "power2.out" }, 21.3);
    tl.to(doctor.parts.head, { rotation: 22, y: 4, duration: 1.0, ease: "sine.inOut" }, 23.8);
    // Half second stillness, then single tear
    C.animateExpression(tl, jasurD, "crying", 24.7);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 10.5, { scale: 1.14, x: 80 }, "sine.inOut");
    ctx.camera.move(tl, 21.2, 0.01, { scale: 1.0, x: 0 }, "none");
    ctx.camera.move(tl, 23.5, 4.5, { scale: 1.16, x: 40, y: -20 }, "power2.inOut");
    ctx.camera.grade(tl, 11.0, 2.0, "radial-gradient(ellipse at 50% 50%, rgba(92,107,122,0.18) 0%, rgba(5,6,12,0.62) 100%)");

    return tl;
  };
})();
