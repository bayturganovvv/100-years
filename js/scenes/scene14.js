(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 14: Madina (3:48–3:58)
  window.Scenes.scene14 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    P.createBedroom(layers, { mood: "desolate", showTree: true, bedX: 460, winX: 1220 });
    const clock = P.createWallClock(layers.mid, 980, 310, { scale: 0.78 });
    P.animateClock(tl, clock, 0, 10, 0.85);

    // Elderly Madina in bed holding Jasur's hand
    const madina = C.createCharacter("madina", {
      parent: layers.chars,
      stage: "old",
      expression: "happy",
      pose: "lieInBed",
      x: 590,
      y: 675
    });

    // Unchanged young Jasur (red scarf) wrecked with grief
    const jasur = C.createCharacter("jasur", {
      parent: layers.chars,
      stage: "youngAdult",
      scarf: true,
      griefLevel: 0.85,
      expression: "sad",
      pose: "sit",
      x: 775,
      y: 785,
      flip: true
    });

    // Old Ali and Zuhra (visibly older than their young-faced father!)
    const ali = C.createCharacter("ali", {
      parent: layers.chars,
      stage: "old",
      expression: "crying",
      x: 1320,
      y: 795,
      flip: true
    });
    const zuhra = C.createCharacter("zuhra", {
      parent: layers.chars,
      stage: "old",
      expression: "crying",
      x: 1440,
      y: 795,
      flip: true
    });

    // 0..3.4s: Madina smiles softly at Jasur, then closes her eyes peacefully
    C.addIdleBreath(tl, madina, 0, 3.3);
    C.animateExpression(tl, madina, "peaceful", 3.3);
    // Half second of stillness (3.5..4.0s), then Jasur breaks down crying
    C.animateExpression(tl, jasur, "crying", 4.1);
    tl.to(jasur.parts.head, { rotation: 22, y: 8, duration: 0.8 }, 4.1);

    // 4.5..9.5s: Aged Ali & Zuhra walk in and embrace/comfort their young father
    C.addWalkCycle(tl, ali, 4.5, 2.2, false);
    C.addWalkCycle(tl, zuhra, 4.5, 2.4, false);
    tl.to(ali.root, { x: 860, duration: 2.2, ease: "sine.inOut" }, 4.5);
    tl.to(zuhra.root, { x: 965, duration: 2.4, ease: "sine.inOut" }, 4.5);
    tl.to(ali.parts.armR, { rotation: -48, duration: 0.6 }, 6.8);
    tl.to(zuhra.parts.armL, { rotation: 42, duration: 0.6 }, 7.0);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 9.5, { scale: 1.15, x: 60, y: -25 }, "power2.inOut");
    ctx.camera.grade(tl, 0, 1.0, "radial-gradient(ellipse at 50% 50%, rgba(92,107,122,0.2) 0%, rgba(5,6,12,0.68) 100%)");

    return tl;
  };
})();
