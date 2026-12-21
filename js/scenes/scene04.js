(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 4: Childhood, school and Buvi's farewell (0:44–1:08)
  window.Scenes.scene04 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    // Wide panoramic world spanning 4 seasonal zones (x: -400 to 2900)
    const skyBg = S.el("rect", { x: -500, y: -200, width: 3800, height: 1500, fill: "url(#grad-spring-sky)" }, layers.sky);
    const skyWarm = S.el("rect", { x: -500, y: -200, width: 3800, height: 1500, fill: "url(#grad-warm-sky)", opacity: "0" }, layers.sky);
    const skyAut = S.el("rect", { x: -500, y: -200, width: 3800, height: 1500, fill: "url(#grad-autumn-sky)", opacity: "0" }, layers.sky);
    const skyWin = S.el("rect", { x: -500, y: -200, width: 3800, height: 1500, fill: "url(#grad-grief-sky)", opacity: "0" }, layers.sky);

    // Panoramic distant hills
    S.el("path", {
      d: "M-500,720 Q150,550 750,670 T1850,600 T2950,680 L3300,1200 L-500,1200 Z",
      fill: "#87A680",
      filter: "url(#dof-far)"
    }, layers.far);

    // Panoramic ground strip (changes tint smoothly with seasons)
    const ground = S.el("rect", { x: -500, y: 745, width: 3800, height: 480, fill: "#8DBF6A" }, layers.ground);

    // Zone 1 (x ~ 220): Courtyard + young apple tree
    P.createAppleTree(layers.mid, 120, 775, "blossoming");
    P.createAppleTree(layers.mid, 560, 785, "young");

    // Zone 2 (x ~ 1150): Village School with hanging brass bell & doodle lunch table
    const school = S.group({ transform: "translate(960, 390)" }, layers.mid);
    S.el("rect", { x: 0, y: 40, width: 420, height: 325, fill: "#EFE4CE", stroke: "#1B1426", "stroke-width": "3.4", filter: "url(#painterly)" }, school);
    S.el("polygon", { points: "-24,42 444,42 410,-15 10,-15", fill: "#C46D53", stroke: "#1B1426", "stroke-width": "3.4" }, school);
    S.el("rect", { x: 165, y: 175, width: 90, height: 190, fill: "#8B5A32", stroke: "#1B1426", "stroke-width": "3" }, school);
    const bell = S.el("path", { d: "M385,72 C376,72 374,98 370,104 L400,104 C396,98 394,72 385,72 Z", fill: "#E6BF5C", stroke: "#1B1426", "stroke-width": "2.4" }, school);
    if (window.gsap) window.gsap.set(bell, { svgOrigin: "385 72" });
    // Shared lunch table & doodle pad outside
    S.el("rect", { x: 460, y: 270, width: 140, height: 14, rx: 4, fill: "#C58B52", stroke: "#1B1426", "stroke-width": "2.4" }, school);
    S.el("rect", { x: 478, y: 284, width: 12, height: 80, fill: "#7A4C2A", stroke: "#1B1426", "stroke-width": "2.4" }, school);
    S.el("rect", { x: 570, y: 284, width: 12, height: 80, fill: "#7A4C2A", stroke: "#1B1426", "stroke-width": "2.4" }, school);
    // Paper doodle sheet & apple on desk
    S.el("rect", { x: 485, y: 256, width: 38, height: 14, fill: "#FFFDF6", stroke: "#1B1426", "stroke-width": "1.6" }, school);
    S.el("circle", { cx: 552, cy: 262, r: 7, fill: "#D43D37", stroke: "#1B1426", "stroke-width": "1.8" }, school);

    // Zone 3 (x ~ 1880): Autumn porch empty chair + candle + simple Buvi grave
    const porch = S.group({ transform: "translate(1720, 610)" }, layers.mid);
    S.el("rect", { x: 0, y: 120, width: 220, height: 42, fill: "#B07C4A", stroke: "#1B1426", "stroke-width": "3" }, porch);
    // Empty wooden chair
    S.el("path", { d: "M48,120 L48,45 L95,45 L95,120 M48,80 L95,80", fill: "none", stroke: "#6B4A2F", "stroke-width": "8", "stroke-linecap": "round" }, porch);
    // Small burning candle
    S.el("rect", { x: 130, y: 92, width: 14, height: 28, fill: "#FAF3E4", stroke: "#1B1426", "stroke-width": "2" }, porch);
    const flame = S.el("ellipse", { cx: 137, cy: 84, rx: 5, ry: 9, fill: "#FFD97A", filter: "url(#glow-gold)" }, porch);

    // Simple grave for Buvi at x ~ 2180
    const grave = S.group({ transform: "translate(2160, 775)" }, layers.ground);
    S.el("ellipse", { cx: 0, cy: 10, rx: 68, ry: 18, fill: "#695E54", stroke: "#1B1426", "stroke-width": "2.6" }, grave);
    S.el("path", { d: "M-26,6 L-26,-70 Q0,-92 26,-70 L26,6 Z", fill: "#7C6456", stroke: "#1B1426", "stroke-width": "3" }, grave);
    const gTxt = S.el("text", { x: 0, y: -36, "text-anchor": "middle", fill: "#F3EBDD", "font-family": '"Cormorant Garamond", Georgia, serif', "font-size": "16" }, grave);
    gTxt.textContent = "Buvi";
    S.el("circle", { cx: -14, cy: 8, r: 7, fill: "#E58096", stroke: "#1B1426", "stroke-width": "1.6" }, grave);
    S.el("circle", { cx: 2, cy: 11, r: 6, fill: "#FFD97A", stroke: "#1B1426", "stroke-width": "1.6" }, grave);

    // Zone 4 (x ~ 2560): Winter snow-dusted tree turning back toward spring
    P.createAppleTree(layers.mid, 2580, 785, "young");

    // Characters: Child Jasur (7) + 4 friends running, then Bobo + Jasur by Buvi's grave
    const jasur = C.createCharacter("jasur", { parent: layers.chars, stage: "child", scarf: true, expression: "laughing", x: 180, y: 815 });
    const f1 = C.createCharacter("friend1", { parent: layers.chars, stage: "child", expression: "happy", x: 310, y: 820 });
    const f2 = C.createCharacter("friend2", { parent: layers.chars, stage: "child", expression: "laughing", x: 405, y: 812 });
    const f3 = C.createCharacter("friend3", { parent: layers.chars, stage: "child", expression: "happy", x: 495, y: 822 });
    const f4 = C.createCharacter("friend4", { parent: layers.chars, stage: "child", expression: "happy", x: 70, y: 822 });

    // Bobo & child Jasur at the grave (Zone 3)
    const boboGrave = C.createCharacter("bobo", { parent: layers.chars, stage: "old", expression: "sad", x: 2050, y: 810 });
    const jasurGrave = C.createCharacter("jasur", { parent: layers.chars, stage: "child", scarf: true, expression: "sad", x: 2108, y: 815 });

    // Continuous side-tracking run from x=180 to x=1560 (0..13s)
    C.addWalkCycle(tl, jasur, 0, 12.5, true);
    C.addWalkCycle(tl, f1, 0, 10.5, true);
    C.addWalkCycle(tl, f2, 0, 10.5, true);
    C.addWalkCycle(tl, f3, 0, 10.5, true);
    C.addWalkCycle(tl, f4, 0, 10.5, true);
    tl.to(jasur.root, { x: 1520, duration: 12.5, ease: "sine.inOut" }, 0);
    tl.to(f1.root, { x: 1460, duration: 10.5, ease: "sine.inOut" }, 0);
    tl.to(f2.root, { x: 1560, duration: 10.5, ease: "sine.inOut" }, 0);
    tl.to(f3.root, { x: 1640, duration: 10.5, ease: "sine.inOut" }, 0);
    tl.to(f4.root, { x: 1380, duration: 10.5, ease: "sine.inOut" }, 0);

    // School bell rings at t=7s
    tl.to(bell, { rotation: 22, duration: 0.25, yoyo: true, repeat: 7, ease: "sine.inOut" }, 7.0);

    // Candle flicker + Bobo & Jasur breath at grave
    tl.to(flame, { scaleY: 1.25, opacity: 0.75, duration: 0.4, repeat: 18, yoyo: true }, 12.0);
    C.addIdleBreath(tl, boboGrave, 13.0, 9.0);
    C.addIdleBreath(tl, jasurGrave, 13.0, 9.0);

    // Thought bubble at Buvi's grave (15.5..19.8s): Buvi's smiling face fading into a star
    const tb = S.createThoughtBubble(layers.text, 1460, 470, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#1B264A" }, inner);
      // Mini star behind
      S.el("path", { d: "M0,-42 L8,-14 L36,-10 L14,8 L22,36 L0,20 L-22,36 L-14,8 L-36,-10 L-8,-14 Z", fill: "#FFD97A", filter: "url(#glow-gold)" }, inner);
      // Mini Buvi portrait in headscarf
      const faceG = S.group({ class: "buvi-mem-face" }, inner);
      S.el("circle", { cx: 0, cy: 2, r: 28, fill: "#F4F1EA", stroke: "#1B1426", "stroke-width": "2" }, faceG);
      S.el("circle", { cx: 0, cy: 4, r: 20, fill: "#E2B28A", stroke: "#1B1426", "stroke-width": "2" }, faceG);
      S.el("path", { d: "M-8,1 Q-5,-3 -2,1 M2,1 Q5,-3 8,1", fill: "none", stroke: "#1B1426", "stroke-width": "2" }, faceG);
      S.el("path", { d: "M-6,9 Q0,15 6,9", fill: "none", stroke: "#1B1426", "stroke-width": "2" }, faceG);
    }, { width: 220, height: 145, tailDir: "down-left" });
    S.animateThoughtBubble(tl, tb, 15.0, 4.4);
    const memFace = tb.inner.querySelector(".buvi-mem-face");
    if (memFace) {
      tl.to(memFace, { opacity: 0.12, scale: 0.75, duration: 2.2, ease: "sine.inOut" }, 16.5);
    }

    // Seasonal transitions across sky & ground
    tl.to(skyWarm, { opacity: 1, duration: 3.5 }, 4.5);
    tl.to(ground, { attr: { fill: "#7FB958" }, duration: 3.5 }, 4.5);
    tl.to(skyAut, { opacity: 1, duration: 3.5 }, 11.5);
    tl.to(ground, { attr: { fill: "#B89356" }, duration: 3.5 }, 11.5);
    tl.to(skyWin, { opacity: 1, duration: 2.5 }, 19.2);
    tl.to(ground, { attr: { fill: "#D4DEE6" }, duration: 2.5 }, 19.2);
    tl.to(skyWin, { opacity: 0, duration: 1.8 }, 22.0);
    tl.to(skyAut, { opacity: 0, duration: 1.8 }, 22.0);

    // Continuous smooth side-tracking camera pan across the 4 seasons!
    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 0.01, { x: 260, scale: 1.08 }, "none");
    ctx.camera.move(tl, 0.2, 23.5, { x: -1620, scale: 1.05 }, "sine.inOut");

    return tl;
  };
})();
