(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 17: The waking and the release (4:22–5:00, or extended 98s in ?cut=extended)
  window.Scenes.scene17 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    // Scale timing gently if Extended Cut stretches Scene 17 to ~98s
    const k = ctx.duration / 38.0;
    const t = function (v) { return v * k; };

    // PART A (0..9s): Boyhood bedroom in dawn light — teen Jasur (17) wakes up from vision!
    const partA = {
      sky: S.group({}, layers.sky),
      mid: S.group({}, layers.mid),
      ground: S.group({}, layers.ground),
      chars: S.group({}, layers.chars)
    };
    P.createBedroom(partA, { mood: "dawn", showTree: true, bedX: 380, winX: 1220 });
    const jasurWake = C.createCharacter("jasur", {
      parent: partA.chars,
      stage: "teen",
      scarf: true,
      expression: "crying",
      pose: "lieInBed",
      x: 520,
      y: 675
    });

    // White fade-in from Scene 16 (0..2.2s)
    const whiteIntro = S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "#FFFDF6", opacity: "1" }, layers.text);
    tl.to(whiteIntro, { opacity: 0, duration: t(2.2), ease: "sine.out" }, 0);

    // Sits up sobbing, wipes tears, then slowly smiles through tears (3.0..8.8s)
    C.animatePose(tl, jasurWake, "sit", t(3.2), t(1.1));
    tl.to(jasurWake.root, { y: 690, duration: t(1.1) }, t(3.2));
    tl.to(jasurWake.parts.armR, { rotation: -105, duration: t(0.55), yoyo: true, repeat: 1 }, t(4.6));
    C.animateExpression(tl, jasurWake, "happy", t(5.8), t(0.5));

    // PART B (9.0..21.5s): Runs into Bobo's room (white cloth over bed, Buvi's old chair beside it)
    const partB = {
      sky: S.group({ opacity: "0" }, layers.sky),
      mid: S.group({ opacity: "0" }, layers.mid),
      ground: S.group({ opacity: "0" }, layers.ground),
      chars: S.group({ opacity: "0" }, layers.chars)
    };
    P.createBedroom(partB, { mood: "dawn", showTree: true, whiteSheet: true, bedX: 460, winX: 1220 });
    // Buvi's old wooden chair beside Bobo's bed
    S.el("path", { d: "M905,765 L905,675 L965,675 L965,765 M905,718 L965,718", fill: "none", stroke: "#6B4A2F", "stroke-width": "8", "stroke-linecap": "round" }, partB.ground);

    const jasurBobo = C.createCharacter("jasur", {
      parent: partB.chars,
      stage: "teen",
      scarf: true,
      expression: "sad",
      x: 1120,
      y: 785,
      flip: true
    });

    tl.set([partA.sky, partA.mid, partA.ground, partA.chars], { opacity: 0 }, t(9.0));
    tl.set([partB.sky, partB.mid, partB.ground, partB.chars], { opacity: 1 }, t(9.0));

    // Runs in, holds the cold hand once gently, peaceful understanding
    C.addWalkCycle(tl, jasurBobo, t(9.2), t(1.8), true);
    tl.to(jasurBobo.root, { x: 825, duration: t(1.8), ease: "power2.out" }, t(9.2));
    C.animatePose(tl, jasurBobo, "kneel", t(11.3), t(0.8));
    tl.to(jasurBobo.parts.armR, { rotation: -45, duration: t(0.8) }, t(12.2));
    C.animateExpression(tl, jasurBobo, "peaceful", t(13.2), t(0.5));

    // Soft warm thought bubble: Bobo smiling beneath the blossoming apple tree
    const tb = S.createThoughtBubble(layers.text, 730, 425, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#FFE8C4" }, inner);
      S.el("rect", { x: -120, y: 38, width: 240, height: 50, fill: "#8DBF6A" }, inner);
      // Mini apple tree + smiling Bobo
      S.el("rect", { x: 26, y: -12, width: 14, height: 52, fill: "#6B4A2F" }, inner);
      S.el("circle", { cx: 33, cy: -28, r: 34, fill: "#7FBF8E" }, inner);
      S.el("circle", { cx: 18, cy: -34, r: 5, fill: "#F6C1D1" }, inner);
      S.el("circle", { cx: 45, cy: -22, r: 5, fill: "#F6C1D1" }, inner);
      // Bobo mini smiling
      S.el("circle", { cx: -28, cy: 2, r: 16, fill: "#D9A77C", stroke: "#1B1426", "stroke-width": "1.8" }, inner);
      S.el("path", { d: "M-40,-8 L-36,-20 L-20,-20 L-16,-8 Z", fill: "#1B1A20" }, inner);
      S.el("path", { d: "M-34,6 Q-28,12 -22,6", fill: "none", stroke: "#1B1426", "stroke-width": "2" }, inner);
    }, { width: 225, height: 145, tailDir: "down-left" });
    S.animateThoughtBubble(tl, tb, t(14.5), t(5.5));

    // PART C (21.0..38.0s): Sunrise Courtyard — Releases Time Spirit into sunrise & ties red scarf around apple tree!
    const partC = {
      sky: S.group({ opacity: "0" }, layers.sky),
      far: S.group({ opacity: "0" }, layers.far),
      mid: S.group({ opacity: "0" }, layers.mid),
      ground: S.group({ opacity: "0" }, layers.ground),
      chars: S.group({ opacity: "0" }, layers.chars),
      fg: S.group({ opacity: "0" }, layers.fg)
    };
    P.createCourtyard(partC, { season: "spring", timeOfDay: "morning" });
    // Override sky with hopeful dawn sunrise gradient (#A8D8E8 -> #FFB6A0 -> #FFE29A)
    S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "url(#grad-dawn-sky)" }, partC.sky);
    const sunOrb = S.el("circle", { cx: 1480, cy: 480, r: 170, fill: "url(#grad-spirit-whitegold)", opacity: "0.85" }, partC.sky);

    const treeBloom = P.createAppleTree(partC.mid, 1270, 815, "blossoming");
    // Jasur initially wears red scarf, then removes it to tie onto tree!
    const jasurOut = C.createCharacter("jasur", {
      parent: partC.chars,
      stage: "teen",
      scarf: true,
      expression: "happy",
      x: 780,
      y: 825
    });

    // Time Spirit glows pure white-gold
    const spirit = P.createTimeSpirit(partC.fg, 835, 650, { scale: 1.05, whiteGold: true });
    P.animateSpiritFlutter(tl, spirit, t(21.0), t(7.5));

    // Slow-motion single leaf falling in the last shot
    const heroLeaf = S.el("ellipse", {
      cx: 1220,
      cy: 420,
      rx: 14,
      ry: 7,
      fill: "#98D1A3",
      stroke: "#1B1426",
      "stroke-width": "2",
      opacity: "0"
    }, partC.fg);

    tl.set([partB.sky, partB.mid, partB.ground, partB.chars], { opacity: 0 }, t(21.0));
    tl.set([partC.sky, partC.far, partC.mid, partC.ground, partC.chars, partC.fg], { opacity: 1 }, t(21.0));

    // 21.5..26.5s: Jasur cups the Time Spirit & releases it up into sunrise (dissolving into pure white-gold!)
    tl.to([jasurOut.parts.armL, jasurOut.parts.armR], { rotation: -95, duration: t(1.1) }, t(21.6));
    tl.to([jasurOut.parts.armL, jasurOut.parts.armR], { rotation: -145, duration: t(0.9) }, t(23.0));
    tl.to(spirit.root, { x: 1460, y: 260, scale: 1.45, duration: t(3.6), ease: "power1.inOut" }, t(22.8));
    tl.to(spirit.root, { opacity: 0, scale: 2.2, duration: t(1.5), ease: "sine.out" }, t(26.0));
    tl.to(sunOrb, { attr: { cy: 380, r: 230 }, opacity: 1, duration: t(5.0) }, t(23.0));

    // 26.8..31.8s: Walks to Bobo's apple tree, unties red scarf, ties it gently onto tree trunk/branch, looks up
    tl.to([jasurOut.parts.armL, jasurOut.parts.armR], { rotation: 0, duration: t(0.5) }, t(26.6));
    C.addWalkCycle(tl, jasurOut, t(27.0), t(2.2), false);
    tl.to(jasurOut.root, { x: 1185, duration: t(2.2), ease: "sine.inOut" }, t(27.0));
    tl.to(jasurOut.parts.armR, { rotation: -85, duration: t(0.7), yoyo: true, repeat: 1 }, t(29.3));
    if (jasurOut.parts.scarfWrap) {
      tl.to(jasurOut.parts.scarfWrap, { opacity: 0, duration: t(0.5) }, t(29.6));
    }
    if (treeBloom.scarfSlot) {
      tl.to(treeBloom.scarfSlot, { opacity: 1, duration: t(0.7) }, t(29.7));
      tl.to(treeBloom.scarfTail, { rotation: -14, duration: t(1.8), yoyo: true, repeat: 2, ease: "sine.inOut" }, t(30.0));
    }
    tl.to(jasurOut.parts.head, { rotation: -14, duration: t(1.2), ease: "sine.out" }, t(30.5));
    C.animateExpression(tl, jasurOut, "peaceful", t(31.0), t(0.6));

    // 31.8..34.8s: Slow-motion single leaf floats softly across sunlit sky
    tl.set(heroLeaf, { opacity: 0.95 }, t(31.8));
    tl.to(heroLeaf, { x: -120, y: 440, rotation: 210, duration: t(3.6), ease: "sine.inOut" }, t(31.8));

    // 34.4..38.0s: Fade to dark, then final card: EVERYTHING HAS ITS TIME / Hamma narsaning o'z vaqti bor.
    const endDark = S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "#05060C", opacity: "0" }, layers.text);
    tl.to(endDark, { opacity: 1, duration: t(1.4), ease: "sine.inOut" }, t(34.2));

    const finalCard = S.createTitleCard(layers.text, "EVERYTHING HAS ITS TIME", "Hamma narsaning o’z vaqti bor.", {
      x: 960,
      y: 520,
      enSize: 64,
      uzSize: 25
    });
    tl.set(finalCard.group, { opacity: 1, y: finalCard.baseY + 16, x: finalCard.baseX }, t(35.3));
    tl.to(finalCard.group, { y: finalCard.baseY, duration: 1.0, ease: "power2.out" }, t(35.3));
    tl.to(finalCard.charSpans, { opacity: 1, duration: 0.4, stagger: 0.04, ease: "sine.out" }, t(35.3));
    tl.fromTo(finalCard.uzEl, { opacity: 0, y: 8 }, { opacity: 0.92, y: 0, duration: 0.8 }, t(36.1));

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, t(21.0), 0.01, { scale: 1.06, x: 40, y: -20 }, "none");
    ctx.camera.move(tl, t(21.5), t(12.5), { scale: 1.0, x: -40, y: 10 }, "power2.inOut");
    ctx.camera.grade(tl, t(21.0), t(3.0), "radial-gradient(ellipse at 72% 32%, rgba(255,226,154,0.32) 0%, rgba(5,6,12,0.18) 100%)");

    return tl;
  };
})();
