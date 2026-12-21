(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    if (attrs) {
      const keys = Object.keys(attrs);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (attrs[k] !== undefined && attrs[k] !== null) {
          node.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (parent) {
      parent.appendChild(node);
    }
    return node;
  }

  function group(attrs, parent) {
    return el("g", attrs, parent);
  }

  function initGlobalDefs(defs) {
    if (!defs) return;
    defs.innerHTML = "";

    // Subtle hand-painted displacement filter (use on static scenery/props for 60fps)
    const painterly = el("filter", { id: "painterly", x: "-4%", y: "-4%", width: "108%", height: "108%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.022", numOctaves: "2", seed: "11", result: "noise" }, painterly);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: "2.2", xChannelSelector: "R", yChannelSelector: "G" }, painterly);

    // Soft golden glow for Time Spirit, lanterns, and title cards
    const glowGold = el("filter", { id: "glow-gold", x: "-35%", y: "-35%", width: "170%", height: "170%" }, defs);
    el("feGaussianBlur", { stdDeviation: "6", result: "blur" }, glowGold);
    const mergeGold = el("feMerge", {}, glowGold);
    el("feMergeNode", { in: "blur" }, mergeGold);
    el("feMergeNode", { in: "SourceGraphic" }, mergeGold);

    const glowText = el("filter", { id: "glow-text", x: "-15%", y: "-25%", width: "130%", height: "150%" }, defs);
    el("feGaussianBlur", { stdDeviation: "4", result: "blur" }, glowText);
    el("feFlood", { "flood-color": "#FFD97A", "flood-opacity": "0.35", result: "color" }, glowText);
    el("feComposite", { in: "color", in2: "blur", operator: "in", result: "glow" }, glowText);
    const mergeText = el("feMerge", {}, glowText);
    el("feMergeNode", { in: "glow" }, mergeText);
    el("feMergeNode", { in: "SourceGraphic" }, mergeText);

    // Depth-of-field subtle blurs for far hills & near foreground framing leaves
    const dofFar = el("filter", { id: "dof-far", x: "-5%", y: "-5%", width: "110%", height: "110%" }, defs);
    el("feGaussianBlur", { stdDeviation: "2.2" }, dofFar);

    const dofNear = el("filter", { id: "dof-near", x: "-8%", y: "-8%", width: "116%", height: "116%" }, defs);
    el("feGaussianBlur", { stdDeviation: "3.2" }, dofNear);

    // Reusable sky & light gradients
    addLinearGrad(defs, "grad-river-sky", [
      ["0%", "#06091A"],
      ["60%", "#0B1026"],
      ["100%", "#16244F"]
    ]);
    addLinearGrad(defs, "grad-river-water", [
      ["0%", "#142048"],
      ["45%", "#1C2B5A"],
      ["100%", "#0D1533"]
    ]);
    addLinearGrad(defs, "grad-warm-sky", [
      ["0%", "#FFE3B3"],
      ["65%", "#F7B584"],
      ["100%", "#F7A072"]
    ]);
    addLinearGrad(defs, "grad-spring-sky", [
      ["0%", "#BFE3F2"],
      ["60%", "#E5F3F8"],
      ["100%", "#FFF1C9"]
    ]);
    addLinearGrad(defs, "grad-autumn-sky", [
      ["0%", "#B7C6D4"],
      ["55%", "#E6BA8A"],
      ["100%", "#D8895C"]
    ]);
    addLinearGrad(defs, "grad-grief-sky", [
      ["0%", "#3B4754"],
      ["60%", "#5C6B7A"],
      ["100%", "#2E3A46"]
    ]);
    addLinearGrad(defs, "grad-dawn-sky", [
      ["0%", "#A8D8E8"],
      ["45%", "#FFB6A0"],
      ["100%", "#FFE29A"]
    ]);
    addLinearGrad(defs, "grad-sunbeam", [
      ["0%", "#FFF0C2", "0.38"],
      ["100%", "#FFD9A0", "0"]
    ]);
    addRadialGrad(defs, "grad-moon-halo", [
      ["0%", "#FFFFFF", "0.95"],
      ["28%", "#DDE6FF", "0.75"],
      ["60%", "#3A6EA5", "0.22"],
      ["100%", "#0B1026", "0"]
    ]);
    addRadialGrad(defs, "grad-spirit-halo", [
      ["0%", "#FFF7DC", "0.95"],
      ["35%", "#FFD97A", "0.65"],
      ["70%", "#FFB347", "0.24"],
      ["100%", "#FFB347", "0"]
    ]);
    addRadialGrad(defs, "grad-spirit-whitegold", [
      ["0%", "#FFFFFF", "1"],
      ["40%", "#FFF6D6", "0.75"],
      ["75%", "#FFD97A", "0.28"],
      ["100%", "#FFFFFF", "0"]
    ]);
    addLinearGrad(defs, "grad-scarf", [
      ["0%", "#D43A38"],
      ["50%", "#C8302E"],
      ["100%", "#9E2220"]
    ]);
    addLinearGrad(defs, "grad-chapan", [
      ["0%", "#7B8A99"],
      ["50%", "#6D7B8A"],
      ["100%", "#556270"]
    ]);
  }

  function addLinearGrad(defs, id, stops) {
    const g = el("linearGradient", { id: id, x1: "0%", y1: "0%", x2: "0%", y2: "100%" }, defs);
    stops.forEach(function (st) {
      el("stop", {
        offset: st[0],
        "stop-color": st[1],
        "stop-opacity": st[2] !== undefined ? st[2] : "1"
      }, g);
    });
    return g;
  }

  function addRadialGrad(defs, id, stops) {
    const g = el("radialGradient", { id: id, cx: "50%", cy: "50%", r: "50%" }, defs);
    stops.forEach(function (st) {
      el("stop", {
        offset: st[0],
        "stop-color": st[1],
        "stop-opacity": st[2] !== undefined ? st[2] : "1"
      }, g);
    });
    return g;
  }

  /**
   * Title & Year Cards:
   * Cormorant Garamond (English large, #F3EBDD + faint gold glow) + Inter (Uzbek small below)
   * Animated with 0.04 s letter stagger + soft fade + slight upward drift.
   */
  function createTitleCard(parent, enText, uzText, opts) {
    opts = opts || {};
    const x = opts.x !== undefined ? opts.x : 960;
    const y = opts.y !== undefined ? opts.y : 520;
    const enSize = opts.enSize || 68;
    const uzSize = opts.uzSize || 24;

    const g = group({
      class: "title-card-group",
      transform: "translate(" + x + "," + y + ")",
      opacity: "0"
    }, parent);

    if (opts.backdrop) {
      el("rect", {
        x: -520,
        y: -110,
        width: 1040,
        height: 210,
        rx: 20,
        fill: "rgba(5, 6, 12, 0.42)"
      }, g);
    }

    const enEl = el("text", {
      x: 0,
      y: 0,
      "text-anchor": "middle",
      fill: "#F3EBDD",
      filter: "url(#glow-text)",
      "font-family": '"Cormorant Garamond", Georgia, serif',
      "font-size": enSize,
      "font-weight": "500",
      "letter-spacing": opts.letterSpacing || "0.14em"
    }, g);

    const charSpans = [];
    for (let i = 0; i < enText.length; i++) {
      const ch = enText[i];
      const sp = el("tspan", { opacity: "0" }, enEl);
      sp.textContent = ch === " " ? "\u00A0" : ch;
      charSpans.push(sp);
    }

    let uzEl = null;
    if (uzText) {
      uzEl = el("text", {
        x: 0,
        y: enSize * 0.72,
        "text-anchor": "middle",
        fill: "#E6DEC8",
        opacity: "0",
        "font-family": '"Inter", system-ui, sans-serif',
        "font-size": uzSize,
        "font-weight": "400",
        "letter-spacing": "0.08em"
      }, g);
      uzEl.textContent = uzText;
    }

    return {
      group: g,
      enEl: enEl,
      uzEl: uzEl,
      charSpans: charSpans,
      baseX: x,
      baseY: y
    };
  }

  function animateTitleCard(tl, card, showAt, holdDur) {
    const fadeOutAt = showAt + holdDur;
    tl.set(card.group, { opacity: 1, y: card.baseY + 18, x: card.baseX }, showAt);
    tl.to(card.group, {
      y: card.baseY,
      duration: 1.1,
      ease: "power2.out"
    }, showAt);

    tl.to(card.charSpans, {
      opacity: 1,
      duration: 0.45,
      stagger: 0.04,
      ease: "sine.out"
    }, showAt);

    if (card.uzEl) {
      tl.fromTo(card.uzEl,
        { opacity: 0, y: 8 },
        { opacity: 0.9, y: 0, duration: 0.8, ease: "power2.out" },
        showAt + Math.min(0.8, card.charSpans.length * 0.025)
      );
    }

    tl.to(card.group, {
      opacity: 0,
      y: card.baseY - 12,
      duration: 0.9,
      ease: "power2.in"
    }, fadeOutAt);
  }

  /**
   * Picture-only Thought Bubble:
   * Soft cloud + 3 small trailing circles, faint glow, gentle bobbing,
   * pop-in scale 0.6 -> 1 (back.out), and sparkle dissolve out. Never contains words.
   */
  function createThoughtBubble(parent, x, y, buildContentFn, opts) {
    opts = opts || {};
    const w = opts.width || 240;
    const h = opts.height || 155;
    const tailDir = opts.tailDir || "down-left";

    const wrap = group({
      class: "thought-bubble-wrap",
      transform: "translate(" + x + "," + y + ")",
      opacity: "0"
    }, parent);

    const animGroup = group({}, wrap);
    if (window.gsap) window.gsap.set(animGroup, { svgOrigin: "0 0", scale: 0.6 });

    // Trailing 3 circles
    const tx = tailDir.indexOf("right") >= 0 ? w * 0.25 : -w * 0.25;
    const ty = h * 0.56;
    const signX = tailDir.indexOf("right") >= 0 ? 1 : -1;

    el("circle", { cx: tx, cy: ty, r: 15, fill: "#FAF5EA", "fill-opacity": "0.94", stroke: "#1B1426", "stroke-width": "2.4", filter: "url(#glow-gold)" }, animGroup);
    el("circle", { cx: tx + signX * 22, cy: ty + 26, r: 10, fill: "#FAF5EA", "fill-opacity": "0.92", stroke: "#1B1426", "stroke-width": "2.2" }, animGroup);
    el("circle", { cx: tx + signX * 38, cy: ty + 46, r: 6, fill: "#FAF5EA", "fill-opacity": "0.9", stroke: "#1B1426", "stroke-width": "2" }, animGroup);

    // Cloud body
    const rx = w * 0.5;
    const ry = h * 0.5;
    const cloudPath = [
      "M", -rx * 0.68, ry * 0.28,
      "C", -rx * 1.05, ry * 0.22, -rx * 1.05, -ry * 0.42, -rx * 0.64, -ry * 0.55,
      "C", -rx * 0.56, -ry * 1.02, -rx * 0.05, -ry * 1.08, rx * 0.14, -ry * 0.82,
      "C", rx * 0.44, -ry * 1.04, rx * 0.92, -ry * 0.72, rx * 0.85, -ry * 0.28,
      "C", rx * 1.12, ry * 0.04, rx * 0.94, ry * 0.58, rx * 0.54, ry * 0.62,
      "C", rx * 0.28, ry * 0.86, -rx * 0.24, ry * 0.86, -rx * 0.46, ry * 0.62,
      "C", -rx * 0.62, ry * 0.65, -rx * 0.74, ry * 0.48, -rx * 0.68, ry * 0.28,
      "Z"
    ].join(" ");

    el("path", {
      d: cloudPath,
      fill: "#FAF5EA",
      "fill-opacity": "0.95",
      stroke: "#1B1426",
      "stroke-width": "3",
      "stroke-linejoin": "round",
      filter: "url(#glow-gold)"
    }, animGroup);

    // Clip interior illustration cleanly inside cloud
    const clipId = "tb-clip-" + Math.random().toString(36).slice(2, 9);
    const clip = el("clipPath", { id: clipId }, animGroup);
    el("ellipse", { cx: 0, cy: -4, rx: rx * 0.8, ry: ry * 0.72 }, clip);

    const inner = group({ "clip-path": "url(#" + clipId + ")" }, animGroup);
    if (typeof buildContentFn === "function") {
      buildContentFn(inner, { width: w, height: h });
    }

    // Dissolve sparkle particles inside SVG for crisp close
    const sparkles = group({ opacity: "0" }, wrap);
    const dots = [];
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const dist = 35 + (i % 3) * 28;
      const dot = el("circle", {
        cx: Math.cos(ang) * dist,
        cy: Math.sin(ang) * dist * 0.65,
        r: 2.5 + (i % 3) * 1.4,
        fill: "#FFD97A"
      }, sparkles);
      dots.push({ el: dot, tx: Math.cos(ang) * (dist + 45), ty: Math.sin(ang) * (dist * 0.65 + 25) });
    }

    return {
      wrap: wrap,
      animGroup: animGroup,
      inner: inner,
      sparkles: sparkles,
      dots: dots,
      baseX: x,
      baseY: y
    };
  }

  function animateThoughtBubble(tl, tb, showAt, holdDur) {
    const outAt = showAt + holdDur;
    tl.set(tb.wrap, { opacity: 1, x: tb.baseX, y: tb.baseY }, showAt);
    tl.fromTo(tb.animGroup,
      { scale: 0.6, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.55, ease: "back.out(1.7)" },
      showAt
    );

    // Gentle vertical bob during hold
    const bobCycles = Math.max(1, Math.round(holdDur / 1.8));
    const seg = holdDur / bobCycles;
    for (let i = 0; i < bobCycles; i++) {
      tl.to(tb.wrap, {
        y: tb.baseY + (i % 2 === 0 ? -7 : 4),
        duration: seg,
        ease: "sine.inOut"
      }, showAt + i * seg);
    }

    // Dissolve into sparkles
    tl.to(tb.animGroup, { scale: 1.08, opacity: 0, duration: 0.45, ease: "power2.in" }, outAt);
    tl.set(tb.sparkles, { opacity: 1 }, outAt);
    tb.dots.forEach(function (d) {
      tl.to(d.el, {
        attr: { cx: d.tx, cy: d.ty },
        opacity: 0,
        duration: 0.6,
        ease: "power2.out"
      }, outAt);
    });
    tl.set(tb.wrap, { opacity: 0 }, outAt + 0.65);
  }

  window.SVGUtils = {
    NS: NS,
    el: el,
    group: group,
    initGlobalDefs: initGlobalDefs,
    createTitleCard: createTitleCard,
    animateTitleCard: animateTitleCard,
    createThoughtBubble: createThoughtBubble,
    animateThoughtBubble: animateThoughtBubble
  };
})();
