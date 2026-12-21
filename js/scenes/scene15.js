(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 15: AFTER 35 YEARS, alone (3:58–4:12)
  window.Scenes.scene15 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    // Year card: AFTER 35 YEARS / 35 yildan keyin
    const card = S.createTitleCard(layers.text, "AFTER 35 YEARS", "35 yildan keyin", {
      x: 960,
      y: 220,
      enSize: 64,
      uzSize: 23,
      backdrop: true
    });
    S.animateTitleCard(tl, card, 0.15, 2.5);

    // PART A (0..4.8s): Rapid mournful montage — Ali & Zuhra pass, rainy cemetery with umbrellas & new stones
    const partA = {
      sky: S.group({}, layers.sky),
      far: S.group({}, layers.far),
      mid: S.group({}, layers.mid),
      ground: S.group({}, layers.ground),
      chars: S.group({}, layers.chars)
    };
    P.createGraves(partA, ["Rustam Bobo", "Gulnora Buvi", "Karim", "Dilfuza", "Madina", "Ali", "Zuhra"]);
    const jasurRain = C.createCharacter("jasur", {
      parent: partA.chars,
      stage: "youngAdult",
      scarf: true,
      griefLevel: 0.95,
      expression: "crying",
      x: 960,
      y: 835
    });
    // Black umbrella over Jasur in the rain
    const umb = S.group({ transform: "translate(970, 620)" }, partA.chars);
    S.el("line", { x1: 0, y1: 0, x2: 0, y2: 140, stroke: "#1B1426", "stroke-width": "4" }, umb);
    S.el("path", { d: "M-82,8 Q0,-56 82,8 Z", fill: "#1B212E", stroke: "#1B1426", "stroke-width": "3" }, umb);

    // PART B (4.8..14s): Huge empty desolate house, dust-covered furniture, STOPPED clock, BARE GREY tree outside!
    const partB = {
      sky: S.group({ opacity: "0" }, layers.sky),
      mid: S.group({ opacity: "0" }, layers.mid),
      ground: S.group({ opacity: "0" }, layers.ground),
      chars: S.group({ opacity: "0" }, layers.chars)
    };
    P.createBedroom(partB, { mood: "desolate", showTree: true, withBed: false, winX: 1180 });

    // Dust-sheet draped armchair & table
    S.el("path", { d: "M340,780 C340,665 480,665 480,780 Z", fill: "#8C939B", stroke: "#1B1426", "stroke-width": "3" }, partB.ground);
    S.el("path", { d: "M560,785 C560,700 720,700 720,785 Z", fill: "#838A92", stroke: "#1B1426", "stroke-width": "3" }, partB.ground);

    // Wall clock STOPPED! (stopped: true)
    P.createWallClock(partB.mid, 880, 290, { scale: 0.9, stopped: true });

    // Jasur alone in the empty room
    const jasurAlone = C.createCharacter("jasur", {
      parent: partB.chars,
      stage: "youngAdult",
      scarf: true,
      griefLevel: 1.0,
      expression: "crying",
      x: 920,
      y: 800
    });

    tl.set([partA.sky, partA.far, partA.mid, partA.ground, partA.chars], { opacity: 0 }, 4.8);
    tl.set([partB.sky, partB.mid, partB.ground, partB.chars], { opacity: 1 }, 4.8);

    // Thought bubble (6.0..10.5s): all loved faces turning one by one into stars and vanishing
    const tb = S.createThoughtBubble(layers.text, 730, 440, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#0E1324" }, inner);
      const pts = [[-66, -24], [-22, -32], [22, -30], [66, -20], [-45, 22], [0, 26], [45, 22]];
      pts.forEach(function (pt, idx) {
        const star = S.group({ class: "vanish-face-" + idx, transform: "translate(" + pt[0] + "," + pt[1] + ")" }, inner);
        S.el("circle", { cx: 0, cy: 0, r: 10, fill: "#D4B896", opacity: "0.85" }, star);
        S.el("circle", { class: "star-dot", cx: 0, cy: 0, r: 3.5, fill: "#FFE498", opacity: "0" }, star);
      });
    }, { width: 235, height: 150, tailDir: "down-right" });
    S.animateThoughtBubble(tl, tb, 5.8, 4.4);
    for (let i = 0; i < 7; i++) {
      const fNode = tb.inner.querySelector(".vanish-face-" + i);
      if (fNode) {
        tl.to(fNode, { scale: 0.25, opacity: 0, duration: 0.85 }, 6.3 + i * 0.42);
      }
    }

    // 10.2..14s: Jasur sinks to the floor clutching the red wool scarf in his hands
    C.animatePose(tl, jasurAlone, "sitHuggingKnees", 10.2, 1.4);
    tl.to(jasurAlone.root, { y: 785, duration: 1.4, ease: "power2.inOut" }, 10.2);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 4.8, 0.01, { scale: 1.0, x: 0 }, "none");
    ctx.camera.move(tl, 5.2, 8.5, { scale: 1.18, x: 0, y: 15 }, "power2.inOut");
    ctx.camera.grade(tl, 0, 1.0, "radial-gradient(ellipse at 50% 50%, rgba(46,58,70,0.22) 0%, rgba(5,6,12,0.75) 100%)");

    return tl;
  };
})();
