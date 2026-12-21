(function () {
  "use strict";

  const AUTHOR_NAME = "Azizbek";
  const STAGE_WIDTH = 1920;
  const STAGE_HEIGHT = 1080;

  // Color script palettes per act
  const PALETTE = {
    outline: "#1B1426",
    text: "#F3EBDD",
    river: {
      skyTop: "#060919",
      skyBot: "#121C42",
      bg: "#0B1026",
      water: "#1C2B5A",
      moon: "#DDE6FF",
      accent: "#3A6EA5"
    },
    childhood: {
      skyTop: "#FFE3B3",
      skyBot: "#F7A072",
      grass: "#8DBF6A",
      wood: "#C58B52",
      light: "#FFD9A0"
    },
    spring: {
      skyTop: "#BFE3F2",
      skyBot: "#FFF1C9",
      blossom: "#F6C1D1",
      green: "#7FBF8E"
    },
    grief: {
      skyTop: "#495664",
      skyBot: "#2E3A46",
      mid: "#5C6B7A",
      rain: "#9EB2C4"
    },
    dawn: {
      skyTop: "#A8D8E8",
      skyMid: "#FFB6A0",
      skyBot: "#FFE29A",
      glow: "#FFF3CF"
    },
    spirit: {
      core: "#FFD97A",
      halo: "#FFB347",
      whiteGold: "#FFF8DF"
    }
  };

  // Exact 300-second main cut scene definitions
  const MAIN_SCENES = [
    { id: "scene01", num: 1, title: "The River", uzTitle: "Daryo bo'yida", duration: 22, act: "river", particles: "riverNight", music: "minorThemeSlow", hasClock: false },
    { id: "scene02", num: 2, title: "For 100 Years", uzTitle: "100 yil davomida", duration: 6, act: "card", particles: "dustGold", music: "minorToMajor", hasClock: false },
    { id: "scene03", num: 3, title: "Birth & Apple Tree", uzTitle: "Tug'ilish va olma daraxti", duration: 16, act: "childhood", particles: "dustGold", music: "majorGentle", hasClock: true },
    { id: "scene04", num: 4, title: "Childhood & Buvi's Farewell", uzTitle: "Bolalik va Buvi bilan xayrlashuv", duration: 24, act: "seasons", particles: "seasonsCycle", music: "majorToBittersweet", hasClock: true },
    { id: "scene05", num: 5, title: "Graduation", uzTitle: "Bitiruv", duration: 10, act: "childhood", particles: "dustGold", music: "majorJoy", hasClock: false },
    { id: "scene06", num: 6, title: "Bobo's Last Day", uzTitle: "Boboning so'nggi kuni", duration: 14, act: "grief", particles: "singleLeaf", music: "majorToSilence", hasClock: true },
    { id: "scene07", num: 7, title: "The Fear, Night & Morning", uzTitle: "Qo'rquv, tun va tong", duration: 22, act: "nightToDawn", particles: "nightThenMorning", music: "fearHeartbeatToMorning", hasClock: true },
    { id: "scene08", num: 8, title: "University & Madina", uzTitle: "Universitet va Madina", duration: 16, act: "spring", particles: "petals", music: "springRomance", hasClock: false },
    { id: "scene09", num: 9, title: "The Time Spirit & The Wish", uzTitle: "Vaqt ruhi va tilak", duration: 24, act: "spiritNight", particles: "spiritSparkles", music: "spiritWonder", hasClock: true },
    { id: "scene10", num: 10, title: "The Wedding & Family Joy", uzTitle: "To'y va oila quvonchi", duration: 18, act: "childhood", particles: "petalsJoy", music: "weddingJoy", hasClock: true },
    { id: "scene11", num: 11, title: "After 40 Years: Ota & Ona", uzTitle: "40 yildan keyin: Ota va Ona", duration: 28, act: "grief", particles: "rain", music: "lossOtaOna", hasClock: true },
    { id: "scene12", num: 12, title: "The Four Graves", uzTitle: "To'rt qabr", duration: 14, act: "grief", particles: "mist", music: "minorLament", hasClock: false },
    { id: "scene13", num: 13, title: "After 25 Years: Realization", uzTitle: "25 yildan keyin: Anglash", duration: 14, act: "autumn", particles: "leaves", music: "heavyChord", hasClock: true },
    { id: "scene14", num: 14, title: "Madina", uzTitle: "Madina", duration: 10, act: "grief", particles: "dustDim", music: "madinaFarewell", hasClock: true },
    { id: "scene15", num: 15, title: "After 35 Years: Alone", uzTitle: "35 yildan keyin: Yolg'iz", duration: 14, act: "grief", particles: "rainHeavy", music: "desolation", hasClock: false },
    { id: "scene16", num: 16, title: "The River Again", uzTitle: "Yana daryo", duration: 10, act: "river", particles: "riverNight", music: "minorReturn", hasClock: false },
    { id: "scene17", num: 17, title: "The Waking & The Release", uzTitle: "Uyg'onish va ozodlik", duration: 38, act: "dawn", particles: "dawnRelease", music: "finalDawnResolve", hasClock: false }
  ];

  // Extended cut extra scenes (~10:00 total = 600 s)
  const EXTENDED_INSERTIONS = {
    after_scene10: {
      id: "scene10b",
      num: "10B",
      title: "The Gift of Time",
      uzTitle: "Vaqt in'omi",
      duration: 60,
      act: "childhood",
      particles: "seasonsCycle",
      music: "extendedGift",
      hasClock: true
    },
    after_scene13: {
      id: "scene13b",
      num: "13B",
      title: "The World Changes",
      uzTitle: "O'zgarayotgan dunyo",
      duration: 90,
      act: "autumn",
      particles: "dustGold",
      music: "extendedWorld",
      hasClock: true
    },
    after_scene15: {
      id: "scene15b",
      num: "15B",
      title: "Empty Years",
      uzTitle: "Bo'sh yillar",
      duration: 90,
      act: "grief",
      particles: "seasonsFast",
      music: "extendedEmpty",
      hasClock: false
    }
  };

  function isExtendedCut() {
    const params = new URLSearchParams(window.location.search);
    return params.get("cut") === "extended";
  }

  function buildTimelineConfig() {
    const extended = isExtendedCut();
    const list = [];

    MAIN_SCENES.forEach(function (scene) {
      const cloned = Object.assign({}, scene);
      if (extended && cloned.id === "scene17") {
        cloned.duration = cloned.duration + 60; // Extended ending (98 s)
      }
      list.push(cloned);

      if (extended && EXTENDED_INSERTIONS["after_" + cloned.id]) {
        list.push(Object.assign({}, EXTENDED_INSERTIONS["after_" + cloned.id]));
      }
    });

    let cursor = 0;
    list.forEach(function (s, idx) {
      s.index = idx;
      s.start = cursor;
      s.end = cursor + s.duration;
      cursor = s.end;
    });

    return {
      isExtended: extended,
      scenes: list,
      totalDuration: cursor
    };
  }

  const timelineMeta = buildTimelineConfig();

  window.FilmConfig = {
    AUTHOR_NAME: AUTHOR_NAME,
    STAGE_WIDTH: STAGE_WIDTH,
    STAGE_HEIGHT: STAGE_HEIGHT,
    PALETTE: PALETTE,
    MAIN_SCENES: MAIN_SCENES,
    IS_EXTENDED: timelineMeta.isExtended,
    SCENES: timelineMeta.scenes,
    TOTAL_DURATION: timelineMeta.totalDuration,
    getSceneAtTime: function (t) {
      const scenes = timelineMeta.scenes;
      const clamped = Math.max(0, Math.min(t, timelineMeta.totalDuration - 0.001));
      for (let i = 0; i < scenes.length; i++) {
        if (clamped >= scenes[i].start && clamped < scenes[i].end) {
          return scenes[i];
        }
      }
      return scenes[scenes.length - 1];
    },
    formatTime: function (sec) {
      const s = Math.max(0, Math.floor(sec));
      const m = Math.floor(s / 60);
      const rem = s % 60;
      return String(m).padStart(2, "0") + ":" + String(rem).padStart(2, "0");
    }
  };
})();
