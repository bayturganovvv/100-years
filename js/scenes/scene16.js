(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 16: The river again (4:12–4:22)
  window.Scenes.scene16 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    // Exact same river & moon framing as Scene 1!
    const env = P.createRiverScene(layers);

    // Wide shot, tiny lonely Jasur hugging his knees, silent tears
    const jasur = C.createCharacter("jasur", {
      parent: layers.chars,
      stage: "youngAdult",
      scarf: true,
      griefLevel: 1.0,
      expression: "crying",
      pose: "sitHuggingKnees",
      x: 520,
      y: 805
    });

    C.addIdleBreath(tl, jasur, 0, 8.0);
    C.animateExpression(tl, jasur, "crying", 0.4);

    env.reeds.forEach(function (reed, i) {
      tl.to(reed, { rotation: i % 2 === 0 ? 4 : -4, duration: 2.2, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0);
    });

    // Screen slowly turns pure white (7.0..10.0s) leading into waking up
    const whiteFade = S.el("rect", {
      x: -200,
      y: -150,
      width: 2320,
      height: 1380,
      fill: "#FFFDF6",
      opacity: "0"
    }, layers.text);
    tl.to(whiteFade, { opacity: 1, duration: 2.8, ease: "sine.in" }, 7.1);

    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 0.01, { scale: 0.96, x: 0, y: 0 }, "none");
    ctx.camera.move(tl, 0.2, 8.0, { scale: 1.02, x: 20 }, "sine.inOut");
    ctx.camera.grade(tl, 0, 1.0, "radial-gradient(ellipse at 65% 30%, rgba(58,110,165,0.12) 0%, rgba(5,6,12,0.58) 100%)");

    return tl;
  };
})();
