(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Extended Cut Scene 13B: The World Changes (~90 s)
  window.Scenes.scene13b = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    const card = S.createTitleCard(layers.text, "THE WORLD CHANGES", "Dunyo o’zgaraveradi", {
      x: 960,
      y: 170,
      enSize: 58,
      uzSize: 22,
      backdrop: true
    });
    S.animateTitleCard(tl, card, 0.4, 3.6);

    // Interior room framing a large window looking onto the city street
    S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "#1B2233" }, layers.sky);

    // Window aperture clip (x: 420..1620, y: 150..810)
    const clipId = "city-win-clip";
    const cp = S.el("clipPath", { id: clipId }, layers.mid);
    S.el("rect", { x: 420, y: 150, width: 1200, height: 660, rx: 12 }, cp);
    const cityWorld = S.group({ "clip-path": "url(#" + clipId + ")" }, layers.mid);

    // Outside sky shifting across decades
    const outSky = S.el("rect", { x: 400, y: 140, width: 1240, height: 680, fill: "#BFE3F2" }, cityWorld);
    S.el("rect", { x: 400, y: 690, width: 1240, height: 140, fill: "#7A7E87" }, cityWorld);

    // Era 1 (0..25s): Low clay houses & horse cart
    const era1 = S.group({}, cityWorld);
    S.el("rect", { x: 480, y: 500, width: 280, height: 190, fill: "#DEC8A4", stroke: "#1B1426", "stroke-width": "3" }, era1);
    S.el("rect", { x: 860, y: 470, width: 320, height: 220, fill: "#D4B894", stroke: "#1B1426", "stroke-width": "3" }, era1);
    const cart = S.group({ transform: "translate(360, 675)" }, era1);
    S.el("rect", { x: -48, y: -32, width: 96, height: 24, fill: "#8B5A32", stroke: "#1B1426", "stroke-width": "2.4" }, cart);
    S.el("circle", { cx: -28, cy: 0, r: 16, fill: "#5C371D", stroke: "#1B1426", "stroke-width": "2.4" }, cart);
    S.el("circle", { cx: 28, cy: 0, r: 16, fill: "#5C371D", stroke: "#1B1426", "stroke-width": "2.4" }, cart);

    // Era 2 (25..55s): Brick mid-rise buildings & vintage cars
    const era2 = S.group({ opacity: "0" }, cityWorld);
    S.el("rect", { x: 460, y: 390, width: 220, height: 300, fill: "#9E6A5A", stroke: "#1B1426", "stroke-width": "3" }, era2);
    S.el("rect", { x: 740, y: 340, width: 280, height: 350, fill: "#8E8B82", stroke: "#1B1426", "stroke-width": "3" }, era2);
    S.el("rect", { x: 1100, y: 410, width: 260, height: 280, fill: "#B0896E", stroke: "#1B1426", "stroke-width": "3" }, era2);
    const car = S.group({ transform: "translate(360, 675)" }, era2);
    S.el("path", { d: "M-55,0 L-45,-26 L20,-26 L48,-6 L60,0 Z", fill: "#4E6D8F", stroke: "#1B1426", "stroke-width": "2.4" }, car);
    S.el("circle", { cx: -30, cy: 4, r: 12, fill: "#1B1426" }, car);
    S.el("circle", { cx: 34, cy: 4, r: 12, fill: "#1B1426" }, car);

    // Era 3 (55..90s): Modern concrete & glass skyscrapers
    const era3 = S.group({ opacity: "0" }, cityWorld);
    [[470, 210, 170, 480, "#55687C"], [670, 165, 210, 525, "#6E8EA8"], [920, 185, 240, 505, "#4E6378"], [1210, 230, 190, 460, "#7AA0BE"]].forEach(function (b) {
      S.el("rect", { x: b[0], y: b[1], width: b[2], height: b[3], fill: b[4], stroke: "#1B1426", "stroke-width": "3" }, era3);
      for (let wy = b[1] + 24; wy < 660; wy += 36) {
        S.el("line", { x1: b[0] + 18, y1: wy, x2: b[0] + b[2] - 18, y2: wy, stroke: "#CBE3F5", "stroke-width": "4", opacity: "0.6" }, era3);
      }
    });

    // Window frame on top
    S.el("rect", { x: 420, y: 150, width: 1200, height: 660, rx: 12, fill: "none", stroke: "#1B1426", "stroke-width": "12" }, layers.fg);
    S.el("line", { x1: 1020, y1: 150, x2: 1020, y2: 810, stroke: "#1B1426", "stroke-width": "8" }, layers.fg);

    // Clock ticking on interior wall beside window
    const clock = P.createWallClock(layers.mid, 240, 320, { scale: 0.9 });
    P.animateClock(tl, clock, 0, 90, 1.3);

    // Unchanged Jasur watching motionless from the left side of the window
    const jasur = C.createCharacter("jasur", {
      parent: layers.chars,
      stage: "youngAdult",
      scarf: true,
      griefLevel: 0.78,
      expression: "tired",
      x: 315,
      y: 860
    });
    C.addIdleBreath(tl, jasur, 0, 90);

    // Era animations across 90 seconds
    tl.to(cart, { x: 1680, duration: 18, ease: "none" }, 2);
    tl.to(era1, { opacity: 0, duration: 4.0 }, 24);
    tl.to(era2, { opacity: 1, duration: 4.0 }, 24);
    tl.to(outSky, { attr: { fill: "#A2B4C4" }, duration: 6.0 }, 26);
    tl.to(car, { x: 1680, duration: 14, repeat: 1, ease: "none" }, 27);

    tl.to(era2, { opacity: 0, duration: 4.5 }, 55);
    tl.to(era3, { opacity: 1, duration: 4.5 }, 55);
    tl.to(outSky, { attr: { fill: "#5C6B7A" }, duration: 8.0 }, 56);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 88, { scale: 1.06, x: -30 }, "sine.inOut");
    return tl;
  };
})();
