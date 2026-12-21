(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 6: Bobo's last day (1:18–1:32)
  window.Scenes.scene06 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    P.createBedroom(layers, { mood: "warm", showTree: true, bedX: 460, winX: 1220 });
    const clock = P.createWallClock(layers.mid, 980, 320, { scale: 0.85 });
    P.animateClock(tl, clock, 0, 6.2, 1);

    // Bobo lying peacefully in bed, very old
    const bobo = C.createCharacter("bobo", {
      parent: layers.chars,
      stage: "old",
      expression: "happy",
      pose: "lieInBed",
      stick: false,
      x: 590,
      y: 675
    });

    // Teen Jasur (red scarf) sitting beside bed holding Bobo's hand
    const jasur = C.createCharacter("jasur", {
      parent: layers.chars,
      stage: "teen",
      scarf: true,
      expression: "sad",
      pose: "sit",
      x: 780,
      y: 780,
      flip: true
    });
    gsap.set(jasur.parts.armR, { rotation: -55 });

    // Falling leaf visible outside window
    const leaf = S.el("ellipse", {
      cx: 1380,
      cy: 230,
      rx: 12,
      ry: 6,
      fill: "#C8753D",
      stroke: "#1B1426",
      "stroke-width": "1.8",
      opacity: "0"
    }, layers.mid);

    // Evening light beam turning to cold grey-blue after death
    const coldWash = S.el("rect", {
      x: -200,
      y: -150,
      width: 2320,
      height: 1380,
      fill: "#2E3A46",
      opacity: "0"
    }, layers.fg);

    // 0..5.5s: Bobo looks gently at apple tree & smiles peacefully
    C.addIdleBreath(tl, bobo, 0, 5.5);
    C.addIdleBreath(tl, jasur, 0, 6.0);
    tl.to(bobo.parts.head, { rotation: 8, duration: 2.2, ease: "sine.inOut" }, 1.2);

    // 5.5..6.4s: Bobo closes eyes peacefully, hand slips down limp
    C.animateExpression(tl, bobo, "peaceful", 5.4);
    tl.to(bobo.parts.armR, { rotation: 24, y: 12, duration: 1.1, ease: "power2.out" }, 5.6);

    // Leaf drifts past window (6.0..8.8s)
    tl.set(leaf, { opacity: 0.9 }, 6.0);
    tl.to(leaf, { y: 280, x: -75, rotation: 160, opacity: 0, duration: 2.8, ease: "sine.inOut" }, 6.0);

    // 6.5..7.0s: Half second of total silence (audio handles silence; visual holds breathless stillness)
    // 7.1s: Jasur freezes in shock, eyes wide
    C.animateExpression(tl, jasur, "shocked", 7.1);
    tl.to(jasur.parts.head, { y: -4, duration: 0.35, ease: "power2.out" }, 7.1);

    // 7.5..14s: Color drains to blue-grey
    tl.to(coldWash, { opacity: 0.45, duration: 4.5, ease: "sine.inOut" }, 7.5);
    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 13.5, { scale: 1.2, x: 110, y: -30 }, "power2.inOut");
    ctx.camera.grade(tl, 7.2, 4.5, "radial-gradient(ellipse at 50% 50%, rgba(46,58,70,0.22) 0%, rgba(5,6,12,0.68) 100%)");

    return tl;
  };
})();
