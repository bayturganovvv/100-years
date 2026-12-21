(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 2: Card (0:22–0:28)
  window.Scenes.scene02 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    // Pure dark screen
    S.el("rect", { x: -150, y: -150, width: 2220, height: 1380, fill: "#05060C" }, layers.sky);

    // Warm golden glow slowly rising toward the end of the card
    const warmGlow = S.el("circle", {
      cx: 960,
      cy: 640,
      r: 580,
      fill: "url(#grad-spirit-halo)",
      opacity: "0"
    }, layers.sky);

    const card = S.createTitleCard(layers.text, "FOR 100 YEARS", "100 yil davomida", {
      x: 960,
      y: 520,
      enSize: 66,
      uzSize: 24
    });
    S.animateTitleCard(tl, card, 0.3, 4.3);

    tl.to(warmGlow, { opacity: 0.48, duration: 3.4, ease: "sine.inOut" }, 2.4);

    ctx.camera.reset(tl, 0);
    return tl;
  };
})();
