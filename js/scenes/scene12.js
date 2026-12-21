(function () {
  "use strict";

  window.Scenes = window.Scenes || {};

  // Scene 12: The four graves (3:20–3:34)
  window.Scenes.scene12 = function (ctx) {
    const gsap = window.gsap;
    const S = window.SVGUtils;
    const C = window.Characters;
    const P = window.Props;
    const tl = gsap.timeline();
    const layers = ctx.layers;

    // Exact 4 grave names required by prompt
    P.createGraves(layers, ["Rustam Bobo", "Gulnora Buvi", "Karim", "Dilfuza"]);

    // Jasur (young face, red scarf) kneels beside elderly grey-haired Madina
    const jasur = C.createCharacter("jasur", {
      parent: layers.chars,
      stage: "youngAdult",
      scarf: true,
      griefLevel: 0.65,
      expression: "sad",
      pose: "kneel",
      x: 880,
      y: 830
    });
    const madina = C.createCharacter("madina", {
      parent: layers.chars,
      stage: "old",
      expression: "sad",
      pose: "kneel",
      x: 985,
      y: 835,
      flip: true
    });
    // Madina's hand resting gently on Jasur's shoulder
    gsap.set(madina.parts.armR, { rotation: -45 });
    gsap.set(madina.parts.forearmR, { rotation: -15 });

    C.addIdleBreath(tl, jasur, 0, 14);
    C.addIdleBreath(tl, madina, 0, 14);

    // Camera starts close to contrast his young face and her old face, then slowly rises
    ctx.camera.reset(tl, 0);
    ctx.camera.move(tl, 0, 0.01, { scale: 1.24, x: 20, y: -90 }, "none");
    ctx.camera.move(tl, 1.5, 11.8, { scale: 0.96, x: 0, y: 35 }, "power2.inOut");
    ctx.camera.grade(tl, 0, 1.0, "radial-gradient(ellipse at 50% 50%, rgba(92,107,122,0.16) 0%, rgba(5,6,12,0.62) 100%)");

    return tl;
  };
})();
