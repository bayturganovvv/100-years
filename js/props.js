(function () {
  "use strict";

  const S = window.SVGUtils;
  const OUTLINE = "#1B1426";

  /**
   * Time Spirit (Vaqt Ruhi):
   * Small butterfly-shaped golden lantern (#FFD97A core, #FFB347 halo, gold linework wings)
   */
  function createTimeSpirit(parent, x, y, opts) {
    opts = opts || {};
    const scale = opts.scale || 1;
    const isWhiteGold = Boolean(opts.whiteGold);

    const root = S.group({
      class: "time-spirit",
      transform: "translate(" + x + "," + y + ") scale(" + scale + ")"
    }, parent);

    // Outer halo
    const halo = S.el("circle", {
      cx: 0,
      cy: 0,
      r: 44,
      fill: isWhiteGold ? "url(#grad-spirit-whitegold)" : "url(#grad-spirit-halo)",
      opacity: "0.9"
    }, root);

    const body = S.group({ class: "spirit-butterfly" }, root);

    const wingL = S.group({ class: "spirit-wing-l" }, body);
    if (window.gsap) window.gsap.set(wingL, { svgOrigin: "0 0" });
    S.el("path", {
      d: "M0,-4 C-14,-24 -34,-18 -29,0 C-26,12 -10,11 0,4 Z",
      fill: isWhiteGold ? "#FFF8E4" : "#FFD97A",
      "fill-opacity": "0.68",
      stroke: isWhiteGold ? "#FFFFFF" : "#FFF2C8",
      "stroke-width": "1.6",
      filter: "url(#glow-gold)"
    }, wingL);
    S.el("path", {
      d: "M0,4 C-10,10 -22,24 -14,28 C-7,31 -2,18 0,10 Z",
      fill: isWhiteGold ? "#FFEFA8" : "#FFB347",
      "fill-opacity": "0.65",
      stroke: "#FFF2C8",
      "stroke-width": "1.4"
    }, wingL);
    S.el("path", { d: "M-3,-2 Q-16,-10 -22,-3 M-3,4 Q-12,14 -12,22", fill: "none", stroke: "#FFF9E4", "stroke-width": "1", opacity: "0.8" }, wingL);

    const wingR = S.group({ class: "spirit-wing-r" }, body);
    if (window.gsap) window.gsap.set(wingR, { svgOrigin: "0 0" });
    S.el("path", {
      d: "M0,-4 C14,-24 34,-18 29,0 C26,12 10,11 0,4 Z",
      fill: isWhiteGold ? "#FFF8E4" : "#FFD97A",
      "fill-opacity": "0.68",
      stroke: isWhiteGold ? "#FFFFFF" : "#FFF2C8",
      "stroke-width": "1.6",
      filter: "url(#glow-gold)"
    }, wingR);
    S.el("path", {
      d: "M0,4 C10,10 22,24 14,28 C7,31 2,18 0,10 Z",
      fill: isWhiteGold ? "#FFEFA8" : "#FFB347",
      "fill-opacity": "0.65",
      stroke: "#FFF2C8",
      "stroke-width": "1.4"
    }, wingR);
    S.el("path", { d: "M3,-2 Q16,-10 22,-3 M3,4 Q12,14 12,22", fill: "none", stroke: "#FFF9E4", "stroke-width": "1", opacity: "0.8" }, wingR);

    // Glowing lantern core
    S.el("ellipse", {
      cx: 0,
      cy: 2,
      rx: 4.5,
      ry: 11,
      fill: isWhiteGold ? "#FFFFFF" : "#FFF6D4",
      filter: "url(#glow-gold)"
    }, body);

    return {
      root: root,
      halo: halo,
      body: body,
      wingL: wingL,
      wingR: wingR
    };
  }

  function animateSpiritFlutter(tl, spirit, start, dur) {
    const flaps = Math.max(2, Math.round(dur / 0.45));
    const dt = dur / flaps;
    for (let i = 0; i < flaps; i++) {
      const t = start + i * dt;
      tl.to(spirit.wingL, { scaleX: 0.45, duration: dt * 0.5, ease: "sine.inOut" }, t);
      tl.to(spirit.wingR, { scaleX: 0.45, duration: dt * 0.5, ease: "sine.inOut" }, t);
      tl.to(spirit.wingL, { scaleX: 1, duration: dt * 0.5, ease: "sine.inOut" }, t + dt * 0.5);
      tl.to(spirit.wingR, { scaleX: 1, duration: dt * 0.5, ease: "sine.inOut" }, t + dt * 0.5);
      tl.to(spirit.body, { y: i % 2 === 0 ? -5 : 4, duration: dt, ease: "sine.inOut" }, t);
    }
  }

  /**
   * Bobo's Apple Tree:
   * Stages: sapling, young, mature, blossoming, fruiting, autumn, bareGrey
   */
  function createAppleTree(parent, x, y, stage) {
    const g = S.group({
      class: "apple-tree stage-" + stage,
      transform: "translate(" + x + "," + y + ")"
    }, parent);

    if (stage === "sapling") {
      S.el("path", { d: "M-4,0 Q-2,-45 0,-85", fill: "none", stroke: "#6B4A2F", "stroke-width": "7", "stroke-linecap": "round" }, g);
      S.el("path", { d: "M0,-58 Q18,-74 28,-80", fill: "none", stroke: "#6B4A2F", "stroke-width": "4", "stroke-linecap": "round" }, g);
      S.el("ellipse", { cx: -6, cy: -88, rx: 14, ry: 9, fill: "#7BB85D", stroke: OUTLINE, "stroke-width": "2.4" }, g);
      S.el("ellipse", { cx: 12, cy: -94, rx: 12, ry: 8, fill: "#8DBF6A", stroke: OUTLINE, "stroke-width": "2.4" }, g);
      S.el("ellipse", { cx: 28, cy: -80, rx: 11, ry: 7, fill: "#7BB85D", stroke: OUTLINE, "stroke-width": "2.4" }, g);
      return { root: g };
    }

    const scale = stage === "young" ? 0.68 : 1.05;
    const isBare = stage === "bareGrey";
    const trunkColor = isBare ? "#565B63" : "#6B4A2F";

    const treeWrap = S.group({ transform: "scale(" + scale + ")" }, g);
    // Trunk + main boughs
    S.el("path", {
      d: "M-22,0 C-16,-70 -14,-145 -6,-215 L14,-215 C16,-140 20,-70 28,0 Z",
      fill: trunkColor,
      stroke: OUTLINE,
      "stroke-width": "3.4",
      "stroke-linejoin": "round"
    }, treeWrap);

    S.el("path", {
      d: "M-4,-170 Q-75,-235 -128,-252 M4,-185 Q74,-248 134,-260 M0,-200 Q-12,-275 -20,-315",
      fill: "none",
      stroke: trunkColor,
      "stroke-width": "14",
      "stroke-linecap": "round"
    }, treeWrap);
    S.el("path", {
      d: "M-4,-170 Q-75,-235 -128,-252 M4,-185 Q74,-248 134,-260 M0,-200 Q-12,-275 -20,-315",
      fill: "none",
      stroke: OUTLINE,
      "stroke-width": "3",
      "stroke-linecap": "round"
    }, treeWrap);

    if (isBare) {
      // Twigs only, bare & grey
      S.el("path", {
        d: "M-82,-226 L-120,-288 M-58,-212 L-56,-276 M82,-234 L126,-296 M46,-216 L62,-282",
        fill: "none",
        stroke: trunkColor,
        "stroke-width": "6",
        "stroke-linecap": "round"
      }, treeWrap);
      return { root: g, treeWrap: treeWrap };
    }

    const canopy = S.group({ class: "tree-canopy" }, treeWrap);
    let cMain = "#6BA556";
    let cLight = "#8DBF6A";
    if (stage === "blossoming") {
      cMain = "#7FBF8E";
      cLight = "#98D1A3";
    } else if (stage === "autumn") {
      cMain = "#C9753D";
      cLight = "#E6A550";
    }

    const blobs = [
      [-115, -260, 74, 58, cMain],
      [115, -265, 78, 60, cMain],
      [-55, -320, 86, 68, cMain],
      [58, -318, 84, 64, cMain],
      [0, -280, 102, 78, cLight],
      [-68, -238, 64, 52, cLight],
      [72, -238, 66, 54, cLight]
    ];
    blobs.forEach(function (b) {
      S.el("ellipse", {
        cx: b[0], cy: b[1], rx: b[2], ry: b[3],
        fill: b[4],
        stroke: OUTLINE,
        "stroke-width": "3.2"
      }, canopy);
    });

    if (stage === "blossoming") {
      const petals = [[-90, -270], [-40, -325], [20, -295], [85, -280], [45, -245], [-15, -250], [115, -255], [-125, -245]];
      petals.forEach(function (pt) {
        S.el("circle", { cx: pt[0], cy: pt[1], r: 9, fill: "#FAD4E2", stroke: "#E097B1", "stroke-width": "1.6" }, canopy);
        S.el("circle", { cx: pt[0], cy: pt[1], r: 3, fill: "#FFE498" }, canopy);
      });
    } else if (stage === "fruiting" || stage === "mature") {
      const apples = [[-96, -245], [-44, -295], [14, -260], [78, -272], [44, -225], [-22, -228], [114, -240]];
      apples.forEach(function (ap) {
        S.el("circle", { cx: ap[0], cy: ap[1], r: 10, fill: "#D43D37", stroke: OUTLINE, "stroke-width": "2.2" }, canopy);
        S.el("circle", { cx: ap[0] - 3, cy: ap[1] - 3, r: 2.8, fill: "#F6A6A2" }, canopy);
      });
    }

    // Slot for scarf tied around branch/trunk in Scene 17
    const scarfSlot = S.group({ class: "tree-scarf-slot", opacity: "0" }, treeWrap);
    S.el("path", {
      d: "M-16,-160 Q0,-150 18,-160 L16,-142 Q0,-132 -16,-142 Z",
      fill: "#C8302E",
      stroke: OUTLINE,
      "stroke-width": "2.8"
    }, scarfSlot);
    const scarfTailWrap = S.group({ transform: "translate(10,-144)" }, scarfSlot);
    const scarfTail = S.group({}, scarfTailWrap);
    if (window.gsap) window.gsap.set(scarfTail, { svgOrigin: "0 0" });
    S.el("path", {
      d: "M-5,0 L8,0 L16,58 L-2,58 Z",
      fill: "#C8302E",
      stroke: OUTLINE,
      "stroke-width": "2.6"
    }, scarfTail);
    S.el("line", { x1: 1, y1: 42, x2: 14, y2: 42, stroke: "#8F1D1F", "stroke-width": "4" }, scarfTail);

    return { root: g, treeWrap: treeWrap, canopy: canopy, scarfSlot: scarfSlot, scarfTail: scarfTail };
  }

  /**
   * Uzbek Courtyard House & Environment
   */
  function createCourtyard(layers, opts) {
    opts = opts || {};
    const season = opts.season || "summer";
    const isNight = opts.timeOfDay === "night";
    const isEvening = opts.timeOfDay === "evening";
    const isDesolate = opts.desolate === true;

    let skyGrad = "url(#grad-warm-sky)";
    if (isNight) skyGrad = "url(#grad-river-sky)";
    else if (season === "spring") skyGrad = "url(#grad-spring-sky)";
    else if (season === "autumn") skyGrad = "url(#grad-autumn-sky)";
    else if (season === "winter" || isDesolate) skyGrad = "url(#grad-grief-sky)";

    S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: skyGrad }, layers.sky);

    // Distant Uzbek foothills
    const hillColor = isNight ? "#121C3A" : (isDesolate ? "#4A5663" : (season === "winter" ? "#9BA8B4" : "#8FA97E"));
    S.el("path", {
      d: "M-200,720 Q340,560 760,660 T1540,610 T2160,680 L2160,1180 L-200,1180 Z",
      fill: hillColor,
      opacity: "0.72",
      filter: "url(#dof-far)"
    }, layers.far);

    // Ground grass / snow / mud
    let groundColor = "#8DBF6A";
    if (isNight) groundColor = "#1F2E28";
    else if (season === "autumn") groundColor = "#B89356";
    else if (season === "winter") groundColor = "#D8E1E8";
    else if (isDesolate) groundColor = "#5B646B";
    S.el("rect", { x: -200, y: 740, width: 2320, height: 480, fill: groundColor }, layers.ground);

    // Courtyard tiled path
    S.el("path", {
      d: "M350,780 L1450,780 L1660,1080 L180,1080 Z",
      fill: isNight ? "#2B3242" : (isDesolate ? "#6D7278" : "#D4B68C"),
      stroke: OUTLINE,
      "stroke-width": "3",
      opacity: "0.8"
    }, layers.ground);

    // Courtyard clay perimeter wall + wooden gate on right
    const wallColor = isNight ? "#3A3A4A" : (isDesolate ? "#6C727A" : "#DEC8A4");
    S.el("rect", { x: 1120, y: 540, width: 880, height: 220, fill: wallColor, stroke: OUTLINE, "stroke-width": "3.4", filter: "url(#painterly)" }, layers.mid);
    // Gate
    S.el("rect", { x: 1480, y: 505, width: 220, height: 255, rx: 6, fill: isDesolate ? "#4A4C52" : "#8B5A32", stroke: OUTLINE, "stroke-width": "3.6" }, layers.mid);
    S.el("line", { x1: 1590, y1: 505, x2: 1590, y2: 760, stroke: OUTLINE, "stroke-width": "3" }, layers.mid);

    // Traditional Uzbek Ayvan house on the left
    const houseX = opts.houseX !== undefined ? opts.houseX : 120;
    const house = S.group({ transform: "translate(" + houseX + ", 290)" }, layers.mid);
    // Main stucco wall
    S.el("rect", { x: 0, y: 90, width: 780, height: 390, fill: isNight ? "#373B4F" : (isDesolate ? "#747C84" : "#EFE0C5"), stroke: OUTLINE, "stroke-width": "3.6", filter: "url(#painterly)" }, house);
    // Raised ayvan platform
    S.el("rect", { x: -24, y: 450, width: 840, height: 38, fill: isDesolate ? "#525861" : "#B07C4A", stroke: OUTLINE, "stroke-width": "3.2" }, house);
    // Wooden roof overhang
    S.el("polygon", { points: "-36,92 828,92 800,32 -10,32", fill: isDesolate ? "#484E57" : "#7A4C2A", stroke: OUTLINE, "stroke-width": "3.8" }, house);
    // Carved wooden columns (4 columns)
    [60, 280, 520, 720].forEach(function (cx) {
      S.el("rect", { x: cx - 11, y: 92, width: 22, height: 358, fill: isDesolate ? "#4D5057" : "#C58B52", stroke: OUTLINE, "stroke-width": "3" }, house);
      S.el("polygon", { points: (cx - 24) + ",92 " + (cx + 24) + ",92 " + (cx + 12) + ",122 " + (cx - 12) + ",122", fill: isDesolate ? "#4D5057" : "#A66F3B", stroke: OUTLINE, "stroke-width": "2.6" }, house);
    });
    // Windows (warm glow in evening/night or dark when desolate)
    const winColor = (isEvening || isNight) && !isDesolate ? "#FFD98E" : (isDesolate ? "#333A42" : "#6D8FA8");
    [140, 370, 580].forEach(function (wx) {
      S.el("rect", { x: wx, y: 185, width: 110, height: 145, rx: 6, fill: winColor, stroke: OUTLINE, "stroke-width": "3.4" }, house);
      S.el("line", { x1: wx + 55, y1: 185, x2: wx + 55, y2: 330, stroke: OUTLINE, "stroke-width": "2.6" }, house);
      S.el("line", { x1: wx, y1: 255, x2: wx + 110, y2: 255, stroke: OUTLINE, "stroke-width": "2.6" }, house);
    });
    // Grape vines along roof edge
    if (!isDesolate && season !== "winter") {
      const vineColor = season === "autumn" ? "#C87D3A" : "#4E8E49";
      S.el("path", { d: "M20,92 Q120,136 220,96 Q340,144 450,94 Q580,132 720,95", fill: "none", stroke: "#58422A", "stroke-width": "4" }, house);
      [85, 160, 290, 375, 540, 650].forEach(function (vx) {
        S.el("circle", { cx: vx, cy: 114, r: 16, fill: vineColor, stroke: OUTLINE, "stroke-width": "2.2" }, house);
        if (season === "summer" || season === "autumn") {
          S.el("circle", { cx: vx + 12, cy: 128, r: 7, fill: "#69417A" }, house);
        }
      });
    }

    // Clay Tandir Oven (left courtyard)
    const tandir = S.group({ transform: "translate(950, 720)" }, layers.ground);
    S.el("path", { d: "M-42,40 C-48,-18 -26,-52 0,-52 C26,-52 48,-18 42,40 Z", fill: isDesolate ? "#6E737A" : "#C98B5A", stroke: OUTLINE, "stroke-width": "3.2" }, tandir);
    S.el("ellipse", { cx: 0, cy: -48, rx: 22, ry: 9, fill: "#382924", stroke: OUTLINE, "stroke-width": "2.8" }, tandir);

    // Optional Courtyard Basin (Hovuz) & Mirror (for Scene 7)
    if (opts.withBasin) {
      const basin = S.group({ transform: "translate(1080, 825)" }, layers.ground);
      S.el("ellipse", { cx: 0, cy: 0, rx: 95, ry: 34, fill: "#8E939C", stroke: OUTLINE, "stroke-width": "3.2" }, basin);
      S.el("ellipse", { cx: 0, cy: -2, rx: 78, ry: 24, fill: "#5BA4CF", stroke: OUTLINE, "stroke-width": "2.4" }, basin);
      // Small wall mirror beside house
      S.el("rect", { x: 850, y: 460, width: 52, height: 74, rx: 24, fill: "#C8E0F0", stroke: "#8B5A32", "stroke-width": "4" }, layers.mid);
    }

    // Optional Wedding Decorations (ikat banners, lanterns, round tables)
    if (opts.withWedding) {
      const banner = S.group({}, layers.fg);
      S.el("path", { d: "M120,170 Q960,290 1800,160", fill: "none", stroke: OUTLINE, "stroke-width": "3" }, banner);
      const ikatColors = ["#C8302E", "#FFD97A", "#2C8C7E", "#D65B92", "#4368A8", "#E68A3E"];
      for (let i = 0; i < 14; i++) {
        const bx = 200 + i * 112;
        const by = 180 + Math.sin((i / 13) * Math.PI) * 58;
        S.el("polygon", {
          points: (bx - 24) + "," + by + " " + (bx + 24) + "," + by + " " + bx + "," + (by + 48),
          fill: ikatColors[i % ikatColors.length],
          stroke: OUTLINE,
          "stroke-width": "2.4"
        }, banner);
        if (i % 2 === 0) {
          S.el("circle", { cx: bx, cy: by + 64, r: 16, fill: "#FFE48A", stroke: OUTLINE, "stroke-width": "2.4", filter: "url(#glow-gold)" }, banner);
        }
      }
    }

    return { house: house };
  }

  /**
   * River Backdrop (Scene 1 & Scene 16 exact framing match!)
   */
  function createRiverScene(layers) {
    S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "url(#grad-river-sky)" }, layers.sky);

    // Huge moon + atmospheric halo
    S.el("circle", { cx: 1340, cy: 250, r: 240, fill: "url(#grad-moon-halo)" }, layers.sky);
    S.el("circle", { cx: 1340, cy: 250, r: 108, fill: "#DDE6FF", stroke: "rgba(255,255,255,0.5)", "stroke-width": "2" }, layers.sky);
    // Faint moon craters
    S.el("circle", { cx: 1310, cy: 225, r: 18, fill: "rgba(160, 178, 220, 0.35)" }, layers.sky);
    S.el("circle", { cx: 1368, cy: 274, r: 26, fill: "rgba(160, 178, 220, 0.28)" }, layers.sky);

    // Distant night mountains
    S.el("path", {
      d: "M-200,620 Q220,480 580,570 T1240,515 T1780,565 L2120,620 L2120,760 L-200,760 Z",
      fill: "#10183A",
      filter: "url(#dof-far)"
    }, layers.far);

    // Mid trees silhouettes
    S.el("path", {
      d: "M-120,650 Q40,540 160,640 Q280,560 400,645 L2100,655 L2100,730 L-120,730 Z",
      fill: "#0B122E"
    }, layers.mid);

    // Quiet river water
    S.el("rect", { x: -200, y: 650, width: 2320, height: 480, fill: "url(#grad-river-water)" }, layers.ground);

    // Moon reflection ripples
    const ripples = S.group({ class: "river-ripples" }, layers.ground);
    for (let i = 0; i < 9; i++) {
      const rw = 160 - i * 12;
      S.el("ellipse", {
        class: "river-ripple",
        cx: 1340 + (i % 2 === 0 ? -6 : 6),
        cy: 685 + i * 28,
        rx: rw,
        ry: 4 + (i % 2),
        fill: "#DDE6FF",
        opacity: (0.34 - i * 0.03).toFixed(2)
      }, ripples);
    }

    // River bank on left where Jasur sits
    S.el("path", {
      d: "M-160,720 Q280,715 580,790 Q790,850 960,1090 L-160,1090 Z",
      fill: "#0E1733",
      stroke: OUTLINE,
      "stroke-width": "3.6"
    }, layers.ground);

    // Foreground swaying reeds (left & right corners)
    const reeds = [];
    const reedSpecs = [
      [110, 1085, -18, 220], [160, 1085, 8, 250], [215, 1085, 14, 195],
      [1720, 1085, -16, 240], [1775, 1085, -6, 280], [1830, 1085, 12, 210]
    ];
    reedSpecs.forEach(function (rs) {
      const rg = S.group({ transform: "translate(" + rs[0] + "," + rs[1] + ")", filter: "url(#dof-near)" }, layers.fg);
      rg.style.transformOrigin = "0px 0px";
      S.el("path", {
        d: "M0,0 Q" + rs[2] + "," + (-rs[3] * 0.55) + " " + (rs[2] * 1.4) + "," + (-rs[3]),
        fill: "none",
        stroke: "#090F24",
        "stroke-width": "7",
        "stroke-linecap": "round"
      }, rg);
      S.el("ellipse", { cx: rs[2] * 1.3, cy: -rs[3] + 18, rx: 6, ry: 22, fill: "#1B264A" }, rg);
      reeds.push(rg);
    });

    return { ripples: ripples, reeds: reeds };
  }

  /**
   * Wall Clock (ticks in normal/life scenes, stops in Scene 15)
   */
  function createWallClock(parent, x, y, opts) {
    opts = opts || {};
    const stopped = Boolean(opts.stopped);
    const scale = opts.scale || 1;
    const g = S.group({
      class: "wall-clock",
      transform: "translate(" + x + "," + y + ") scale(" + scale + ")"
    }, parent);

    // Wooden casing
    S.el("rect", { x: -38, y: -44, width: 76, height: 148, rx: 14, fill: stopped ? "#555961" : "#7A4C2A", stroke: OUTLINE, "stroke-width": "3.2" }, g);
    // Pendulum window
    S.el("rect", { x: -20, y: 36, width: 40, height: 58, rx: 6, fill: "#1F1B24", stroke: OUTLINE, "stroke-width": "2.4" }, g);

    const pendulumWrap = S.group({ transform: "translate(0, 38)" }, g);
    const pendulum = S.group({}, pendulumWrap);
    if (window.gsap) window.gsap.set(pendulum, { svgOrigin: "0 0" });
    S.el("line", { x1: 0, y1: 0, x2: 0, y2: 42, stroke: stopped ? "#7A7E85" : "#D1A64A", "stroke-width": "3" }, pendulum);
    S.el("circle", { cx: 0, cy: 44, r: 9, fill: stopped ? "#82868D" : "#E6BF5C", stroke: OUTLINE, "stroke-width": "2.2" }, pendulum);

    // Clock face
    S.el("circle", { cx: 0, cy: -8, r: 28, fill: stopped ? "#D2D5D9" : "#FAF3E4", stroke: OUTLINE, "stroke-width": "3" }, g);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      S.el("circle", { cx: Math.sin(a) * 21, cy: -8 - Math.cos(a) * 21, r: 1.8, fill: OUTLINE }, g);
    }

    const hourHand = S.el("line", { x1: 0, y1: -8, x2: 0, y2: -22, stroke: OUTLINE, "stroke-width": "3", "stroke-linecap": "round" }, g);
    if (window.gsap) window.gsap.set(hourHand, { svgOrigin: "0 -8" });
    const minHand = S.el("line", { x1: 0, y1: -8, x2: 14, y2: -14, stroke: "#8F1D1F", "stroke-width": "2.2", "stroke-linecap": "round" }, g);
    if (window.gsap) window.gsap.set(minHand, { svgOrigin: "0 -8" });
    S.el("circle", { cx: 0, cy: -8, r: 3, fill: OUTLINE }, g);

    return { root: g, pendulum: pendulum, hourHand: hourHand, minHand: minHand, stopped: stopped };
  }

  function animateClock(tl, clock, start, dur, speed) {
    if (!clock || clock.stopped) return;
    speed = speed || 1;
    const ticks = Math.max(2, Math.round(dur * speed));
    const dt = dur / ticks;
    for (let i = 0; i < ticks; i++) {
      const ang = i % 2 === 0 ? 15 : -15;
      tl.to(clock.pendulum, { rotation: ang, duration: dt, ease: "sine.inOut" }, start + i * dt);
    }
    tl.to(clock.minHand, { rotation: 360 * (dur / 12) * speed, duration: dur, ease: "none" }, start);
    tl.to(clock.hourHand, { rotation: 30 * (dur / 12) * speed, duration: dur, ease: "none" }, start);
  }

  /**
   * Carved Uzbek Hillside Cemetery Graves (Scene 12 & 15)
   */
  function createGraves(layers, names, opts) {
    opts = opts || {};
    S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "url(#grad-grief-sky)" }, layers.sky);

    // Distant misty hills
    S.el("path", {
      d: "M-200,660 Q480,500 980,620 T2140,580 L2140,1150 L-200,1150 Z",
      fill: "#3E4B59",
      filter: "url(#dof-far)"
    }, layers.far);

    // Hillside foreground slope
    S.el("path", {
      d: "M-180,760 Q680,660 1280,710 T2120,740 L2120,1160 L-180,1160 Z",
      fill: "#434F52",
      stroke: OUTLINE,
      "stroke-width": "3.6"
    }, layers.ground);

    const count = names.length;
    const startX = 960 - ((count - 1) * 235) / 2;
    const graves = [];

    names.forEach(function (name, idx) {
      const gx = startX + idx * 235;
      const gy = 745 + (idx % 2) * 14;
      const gg = S.group({ transform: "translate(" + gx + "," + gy + ")" }, layers.ground);

      // Soil mound
      S.el("ellipse", { cx: 0, cy: 20, rx: 82, ry: 22, fill: "#384145", stroke: OUTLINE, "stroke-width": "2.6" }, gg);

      // Carved wooden marker / headstone
      S.el("path", {
        d: "M-44,12 L-44,-92 Q0,-122 44,-92 L44,12 Z",
        fill: "#6F584A",
        stroke: OUTLINE,
        "stroke-width": "3.2",
        "stroke-linejoin": "round"
      }, gg);
      // Decorative inner arch
      S.el("path", {
        d: "M-34,4 L-34,-82 Q0,-106 34,-82 L34,4",
        fill: "none",
        stroke: "#D1A64A",
        "stroke-width": "1.8",
        opacity: "0.7"
      }, gg);

      // Grave name (explicitly allowed text per prompt)
      const parts = name.split(" ");
      const label = S.el("text", {
        x: 0,
        y: parts.length > 1 ? -54 : -44,
        "text-anchor": "middle",
        fill: "#F3EBDD",
        "font-family": '"Cormorant Garamond", Georgia, serif',
        "font-size": "18",
        "font-weight": "600"
      }, gg);
      if (parts.length > 1) {
        const sp1 = S.el("tspan", { x: 0, dy: 0 }, label);
        sp1.textContent = parts[0];
        const sp2 = S.el("tspan", { x: 0, dy: 21 }, label);
        sp2.textContent = parts.slice(1).join(" ");
      } else {
        label.textContent = name;
      }

      // Flowers & small glowing lantern
      S.el("circle", { cx: -22, cy: 14, r: 7, fill: "#D4647B", stroke: OUTLINE, "stroke-width": "1.8" }, gg);
      S.el("circle", { cx: -10, cy: 17, r: 6, fill: "#E5B454", stroke: OUTLINE, "stroke-width": "1.8" }, gg);
      // Small lantern
      S.el("rect", { x: 24, y: -4, width: 16, height: 20, rx: 4, fill: "#FFD97A", stroke: OUTLINE, "stroke-width": "2", filter: "url(#glow-gold)" }, gg);

      graves.push(gg);
    });

    return { graves: graves };
  }

  /**
   * Bedroom Interior (Childhood, Bobo's room, Wedding Eve, Empty/Lonely House)
   */
  function createBedroom(layers, opts) {
    opts = opts || {};
    const mood = opts.mood || "night"; // night, dawn, warm, desolate, dark
    const isDark = mood === "night" || mood === "dark";
    const isDesolate = mood === "desolate";

    const wallBg = isDark ? "#13192D" : (isDesolate ? "#4A525C" : (mood === "dawn" ? "#F7D9C0" : "#E6D2B5"));
    const floorBg = isDark ? "#0D1120" : (isDesolate ? "#383F47" : "#A67649");

    S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: wallBg }, layers.sky);
    S.el("rect", { x: -200, y: 760, width: 2320, height: 420, fill: floorBg, stroke: OUTLINE, "stroke-width": "3" }, layers.ground);

    // Window showing outside sky & tree silhouette
    const winX = opts.winX || 1240;
    const winY = 200;
    const winSky = mood === "dawn" ? "url(#grad-dawn-sky)" : (isDark ? "#0B1026" : (isDesolate ? "#5C6B7A" : "#BFE3F2"));
    const winGroup = S.group({ transform: "translate(" + winX + "," + winY + ")" }, layers.mid);
    S.el("rect", { x: 0, y: 0, width: 320, height: 340, rx: 10, fill: winSky, stroke: OUTLINE, "stroke-width": "5" }, winGroup);
    // Optional tree visible outside window (clipped cleanly to window glass)
    if (opts.showTree) {
      const clipId = "win-clip-" + Math.random().toString(36).slice(2, 9);
      const cp = S.el("clipPath", { id: clipId }, winGroup);
      S.el("rect", { x: 4, y: 4, width: 312, height: 332, rx: 6 }, cp);
      const winInner = S.group({ "clip-path": "url(#" + clipId + ")" }, winGroup);
      createAppleTree(winInner, 175, 340, isDesolate ? "bareGrey" : "mature");
    }
    S.el("line", { x1: 160, y1: 0, x2: 160, y2: 340, stroke: OUTLINE, "stroke-width": "4" }, winGroup);
    S.el("line", { x1: 0, y1: 170, x2: 320, y2: 170, stroke: OUTLINE, "stroke-width": "4" }, winGroup);

    // Bed (unless empty house only)
    let bed = null;
    if (opts.withBed !== false) {
      const bx = opts.bedX || 320;
      const by = 660;
      bed = S.group({ transform: "translate(" + bx + "," + by + ")" }, layers.ground);
      S.el("rect", { x: 0, y: -70, width: 26, height: 180, rx: 6, fill: isDesolate ? "#4A4E57" : "#7A4C2A", stroke: OUTLINE, "stroke-width": "3.4" }, bed);
      S.el("rect", { x: 400, y: -20, width: 24, height: 130, rx: 6, fill: isDesolate ? "#4A4E57" : "#7A4C2A", stroke: OUTLINE, "stroke-width": "3.4" }, bed);
      S.el("rect", { x: 20, y: 20, width: 386, height: 64, rx: 10, fill: isDark ? "#283554" : "#EAE4D6", stroke: OUTLINE, "stroke-width": "3.2" }, bed);
      // Blanket
      const blanket = opts.whiteSheet ? "#F2F4F7" : (isDark ? "#334873" : "#C96A58");
      S.el("rect", { x: 85, y: 14, width: 318, height: 66, rx: 12, fill: blanket, stroke: OUTLINE, "stroke-width": "3" }, bed);
      // Pillow
      S.el("ellipse", { cx: 64, cy: 14, rx: 38, ry: 18, fill: "#F6F3EB", stroke: OUTLINE, "stroke-width": "2.8" }, bed);
    }

    return { winGroup: winGroup, bed: bed };
  }

  /**
   * Hospital Room (Scene 11)
   */
  function createHospitalRoom(layers) {
    S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "#384654" }, layers.sky);
    S.el("rect", { x: -200, y: 760, width: 2320, height: 420, fill: "#2B3642", stroke: OUTLINE, "stroke-width": "3" }, layers.ground);

    // Rainy window
    S.el("rect", { x: 1240, y: 190, width: 340, height: 340, rx: 10, fill: "#232F3B", stroke: OUTLINE, "stroke-width": "5" }, layers.mid);
    S.el("line", { x1: 1410, y1: 190, x2: 1410, y2: 530, stroke: OUTLINE, "stroke-width": "4" }, layers.mid);

    // Hospital Bed
    const bed = S.group({ transform: "translate(540, 660)" }, layers.ground);
    S.el("rect", { x: 0, y: -40, width: 20, height: 150, rx: 4, fill: "#8DA1B5", stroke: OUTLINE, "stroke-width": "3" }, bed);
    S.el("rect", { x: 420, y: -10, width: 18, height: 120, rx: 4, fill: "#8DA1B5", stroke: OUTLINE, "stroke-width": "3" }, bed);
    S.el("rect", { x: 16, y: 20, width: 410, height: 55, rx: 8, fill: "#EEF3F7", stroke: OUTLINE, "stroke-width": "3" }, bed);
    const sheet = S.el("rect", { x: 80, y: 16, width: 342, height: 56, rx: 10, fill: "#DDE6EE", stroke: OUTLINE, "stroke-width": "2.8" }, bed);
    S.el("ellipse", { cx: 60, cy: 14, rx: 38, ry: 16, fill: "#FFFFFF", stroke: OUTLINE, "stroke-width": "2.6" }, bed);

    // IV Stand
    S.el("line", { x1: 480, y1: 260, x2: 480, y2: 770, stroke: "#A3B4C4", "stroke-width": "5" }, layers.mid);
    S.el("rect", { x: 468, y: 290, width: 24, height: 42, rx: 6, fill: "#CBE3F5", stroke: OUTLINE, "stroke-width": "2.2" }, layers.mid);

    return { bed: bed, sheet: sheet };
  }

  /**
   * University Garden (Scene 8)
   */
  function createUniversityGarden(layers) {
    S.el("rect", { x: -200, y: -150, width: 2320, height: 1380, fill: "url(#grad-spring-sky)" }, layers.sky);
    S.el("rect", { x: -200, y: 740, width: 2320, height: 450, fill: "#7FBF8E" }, layers.ground);

    // University facade with arches
    const bldg = S.group({ transform: "translate(320, 210)" }, layers.far);
    S.el("rect", { x: 0, y: 40, width: 1280, height: 490, fill: "#F2E7D5", stroke: OUTLINE, "stroke-width": "3.4", filter: "url(#painterly)" }, bldg);
    S.el("polygon", { points: "460,40 640,-45 820,40", fill: "#C97D56", stroke: OUTLINE, "stroke-width": "3.4" }, bldg);
    for (let i = 0; i < 6; i++) {
      const ax = 90 + i * 190;
      S.el("path", { d: "M" + ax + ",530 L" + ax + ",290 Q" + (ax + 55) + ",220 " + (ax + 110) + ",290 L" + (ax + 110) + ",530 Z", fill: "#7D9AB0", stroke: OUTLINE, "stroke-width": "3" }, bldg);
    }

    // Cherry blossom trees flanking the walkway
    [220, 1680].forEach(function (tx) {
      const tg = S.group({ transform: "translate(" + tx + ", 760)" }, layers.mid);
      S.el("path", { d: "M-16,0 L-10,-260 L12,-260 L18,0 Z", fill: "#6B4A2F", stroke: OUTLINE, "stroke-width": "3" }, tg);
      S.el("ellipse", { cx: -30, cy: -290, rx: 110, ry: 75, fill: "#F6C1D1", stroke: OUTLINE, "stroke-width": "3" }, tg);
      S.el("ellipse", { cx: 40, cy: -310, rx: 105, ry: 72, fill: "#FAD8E3", stroke: OUTLINE, "stroke-width": "3" }, tg);
      S.el("ellipse", { cx: 0, cy: -245, rx: 95, ry: 60, fill: "#F2B0C4", stroke: OUTLINE, "stroke-width": "3" }, tg);
    });

    // Park walkway & wooden bench
    S.el("path", { d: "M-120,860 L2040,860 L2040,1080 L-120,1080 Z", fill: "#E6D8C3", stroke: OUTLINE, "stroke-width": "3" }, layers.ground);
    const bench = S.group({ transform: "translate(960, 790)" }, layers.ground);
    S.el("rect", { x: -170, y: -55, width: 340, height: 22, rx: 5, fill: "#C58B52", stroke: OUTLINE, "stroke-width": "3" }, bench);
    S.el("rect", { x: -180, y: -15, width: 360, height: 18, rx: 5, fill: "#C58B52", stroke: OUTLINE, "stroke-width": "3" }, bench);
    S.el("rect", { x: -150, y: -60, width: 14, height: 105, fill: "#464952", stroke: OUTLINE, "stroke-width": "2.6" }, bench);
    S.el("rect", { x: 136, y: -60, width: 14, height: 105, fill: "#464952", stroke: OUTLINE, "stroke-width": "2.6" }, bench);

    return { bench: bench };
  }

  window.Props = {
    createTimeSpirit: createTimeSpirit,
    animateSpiritFlutter: animateSpiritFlutter,
    createAppleTree: createAppleTree,
    createCourtyard: createCourtyard,
    createRiverScene: createRiverScene,
    createWallClock: createWallClock,
    animateClock: animateClock,
    createGraves: createGraves,
    createBedroom: createBedroom,
    createHospitalRoom: createHospitalRoom,
    createUniversityGarden: createUniversityGarden
  };
})();
