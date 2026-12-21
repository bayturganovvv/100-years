(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 1: The River (0:00–0:22)
  window.Scenes.scene01 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    const env = P.createRiverScene(layers);

    // Jasur: young face, tired eyes, red scarf, hugging knees on riverbank
    const jasur = C.createCharacter("jasur", {
      parent: layers.chars,
      stage: "youngAdult",
      scarf: true,
      griefLevel: 1.0,
      expression: "tired",
      pose: "sitHuggingKnees",
      x: 520,
      y: 805
    });

    // Gentle idle breathing + scarf sway
    C.addIdleBreath(tl, jasur, 0, 20);

    // Animate reeds & water ripples subtly
    env.reeds.forEach(function (reed, i) {
      for (let k = 0; k < 5; k++) {
        tl.to(reed, { rotation: i % 2 === 0 ? 4 : -4, duration: 2.1, ease: "sine.inOut" }, k * 4.2);
        tl.to(reed, { rotation: i % 2 === 0 ? -3 : 3, duration: 2.1, ease: "sine.inOut" }, k * 4.2 + 2.1);
      }
    });
    const rippleEls = env.ripples.querySelectorAll(".river-ripple");
    rippleEls.forEach(function (rip, idx) {
      tl.to(rip, { attr: { rx: Number(rip.getAttribute("rx")) + 14 }, duration: 3, repeat: 6, yoyo: true, ease: "sine.inOut" }, idx * 0.25);
    });

    // Thought bubble: a long row of empty graves repeating into the distance (picture-only)
    const tb = S.createThoughtBubble(layers.text, 735, 455, function (inner) {
      S.el("rect", { x: -120, y: -80, width: 240, height: 160, fill: "#28344A" }, inner);
      S.el("path", { d: "M-120,25 Q0,10 120,25 L120,85 L-120,85 Z", fill: "#384654" }, inner);
      // Perspective path of stones fading into mist
      for (let i = 5; i >= 0; i--) {
        const s = 0.4 + (5 - i) * 0.14;
        const gx = -55 + i * 24;
        const gy = 38 - i * 7;
        const g = S.group({ transform: "translate(" + gx + "," + gy + ") scale(" + s + ")", opacity: (0.45 + (5 - i) * 0.1).toFixed(2) }, inner);
        S.el("path", { d: "M-14,0 L-14,-34 Q0,-46 14,-34 L14,0 Z", fill: "#6D7B8A", stroke: "#1B1426", "stroke-width": "2" }, g);
        S.el("ellipse", { cx: 0, cy: 4, rx: 22, ry: 5, fill: "#252E3A" }, g);
      }
    }, { width: 245, height: 150, tailDir: "down-left" });

    S.animateThoughtBubble(tl, tb, 2.2, 4.6);

    // Title card at 0:08
    const titleCard = S.createTitleCard(layers.text, "AFTER 100 YEARS", "100 yildan keyin", {
      x: 1120,
      y: 430,
      enSize: 74,
      uzSize: 26
    });
    S.animateTitleCard(tl, titleCard, 8.0, 5.8);

    // Camera: slow push-in from wide to medium
    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 19.5, { scale: 1.24, x: 170, y: -45 }, "power2.inOut");
    ctx.camera.grade(tl, 0, 1, "radial-gradient(ellipse at 65% 30%, rgba(58,110,165,0.12) 0%, rgba(5,6,12,0.58) 100%)");

    // Fade to black at 0:20
    const fade = S.el("rect", { x: -100, y: -100, width: 2120, height: 1280, fill: "#05060C", opacity: "0" }, layers.text);
    tl.to(fade, { opacity: 1, duration: 2.0, ease: "sine.inOut" }, 20.0);

    return tl;
  };
})();
