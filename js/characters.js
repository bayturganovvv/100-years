(function () {
  "use strict";

  const S = window.SVGUtils;
  const OUTLINE = "#1B1426";

  const CHAR_SPECS = {
    jasur: {
      skin: "#E8B98F",
      hair: "#1A1411",
      eye: "#2B1B14",
      shirtChild: "#F2EFE8",
      shortsChild: "#243B6B",
      jacketAdult: "#3A3F4F",
      shirtAdult: "#D9CDB8",
      trousersAdult: "#252936",
      neverAgesAfterWish: true
    },
    bobo: {
      skin: "#D9A77C",
      hair: "#F1EEE6",
      eye: "#2B1B14",
      chapan: "#6D7B8A",
      chapanGold: "#D1A64A",
      stick: "#6B4A2F"
    },
    buvi: {
      skin: "#E2B28A",
      hair: "#ECE8DF",
      eye: "#2B1B14",
      scarf: "#F4F1EA",
      dress: "#3E6B5A"
    },
    ota: {
      skin: "#DDA97E",
      hair: "#15110F",
      eye: "#2B1B14",
      shirt: "#4F6D8F"
    },
    ona: {
      skin: "#EDBE97",
      hair: "#181311",
      eye: "#2B1B14",
      dress: "#7FB2D9"
    },
    madina: {
      skin: "#ECC19B",
      hair: "#2A1A14",
      eye: "#4A2C1D",
      uniDress: "#3F8F6B",
      weddingDress: "#F8F4EC"
    },
    ali: {
      skin: "#E9BC94",
      hair: "#1F1612",
      eye: "#2B1B14",
      shirt: "#D47C52",
      pants: "#2F4562"
    },
    zuhra: {
      skin: "#ECC29C",
      hair: "#231712",
      eye: "#2B1B14",
      dress: "#D8738E",
      ribbon: "#C8302E"
    },
    friend1: { skin: "#E5B48A", hair: "#2B1E18", eye: "#2B1B14", shirt: "#E2A84B", pants: "#344157", glasses: true },
    friend2: { skin: "#ECC39E", hair: "#3A261B", eye: "#2B1B14", shirt: "#4C9389", pants: "#2B3749", chubby: true },
    friend3: { skin: "#F0C9A8", hair: "#241714", eye: "#3B241A", shirt: "#9A7EB8", pants: "#2F3A4D", ponytail: true, tall: true },
    friend4: { skin: "#DCA77B", hair: "#1B1513", eye: "#2B1B14", shirt: "#6D8A58", pants: "#313640", spiky: true },
    doctor: { skin: "#E5B790", hair: "#3C3E47", eye: "#2B1B14", coat: "#F4F6FA", shirt: "#6E8EA8" },
    musician: { skin: "#DAA87E", hair: "#221916", eye: "#2B1B14", chapan: "#8D3B46" }
  };

  function getStageMetrics(stage, id) {
    // 4-head-tall stylized storybook proportions (anchor at feet = y:0)
    const map = {
      baby: { scale: 0.42, torsoH: 40, legH: 14, headR: 26, width: 1.0 },
      child: { scale: 0.68, torsoH: 56, legH: 56, headR: 33, width: 0.96 },
      teen: { scale: 0.88, torsoH: 68, legH: 76, headR: 31, width: 0.96 },
      youngAdult: { scale: 1.0, torsoH: 74, legH: 88, headR: 32, width: 1.0 },
      middleAged: { scale: 1.01, torsoH: 75, legH: 86, headR: 32, width: 1.06 },
      old: { scale: 0.95, torsoH: 70, legH: 80, headR: 31, width: 0.98 }
    };
    const m = Object.assign({}, map[stage] || map.youngAdult);
    if (id === "bobo") {
      m.scale *= 1.07;
    } else if (id === "buvi") {
      m.scale *= 0.88;
    } else if (id === "friend2") {
      m.width *= 1.24;
    } else if (id === "friend3") {
      m.scale *= 1.06;
    }
    return m;
  }

  function createCharacter(id, opts) {
    opts = opts || {};
    const spec = CHAR_SPECS[id] || CHAR_SPECS.jasur;
    const stage = opts.stage || (id === "bobo" || id === "buvi" ? "old" : "youngAdult");
    const metrics = getStageMetrics(stage, id);
    const hasScarf = opts.scarf !== undefined ? opts.scarf : (id === "jasur" && stage !== "baby");
    const outfit = opts.outfit || stage;
    const griefLevel = opts.griefLevel || 0;
    const x = opts.x || 0;
    const y = opts.y || 0;
    const flip = opts.flip ? -1 : 1;

    const root = S.group({
      class: "character-rig char-" + id + " stage-" + stage
    }, opts.parent || null);
    if (window.gsap) {
      window.gsap.set(root, { x: x, y: y });
    } else {
      root.setAttribute("transform", "translate(" + x + "," + y + ")");
    }

    const scaleWrap = S.group({}, root);
    if (window.gsap) {
      window.gsap.set(scaleWrap, { scaleX: metrics.scale * flip, scaleY: metrics.scale });
    } else {
      scaleWrap.setAttribute("transform", "scale(" + (metrics.scale * flip) + "," + metrics.scale + ")");
    }

    // Subtle ground contact shadow
    S.el("ellipse", {
      cx: 0,
      cy: 3,
      rx: stage === "baby" ? 26 : 30,
      ry: 7,
      fill: "rgba(12, 14, 24, 0.28)"
    }, scaleWrap);

    // Baby special swaddled bundle rig (with full facial expressions)
    if (stage === "baby") {
      const bundle = buildBabyRig(id, spec, hasScarf);
      scaleWrap.appendChild(bundle.body);
      const rig = {
        id: id,
        stage: stage,
        root: root,
        scaleWrap: scaleWrap,
        parts: bundle,
        baseX: x,
        baseY: y,
        baseScale: metrics.scale,
        flip: flip
      };
      setExpression(rig, opts.expression || "happy");
      return rig;
    }

    const body = S.group({ class: "char-body" }, scaleWrap);
    if (window.gsap) window.gsap.set(body, { svgOrigin: "0 0" });
    const hipY = -metrics.legH;
    const shoulderY = hipY - metrics.torsoH + 10;
    const headY = hipY - metrics.torsoH - metrics.headR + 4;
    const tw = 23 * metrics.width;

    // Hair back layer (for braids/ponytail/long hair)
    const hairBack = S.group({ transform: "translate(0," + headY + ")" }, body);
    buildHairBack(id, stage, spec, hairBack);

    // Legs (behind torso)
    const legL = buildLeg(-tw * 0.44, hipY, metrics.legH, id, stage, spec, outfit);
    const legR = buildLeg(tw * 0.44, hipY, metrics.legH, id, stage, spec, outfit);
    body.appendChild(legL.wrap);
    body.appendChild(legR.wrap);

    // Back arm
    const armL = buildArm(-tw * 0.92, shoulderY, id, stage, spec, outfit, griefLevel);
    body.appendChild(armL.wrap);

    // Torso + Outfit (wrapper holds hipY offset so torso animates around 0,0)
    const torsoWrap = S.group({ transform: "translate(0," + hipY + ")" }, body);
    const torso = S.group({ class: "char-torso" }, torsoWrap);
    if (window.gsap) window.gsap.set(torso, { svgOrigin: "0 0" });
    buildTorso(id, stage, spec, outfit, metrics.torsoH, tw, griefLevel, torso);

    // Red wool scarf (Jasur's signature motif)
    let scarfTail1 = null;
    let scarfTail2 = null;
    let scarfWrap = null;
    if (hasScarf) {
      scarfWrap = S.group({ transform: "translate(0," + (-metrics.torsoH + 6) + ")" }, torso);
      const scarfFill = griefLevel > 0.5 ? "#9D2B2B" : "url(#grad-scarf)";
      const stripe = griefLevel > 0.5 ? "#6C191A" : "#8F1D1F";

      const st1Wrap = S.group({ transform: "translate(10, 6)" }, scarfWrap);
      scarfTail1 = S.group({}, st1Wrap);
      if (window.gsap) window.gsap.set(scarfTail1, { svgOrigin: "0 0" });
      S.el("path", {
        d: "M-6,0 L11,0 L15,44 L-4,44 Z",
        fill: scarfFill,
        stroke: OUTLINE,
        "stroke-width": "2.8",
        "stroke-linejoin": "round"
      }, scarfTail1);
      S.el("line", { x1: -2, y1: 30, x2: 12, y2: 30, stroke: stripe, "stroke-width": "4" }, scarfTail1);
      S.el("path", { d: "M-2,44 L-2,51 M3,44 L3,52 M8,44 L8,52 M13,44 L13,51", stroke: stripe, "stroke-width": "2.2", "stroke-linecap": "round" }, scarfTail1);

      const st2Wrap = S.group({ transform: "translate(-10, 8)" }, scarfWrap);
      scarfTail2 = S.group({}, st2Wrap);
      if (window.gsap) window.gsap.set(scarfTail2, { svgOrigin: "0 0" });
      S.el("path", {
        d: "M-7,0 L8,0 L6,34 L-9,34 Z",
        fill: stripe,
        stroke: OUTLINE,
        "stroke-width": "2.6",
        "stroke-linejoin": "round"
      }, scarfTail2);

      // Neck wrap loop
      S.el("rect", {
        x: -tw * 0.9,
        y: -7,
        width: tw * 1.8,
        height: 17,
        rx: 8,
        fill: scarfFill,
        stroke: OUTLINE,
        "stroke-width": "3"
      }, scarfWrap);
      S.el("line", { x1: -tw * 0.55, y1: -5, x2: -tw * 0.45, y2: 9, stroke: stripe, "stroke-width": "3.5" }, scarfWrap);
      S.el("line", { x1: tw * 0.35, y1: -5, x2: tw * 0.45, y2: 9, stroke: stripe, "stroke-width": "3.5" }, scarfWrap);
    }

    // Head Group (placed via headWrap so head animates around 0,0)
    const headWrap = S.group({ transform: "translate(0," + headY + ")" }, body);
    const headGroup = S.group({ class: "char-head" }, headWrap);
    if (window.gsap) window.gsap.set(headGroup, { svgOrigin: "0 " + metrics.headR });

    const headParts = buildHead(id, stage, spec, outfit, metrics.headR, griefLevel, headGroup);

    // Front arm
    const armR = buildArm(tw * 0.92, shoulderY, id, stage, spec, outfit, griefLevel);
    body.appendChild(armR.wrap);

    // Walking stick for Bobo
    let stick = null;
    if (id === "bobo" && opts.stick !== false) {
      stick = S.group({ transform: "translate(" + (tw * 0.92 + 12) + "," + (shoulderY + 46) + ")" }, body);
      S.el("path", {
        d: "M0,-4 C0,-12 12,-12 12,-4 L12,78",
        fill: "none",
        stroke: spec.stick,
        "stroke-width": "6",
        "stroke-linecap": "round"
      }, stick);
      S.el("path", {
        d: "M0,-4 C0,-12 12,-12 12,-4 L12,78",
        fill: "none",
        stroke: OUTLINE,
        "stroke-width": "2",
        "stroke-linecap": "round",
        opacity: "0.7"
      }, stick);
    }

    const rig = {
      id: id,
      stage: stage,
      metrics: metrics,
      griefLevel: griefLevel,
      root: root,
      scaleWrap: scaleWrap,
      baseX: x,
      baseY: y,
      baseScale: metrics.scale,
      flip: flip,
      parts: {
        body: body,
        torso: torso,
        head: headGroup,
        hairBack: hairBack,
        scarfWrap: scarfWrap,
        scarfTail1: scarfTail1,
        scarfTail2: scarfTail2,
        legL: legL.group,
        shinL: legL.shin,
        legR: legR.group,
        shinR: legR.shin,
        armL: armL.group,
        forearmL: armL.forearm,
        armR: armR.group,
        forearmR: armR.forearm,
        stick: stick,
        eyesOpen: headParts.eyesOpen,
        eyesHappy: headParts.eyesHappy,
        eyesClosed: headParts.eyesClosed,
        brows: headParts.brows,
        browL: headParts.browL,
        browR: headParts.browR,
        mouth: headParts.mouth,
        tears: headParts.tears,
        blush: headParts.blush,
        eyebags: headParts.eyebags
      }
    };

    setExpression(rig, opts.expression || "neutral");
    if (opts.pose) {
      setPose(rig, opts.pose);
    }
    return rig;
  }

  function buildBabyRig(id, spec, hasScarf) {
    const body = S.group({ class: "char-body" });
    // Swaddle blanket
    S.el("path", {
      d: "M-24,-10 C-26,-52 26,-52 24,-10 C22,8 -22,8 -24,-10 Z",
      fill: id === "jasur" ? "#EAE4D3" : "#F3E5D8",
      stroke: OUTLINE,
      "stroke-width": "3"
    }, body);
    if (hasScarf) {
      S.el("path", {
        d: "M-22,-42 Q0,-34 22,-42 L20,-28 Q0,-20 -20,-28 Z",
        fill: "#C8302E",
        stroke: OUTLINE,
        "stroke-width": "2.6"
      }, body);
      S.el("path", {
        d: "M8,-34 L18,-10 L10,-8 L2,-30 Z",
        fill: "#C8302E",
        stroke: OUTLINE,
        "stroke-width": "2.4"
      }, body);
    }
    const head = S.group({ transform: "translate(0,-62)" }, body);
    const hp = buildHead(id, "baby", spec, "baby", 26, 0, head);
    return {
      body: body,
      head: head,
      eyesOpen: hp.eyesOpen,
      eyesHappy: hp.eyesHappy,
      eyesClosed: hp.eyesClosed,
      brows: hp.brows,
      browL: hp.browL,
      browR: hp.browR,
      mouth: hp.mouth,
      tears: hp.tears,
      blush: hp.blush,
      eyebags: hp.eyebags
    };
  }

  function buildLeg(x, y, legH, id, stage, spec, outfit) {
    const wrap = S.group({ transform: "translate(" + x + "," + y + ")" });
    const g = S.group({}, wrap);
    if (window.gsap) window.gsap.set(g, { svgOrigin: "0 0" });
    const upperH = legH * 0.54;
    const lowerH = legH * 0.46;

    let pantColor = "#2A3242";
    if (id === "jasur" && stage === "child") pantColor = spec.shortsChild;
    else if (id === "jasur" && stage === "teen") pantColor = "#22345B";
    else if (id === "jasur") pantColor = spec.trousersAdult;
    else if (spec.pants) pantColor = spec.pants;
    else if (id === "bobo") pantColor = "#424954";
    else if (id === "ota") pantColor = "#343E4F";

    const isSkirtOrRobe = (id === "ona" || id === "buvi" || id === "madina" || id === "zuhra" || id === "bobo" || id === "musician") && outfit !== "pants";

    // Upper thigh
    S.el("rect", {
      x: -7,
      y: 0,
      width: 14,
      height: upperH + 4,
      rx: 6,
      fill: isSkirtOrRobe && id !== "bobo" ? spec.skin : pantColor,
      stroke: OUTLINE,
      "stroke-width": "2.8"
    }, g);

    const shinWrap = S.group({ transform: "translate(0," + upperH + ")" }, g);
    const shin = S.group({}, shinWrap);
    if (window.gsap) window.gsap.set(shin, { svgOrigin: "0 0" });
    const shinColor = (id === "jasur" && stage === "child") ? spec.skin : (isSkirtOrRobe && id !== "bobo" ? spec.skin : pantColor);
    S.el("rect", {
      x: -6,
      y: 0,
      width: 12,
      height: lowerH - 4,
      rx: 5,
      fill: shinColor,
      stroke: OUTLINE,
      "stroke-width": "2.8"
    }, shin);

    // Shoe
    S.el("path", {
      d: "M-7," + (lowerH - 8) + " L10," + (lowerH - 8) + " C15," + (lowerH - 8) + " 16," + lowerH + " 10," + lowerH + " L-8," + lowerH + " Z",
      fill: "#2A211F",
      stroke: OUTLINE,
      "stroke-width": "2.6",
      "stroke-linejoin": "round"
    }, shin);

    return { wrap: wrap, group: g, shin: shin };
  }

  function buildArm(x, y, id, stage, spec, outfit, griefLevel) {
    const wrap = S.group({ transform: "translate(" + x + "," + y + ")" });
    const g = S.group({}, wrap);
    if (window.gsap) window.gsap.set(g, { svgOrigin: "0 0" });

    let sleeveColor = spec.skin;
    if (id === "jasur") {
      sleeveColor = stage === "child" || stage === "teen" ? spec.shirtChild : spec.jacketAdult;
    } else if (id === "bobo") {
      sleeveColor = spec.chapan;
    } else if (id === "buvi") {
      sleeveColor = spec.dress;
    } else if (id === "ota") {
      sleeveColor = spec.shirt;
    } else if (id === "ona") {
      sleeveColor = spec.dress;
    } else if (id === "madina") {
      sleeveColor = outfit === "wedding" ? spec.weddingDress : (stage === "old" ? "#8E7A84" : spec.uniDress);
    } else if (id === "doctor") {
      sleeveColor = spec.coat;
    } else if (spec.shirt) {
      sleeveColor = spec.shirt;
    } else if (spec.dress) {
      sleeveColor = spec.dress;
    } else if (spec.chapan) {
      sleeveColor = spec.chapan;
    }

    if (id === "jasur" && griefLevel > 0.45 && stage === "youngAdult") {
      sleeveColor = "#343740";
    }

    S.el("rect", {
      x: -6,
      y: -3,
      width: 12,
      height: 30,
      rx: 6,
      fill: sleeveColor,
      stroke: OUTLINE,
      "stroke-width": "2.8"
    }, g);

    const forearmWrap = S.group({ transform: "translate(0, 24)" }, g);
    const forearm = S.group({}, forearmWrap);
    if (window.gsap) window.gsap.set(forearm, { svgOrigin: "0 0" });
    const forearmColor = (id === "jasur" && stage === "child") ? spec.skin : sleeveColor;
    S.el("rect", {
      x: -5.5,
      y: 0,
      width: 11,
      height: 25,
      rx: 5,
      fill: forearmColor,
      stroke: OUTLINE,
      "stroke-width": "2.6"
    }, forearm);

    // Hand
    S.el("circle", {
      cx: 0,
      cy: 27,
      r: 6.5,
      fill: spec.skin,
      stroke: OUTLINE,
      "stroke-width": "2.5"
    }, forearm);

    return { wrap: wrap, group: g, forearm: forearm };
  }

  function buildTorso(id, stage, spec, outfit, torsoH, tw, griefLevel, parent) {
    // Backpack for child Jasur
    if (id === "jasur" && stage === "child") {
      S.el("rect", {
        x: -tw - 8,
        y: -torsoH + 10,
        width: 16,
        height: 34,
        rx: 6,
        fill: "#4E6A8F",
        stroke: OUTLINE,
        "stroke-width": "2.6"
      }, parent);
    }

    if (id === "bobo") {
      // Striped grey-blue chapan with gold embroidery
      S.el("path", {
        d: "M" + (-tw) + "," + (-torsoH) + " L" + tw + "," + (-torsoH) + " L" + (tw * 1.25) + ",30 L" + (-tw * 1.25) + ",30 Z",
        fill: "url(#grad-chapan)",
        stroke: OUTLINE,
        "stroke-width": "3.2",
        "stroke-linejoin": "round"
      }, parent);
      // Stripes
      for (let sx = -tw * 0.7; sx <= tw * 0.7; sx += 9) {
        S.el("line", { x1: sx, y1: -torsoH + 4, x2: sx * 1.15, y2: 28, stroke: "#586675", "stroke-width": "2" }, parent);
      }
      // Gold embroidered edges
      S.el("path", {
        d: "M-4," + (-torsoH) + " L-5,30 M4," + (-torsoH) + " L5,30 M" + (-tw * 1.22) + ",26 L" + (tw * 1.22) + ",26",
        stroke: spec.chapanGold,
        "stroke-width": "3.2",
        "stroke-linecap": "round"
      }, parent);
      return;
    }

    if (id === "buvi") {
      // Dark green floral dress + white apron
      S.el("path", {
        d: "M" + (-tw) + "," + (-torsoH) + " L" + tw + "," + (-torsoH) + " L" + (tw * 1.35) + ",42 L" + (-tw * 1.35) + ",42 Z",
        fill: spec.dress,
        stroke: OUTLINE,
        "stroke-width": "3",
        "stroke-linejoin": "round"
      }, parent);
      S.el("path", {
        d: "M" + (-tw * 0.75) + "," + (-torsoH * 0.5) + " L" + (tw * 0.75) + "," + (-torsoH * 0.5) + " L" + (tw * 0.95) + ",38 L" + (-tw * 0.95) + ",38 Z",
        fill: "#F4F1EA",
        stroke: OUTLINE,
        "stroke-width": "2.4"
      }, parent);
      return;
    }

    if (id === "ona") {
      // Light blue dress + white shawl
      S.el("path", {
        d: "M" + (-tw) + "," + (-torsoH) + " L" + tw + "," + (-torsoH) + " L" + (tw * 1.32) + ",40 L" + (-tw * 1.32) + ",40 Z",
        fill: spec.dress,
        stroke: OUTLINE,
        "stroke-width": "3"
      }, parent);
      S.el("path", {
        d: "M" + (-tw * 1.05) + "," + (-torsoH) + " Q0," + (-torsoH + 28) + " " + (tw * 1.05) + "," + (-torsoH) + " L" + (tw * 0.8) + "," + (-torsoH + 20) + " L" + (-tw * 0.8) + "," + (-torsoH + 20) + " Z",
        fill: "#F7F4EE",
        stroke: OUTLINE,
        "stroke-width": "2.4"
      }, parent);
      return;
    }

    if (id === "madina" || id === "zuhra") {
      let dressColor = id === "madina" ? (outfit === "wedding" ? spec.weddingDress : (stage === "old" ? "#8E7A84" : spec.uniDress)) : (stage === "old" ? "#8D6E7B" : spec.dress);
      S.el("path", {
        d: "M" + (-tw * 0.9) + "," + (-torsoH) + " L" + (tw * 0.9) + "," + (-torsoH) + " L" + (tw * 1.38) + ",42 L" + (-tw * 1.38) + ",42 Z",
        fill: dressColor,
        stroke: OUTLINE,
        "stroke-width": "3",
        "stroke-linejoin": "round"
      }, parent);
      if (id === "madina" && outfit === "wedding") {
        // Gold embroidery trim
        S.el("path", {
          d: "M" + (-tw * 0.55) + "," + (-torsoH + 14) + " Q0," + (-torsoH + 26) + " " + (tw * 0.55) + "," + (-torsoH + 14),
          fill: "none",
          stroke: "#D1A64A",
          "stroke-width": "3.2",
          "stroke-linecap": "round"
        }, parent);
        S.el("path", {
          d: "M" + (-tw * 1.25) + ",34 Q0,38 " + (tw * 1.25) + ",34",
          fill: "none",
          stroke: "#D1A64A",
          "stroke-width": "2.8"
        }, parent);
      }
      return;
    }

    if (id === "jasur") {
      if (stage === "child") {
        // Oversized white school shirt
        S.el("rect", {
          x: -tw * 1.05,
          y: -torsoH,
          width: tw * 2.1,
          height: torsoH + 12,
          rx: 10,
          fill: spec.shirtChild,
          stroke: OUTLINE,
          "stroke-width": "3"
        }, parent);
      } else if (stage === "teen") {
        S.el("rect", {
          x: -tw,
          y: -torsoH,
          width: tw * 2,
          height: torsoH + 4,
          rx: 9,
          fill: spec.shirtChild,
          stroke: OUTLINE,
          "stroke-width": "3"
        }, parent);
      } else {
        // Young adult charcoal jacket + beige shirt
        const jacket = griefLevel > 0.45 ? "#353841" : spec.jacketAdult;
        const shirt = griefLevel > 0.45 ? "#B8B0A2" : spec.shirtAdult;
        S.el("rect", {
          x: -tw,
          y: -torsoH,
          width: tw * 2,
          height: torsoH + 6,
          rx: 10,
          fill: jacket,
          stroke: OUTLINE,
          "stroke-width": "3"
        }, parent);
        S.el("polygon", {
          points: (-tw * 0.36) + "," + (-torsoH) + " " + (tw * 0.36) + "," + (-torsoH) + " 0," + (-torsoH + 34),
          fill: shirt,
          stroke: OUTLINE,
          "stroke-width": "2"
        }, parent);
      }
      return;
    }

    // Default / Ota / Ali / Friends / Doctor
    let fill = spec.shirt || spec.coat || spec.chapan || "#5B7490";
    if (id === "ota" && stage === "old") fill = "#677788";
    S.el("rect", {
      x: -tw,
      y: -torsoH,
      width: tw * 2,
      height: torsoH + 6,
      rx: 10,
      fill: fill,
      stroke: OUTLINE,
      "stroke-width": "3"
    }, parent);

    if (id === "doctor") {
      // Stethoscope loop
      S.el("path", {
        d: "M-12," + (-torsoH + 4) + " Q0," + (-torsoH + 32) + " 12," + (-torsoH + 4),
        fill: "none",
        stroke: "#485260",
        "stroke-width": "3"
      }, parent);
    }
  }

  function buildHairBack(id, stage, spec, parent) {
    let hairColor = spec.hair;
    if ((stage === "old" || stage === "middleAged") && !spec.neverAgesAfterWish) {
      hairColor = stage === "old" ? "#DDD9D0" : "#4A4340";
    }
    if (id === "ona") {
      // Long black braid
      S.el("path", {
        d: "M-12,18 C-18,45 -14,72 -8,86 C-2,84 4,70 0,42 Z",
        fill: hairColor,
        stroke: OUTLINE,
        "stroke-width": "2.6"
      }, parent);
    } else if (id === "madina") {
      const len = stage === "old" ? 36 : 74;
      S.el("path", {
        d: "M-26,0 C-32," + (len * 0.6) + " -26," + len + " 0," + len + " C26," + len + " 32," + (len * 0.6) + " 26,0 Z",
        fill: hairColor,
        stroke: OUTLINE,
        "stroke-width": "2.8"
      }, parent);
    } else if (id === "zuhra") {
      // Two braids with red ribbons
      [-24, 24].forEach(function (bx) {
        S.el("path", {
          d: "M" + (bx - 5) + ",10 Q" + (bx * 1.15) + ",42 " + bx + ",62",
          fill: "none",
          stroke: hairColor,
          "stroke-width": "9",
          "stroke-linecap": "round"
        }, parent);
        S.el("circle", { cx: bx, cy: 56, r: 4.5, fill: spec.ribbon, stroke: OUTLINE, "stroke-width": "1.8" }, parent);
      });
    } else if (spec.ponytail) {
      S.el("path", {
        d: "M-18,-6 C-34,4 -34,36 -22,52 C-16,38 -14,16 -14,-2 Z",
        fill: hairColor,
        stroke: OUTLINE,
        "stroke-width": "2.5"
      }, parent);
    }
  }

  function buildHead(id, stage, spec, outfit, r, griefLevel, parent) {
    // Neck
    if (stage !== "baby") {
      S.el("rect", {
        x: -7,
        y: r - 8,
        width: 14,
        height: 16,
        rx: 5,
        fill: spec.skin,
        stroke: OUTLINE,
        "stroke-width": "2.6"
      }, parent);
    }

    // Ears
    S.el("circle", { cx: -r + 1, cy: 4, r: 6, fill: spec.skin, stroke: OUTLINE, "stroke-width": "2.4" }, parent);
    S.el("circle", { cx: r - 1, cy: 4, r: 6, fill: spec.skin, stroke: OUTLINE, "stroke-width": "2.4" }, parent);

    // Face shape
    S.el("ellipse", {
      cx: 0,
      cy: 0,
      rx: r * (id === "madina" ? 0.92 : 0.98),
      ry: r,
      fill: spec.skin,
      stroke: OUTLINE,
      "stroke-width": "3.2"
    }, parent);

    // Rosy cheeks (child, baby, ona, or blush state)
    const blush = S.group({ opacity: (stage === "baby" || stage === "child" || id === "ona") ? "0.45" : "0" }, parent);
    S.el("ellipse", { cx: -r * 0.48, cy: r * 0.25, rx: 7, ry: 4, fill: "#E6807C" }, blush);
    S.el("ellipse", { cx: r * 0.48, cy: r * 0.25, rx: 7, ry: 4, fill: "#E6807C" }, blush);

    // Eye bags for Jasur grief/tired progression
    const eyebags = S.group({ opacity: griefLevel > 0 ? String(Math.min(0.75, griefLevel * 0.78)) : "0" }, parent);
    S.el("path", { d: "M" + (-r * 0.5) + "," + (r * 0.14) + " Q" + (-r * 0.34) + "," + (r * 0.22) + " " + (-r * 0.18) + "," + (r * 0.14), fill: "none", stroke: "#7C646B", "stroke-width": "2.2", "stroke-linecap": "round" }, eyebags);
    S.el("path", { d: "M" + (r * 0.18) + "," + (r * 0.14) + " Q" + (r * 0.34) + "," + (r * 0.22) + " " + (r * 0.5) + "," + (r * 0.14), fill: "none", stroke: "#7C646B", "stroke-width": "2.2", "stroke-linecap": "round" }, eyebags);

    // Wrinkles / smile lines when old or middleAged (NEVER on Jasur)
    if (!spec.neverAgesAfterWish && (stage === "old" || stage === "middleAged" || id === "bobo" || id === "buvi")) {
      const wrOp = stage === "old" || id === "bobo" || id === "buvi" ? "0.45" : "0.24";
      const wr = S.group({ opacity: wrOp }, parent);
      S.el("path", { d: "M-9,-14 L9,-14 M-7,-19 L7,-19", stroke: "#8A5E42", "stroke-width": "1.6", "stroke-linecap": "round" }, wr);
      S.el("path", { d: "M" + (-r * 0.45) + "," + (r * 0.32) + " Q" + (-r * 0.36) + "," + (r * 0.45) + " " + (-r * 0.28) + "," + (r * 0.55), fill: "none", stroke: "#8A5E42", "stroke-width": "1.7", "stroke-linecap": "round" }, wr);
      S.el("path", { d: "M" + (r * 0.45) + "," + (r * 0.32) + " Q" + (r * 0.36) + "," + (r * 0.45) + " " + (r * 0.28) + "," + (r * 0.55), fill: "none", stroke: "#8A5E42", "stroke-width": "1.7", "stroke-linecap": "round" }, wr);
    }

    // Eyes (large expressive eyes with white highlights)
    const eyeY = -r * 0.04;
    const eyeX = r * 0.34;
    const eyeR = stage === "baby" ? 4.8 : 5.6;

    const eyesOpen = S.group({ class: "eye-blink" }, parent);
    eyesOpen.style.transformOrigin = "0px " + eyeY + "px";
    [-eyeX, eyeX].forEach(function (ex) {
      S.el("ellipse", { cx: ex, cy: eyeY, rx: eyeR, ry: eyeR * 1.15, fill: "#FFFFFF" }, eyesOpen);
      S.el("circle", { cx: ex + 0.6, cy: eyeY + 0.4, r: eyeR * 0.72, fill: spec.eye }, eyesOpen);
      S.el("circle", { cx: ex - 1.2, cy: eyeY - 1.5, r: eyeR * 0.28, fill: "#FFFFFF" }, eyesOpen);
    });

    const eyesHappy = S.group({ opacity: "0" }, parent);
    S.el("path", { d: "M" + (-eyeX - 6) + "," + (eyeY + 1) + " Q" + (-eyeX) + "," + (eyeY - 6) + " " + (-eyeX + 6) + "," + (eyeY + 1), fill: "none", stroke: OUTLINE, "stroke-width": "2.6", "stroke-linecap": "round" }, eyesHappy);
    S.el("path", { d: "M" + (eyeX - 6) + "," + (eyeY + 1) + " Q" + eyeX + "," + (eyeY - 6) + " " + (eyeX + 6) + "," + (eyeY + 1), fill: "none", stroke: OUTLINE, "stroke-width": "2.6", "stroke-linecap": "round" }, eyesHappy);

    const eyesClosed = S.group({ opacity: "0" }, parent);
    S.el("path", { d: "M" + (-eyeX - 6) + "," + eyeY + " Q" + (-eyeX) + "," + (eyeY + 4) + " " + (-eyeX + 6) + "," + eyeY, fill: "none", stroke: OUTLINE, "stroke-width": "2.4", "stroke-linecap": "round" }, eyesClosed);
    S.el("path", { d: "M" + (eyeX - 6) + "," + eyeY + " Q" + eyeX + "," + (eyeY + 4) + " " + (eyeX + 6) + "," + eyeY, fill: "none", stroke: OUTLINE, "stroke-width": "2.4", "stroke-linecap": "round" }, eyesClosed);

    // Glasses for friend1
    if (spec.glasses) {
      S.el("circle", { cx: -eyeX, cy: eyeY, r: 9, fill: "none", stroke: "#2D2A32", "stroke-width": "2.2" }, parent);
      S.el("circle", { cx: eyeX, cy: eyeY, r: 9, fill: "none", stroke: "#2D2A32", "stroke-width": "2.2" }, parent);
      S.el("line", { x1: -eyeX + 9, y1: eyeY, x2: eyeX - 9, y2: eyeY, stroke: "#2D2A32", "stroke-width": "2" }, parent);
    }

    // Eyebrows
    const browColor = (id === "bobo" || id === "buvi" || (stage === "old" && !spec.neverAgesAfterWish)) ? "#EFECE4" : OUTLINE;
    const browThick = id === "bobo" ? "4.6" : "2.6";
    const browOffset = griefLevel > 0.35 ? 2.4 : 0;
    const brows = S.group({ transform: "translate(0," + browOffset + ")" }, parent);
    const browL = S.el("path", { d: "M" + (-eyeX - 6) + "," + (eyeY - 10) + " Q" + (-eyeX) + "," + (eyeY - 13) + " " + (-eyeX + 6) + "," + (eyeY - 10), fill: "none", stroke: browColor, "stroke-width": browThick, "stroke-linecap": "round" }, brows);
    const browR = S.el("path", { d: "M" + (eyeX - 6) + "," + (eyeY - 10) + " Q" + eyeX + "," + (eyeY - 13) + " " + (eyeX + 6) + "," + (eyeY - 10), fill: "none", stroke: browColor, "stroke-width": browThick, "stroke-linecap": "round" }, brows);

    // Simple soft nose
    S.el("path", { d: "M-1," + (r * 0.12) + " Q2," + (r * 0.22) + " -1," + (r * 0.26), fill: "none", stroke: "#A87453", "stroke-width": "2", "stroke-linecap": "round" }, parent);

    // Mustache for Bobo and Ota
    if (id === "bobo") {
      S.el("path", {
        d: "M-16," + (r * 0.42) + " Q-7," + (r * 0.28) + " 0," + (r * 0.38) + " Q7," + (r * 0.28) + " 16," + (r * 0.42) + " Q7," + (r * 0.5) + " 0," + (r * 0.42) + " Q-7," + (r * 0.5) + " -16," + (r * 0.42) + " Z",
        fill: "#F1EEE6",
        stroke: OUTLINE,
        "stroke-width": "1.8"
      }, parent);
    } else if (id === "ota") {
      S.el("path", {
        d: "M-12," + (r * 0.4) + " Q0," + (r * 0.31) + " 12," + (r * 0.4),
        fill: "none",
        stroke: stage === "old" ? "#DCD9D0" : "#15110F",
        "stroke-width": "4.2",
        "stroke-linecap": "round"
      }, parent);
    }

    // Mouth (simple line or soft smile ONLY — never open talking mouth!)
    const mouth = S.el("path", {
      d: "M-7," + (r * 0.48) + " Q0," + (r * 0.5) + " 7," + (r * 0.48),
      fill: "none",
      stroke: OUTLINE,
      "stroke-width": "2.4",
      "stroke-linecap": "round"
    }, parent);

    // Animated teardrops
    const tears = S.group({ opacity: "0" }, parent);
    S.el("path", { class: "tear-drop", d: "M" + (-eyeX) + "," + (eyeY + 6) + " C" + (-eyeX - 3) + "," + (eyeY + 13) + " " + (-eyeX + 3) + "," + (eyeY + 13) + " " + (-eyeX) + "," + (eyeY + 6) + " Z", fill: "#9FD5F7" }, tears);
    S.el("path", { class: "tear-drop", d: "M" + eyeX + "," + (eyeY + 8) + " C" + (eyeX - 3) + "," + (eyeY + 15) + " " + (eyeX + 3) + "," + (eyeY + 15) + " " + eyeX + "," + (eyeY + 8) + " Z", fill: "#9FD5F7" }, tears);

    // Front hair & headwear
    buildHairFront(id, stage, spec, outfit, r, parent);

    return {
      eyesOpen: eyesOpen,
      eyesHappy: eyesHappy,
      eyesClosed: eyesClosed,
      brows: brows,
      browL: browL,
      browR: browR,
      mouth: mouth,
      tears: tears,
      blush: blush,
      eyebags: eyebags
    };
  }

  function buildHairFront(id, stage, spec, outfit, r, parent) {
    let hairColor = spec.hair;
    if ((stage === "old" || stage === "middleAged") && !spec.neverAgesAfterWish) {
      hairColor = stage === "old" ? "#DDD9D0" : (id === "ota" ? "#424246" : "#4A4340");
    }

    if (id === "buvi") {
      // White headscarf with tiny blue flowers
      S.el("path", {
        d: "M" + (-r - 3) + ",6 C" + (-r - 5) + "," + (-r * 1.15) + " " + (r + 5) + "," + (-r * 1.15) + " " + (r + 3) + ",6 L" + (r + 6) + "," + (r + 12) + " L" + (-r - 6) + "," + (r + 12) + " Z",
        fill: spec.scarf,
        stroke: OUTLINE,
        "stroke-width": "2.8"
      }, parent);
      // Re-expose face oval center cleanly via inner framing band
      S.el("circle", { cx: -r * 0.55, cy: -r * 0.48, r: 2.5, fill: "#5A8BB8" }, parent);
      S.el("circle", { cx: r * 0.42, cy: -r * 0.58, r: 2.5, fill: "#5A8BB8" }, parent);
      S.el("circle", { cx: r * 0.65, cy: -r * 0.25, r: 2.2, fill: "#5A8BB8" }, parent);
      return;
    }

    if (id === "bobo") {
      // White hair fringe + black embroidered tubeteika
      S.el("path", {
        d: "M" + (-r + 2) + ",-6 C" + (-r) + "," + (-r * 0.95) + " " + r + "," + (-r * 0.95) + " " + (r - 2) + ",-6 C" + (r * 0.5) + ",-16 " + (-r * 0.5) + ",-16 " + (-r + 2) + ",-6 Z",
        fill: "#F1EEE6",
        stroke: OUTLINE,
        "stroke-width": "2.6"
      }, parent);
      S.el("path", {
        d: "M" + (-r * 0.86) + "," + (-r * 0.48) + " L" + (-r * 0.64) + "," + (-r * 1.12) + " Q0," + (-r * 1.24) + " " + (r * 0.64) + "," + (-r * 1.12) + " L" + (r * 0.86) + "," + (-r * 0.48) + " Q0," + (-r * 0.38) + " " + (-r * 0.86) + "," + (-r * 0.48) + " Z",
        fill: "#1B1A20",
        stroke: OUTLINE,
        "stroke-width": "2.8"
      }, parent);
      // White tubeteika embroidery
      S.el("path", {
        d: "M-12," + (-r * 0.72) + " Q-6," + (-r * 0.88) + " 0," + (-r * 0.72) + " Q6," + (-r * 0.88) + " 12," + (-r * 0.72),
        fill: "none",
        stroke: "#F5F2EA",
        "stroke-width": "2.4",
        "stroke-linecap": "round"
      }, parent);
      return;
    }

    if (id === "jasur") {
      if (stage === "baby") {
        S.el("path", { d: "M-8,-22 Q0,-30 10,-22 Q3,-24 -8,-22 Z", fill: hairColor, stroke: OUTLINE, "stroke-width": "2" }, parent);
        return;
      }
      // Messy black hair tufts
      const tuftScale = stage === "child" ? 0.92 : 1.05;
      S.el("path", {
        d: "M" + (-r - 1) + ",-4 C" + (-r - 6) + "," + (-r * 0.95) + " " + (-r * 0.3) + "," + (-r * 1.3 * tuftScale) + " 2," + (-r * 1.12) + " C" + (r * 0.5) + "," + (-r * 1.3 * tuftScale) + " " + (r + 5) + "," + (-r * 0.85) + " " + (r + 1) + ",-4 C" + (r * 0.55) + ",-18 " + (r * 0.1) + ",-8 " + (-r * 0.25) + ",-19 C" + (-r * 0.58) + ",-12 " + (-r * 0.82) + ",-15 " + (-r - 1) + ",-4 Z",
        fill: hairColor,
        stroke: OUTLINE,
        "stroke-width": "2.8",
        "stroke-linejoin": "round"
      }, parent);
      return;
    }

    if (id === "ali") {
      // Curly dark hair
      S.el("path", {
        d: "M" + (-r) + ",-4 C" + (-r - 7) + ",-18 " + (-r * 0.6) + "," + (-r * 1.25) + " -8," + (-r * 1.12) + " C4," + (-r * 1.32) + " " + (r * 0.7) + "," + (-r * 1.22) + " " + r + ",-4 C" + (r * 0.6) + ",-18 " + (r * 0.2) + ",-14 0,-20 C" + (-r * 0.3) + ",-14 " + (-r * 0.7) + ",-16 " + (-r) + ",-4 Z",
        fill: hairColor,
        stroke: OUTLINE,
        "stroke-width": "2.8"
      }, parent);
      return;
    }

    if (id === "madina" || id === "ona" || id === "zuhra" || id === "friend3") {
      // Parted front bangs framing face
      S.el("path", {
        d: "M" + (-r - 1) + ",2 C" + (-r - 2) + "," + (-r * 1.08) + " " + (r + 2) + "," + (-r * 1.08) + " " + (r + 1) + ",2 C" + (r * 0.55) + ",-16 4,-20 0,-24 C-4,-20 " + (-r * 0.55) + ",-16 " + (-r - 1) + ",2 Z",
        fill: hairColor,
        stroke: OUTLINE,
        "stroke-width": "2.8"
      }, parent);
      if (id === "madina" && outfit === "wedding") {
        // Delicate translucent wedding veil
        S.el("path", {
          d: "M" + (-r * 0.8) + "," + (-r * 0.95) + " Q0," + (-r * 1.25) + " " + (r * 0.8) + "," + (-r * 0.95) + " L" + (r * 1.35) + "," + (r * 2.3) + " L" + (-r * 1.35) + "," + (r * 2.3) + " Z",
          fill: "rgba(255, 250, 240, 0.38)",
          stroke: "rgba(248, 244, 236, 0.8)",
          "stroke-width": "2"
        }, parent);
      }
      return;
    }

    // Standard / Ota / Friends
    const extraSpike = id === "friend4" ? -10 : 0;
    S.el("path", {
      d: "M" + (-r) + ",-4 C" + (-r - 2) + "," + (-r * 1.05 + extraSpike) + " " + (r + 2) + "," + (-r * 1.05 + extraSpike) + " " + r + ",-4 C" + (r * 0.5) + ",-18 " + (-r * 0.5) + ",-18 " + (-r) + ",-4 Z",
      fill: hairColor,
      stroke: OUTLINE,
      "stroke-width": "2.8"
    }, parent);
    if (id === "ota" && stage === "middleAged") {
      // Grey temples
      S.el("ellipse", { cx: -r * 0.82, cy: -8, rx: 4, ry: 7, fill: "#C5C8CE" }, parent);
      S.el("ellipse", { cx: r * 0.82, cy: -8, rx: 4, ry: 7, fill: "#C5C8CE" }, parent);
    }
  }

  function getExpressionData(rig, expr) {
    const r = rig.stage === "baby" ? 26 : (rig.metrics ? rig.metrics.headR : 32);
    const data = {
      eyesOpenOp: 1,
      eyesHappyOp: 0,
      eyesClosedOp: 0,
      tearsOp: 0,
      eyeScale: 1,
      blushOp: (rig.stage === "baby" || rig.stage === "child" || rig.id === "ona") ? 0.45 : 0,
      eyebagsOp: rig.griefLevel > 0 ? Math.min(0.75, rig.griefLevel * 0.78) : 0,
      mouthD: "M-7," + (r * 0.48) + " Q0," + (r * 0.5) + " 7," + (r * 0.48),
      browLD: "M" + (-r * 0.34 - 6) + "," + (-r * 0.04 - 10) + " Q" + (-r * 0.34) + "," + (-r * 0.04 - 13) + " " + (-r * 0.34 + 6) + "," + (-r * 0.04 - 10),
      browRD: "M" + (r * 0.34 - 6) + "," + (-r * 0.04 - 10) + " Q" + (r * 0.34) + "," + (-r * 0.04 - 13) + " " + (r * 0.34 + 6) + "," + (-r * 0.04 - 10)
    };

    if (expr === "happy") {
      data.mouthD = "M-9," + (r * 0.44) + " Q0," + (r * 0.62) + " 9," + (r * 0.44);
      data.browLD = "M" + (-r * 0.34 - 6) + "," + (-r * 0.04 - 12) + " Q" + (-r * 0.34) + "," + (-r * 0.04 - 16) + " " + (-r * 0.34 + 6) + "," + (-r * 0.04 - 12);
      data.browRD = "M" + (r * 0.34 - 6) + "," + (-r * 0.04 - 12) + " Q" + (r * 0.34) + "," + (-r * 0.04 - 16) + " " + (r * 0.34 + 6) + "," + (-r * 0.04 - 12);
    } else if (expr === "laughing") {
      data.eyesOpenOp = 0;
      data.eyesHappyOp = 1;
      data.mouthD = "M-11," + (r * 0.42) + " Q0," + (r * 0.66) + " 11," + (r * 0.42);
    } else if (expr === "sad" || expr === "tired") {
      data.mouthD = "M-7," + (r * 0.54) + " Q0," + (r * 0.44) + " 7," + (r * 0.54);
      data.browLD = "M" + (-r * 0.34 - 6) + "," + (-r * 0.04 - 8) + " Q" + (-r * 0.34) + "," + (-r * 0.04 - 10) + " " + (-r * 0.34 + 6) + "," + (-r * 0.04 - 13);
      data.browRD = "M" + (r * 0.34 - 6) + "," + (-r * 0.04 - 13) + " Q" + (r * 0.34) + "," + (-r * 0.04 - 10) + " " + (r * 0.34 + 6) + "," + (-r * 0.04 - 8);
      if (expr === "tired") data.eyebagsOp = 0.72;
    } else if (expr === "crying") {
      data.eyesOpenOp = 0;
      data.eyesClosedOp = 1;
      data.tearsOp = 1;
      data.mouthD = "M-8," + (r * 0.55) + " Q0," + (r * 0.42) + " 8," + (r * 0.55);
      data.browLD = "M" + (-r * 0.34 - 6) + "," + (-r * 0.04 - 7) + " Q" + (-r * 0.34) + "," + (-r * 0.04 - 10) + " " + (-r * 0.34 + 6) + "," + (-r * 0.04 - 14);
      data.browRD = "M" + (r * 0.34 - 6) + "," + (-r * 0.04 - 14) + " Q" + (r * 0.34) + "," + (-r * 0.04 - 10) + " " + (r * 0.34 + 6) + "," + (-r * 0.04 - 7);
    } else if (expr === "scared" || expr === "shocked") {
      data.eyeScale = 1.18;
      data.mouthD = "M-4," + (r * 0.52) + " Q0," + (r * 0.48) + " 4," + (r * 0.52);
      data.browLD = "M" + (-r * 0.34 - 6) + "," + (-r * 0.04 - 15) + " Q" + (-r * 0.34) + "," + (-r * 0.04 - 19) + " " + (-r * 0.34 + 6) + "," + (-r * 0.04 - 15);
      data.browRD = "M" + (r * 0.34 - 6) + "," + (-r * 0.04 - 15) + " Q" + (r * 0.34) + "," + (-r * 0.04 - 19) + " " + (r * 0.34 + 6) + "," + (-r * 0.04 - 15);
    } else if (expr === "peaceful") {
      data.eyesOpenOp = 0;
      data.eyesClosedOp = 1;
      data.mouthD = "M-7," + (r * 0.46) + " Q0," + (r * 0.56) + " 7," + (r * 0.46);
    } else if (expr === "blush") {
      data.blushOp = 0.78;
      data.mouthD = "M-6," + (r * 0.47) + " Q0," + (r * 0.55) + " 6," + (r * 0.47);
    }
    return data;
  }

  function setExpression(rig, expr) {
    if (!rig || !rig.parts) return;
    const p = rig.parts;
    const d = getExpressionData(rig, expr);
    const gsap = window.gsap;

    if (gsap) {
      gsap.set(p.eyesOpen, { opacity: d.eyesOpenOp, scale: d.eyeScale });
      gsap.set(p.eyesHappy, { opacity: d.eyesHappyOp });
      gsap.set(p.eyesClosed, { opacity: d.eyesClosedOp });
      gsap.set(p.tears, { opacity: d.tearsOp });
      gsap.set(p.blush, { opacity: d.blushOp });
      gsap.set(p.eyebags, { opacity: d.eyebagsOp });
    } else {
      p.eyesOpen.setAttribute("opacity", String(d.eyesOpenOp));
      p.eyesHappy.setAttribute("opacity", String(d.eyesHappyOp));
      p.eyesClosed.setAttribute("opacity", String(d.eyesClosedOp));
      p.tears.setAttribute("opacity", String(d.tearsOp));
      p.blush.setAttribute("opacity", String(d.blushOp));
      p.eyebags.setAttribute("opacity", String(d.eyebagsOp));
    }
    p.mouth.setAttribute("d", d.mouthD);
    p.browL.setAttribute("d", d.browLD);
    p.browR.setAttribute("d", d.browRD);
  }

  function animateExpression(tl, rig, expr, at, dur) {
    if (!rig || !rig.parts) return;
    const p = rig.parts;
    const d = getExpressionData(rig, expr);
    const tDur = dur !== undefined ? dur : 0.25;

    tl.to(p.eyesOpen, { opacity: d.eyesOpenOp, scale: d.eyeScale, duration: tDur }, at);
    tl.to(p.eyesHappy, { opacity: d.eyesHappyOp, duration: tDur }, at);
    tl.to(p.eyesClosed, { opacity: d.eyesClosedOp, duration: tDur }, at);
    tl.to(p.tears, { opacity: d.tearsOp, duration: tDur }, at);
    tl.to(p.blush, { opacity: d.blushOp, duration: tDur }, at);
    tl.to(p.eyebags, { opacity: d.eyebagsOp, duration: tDur }, at);
    tl.set(p.mouth, { attr: { d: d.mouthD } }, at);
    tl.set(p.browL, { attr: { d: d.browLD } }, at);
    tl.set(p.browR, { attr: { d: d.browRD } }, at);

    if (expr === "crying" && p.tears) {
      const drops = p.tears.querySelectorAll(".tear-drop");
      tl.fromTo(drops,
        { y: 0, opacity: 1 },
        { y: 18, opacity: 0, duration: 1.1, repeat: 2, ease: "sine.in" },
        at
      );
    }
  }

  function getPoseValues(pose) {
    const vals = {
      body: { rotation: 0, x: 0, y: 0 },
      torso: { rotation: 0, x: 0, y: 0 },
      head: { rotation: 0, x: 0, y: 0 },
      armL: { rotation: 0 },
      forearmL: { rotation: 0 },
      armR: { rotation: 0 },
      forearmR: { rotation: 0 },
      legL: { rotation: 0 },
      shinL: { rotation: 0 },
      legR: { rotation: 0 },
      shinR: { rotation: 0 }
    };
    if (pose === "sit") {
      vals.body.y = 38;
      vals.legL.rotation = -78;
      vals.legR.rotation = -78;
      vals.shinL.rotation = 78;
      vals.shinR.rotation = 78;
      vals.armL.rotation = -15;
      vals.armR.rotation = -15;
      vals.forearmL.rotation = -35;
      vals.forearmR.rotation = -35;
    } else if (pose === "sitHuggingKnees") {
      vals.body.y = 46;
      vals.legL.rotation = -102;
      vals.legR.rotation = -102;
      vals.shinL.rotation = 96;
      vals.shinR.rotation = 96;
      vals.armL.rotation = -45;
      vals.armR.rotation = -45;
      vals.forearmL.rotation = -48;
      vals.forearmR.rotation = -48;
      vals.head.rotation = 18;
      vals.head.y = 4;
    } else if (pose === "kneel") {
      vals.body.y = 42;
      vals.legL.rotation = -20;
      vals.shinL.rotation = 105;
      vals.legR.rotation = -75;
      vals.shinR.rotation = 75;
      vals.head.rotation = 10;
    } else if (pose === "lieInBed") {
      vals.body.rotation = -88;
      vals.body.x = 165;
      vals.body.y = 8;
      vals.armL.rotation = 12;
      vals.armR.rotation = 12;
    } else if (pose === "wave") {
      vals.armR.rotation = -135;
      vals.forearmR.rotation = -25;
    } else if (pose === "raiseHands") {
      vals.armL.rotation = -145;
      vals.armR.rotation = -145;
      vals.forearmL.rotation = -15;
      vals.forearmR.rotation = -15;
    } else if (pose === "carryBaby") {
      vals.armL.rotation = -45;
      vals.forearmL.rotation = -55;
      vals.armR.rotation = -40;
      vals.forearmR.rotation = -60;
    } else if (pose === "holdHands") {
      vals.armR.rotation = -35;
      vals.forearmR.rotation = -18;
    } else if (pose === "slump") {
      vals.torso.rotation = 12;
      vals.head.rotation = 16;
      vals.armL.rotation = 8;
      vals.armR.rotation = 8;
    }
    return vals;
  }

  function setPose(rig, pose) {
    if (!rig || !rig.parts || rig.stage === "baby") return;
    const p = rig.parts;
    const gsap = window.gsap;
    if (!gsap) return;
    const vals = getPoseValues(pose);
    Object.keys(vals).forEach(function (partName) {
      if (p[partName]) {
        gsap.set(p[partName], vals[partName]);
      }
    });
  }

  function animatePose(tl, rig, pose, at, dur) {
    if (!rig || !rig.parts || rig.stage === "baby") return;
    const p = rig.parts;
    const vals = getPoseValues(pose);
    const tDur = dur !== undefined ? dur : 0.45;
    Object.keys(vals).forEach(function (partName) {
      if (p[partName]) {
        tl.to(p[partName], Object.assign({ duration: tDur, ease: "sine.inOut" }, vals[partName]), at);
      }
    });
  }

  function addIdleBreath(tl, rig, start, dur) {
    if (!rig || !rig.parts) return;
    const cycles = Math.max(1, Math.floor(dur / 2.2));
    const step = dur / cycles;
    for (let i = 0; i < cycles; i++) {
      const t = start + i * step;
      if (rig.parts.torso) {
        tl.to(rig.parts.torso, { y: -2.2, duration: step * 0.5, ease: "sine.inOut" }, t);
        tl.to(rig.parts.torso, { y: 0, duration: step * 0.5, ease: "sine.inOut" }, t + step * 0.5);
      }
      if (rig.parts.scarfTail1) {
        tl.to(rig.parts.scarfTail1, { rotation: -9, duration: step * 0.5, ease: "sine.inOut" }, t);
        tl.to(rig.parts.scarfTail1, { rotation: 4, duration: step * 0.5, ease: "sine.inOut" }, t + step * 0.5);
      }
      if (rig.parts.scarfTail2) {
        tl.to(rig.parts.scarfTail2, { rotation: -12, duration: step * 0.5, ease: "sine.inOut" }, t);
        tl.to(rig.parts.scarfTail2, { rotation: 6, duration: step * 0.5, ease: "sine.inOut" }, t + step * 0.5);
      }
    }
  }

  function addWalkCycle(tl, rig, start, dur, isRun) {
    if (!rig || !rig.parts || rig.stage === "baby") return;
    const p = rig.parts;
    const period = isRun ? 0.42 : 0.72;
    const count = Math.max(1, Math.round(dur / period));
    const dt = dur / count;
    const legAng = isRun ? 38 : 24;
    const armAng = isRun ? 42 : 22;

    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const t = start + i * dt;
      tl.to(p.legL, { rotation: dir * legAng, duration: dt * 0.5, ease: "sine.inOut" }, t);
      tl.to(p.legR, { rotation: -dir * legAng, duration: dt * 0.5, ease: "sine.inOut" }, t);
      tl.to(p.armL, { rotation: -dir * armAng, duration: dt * 0.5, ease: "sine.inOut" }, t);
      tl.to(p.armR, { rotation: dir * armAng, duration: dt * 0.5, ease: "sine.inOut" }, t);
      tl.to(p.body, { y: isRun ? -7 : -3.5, duration: dt * 0.25, ease: "sine.out" }, t);
      tl.to(p.body, { y: 0, duration: dt * 0.25, ease: "sine.in" }, t + dt * 0.25);

      if (p.scarfTail1) {
        tl.to(p.scarfTail1, { rotation: isRun ? -34 : -14, duration: dt * 0.5, ease: "sine.inOut" }, t);
      }
      if (p.scarfTail2) {
        tl.to(p.scarfTail2, { rotation: isRun ? -42 : -18, duration: dt * 0.5, ease: "sine.inOut" }, t);
      }
    }

    // Return smoothly to stand
    tl.to([p.legL, p.legR, p.armL, p.armR], { rotation: 0, duration: 0.25, ease: "sine.out" }, start + dur);
    if (p.scarfTail1) tl.to([p.scarfTail1, p.scarfTail2], { rotation: 0, duration: 0.35 }, start + dur);
  }

  /**
   * Sleep particles as small floating dots (NOT letters)
   */
  function addSleepDots(tl, parent, x, y, start, dur) {
    const g = S.group({ transform: "translate(" + x + "," + y + ")" }, parent);
    const dots = [];
    for (let i = 0; i < 4; i++) {
      const dot = S.el("circle", {
        cx: i * 10,
        cy: 0,
        r: 2.5 + i * 0.8,
        fill: "#DDE6FF",
        opacity: "0"
      }, g);
      dots.push(dot);
    }
    dots.forEach(function (dot, idx) {
      const offset = start + idx * 0.55;
      if (offset < start + dur) {
        tl.fromTo(dot,
          { y: 0, opacity: 0 },
          { y: -38 - idx * 8, opacity: 0.8, duration: 1.4, repeat: Math.max(0, Math.floor((dur - 1.4) / 1.8)), ease: "sine.out" },
          offset
        );
        tl.to(dot, { opacity: 0, duration: 0.5 }, Math.min(start + dur - 0.3, offset + 1.5));
      }
    });
  }

  window.Characters = {
    SPECS: CHAR_SPECS,
    createCharacter: createCharacter,
    setExpression: setExpression,
    animateExpression: animateExpression,
    setPose: setPose,
    animatePose: animatePose,
    addIdleBreath: addIdleBreath,
    addWalkCycle: addWalkCycle,
    addSleepDots: addSleepDots
  };
})();
