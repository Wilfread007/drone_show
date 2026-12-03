(() => {
  "use strict";

  // ---------------------------------------------------------------------------
  // DOM & Canvas Setup
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");

  const welcomeEl = document.getElementById("welcome");
  const welcomeNameInput = document.getElementById("welcomeName");
  const welcomeChooseBtn = document.getElementById("welcomeChooseBtn");

  const controlsEl = document.getElementById("controls");
  const birthdayTicker = document.getElementById("birthdayTicker");
  const birthdayModal = document.getElementById("birthdayModal");
  const birthdayClose = document.getElementById("birthdayClose");
  const btnNote = document.getElementById("btnNote");
  const btnPhoto = document.getElementById("btnPhoto");
  const btnName = document.getElementById("btnName");
  const btnReplay = document.getElementById("btnReplay");
  const btnSave = document.getElementById("btnSave");
  const btnSound = document.getElementById("btnSound");
  const iconSoundOn = document.getElementById("iconSoundOn");
  const iconSoundOff = document.getElementById("iconSoundOff");
  const fileInput = document.getElementById("fileInput");

  // Offscreen canvas for the static city skyline (rebuilt on resize)
  const skylineCanvas = document.createElement("canvas");
  const skylineCtx = skylineCanvas.getContext("2d");

  // ---------------------------------------------------------------------------
  // Constants & Helpers
  // ---------------------------------------------------------------------------
  const LOOP_DURATION = 27.0;
  const BLINK_TIMES = [1.2, 5.1, 5.45, 9.6, 13.4];
  const BLINK_PERIOD = 15.5;
  const BLINK_DURATION = 0.26;
  const FIREWORK_PALETTE = [
    [0, 30],
    [45, 55],
    [120, 160],
    [190, 210],
    [280, 320],
    [330, 350]
  ];

  // Single-stroke 4x6 vector font for drone name lettering (y points downward)
  const O_GLYPH = [[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]];
  const P_GLYPH = [[0, 6], [0, 0], [3, 0], [4, 1], [4, 2], [3, 3], [0, 3]];
  const GLYPHS = {
    A: [[[0, 6], [2, 0], [4, 6]], [[0.7, 4], [3.3, 4]]],
    B: [P_GLYPH, [[3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]],
    C: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5]]],
    D: [[[0, 0], [0, 6], [2.5, 6], [4, 4.5], [4, 1.5], [2.5, 0], [0, 0]]],
    E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3, 3]]],
    F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
    G: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3.5], [2.5, 3.5]]],
    H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
    I: [[[1, 0], [3, 0]], [[2, 0], [2, 6]], [[1, 6], [3, 6]]],
    J: [[[4, 0], [4, 5], [3, 6], [1, 6], [0, 5]]],
    K: [[[0, 0], [0, 6]], [[4, 0], [0, 3.5]], [[1.3, 2.6], [4, 6]]],
    L: [[[0, 0], [0, 6], [4, 6]]],
    M: [[[0, 6], [0, 0], [2, 3], [4, 0], [4, 6]]],
    N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
    O: [O_GLYPH],
    P: [P_GLYPH],
    Q: [O_GLYPH, [[2.5, 4.5], [4, 6]]],
    R: [P_GLYPH, [[2, 3], [4, 6]]],
    S: [[[4, 1], [3, 0], [1, 0], [0, 1], [0, 2], [1, 3], [3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
    T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
    U: [[[0, 0], [0, 5], [1, 6], [3, 6], [4, 5], [4, 0]]],
    V: [[[0, 0], [2, 6], [4, 0]]],
    W: [[[0, 0], [1, 6], [2, 3], [3, 6], [4, 0]]],
    X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
    Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
    Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
    "0": [O_GLYPH],
    "1": [[[1, 1], [2, 0], [2, 6]], [[1, 6], [3, 6]]],
    "2": [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [0, 6], [4, 6]]],
    "3": [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1.5, 3]], [[3, 3], [4, 4], [4, 5], [3, 6], [1, 6], [0, 5]]],
    "4": [[[3, 6], [3, 0], [0, 4], [4, 4]]],
    "5": [[[4, 0], [0, 0], [0, 3], [3, 3], [4, 4], [4, 5], [3, 6], [0, 6]]],
    "6": [[[4, 0.5], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]]],
    "7": [[[0, 0], [4, 0], [1.5, 6]]],
    "8": [[[1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2], [3, 3], [1, 3], [0, 4], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3]]],
    "9": [[[4, 3], [1, 3], [0, 2], [0, 1], [1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6]]],
    "-": [[[1, 3], [3, 3]]],
    "!": [[[2, 0], [2, 4.2]], [[2, 6], [2, 6]]],
    ".": [[[2, 6], [2, 6]]],
    "♥": [[[2, 6], [0, 3], [0, 1], [1, 0], [2, 1], [3, 0], [4, 1], [4, 3], [2, 6]]]
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(x) {
    const t = clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function smootherstep(x) {
    const t = clamp(x, 0, 1);
    return t * t * t * (t * (6 * t - 15) + 10);
  }

  // Deterministic PRNG for consistent skyline and hair/stagger layout
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Compute percentile p in [0, 1] of a numeric array (non-mutating copy)
  function percentile(arr, p) {
    if (!arr.length) return 0;
    const sorted = Float32Array.from(arr).sort();
    const idx = clamp(Math.floor(p * (sorted.length - 1)), 0, sorted.length - 1);
    return sorted[idx];
  }

  function rgbStr(r, g, b) {
    return `rgb(${Math.round(clamp(r, 0, 255))},${Math.round(clamp(g, 0, 255))},${Math.round(clamp(b, 0, 255))})`;
  }

  function mixTowardWhiteStr(r, g, b, amt) {
    return rgbStr(
      r * (1 - amt) + 255 * amt,
      g * (1 - amt) + 255 * amt,
      b * (1 - amt) + 255 * amt
    );
  }

  function rgbToHueSat(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    const l = (max + min) * 0.5;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d !== 0) {
      if (max === rn) h = ((gn - bn) / d) % 6;
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { hue: h, sat: s };
  }

  // ---------------------------------------------------------------------------
  // Global State
  // ---------------------------------------------------------------------------
  const params = new URLSearchParams(window.location.search);
  const urlName = params.has("name") ? params.get("name") : null;
  const urlPhoto = params.get("photo") || "";

  const DEFAULT_NAME = "KARTHIKA";
  const savedName = localStorage.getItem("droneShowName");
  let currentName = cleanName(
    urlName !== null ? urlName : (savedName !== null ? savedName : DEFAULT_NAME)
  );
  let currentPhotoSrc = urlPhoto || (typeof window.PHOTO_SRC === "string" ? window.PHOTO_SRC : "");

  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let horizon = H * 0.965;

  let analyzed = null; // Cached photo analysis independent of screen size
  let layout = null;   // Screen-dependent portrait & globe metrics
  let drones = [];     // All portrait + hidden eyelid + name drones
  let droneRadius = 1.6;
  let avgSkinDroneRGB = [255, 200, 170];
  let avgSkinDroneColor = rgbStr(255, 200, 170);
  let avgSkinCoreColor = mixTowardWhiteStr(255, 200, 170, 0.7);

  // Playback timing
  let showTime = 0;     // Loop clock (wraps or modulo 27s)
  let totalTime = 0;    // Continuous clock for blinking
  let lastFrameMs = performance.now();

  // Fireworks state
  let rockets = [];
  let sparks = [];
  let flashes = [];
  let nextLaunchIn = 0.5;

  // Control bar auto-hide timer
  let hideControlsTimer = null;

  function cleanName(raw) {
    return (raw || "").trim().toUpperCase().slice(0, 24);
  }

  // ---------------------------------------------------------------------------
  // 7. Web Audio Firecracker Synthesizer
  // ---------------------------------------------------------------------------
  const sound = (() => {
    const STORAGE_KEY = "droneShowSound";
    let wantedOn = true;
    let audioCtx = null;
    let masterGain = null;
    let noiseBuffer = null;

    function updateIcon() {
      if (!iconSoundOn || !iconSoundOff) return;
      if (wantedOn) {
        iconSoundOn.classList.remove("hidden");
        iconSoundOff.classList.add("hidden");
      } else {
        iconSoundOn.classList.add("hidden");
        iconSoundOff.classList.remove("hidden");
      }
    }

    function ensureContext() {
      if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        audioCtx = new AudioCtx();

        const compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.ratio.value = 6;

        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.7;

        masterGain.connect(compressor);
        compressor.connect(audioCtx.destination);

        // 2-second white-noise buffer shared across all firework bursts
        const length = Math.floor(audioCtx.sampleRate * 2.0);
        noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
        const wasLocked = true;
        audioCtx.resume().then(() => {
          if (wasLocked && rockets.length === 0 && flashes.length === 0) {
            launchRocket();
          }
        }).catch(() => {});
      }
      return true;
    }

    function canPlay() {
      return wantedOn && audioCtx && audioCtx.state === "running";
    }

    function makePanner(x) {
      const pan = clamp((x / Math.max(1, W)) * 2 - 1, -0.92, 0.92);
      if (typeof audioCtx.createStereoPanner === "function") {
        const p = audioCtx.createStereoPanner();
        p.pan.value = pan;
        p.connect(masterGain);
        return p;
      }
      return masterGain;
    }

    function toggle() {
      wantedOn = !wantedOn;
      localStorage.setItem(STORAGE_KEY, wantedOn ? "on" : "off");
      updateIcon();
      if (wantedOn) {
        ensureContext();
      }
    }

    // Resume audio cleanly on a real click/tap/keypress gesture
    function resumeOnGesture() {
      if (wantedOn) {
        ensureContext();
      }
    }

    updateIcon();
    try {
      ensureContext();
    } catch (_) {}

    function playLaunch(x, duration) {
      if (!canPlay()) return;
      const now = audioCtx.currentTime;
      const dest = makePanner(x);

      // 55% get a rising sine whistle
      if (Math.random() < 0.55) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const f0 = 700 + Math.random() * 300;
        const f1 = 1800 + Math.random() * 900;
        osc.type = "sine";
        osc.frequency.setValueAtTime(f0, now);
        osc.frequency.exponentialRampToValueAtTime(f1, now + duration);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.035, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      }

      // Band-pass noise hiss sweeping 2.5 kHz -> 5 kHz
      const noise = audioCtx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 1.8;
      bp.frequency.setValueAtTime(2500, now);
      bp.frequency.exponentialRampToValueAtTime(5000, now + duration);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.05, now + 0.04);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(dest);
      noise.start(now);
      noise.stop(now + duration + 0.02);
    }

    function playBurst(x, y, isWillow) {
      if (!canPlay()) return;

      // Distance attenuation & acoustic delay (0.04-0.22 s)
      const distNorm = clamp(
        Math.hypot((x - W * 0.5) / Math.max(1, W), (y - horizon) / Math.max(1, H)),
        0,
        1
      );
      const delay = 0.04 + distNorm * 0.18;
      const atten = 1 - distNorm * 0.45;
      const t0 = audioCtx.currentTime + delay;
      const dest = makePanner(x);

      // 1) Low sine thump 95 -> 38 Hz over 0.45 s
      const thumpOsc = audioCtx.createOscillator();
      const thumpGain = audioCtx.createGain();
      thumpOsc.type = "sine";
      thumpOsc.frequency.setValueAtTime(95, t0);
      thumpOsc.frequency.exponentialRampToValueAtTime(38, t0 + 0.45);
      thumpGain.gain.setValueAtTime(0.45 * atten, t0);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.45);
      thumpOsc.connect(thumpGain);
      thumpGain.connect(dest);
      thumpOsc.start(t0);
      thumpOsc.stop(t0 + 0.47);

      // 2) Low-pass noise rumble 1200 -> 160 Hz over 1.2-2.0 s
      const rumbleDur = 1.2 + Math.random() * 0.8;
      const rumbleSrc = audioCtx.createBufferSource();
      rumbleSrc.buffer = noiseBuffer;
      rumbleSrc.loop = true;

      const lp = audioCtx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1200, t0);
      lp.frequency.exponentialRampToValueAtTime(160, t0 + rumbleDur);

      const rumbleGain = audioCtx.createGain();
      rumbleGain.gain.setValueAtTime(0.32 * atten, t0);
      rumbleGain.gain.exponentialRampToValueAtTime(0.0001, t0 + rumbleDur);

      rumbleSrc.connect(lp);
      lp.connect(rumbleGain);
      rumbleGain.connect(dest);
      rumbleSrc.start(t0, Math.random() * 0.5);
      rumbleSrc.stop(t0 + rumbleDur + 0.02);

      // 3) 0.12 s high-pass noise crack
      const crackSrc = audioCtx.createBufferSource();
      crackSrc.buffer = noiseBuffer;
      const crackHp = audioCtx.createBiquadFilter();
      crackHp.type = "highpass";
      crackHp.frequency.value = 1800;
      const crackGain = audioCtx.createGain();
      crackGain.gain.setValueAtTime(0.38 * atten, t0);
      crackGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
      crackSrc.connect(crackHp);
      crackHp.connect(crackGain);
      crackGain.connect(dest);
      crackSrc.start(t0, Math.random() * 0.5);
      crackSrc.stop(t0 + 0.14);

      // 4) Willows (and 35% of others) crackle with 26-56 tiny high-pass pops
      if (isWillow || Math.random() < 0.35) {
        const popCount = 26 + Math.floor(Math.random() * 31);
        const startOffset = isWillow ? 1.4 : 0.8;
        for (let i = 0; i < popCount; i++) {
          const popT = t0 + startOffset + Math.random() * 1.1;
          const popDur = 0.012 + Math.random() * 0.02;
          const popSrc = audioCtx.createBufferSource();
          popSrc.buffer = noiseBuffer;
          const popHp = audioCtx.createBiquadFilter();
          popHp.type = "highpass";
          popHp.frequency.value = 2600 + Math.random() * 2200;
          const popGain = audioCtx.createGain();
          const peak = (0.06 + Math.random() * 0.09) * atten;
          popGain.gain.setValueAtTime(peak, popT);
          popGain.gain.exponentialRampToValueAtTime(0.0001, popT + popDur);
          popSrc.connect(popHp);
          popHp.connect(popGain);
          popGain.connect(dest);
          popSrc.start(popT, Math.random() * 1.5);
          popSrc.stop(popT + popDur + 0.01);
        }
      }
    }

    updateIcon();
    return { toggle, resumeOnGesture, playLaunch, playBurst };
  })();

  // ---------------------------------------------------------------------------
  // 1. Skyline Offscreen Pre-renderer
  // ---------------------------------------------------------------------------
  function buildSkyline() {
    skylineCanvas.width = Math.max(1, Math.round(W * dpr));
    skylineCanvas.height = Math.max(1, Math.round(H * dpr));
    skylineCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    skylineCtx.clearRect(0, 0, W, H);

    // Faint city glow behind the buildings from 80% H down to the horizon
    const glowGrad = skylineCtx.createLinearGradient(0, H * 0.8, 0, horizon);
    glowGrad.addColorStop(0, "rgba(70,35,90,0)");
    glowGrad.addColorStop(1, "rgba(90,45,80,0.45)");
    skylineCtx.fillStyle = glowGrad;
    skylineCtx.fillRect(0, H * 0.8, W, horizon - H * 0.8);

    const rng = makeRng(420719);
    const widthScale = clamp(W / 1100, 0.45, 1);
    const maxHeightFactor = W > H ? 0.10 : 0.07;

    let x = 0;
    while (x < W) {
      const bw = (18 + rng() * 55) * widthScale;
      const r1 = rng();
      const bh = H * (0.03 + r1 * r1 * maxHeightFactor);
      const topY = horizon - bh;

      // Building silhouette
      skylineCtx.fillStyle = "#030306";
      skylineCtx.fillRect(x, topY, bw + 0.5, bh + 1);

      // 12% get a 2px antenna of height 2.5% H
      if (rng() < 0.12) {
        const antH = H * 0.025;
        const antX = Math.round(x + bw * (0.3 + rng() * 0.4)) - 1;
        skylineCtx.fillRect(antX, topY - antH, 2, antH);
      }

      // Lit windows on a 6x7 px grid, 6% lit as 2x2 px dots
      for (let wy = topY + 5; wy < horizon - 4; wy += 7) {
        for (let wx = x + 3; wx < x + bw - 4; wx += 6) {
          if (rng() < 0.06) {
            const g = Math.round(190 + rng() * 50);
            const a = (0.25 + rng() * 0.35).toFixed(2);
            skylineCtx.fillStyle = `rgba(255,${g},120,${a})`;
            skylineCtx.fillRect(Math.round(wx), Math.round(wy), 2, 2);
          }
        }
      }

      x += bw;
    }

    // Solid black ground below the horizon base line
    skylineCtx.fillStyle = "#000000";
    skylineCtx.fillRect(0, horizon, W, H - horizon + 2);
  }

  // ---------------------------------------------------------------------------
  // 2. Photo Analysis (Background Removal, Face Finding, Crop, Exposure, Skin)
  // ---------------------------------------------------------------------------
  function analyzePhoto(img) {
    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;

    function analyzeCrop(sx, sy, sw, sh) {
      const AW = 360;
      const AH = Math.max(1, Math.round(AW * (sh / sw)));
      const total = AW * AH;

      const off = document.createElement("canvas");
      off.width = AW;
      off.height = AH;
      const octx = off.getContext("2d");
      octx.drawImage(img, sx, sy, sw, sh, 0, 0, AW, AH);
      const imgData = octx.getImageData(0, 0, AW, AH).data;

      // Collect border samples: top 3 rows + outer 3 cols of upper 62%
      const samplesR = [];
      const samplesG = [];
      const samplesB = [];
      const upperLimit = Math.floor(AH * 0.62);

      for (let y = 0; y < AH; y++) {
        for (let x = 0; x < AW; x++) {
          const inSampleZone = y < 3 || (y < upperLimit && (x < 3 || x >= AW - 3));
          if (!inSampleZone) continue;
          const idx = (y * AW + x) * 4;
          if (imgData[idx + 3] < 128) continue;
          samplesR.push(imgData[idx]);
          samplesG.push(imgData[idx + 1]);
          samplesB.push(imgData[idx + 2]);
        }
      }

      const bgDist = new Float32Array(total);
      let tol = 24;

      if (samplesR.length >= 4) {
        // K-means (k=4, 10 iterations) on background samples
        const k = 4;
        const nS = samplesR.length;
        const centroids = [];
        for (let c = 0; c < k; c++) {
          const si = Math.min(nS - 1, Math.floor(((c + 0.5) / k) * nS));
          centroids.push([samplesR[si], samplesG[si], samplesB[si]]);
        }

        const assign = new Uint8Array(nS);
        const counts = new Int32Array(k);
        const sumR = new Float64Array(k);
        const sumG = new Float64Array(k);
        const sumB = new Float64Array(k);

        for (let iter = 0; iter < 10; iter++) {
          counts.fill(0);
          sumR.fill(0);
          sumG.fill(0);
          sumB.fill(0);

          for (let i = 0; i < nS; i++) {
            const sr = samplesR[i];
            const sg = samplesG[i];
            const sb = samplesB[i];
            let bestC = 0;
            let bestD = Infinity;
            for (let c = 0; c < k; c++) {
              const dr = sr - centroids[c][0];
              const dg = sg - centroids[c][1];
              const db = sb - centroids[c][2];
              const d2 = dr * dr + dg * dg + db * db;
              if (d2 < bestD) {
                bestD = d2;
                bestC = c;
              }
            }
            assign[i] = bestC;
            counts[bestC]++;
            sumR[bestC] += sr;
            sumG[bestC] += sg;
            sumB[bestC] += sb;
          }

          for (let c = 0; c < k; c++) {
            if (counts[c] > 0) {
              centroids[c][0] = sumR[c] / counts[c];
              centroids[c][1] = sumG[c] / counts[c];
              centroids[c][2] = sumB[c] / counts[c];
            }
          }
        }

        // Drop clusters with under 10% of the samples
        let kept = [];
        let maxIdx = 0;
        for (let c = 0; c < k; c++) {
          if (counts[c] > counts[maxIdx]) maxIdx = c;
          if (counts[c] >= nS * 0.1) kept.push(centroids[c]);
        }
        if (!kept.length) kept.push(centroids[maxIdx]);

        // Distance from every pixel to nearest kept cluster
        for (let i = 0; i < total; i++) {
          const p = i * 4;
          const pr = imgData[p];
          const pg = imgData[p + 1];
          const pb = imgData[p + 2];
          let minD2 = Infinity;
          for (let c = 0; c < kept.length; c++) {
            const dr = pr - kept[c][0];
            const dg = pg - kept[c][1];
            const db = pb - kept[c][2];
            const d2 = dr * dr + dg * dg + db * db;
            if (d2 < minD2) minD2 = d2;
          }
          bgDist[i] = Math.sqrt(minD2);
        }

        // Compute spread (85th percentile of samples' bgDist) and tolerance
        const sampleDists = new Float32Array(nS);
        for (let i = 0; i < nS; i++) {
          const sr = samplesR[i];
          const sg = samplesG[i];
          const sb = samplesB[i];
          let minD2 = Infinity;
          for (let c = 0; c < kept.length; c++) {
            const dr = sr - kept[c][0];
            const dg = sg - kept[c][1];
            const db = sb - kept[c][2];
            const d2 = dr * dr + dg * dg + db * db;
            if (d2 < minD2) minD2 = d2;
          }
          sampleDists[i] = Math.sqrt(minD2);
        }
        const spread = percentile(sampleDists, 0.85);
        tol = clamp(spread * 1.6 + 16, 24, 72);
      } else {
        // Transparent border photo: treat only transparent pixels as background
        bgDist.fill(255);
      }

      // Reusable flood-fill + largest-connected-component routine
      const queue = new Int32Array(total);
      const compLabel = new Int32Array(total);

      function runFloodAndComponent(protCx, protCy, protRx, protRy) {
        const isBg = new Uint8Array(total);
        let qHead = 0;
        let qTail = 0;

        function trySeed(x, y) {
          const i = y * AW + x;
          if (isBg[i]) return;
          const dx = (x - protCx) / Math.max(1, protRx);
          const dy = (y - protCy) / Math.max(1, protRy);
          if (dx * dx + dy * dy <= 1) return;
          if (imgData[i * 4 + 3] < 128 || bgDist[i] < tol) {
            isBg[i] = 1;
            queue[qTail++] = i;
          }
        }

        for (let x = 0; x < AW; x++) {
          trySeed(x, 0);
          trySeed(x, AH - 1);
        }
        for (let y = 1; y < AH - 1; y++) {
          trySeed(0, y);
          trySeed(AW - 1, y);
        }

        while (qHead < qTail) {
          const i = queue[qHead++];
          const x = i % AW;
          const y = (i / AW) | 0;

          if (x > 0) trySeed(x - 1, y);
          if (x < AW - 1) trySeed(x + 1, y);
          if (y > 0) trySeed(x, y - 1);
          if (y < AH - 1) trySeed(x, y + 1);
        }

        // Keep only the largest connected foreground component
        compLabel.fill(0);
        let labelId = 0;
        let bestLabel = 0;
        let bestCount = 0;

        for (let i = 0; i < total; i++) {
          if (isBg[i] || imgData[i * 4 + 3] < 128 || compLabel[i] !== 0) continue;
          labelId++;
          let count = 0;
          qHead = 0;
          qTail = 0;
          compLabel[i] = labelId;
          queue[qTail++] = i;

          while (qHead < qTail) {
            const cur = queue[qHead++];
            count++;
            const cx = cur % AW;
            const cy = (cur / AW) | 0;

            if (cx > 0) {
              const n = cur - 1;
              if (!isBg[n] && imgData[n * 4 + 3] >= 128 && compLabel[n] === 0) {
                compLabel[n] = labelId;
                queue[qTail++] = n;
              }
            }
            if (cx < AW - 1) {
              const n = cur + 1;
              if (!isBg[n] && imgData[n * 4 + 3] >= 128 && compLabel[n] === 0) {
                compLabel[n] = labelId;
                queue[qTail++] = n;
              }
            }
            if (cy > 0) {
              const n = cur - AW;
              if (!isBg[n] && imgData[n * 4 + 3] >= 128 && compLabel[n] === 0) {
                compLabel[n] = labelId;
                queue[qTail++] = n;
              }
            }
            if (cy < AH - 1) {
              const n = cur + AW;
              if (!isBg[n] && imgData[n * 4 + 3] >= 128 && compLabel[n] === 0) {
                compLabel[n] = labelId;
                queue[qTail++] = n;
              }
            }
          }

          if (count > bestCount) {
            bestCount = count;
            bestLabel = labelId;
          }
        }

        const isSubject = new Uint8Array(total);
        for (let i = 0; i < total; i++) {
          if (compLabel[i] === bestLabel && bestLabel > 0) {
            isSubject[i] = 1;
          }
        }

        return { isSubject, fgFrac: bestCount / total };
      }

      // First pass of (a): protected oval at 50% x, 42% y, radii 13% W and 18% H
      const pass1 = runFloodAndComponent(AW * 0.5, AH * 0.42, AW * 0.13, AH * 0.18);
      const pass1Ok = pass1.fgFrac >= 0.05 && pass1.fgFrac <= 0.92;

      // Candidate mask for face finding (if pass 1 couldn't separate, inspect opaque pixels)
      const faceSearchMask = new Uint8Array(total);
      for (let i = 0; i < total; i++) {
        faceSearchMask[i] = pass1Ok ? pass1.isSubject[i] : (imgData[i * 4 + 3] >= 128 ? 1 : 0);
      }

      // 2(b) Face finding
      let subjMinY = AH;
      let subjMaxY = 0;
      let chromaSum = 0;
      let subjCount = 0;
      const YArr = new Float32Array(total);

      for (let y = 0; y < AH; y++) {
        for (let x = 0; x < AW; x++) {
          const i = y * AW + x;
          const p = i * 4;
          const r = imgData[p];
          const g = imgData[p + 1];
          const b = imgData[p + 2];
          const Y = 0.299 * r + 0.587 * g + 0.114 * b;
          YArr[i] = Y;
          if (!faceSearchMask[i]) continue;
          if (y < subjMinY) subjMinY = y;
          if (y > subjMaxY) subjMaxY = y;
          chromaSum += Math.max(r, g, b) - Math.min(r, g, b);
          subjCount++;
        }
      }

      const meanChroma = subjCount > 0 ? chromaSum / subjCount : 0;
      const faceCand = new Uint8Array(total);
      let candCount = 0;

      if (meanChroma >= 16) {
        // YCbCr skin test
        const skinYs = [];
        const skinFlags = new Uint8Array(total);
        for (let i = 0; i < total; i++) {
          if (!faceSearchMask[i]) continue;
          const p = i * 4;
          const r = imgData[p];
          const g = imgData[p + 1];
          const b = imgData[p + 2];
          const Y = YArr[i];
          const Cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
          const Cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
          if (Y > 30 && Cr > 136 && Cr < 178 && Cb > 80 && Cb < 132 && r > b) {
            skinFlags[i] = 1;
            skinYs.push(Y);
          }
        }

        if (skinYs.length >= 30) {
          const p90 = percentile(skinYs, 0.9);
          const minY = 0.55 * p90;
          for (let i = 0; i < total; i++) {
            if (skinFlags[i] && YArr[i] > minY) {
              faceCand[i] = 1;
              candCount++;
            }
          }
        }
      }

      // Black-and-white photo (or fallback if no colour skin pixels matched)
      if (candCount < 30) {
        const upperLimitY = subjMinY + 0.70 * Math.max(1, subjMaxY - subjMinY);
        const upperYs = [];
        for (let y = 0; y <= upperLimitY && y < AH; y++) {
          for (let x = 0; x < AW; x++) {
            const i = y * AW + x;
            if (faceSearchMask[i]) upperYs.push(YArr[i]);
          }
        }
        const p62 = percentile(upperYs, 0.62);
        for (let y = 0; y <= upperLimitY && y < AH; y++) {
          for (let x = 0; x < AW; x++) {
            const i = y * AW + x;
            if (faceSearchMask[i] && YArr[i] > p62) {
              faceCand[i] = 1;
              candCount++;
            }
          }
        }
      }

      // Connected blobs of candidate face pixels
      const minBlobArea = Math.max(30, Math.round(0.0004 * total));
      compLabel.fill(0);
      let blobId = 0;
      let bestScore = -1;
      let bestBlobId = 0;
      let bestBlobStats = null;

      for (let i = 0; i < total; i++) {
        if (!faceCand[i] || compLabel[i] !== 0) continue;
        blobId++;
        let qHead = 0;
        let qTail = 0;
        compLabel[i] = blobId;
        queue[qTail++] = i;

        let area = 0;
        let minX = AW;
        let maxX = 0;
        let minY = AH;
        let maxY = 0;
        let sumX = 0;
        let sumY = 0;

        while (qHead < qTail) {
          const cur = queue[qHead++];
          const bx = cur % AW;
          const by = (cur / AW) | 0;
          area++;
          sumX += bx;
          sumY += by;
          if (bx < minX) minX = bx;
          if (bx > maxX) maxX = bx;
          if (by < minY) minY = by;
          if (by > maxY) maxY = by;

          if (bx > 0 && faceCand[cur - 1] && compLabel[cur - 1] === 0) {
            compLabel[cur - 1] = blobId;
            queue[qTail++] = cur - 1;
          }
          if (bx < AW - 1 && faceCand[cur + 1] && compLabel[cur + 1] === 0) {
            compLabel[cur + 1] = blobId;
            queue[qTail++] = cur + 1;
          }
          if (by > 0 && faceCand[cur - AW] && compLabel[cur - AW] === 0) {
            compLabel[cur - AW] = blobId;
            queue[qTail++] = cur - AW;
          }
          if (by < AH - 1 && faceCand[cur + AW] && compLabel[cur + AW] === 0) {
            compLabel[cur + AW] = blobId;
            queue[qTail++] = cur + AW;
          }
        }

        if (area < minBlobArea) continue;

        const bw = maxX - minX + 1;
        const bh = maxY - minY + 1;
        const aspect = bh / bw;
        const fillRatio = area / (bw * bh);
        const shapeAspect = aspect >= 0.7 && aspect <= 3.0 ? 1.0 : 0.35;
        const shapeFill = fillRatio > 0.4 ? 1.0 : fillRatio > 0.25 ? 0.6 : 0.3;
        const shape = shapeAspect * shapeFill;

        const touchesEdge = minX === 0 || maxX === AW - 1 || minY === 0 || maxY === AH - 1;
        const edgePenalty = touchesEdge ? 0.12 : 1.0;
        const largePenalty = area > 0.25 * total ? 0.1 : 1.0;

        const cx = sumX / area;
        const cy = sumY / area;
        const centrality = Math.max(0.2, 1.0 - 0.6 * (Math.abs(cx - AW * 0.5) / (AW * 0.5)));
        const topCloseness = Math.max(
          0.2,
          1.0 - 0.7 * ((cy - subjMinY) / Math.max(1, subjMaxY - subjMinY))
        );

        const score = Math.sqrt(area) * shape * edgePenalty * largePenalty * centrality * topCloseness;
        if (score > bestScore) {
          bestScore = score;
          bestBlobId = blobId;
          bestBlobStats = { minX, maxX, minY, maxY, bw, bh };
        }
      }

      // Size the face from the best blob's top 45% of rows
      let faceW = AW * 0.32;
      let faceH = 1.32 * faceW;
      let faceCx = AW * 0.5;
      let faceTop = AH * 0.22;

      if (bestBlobStats) {
        const topRowsEnd = bestBlobStats.minY + Math.max(1, Math.ceil(0.45 * bestBlobStats.bh));
        const rowWidths = [];
        let centerSum = 0;
        let centerCount = 0;

        for (let y = bestBlobStats.minY; y < topRowsEnd && y < AH; y++) {
          let rMin = AW;
          let rMax = -1;
          for (let x = bestBlobStats.minX; x <= bestBlobStats.maxX; x++) {
            if (compLabel[y * AW + x] === bestBlobId) {
              if (x < rMin) rMin = x;
              if (x > rMax) rMax = x;
            }
          }
          if (rMax >= rMin) {
            rowWidths.push(rMax - rMin + 1);
            centerSum += (rMin + rMax) * 0.5;
            centerCount++;
          }
        }

        if (rowWidths.length > 0) {
          faceW = Math.max(12, percentile(rowWidths, 0.70));
          faceH = 1.32 * faceW;
          faceCx = centerSum / centerCount;
          faceTop = bestBlobStats.minY - 0.08 * faceW;
        }
      }

      const faceCy = faceTop + faceH * 0.5;
      const faceOval = {
        cx: faceCx,
        cy: faceCy,
        rx: faceW * 0.5 * 1.06,
        ry: faceH * 0.5 * 1.06
      };

      return {
        AW,
        AH,
        total,
        sx,
        sy,
        sw,
        sh,
        imgData,
        faceBox: { x: faceCx - faceW * 0.5, y: faceTop, w: faceW, h: faceH, cx: faceCx, cy: faceCy },
        faceOval,
        runFloodAndComponent
      };
    }

    // Initial pass on full image
    let res = analyzeCrop(0, 0, natW, natH);

    // 2(c) Small person: crop to a clean head-and-shoulders frame once and redo (a) and (b)
    if (res.faceBox.h < 0.24 * res.AH && res.faceBox.w < 0.26 * res.AW) {
      const scaleX = res.sw / res.AW;
      const scaleY = res.sh / res.AH;
      const origFaceW = res.faceBox.w * scaleX;
      const origFaceH = res.faceBox.h * scaleY;
      const origFaceCx = res.faceBox.cx * scaleX;
      const origFaceTop = res.faceBox.y * scaleY;

      let cropW = Math.min(natW, 2.9 * origFaceW);
      let cropH = Math.min(natH, 2.55 * origFaceH);
      let cropX = clamp(origFaceCx - cropW * 0.5, 0, Math.max(0, natW - cropW));
      let cropY = clamp(origFaceTop - 0.58 * origFaceH, 0, Math.max(0, natH - cropH));

      if (cropW >= 32 && cropH >= 32) {
        res = analyzeCrop(cropX, cropY, cropW, cropH);
      }
    }

    const { AW, AH, total, imgData, faceBox, faceOval, runFloodAndComponent } = res;

    // Final pass of (a): protected oval = 1.2x the face oval
    const finalPass = runFloodAndComponent(
      faceOval.cx,
      faceOval.cy,
      faceOval.rx * 1.2,
      faceOval.ry * 1.2
    );

    const isSubject = finalPass.isSubject;
    const softAlpha = new Float32Array(total);
    softAlpha.fill(1);

    // Fallback if background couldn't be cleanly separated (< 5% or > 92%)
    if (finalPass.fgFrac < 0.05 || finalPass.fgFrac > 0.92) {
      const headCx = faceBox.cx;
      const headCy = faceBox.cy - 0.04 * faceBox.h;
      const headRx = Math.max(10, 0.76 * faceBox.w);
      const headRy = Math.max(10, 0.78 * faceBox.h);

      const shCx = faceBox.cx;
      const shCy = faceBox.cy + 1.25 * faceBox.h;
      const shRx = Math.max(16, 1.65 * faceBox.w);
      const shRy = Math.max(14, 1.05 * faceBox.h);

      const neckCx = faceBox.cx;
      const neckCy = faceBox.cy + 0.55 * faceBox.h;
      const neckRx = Math.max(8, 0.52 * faceBox.w);
      const neckRy = Math.max(8, 0.55 * faceBox.h);

      for (let y = 0; y < AH; y++) {
        for (let x = 0; x < AW; x++) {
          const i = y * AW + x;
          if (imgData[i * 4 + 3] < 128) {
            isSubject[i] = 0;
            softAlpha[i] = 0;
            continue;
          }
          const dHead = Math.hypot((x - headCx) / headRx, (y - headCy) / headRy);
          const dSh = Math.hypot((x - shCx) / shRx, (y - shCy) / shRy);
          const dNeck = Math.hypot((x - neckCx) / neckRx, (y - neckCy) / neckRy);
          const dMin = Math.min(dHead, dSh, dNeck);
          if (dMin <= 1.0) {
            isSubject[i] = 1;
            softAlpha[i] = 1 - smoothstep((dMin - 0.85) / 0.15);
          } else {
            isSubject[i] = 0;
            softAlpha[i] = 0;
          }
        }
      }
    }

    // 2(d) Exposure normalization inside the subject
    const subjL = [];
    const oldL = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      const l = (0.299 * imgData[p] + 0.587 * imgData[p + 1] + 0.114 * imgData[p + 2]) / 255;
      oldL[i] = l;
      if (isSubject[i]) subjL.push(l);
    }

    const p2 = percentile(subjL, 0.02);
    const p985 = percentile(subjL, 0.985);
    const span = Math.max(0.01, p985 - p2);

    const stretchedL = new Float32Array(total);
    const faceStretched = [];

    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const i = y * AW + x;
        const ls = clamp((oldL[i] - p2) / span, 0, 1);
        stretchedL[i] = ls;
        if (!isSubject[i]) continue;
        const dx = (x - faceOval.cx) / faceOval.rx;
        const dy = (y - faceOval.cy) / faceOval.ry;
        if (dx * dx + dy * dy <= 1) {
          faceStretched.push(ls);
        }
      }
    }

    const faceP60 = faceStretched.length ? percentile(faceStretched, 0.6) : 0.5;
    const gamma =
      faceP60 > 0.01 && faceP60 < 0.99
        ? clamp(Math.log(0.66) / Math.log(faceP60), 0.25, 3.0)
        : 1.0;

    const exposedRGB = new Uint8ClampedArray(total * 3);
    const L = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      const p = i * 4;
      const newL = Math.pow(stretchedL[i], gamma);
      L[i] = newL;
      const oL = oldL[i];
      if (oL > 1e-4) {
        const ratio = newL / oL;
        exposedRGB[i * 3] = clamp(imgData[p] * ratio, 0, 255);
        exposedRGB[i * 3 + 1] = clamp(imgData[p + 1] * ratio, 0, 255);
        exposedRGB[i * 3 + 2] = clamp(imgData[p + 2] * ratio, 0, 255);
      } else {
        const v = clamp(newL * 255, 0, 255);
        exposedRGB[i * 3] = v;
        exposedRGB[i * 3 + 1] = v;
        exposedRGB[i * 3 + 2] = v;
      }
    }

    // 2(e) Skin map from centre half of face oval
    let faceRSum = 0;
    let faceGSum = 0;
    let faceBSum = 0;
    let faceLSum = 0;
    let faceCenterCount = 0;

    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const i = y * AW + x;
        if (!isSubject[i]) continue;
        const dx = (x - faceOval.cx) / (faceOval.rx * 0.5);
        const dy = (y - faceOval.cy) / (faceOval.ry * 0.5);
        if (dx * dx + dy * dy <= 1) {
          faceRSum += exposedRGB[i * 3];
          faceGSum += exposedRGB[i * 3 + 1];
          faceBSum += exposedRGB[i * 3 + 2];
          faceLSum += L[i];
          faceCenterCount++;
        }
      }
    }

    const avgFaceR = faceCenterCount ? faceRSum / faceCenterCount : 200;
    const avgFaceG = faceCenterCount ? faceGSum / faceCenterCount : 165;
    const avgFaceB = faceCenterCount ? faceBSum / faceCenterCount : 145;
    const avgFaceL = faceCenterCount ? faceLSum / faceCenterCount : 0.65;
    const FACE_L = Math.max(0.3, avgFaceL);

    const isSkinMap = new Uint8Array(total);
    for (let i = 0; i < total; i++) {
      if (!isSubject[i]) continue;
      const dr = exposedRGB[i * 3] - avgFaceR;
      const dg = exposedRGB[i * 3 + 1] - avgFaceG;
      const db = exposedRGB[i * 3 + 2] - avgFaceB;
      if (Math.hypot(dr, dg, db) < 62 && L[i] > 0.6 * avgFaceL) {
        isSkinMap[i] = 1;
      }
    }

    // 2(f) Bust shape: curve the bottom edge upward toward left/right edges
    const isBust = new Uint8Array(total);
    let skinArea = 0;
    const halfAW = AW * 0.5;

    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const i = y * AW + x;
        if (!isSubject[i]) continue;
        const dxNorm = (x - faceBox.cx) / halfAW;
        const bustCutoff = AH * 0.985 - AH * 0.06 * dxNorm * dxNorm;
        if (y < bustCutoff) {
          isBust[i] = 1;
          const odx = (x - faceOval.cx) / faceOval.rx;
          const ody = (y - faceOval.cy) / faceOval.ry;
          if (odx * odx + ody * ody <= 1 || isSkinMap[i]) {
            skinArea++;
          }
        }
      }
    }

    // Precompute integral image of L masked by isSubject for fast 17x17 local average
    const stride = AW + 1;
    const intL = new Float64Array(stride * (AH + 1));
    const intC = new Int32Array(stride * (AH + 1));
    for (let y = 0; y < AH; y++) {
      let rowL = 0;
      let rowC = 0;
      for (let x = 0; x < AW; x++) {
        const i = y * AW + x;
        if (isSubject[i]) {
          rowL += L[i];
          rowC += 1;
        }
        const cur = (y + 1) * stride + (x + 1);
        intL[cur] = intL[y * stride + (x + 1)] + rowL;
        intC[cur] = intC[y * stride + (x + 1)] + rowC;
      }
    }

    // Precompute 3x3 blurred luminance and brightness gradient for hair/clothes line art
    const blurL = new Float32Array(total);
    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        let sum = 0;
        let cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= AH) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= AW) continue;
            const ni = yy * AW + xx;
            if (isSubject[ni]) {
              sum += L[ni];
              cnt++;
            }
          }
        }
        blurL[y * AW + x] = cnt > 0 ? sum / cnt : L[y * AW + x];
      }
    }

    const lineCandidates = [];
    const lineGrads = [];
    for (let y = 1; y < AH - 1; y++) {
      for (let x = 1; x < AW - 1; x++) {
        const i = y * AW + x;
        if (!isBust[i] || isSkinMap[i]) continue;
        const odx = (x - faceOval.cx) / faceOval.rx;
        const ody = (y - faceOval.cy) / faceOval.ry;
        if (odx * odx + ody * ody <= 1) continue;

        // Avoid sampling across the background boundary so only interior strands/folds appear
        if (!isSubject[i - 1] || !isSubject[i + 1] || !isSubject[i - AW] || !isSubject[i + AW]) {
          continue;
        }
        const gx = blurL[i + 1] - blurL[i - 1];
        const gy = blurL[i + AW] - blurL[i - AW];
        const g = Math.hypot(gx, gy);
        lineGrads.push(g);
        lineCandidates.push({ x, y, i, g });
      }
    }

    const gradCut = lineGrads.length ? percentile(lineGrads, 0.62) : Infinity;
    const topLines = lineCandidates.filter((c) => c.g >= gradCut).sort((a, b) => b.g - a.g);

    // Trace ordered silhouette polylines along REAL subject boundary inside bust
    const isEdge = new Uint8Array(total);
    const edgePixels = [];
    for (let y = 0; y < AH; y++) {
      for (let x = 0; x < AW; x++) {
        const i = y * AW + x;
        if (!isBust[i]) continue;
        const hasBgNeighbor =
          (x > 0 && !isSubject[i - 1]) ||
          (x < AW - 1 && !isSubject[i + 1]) ||
          (y > 0 && !isSubject[i - AW]) ||
          (y < AH - 1 && !isSubject[i + AW]);
        if (hasBgNeighbor) {
          isEdge[i] = 1;
          edgePixels.push(i);
        }
      }
    }

    const visitedEdge = new Uint8Array(total);
    const silhouetteChains = [];
    const dirs8 = [
      [1, 0], [1, 1], [0, 1], [-1, 1],
      [-1, 0], [-1, -1], [0, -1], [1, -1]
    ];

    for (let k = 0; k < edgePixels.length; k++) {
      const start = edgePixels[k];
      if (visitedEdge[start]) continue;
      const chain = [];
      let cur = start;
      while (cur !== -1) {
        visitedEdge[cur] = 1;
        const cx = cur % AW;
        const cy = (cur / AW) | 0;
        chain.push({ x: cx, y: cy });

        let next = -1;
        for (let d = 0; d < 8; d++) {
          const nx = cx + dirs8[d][0];
          const ny = cy + dirs8[d][1];
          if (nx >= 0 && nx < AW && ny >= 0 && ny < AH) {
            const ni = ny * AW + nx;
            if (isEdge[ni] && !visitedEdge[ni]) {
              next = ni;
              break;
            }
          }
        }
        cur = next;
      }
      silhouetteChains.push(chain);
    }

    return {
      AW,
      AH,
      exposedRGB,
      L,
      isSubject,
      isBust,
      isSkinMap,
      softAlpha,
      skinArea: Math.max(120, skinArea),
      faceBox,
      faceOval,
      avgFaceRGB: [avgFaceR, avgFaceG, avgFaceB],
      avgFaceL,
      FACE_L,
      intL,
      intC,
      stride,
      topLines,
      silhouetteChains
    };
  }

  // ---------------------------------------------------------------------------
  // 3 & 4. Layout + Drone Construction (Portrait + Single-Stroke Name + Globe)
  // ---------------------------------------------------------------------------
  function computeLayout() {
    const name = currentName;
    const textH = name ? Math.min(H * 0.06, W * 0.1) : 0;
    const gap = name ? H * 0.02 : 0;
    const room = horizon - H * (W > H ? 0.14 : 0.11);

    if (!analyzed) {
      return {
        name,
        textH,
        gap,
        room,
        scale: 1,
        portraitW: 0,
        portraitH: 0,
        left: W * 0.5,
        top: H * 0.2,
        blockH: 0,
        globeCx: W * 0.5,
        globeCy: H * 0.45,
        globeR: 0.4 * Math.min(W, H * 0.6),
        exclRect: null
      };
    }

    const scale = Math.min((W * 0.9) / analyzed.AW, (room - textH - gap) / analyzed.AH);
    const portraitW = analyzed.AW * scale;
    const portraitH = analyzed.AH * scale;
    const spare = room - portraitH - gap - textH;
    let top = W > H ? spare - H * 0.04 : spare * 0.45;
    top = Math.max(H * 0.025, top);
    const left = (W - portraitW) * 0.5;
    const blockH = portraitH + (name ? gap + textH : 0);

    const pad = 0.10 * Math.min(W, H);
    return {
      name,
      textH,
      gap,
      room,
      scale,
      portraitW,
      portraitH,
      left,
      top,
      blockH,
      globeCx: W * 0.5,
      globeCy: top + blockH * 0.47,
      globeR: 0.4 * Math.min(W, blockH),
      exclRect: {
        x0: left - pad,
        y0: top - pad,
        x1: left + portraitW + pad,
        y1: top + portraitH + pad
      }
    };
  }

  function droneTint(r, g, b, L, isSkinOrFace) {
    // Rich luminous portrait tint: lift darks, gentle saturation boost, normalize peak to 255
    let cr = r * 1.32 + 34;
    let cg = g * 1.32 + 26;
    let cb = b * 1.32 + 28;
    const mean = (cr + cg + cb) / 3;
    cr = Math.max(0, mean + (cr - mean) * 1.22);
    cg = Math.max(0, mean + (cg - mean) * 1.22);
    cb = Math.max(0, mean + (cb - mean) * 1.22);

    const maxC = Math.max(cr, cg, cb, 1);
    const norm = 255 / maxC;
    cr *= norm;
    cg *= norm;
    cb *= norm;

    if (isSkinOrFace) {
      const v = Math.min(1, 0.58 + 0.65 * Math.pow(L, 0.88));
      cr *= v;
      cg *= v;
      cb *= v;
    } else {
      // Hair and clothes line drones subtler than face so facial features lead
      cr = cr * 0.52 + 255 * 0.22;
      cg = cg * 0.52 + 255 * 0.22;
      cb = cb * 0.52 + 255 * 0.22;
    }

    return [clamp(cr, 0, 255), clamp(cg, 0, 255), clamp(cb, 0, 255)];
  }

  function buildDrones() {
    drones = [];
    if (!analyzed) return;

    const a = analyzed;
    const l = layout;
    const { AW, AH, exposedRGB, L, isSubject, isBust, isSkinMap, softAlpha, faceBox, faceOval, FACE_L } = a;

    // Average skin drone colour for eye blinking
    const baseSkinTint = droneTint(a.avgFaceRGB[0], a.avgFaceRGB[1], a.avgFaceRGB[2], a.avgFaceL, true);
    avgSkinDroneRGB = baseSkinTint;
    avgSkinDroneColor = rgbStr(baseSkinTint[0], baseSkinTint[1], baseSkinTint[2]);
    avgSkinCoreColor = mixTowardWhiteStr(baseSkinTint[0], baseSkinTint[1], baseSkinTint[2], 0.7);

    // Drone spacing & patch radius (capped by face area so arms/torso don't thin out the face)
    const faceOvalArea = Math.PI * faceOval.rx * faceOval.ry;
    const effectiveSkinArea = Math.min(a.skinArea, faceOvalArea * 1.35);
    const sp = Math.max(
      4.2,
      Math.sqrt(
        (effectiveSkinArea * l.scale * l.scale) /
          (2400 * 0.62 * clamp(l.portraitW / 900, 0.6, 1))
      )
    );
    const rad = Math.max(1, Math.round((sp / l.scale) * 0.4));
    droneRadius = Math.max(1.55, sp * 0.26);

    // Spatial hash for fast minimum-distance checks
    const cellSize = sp;
    const gridCols = Math.max(1, Math.ceil(W / cellSize) + 2);
    const grid = new Map();

    function hasNearby(sx, sy, minDist) {
      const gx = Math.floor(sx / cellSize);
      const gy = Math.floor(sy / cellSize);
      const minD2 = minDist * minDist;
      const span = Math.ceil(minDist / cellSize);
      for (let oy = -span; oy <= span; oy++) {
        for (let ox = -span; ox <= span; ox++) {
          const key = (gy + oy) * gridCols + (gx + ox);
          const list = grid.get(key);
          if (!list) continue;
          for (let i = 0; i < list.length; i++) {
            const d = list[i];
            const dx = d.tx - sx;
            const dy = d.ty - sy;
            if (dx * dx + dy * dy < minD2) return true;
          }
        }
      }
      return false;
    }

    function addToGrid(drone) {
      const gx = Math.floor(drone.tx / cellSize);
      const gy = Math.floor(drone.ty / cellSize);
      const key = gy * gridCols + gx;
      let list = grid.get(key);
      if (!list) {
        list = [];
        grid.set(key, list);
      }
      list.push(drone);
    }

    function inFaceOval(px, py) {
      const dx = (px - faceOval.cx) / faceOval.rx;
      const dy = (py - faceOval.cy) / faceOval.ry;
      return dx * dx + dy * dy <= 1;
    }

    function localAvg17(px, py) {
      const x0 = clamp(Math.round(px) - 8, 0, AW - 1);
      const y0 = clamp(Math.round(py) - 8, 0, AH - 1);
      const x1 = clamp(Math.round(px) + 8, 0, AW - 1) + 1;
      const y1 = clamp(Math.round(py) + 8, 0, AH - 1) + 1;
      const st = a.stride;
      const sumL = a.intL[y1 * st + x1] - a.intL[y0 * st + x1] - a.intL[y1 * st + x0] + a.intL[y0 * st + x0];
      const cnt = a.intC[y1 * st + x1] - a.intC[y0 * st + x1] - a.intC[y1 * st + x0] + a.intC[y0 * st + x0];
      return cnt > 0 ? sumL / cnt : L[clamp(Math.round(py), 0, AH - 1) * AW + clamp(Math.round(px), 0, AW - 1)];
    }

    function samplePatch(px, py, allowSubject) {
      const cx = clamp(Math.round(px), 0, AW - 1);
      const cy = clamp(Math.round(py), 0, AH - 1);
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let lSum = 0;
      let skinCount = 0;
      let darkCount = 0;
      let count = 0;

      for (let dy = -rad; dy <= rad; dy++) {
        const yy = cy + dy;
        if (yy < 0 || yy >= AH) continue;
        for (let dx = -rad; dx <= rad; dx++) {
          const xx = cx + dx;
          if (xx < 0 || xx >= AW) continue;
          const idx = yy * AW + xx;
          if (allowSubject ? !isSubject[idx] : !isBust[idx]) continue;
          rSum += exposedRGB[idx * 3];
          gSum += exposedRGB[idx * 3 + 1];
          bSum += exposedRGB[idx * 3 + 2];
          lSum += L[idx];
          if (isSkinMap[idx]) skinCount++;
          if (L[idx] < FACE_L * 0.38) darkCount++;
          count++;
        }
      }

      if (count === 0) {
        const idx = cy * AW + cx;
        return {
          r: exposedRGB[idx * 3],
          g: exposedRGB[idx * 3 + 1],
          b: exposedRGB[idx * 3 + 2],
          L: L[idx],
          skinFrac: isSkinMap[idx] ? 1 : 0,
          darkFrac: L[idx] < FACE_L * 0.38 ? 1 : 0,
          hasDarkAndWhite: false
        };
      }

      // Check small neighborhood for eye features (both dark pupil/lash and bright sclera)
      let hasDarkEye = false;
      let hasWhiteEye = false;
      const eyeRad = Math.max(rad + 1, 3);
      for (let dy = -eyeRad; dy <= eyeRad; dy++) {
        const yy = cy + dy;
        if (yy < 0 || yy >= AH) continue;
        for (let dx = -eyeRad; dx <= eyeRad; dx++) {
          const xx = cx + dx;
          if (xx < 0 || xx >= AW) continue;
          const idx = yy * AW + xx;
          if (!isSubject[idx]) continue;
          const lVal = L[idx];
          if (lVal < FACE_L * 0.46) hasDarkEye = true;
          const { sat } = rgbToHueSat(exposedRGB[idx * 3], exposedRGB[idx * 3 + 1], exposedRGB[idx * 3 + 2]);
          if (lVal > FACE_L * 0.78 && sat < 0.28) hasWhiteEye = true;
          if (hasDarkEye && hasWhiteEye) break;
        }
        if (hasDarkEye && hasWhiteEye) break;
      }

      return {
        r: rSum / count,
        g: gSum / count,
        b: bSum / count,
        L: lSum / count,
        skinFrac: skinCount / count,
        darkFrac: darkCount / count,
        hasDarkAndWhite: hasDarkEye && hasWhiteEye
      };
    }

    function createPortraitDrone(px, py, sx, sy, rgb, baseAlpha, opts = {}) {
      return {
        px,
        py,
        tx: sx,
        ty: sy,
        rgb,
        colorStr: rgbStr(rgb[0], rgb[1], rgb[2]),
        coreColorStr: mixTowardWhiteStr(rgb[0], rgb[1], rgb[2], 0.7),
        baseAlpha,
        isName: false,
        isHair: !!opts.isHair,
        isEyeDrone: !!opts.isEyeDrone,
        isEyelidOnly: !!opts.isEyelidOnly,
        hairWeight: opts.hairWeight || 0,
        hairSide: px < faceBox.cx ? -1 : 1,
        lx: 0,
        ly: 0,
        gx: 0,
        gy: 0,
        gz: 0,
        d: 0
      };
    }

    // Helper: fade out bottom edge smoothly over bottom 20% of bust
    function bustAlpha(px, py) {
      const i = clamp(Math.round(py), 0, AH - 1) * AW + clamp(Math.round(px), 0, AW - 1);
      const bottomFade = 0.12 + 0.88 * smoothstep((AH * 0.985 - py) / (AH * 0.2));
      return bottomFade * softAlpha[i];
    }

    // Precompute hair sway bounds (top of head to bottom of face/hair)
    let hairTopY = Math.max(0, faceBox.y - faceBox.h * 0.35);
    for (let y = 0; y < AH; y++) {
      let found = false;
      for (let x = 0; x < AW; x++) {
        if (isBust[y * AW + x]) {
          hairTopY = y;
          found = true;
          break;
        }
      }
      if (found) break;
    }
    const hairSpanY = Math.max(20, faceBox.y + faceBox.h * 1.4 - hairTopY);

    function hairSwayWeight(px, py) {
      const yFrac = clamp((py - hairTopY) / hairSpanY, 0, 1);
      const ovalDist = Math.hypot((px - faceOval.cx) / faceOval.rx, (py - faceOval.cy) / faceOval.ry);
      return yFrac * smoothstep((ovalDist - 1.0) / 0.35);
    }

    function inEyeBand(py) {
      const rel = (py - faceBox.y) / Math.max(1, faceBox.h);
      return rel >= 0.12 && rel <= 0.5;
    }

    // -------------------------------------------------------------------------
    // Step 1: Silhouette along the REAL edge of the subject against background
    // -------------------------------------------------------------------------
    for (let c = 0; c < a.silhouetteChains.length; c++) {
      const chain = a.silhouetteChains[c];
      for (let pIdx = 0; pIdx < chain.length; pIdx++) {
        const pt = chain[pIdx];
        const sx = l.left + pt.x * l.scale;
        const sy = l.top + pt.y * l.scale;
        if (hasNearby(sx, sy, 0.92 * sp)) continue;

        // Compute inward normal from local subject mask so colour avoids background rim
        let nx = 0;
        let ny = 0;
        for (let dy = -3; dy <= 3; dy++) {
          const yy = pt.y + dy;
          if (yy < 0 || yy >= AH) continue;
          for (let dx = -3; dx <= 3; dx++) {
            const xx = pt.x + dx;
            if (xx < 0 || xx >= AW) continue;
            if (isSubject[yy * AW + xx]) {
              nx += dx;
              ny += dy;
            }
          }
        }
        const nLen = Math.hypot(nx, ny);
        const inPx = nLen > 0 ? clamp(pt.x + (nx / nLen) * 2.2 * rad, 0, AW - 1) : pt.x;
        const inPy = nLen > 0 ? clamp(pt.y + (ny / nLen) * 2.2 * rad, 0, AH - 1) : pt.y;

        const patch = samplePatch(inPx, inPy, true);
        const onFaceOrSkin = inFaceOval(inPx, inPy) || patch.skinFrac > 0.5;
        const rgb = droneTint(patch.r, patch.g, patch.b, patch.L, onFaceOrSkin);
        const isHair = !onFaceOrSkin && patch.L < 0.55 && pt.y < faceBox.y + faceBox.h * 1.45;

        const drone = createPortraitDrone(pt.x, pt.y, sx, sy, rgb, bustAlpha(pt.x, pt.y), {
          isHair,
          hairWeight: isHair ? hairSwayWeight(pt.x, pt.y) : 0
        });
        drones.push(drone);
        addToGrid(drone);
      }
    }

    // -------------------------------------------------------------------------
    // Step 2: Skin FILL (even hex grid) + Face clarity gaps & hidden eyelids
    // -------------------------------------------------------------------------
    const rowStep = sp * 0.866;
    const rows = Math.ceil(l.portraitH / rowStep);
    const cols = Math.ceil(l.portraitW / sp);

    for (let r = 0; r <= rows; r++) {
      const sy = l.top + r * rowStep;
      const py = (sy - l.top) / l.scale;
      if (py < 0 || py >= AH) continue;

      const rowShift = (r % 2 === 1) ? sp * 0.5 : 0;
      for (let c = 0; c <= cols; c++) {
        const sx = l.left + rowShift + c * sp;
        const px = (sx - l.left) / l.scale;
        if (px < 0 || px >= AW) continue;

        const idx = Math.round(py) * AW + Math.round(px);
        if (!isBust[idx]) continue;

        const onFace = inFaceOval(px, py);
        const patch = samplePatch(px, py, false);
        if (!onFace && patch.skinFrac <= 0.5) continue;

        if (hasNearby(sx, sy, 0.62 * sp)) continue;

        // Face clarity check (eyes, brows, nostrils, smile become gaps; lips stay lit)
        const eyeBand = onFace && inEyeBand(py);
        if (onFace) {
          const { hue, sat } = rgbToHueSat(patch.r, patch.g, patch.b);
          const isLips = (hue < 15 || hue > 335) && sat > 0.3;
          const localAvg = localAvg17(px, py);
          const isGap =
            patch.darkFrac > 0.34 ||
            patch.L < FACE_L * 0.50 ||
            (!isLips && patch.L < localAvg * 0.73);

          if (isGap) {
            // Dark eye spots get a hidden drone that lights up as eyelid while blinking
            if (eyeBand && patch.hasDarkAndWhite) {
              const hidden = createPortraitDrone(px, py, sx, sy, avgSkinDroneRGB, 0, {
                isEyelidOnly: true
              });
              hidden.colorStr = avgSkinDroneColor;
              hidden.coreColorStr = avgSkinCoreColor;
              drones.push(hidden);
            }
            continue;
          }
        }

        const rgb = droneTint(patch.r, patch.g, patch.b, patch.L, true);
        const isEyeDrone = eyeBand && patch.hasDarkAndWhite;
        const drone = createPortraitDrone(px, py, sx, sy, rgb, bustAlpha(px, py), {
          isEyeDrone
        });
        drones.push(drone);
        addToGrid(drone);
      }
    }

    // -------------------------------------------------------------------------
    // Step 3: Hair and clothes as LINES (strongest 38% gradients, never filled)
    // -------------------------------------------------------------------------
    for (let i = 0; i < a.topLines.length; i++) {
      const pt = a.topLines[i];
      const sx = l.left + pt.x * l.scale;
      const sy = l.top + pt.y * l.scale;
      if (hasNearby(sx, sy, 0.98 * sp)) continue;

      const patch = samplePatch(pt.x, pt.y, false);
      const rgb = droneTint(patch.r, patch.g, patch.b, patch.L, false);
      const isHair = patch.L < 0.55 && pt.y < faceBox.y + faceBox.h * 1.45;

      const drone = createPortraitDrone(pt.x, pt.y, sx, sy, rgb, bustAlpha(pt.x, pt.y), {
        isHair,
        hairWeight: isHair ? hairSwayWeight(pt.x, pt.y) : 0
      });
      drones.push(drone);
      addToGrid(drone);
    }

    // -------------------------------------------------------------------------
    // Single-stroke Name Drones underneath portrait
    // -------------------------------------------------------------------------
    if (l.name) {
      const chars = Array.from(l.name).filter((ch) => ch === " " || GLYPHS[ch]);
      if (chars.length > 0) {
        const totalUnits = chars.length * 4 + Math.max(0, chars.length - 1) * 1.6;
        let unit = l.textH / 6;
        if (totalUnits * unit > W * 0.82) {
          unit = (W * 0.82) / totalUnits;
        }
        const nameW = totalUnits * unit;
        const startX = (W - nameW) * 0.5;
        const startY = l.top + l.portraitH + l.gap + (l.textH - 6 * unit) * 0.5;
        const stepUnits = 0.78;
        const minDedupDist = 0.7 * stepUnits * unit;
        const namePoints = [];

        function pushNamePoint(sx, sy) {
          for (let i = 0; i < namePoints.length; i++) {
            const dx = namePoints[i].x - sx;
            const dy = namePoints[i].y - sy;
            if (dx * dx + dy * dy < minDedupDist * minDedupDist) return;
          }
          namePoints.push({ x: sx, y: sy });
        }

        let cursorUnit = 0;
        for (let ci = 0; ci < chars.length; ci++) {
          const ch = chars[ci];
          if (ch !== " " && GLYPHS[ch]) {
            const strokes = GLYPHS[ch];
            for (let si = 0; si < strokes.length; si++) {
              const poly = strokes[si];
              if (poly.length === 1 || (poly.length === 2 && poly[0][0] === poly[1][0] && poly[0][1] === poly[1][1])) {
                pushNamePoint(startX + (cursorUnit + poly[0][0]) * unit, startY + poly[0][1] * unit);
                continue;
              }
              // Sample evenly along the full polyline
              let totalLen = 0;
              const segLens = [];
              for (let p = 0; p < poly.length - 1; p++) {
                const seg = Math.hypot(poly[p + 1][0] - poly[p][0], poly[p + 1][1] - poly[p][1]);
                segLens.push(seg);
                totalLen += seg;
              }
              const samples = Math.max(1, Math.round(totalLen / stepUnits));
              for (let s = 0; s <= samples; s++) {
                const targetD = (s / samples) * totalLen;
                let acc = 0;
                for (let p = 0; p < segLens.length; p++) {
                  const seg = segLens[p];
                  if (acc + seg >= targetD || p === segLens.length - 1) {
                    const f = seg > 0 ? clamp((targetD - acc) / seg, 0, 1) : 0;
                    const ux = lerp(poly[p][0], poly[p + 1][0], f);
                    const uy = lerp(poly[p][1], poly[p + 1][1], f);
                    pushNamePoint(startX + (cursorUnit + ux) * unit, startY + uy * unit);
                    break;
                  }
                  acc += seg;
                }
              }
            }
          }
          cursorUnit += 5.6;
        }

        const nameRGB = [255, 196, 140];
        const nameColor = rgbStr(255, 196, 140);
        const nameCore = mixTowardWhiteStr(255, 196, 140, 0.7);
        for (let i = 0; i < namePoints.length; i++) {
          const pt = namePoints[i];
          const nd = createPortraitDrone(0, 0, pt.x, pt.y, nameRGB, 1);
          nd.isName = true;
          nd.colorStr = nameColor;
          nd.coreColorStr = nameCore;
          drones.push(nd);
        }
      }
    }

    // -------------------------------------------------------------------------
    // Assign Launch Spots (10 rows behind skyline, left-to-right), Stagger & Globe
    // -------------------------------------------------------------------------
    const N = drones.length;
    if (N === 0) return;

    const rng = makeRng(982451);
    const byX = drones.map((_, i) => i).sort((ia, ib) => drones[ia].tx - drones[ib].tx);
    const colsCount = Math.max(1, Math.ceil(N / 10));

    for (let k = 0; k < N; k++) {
      const dr = drones[byX[k]];
      const col = Math.floor(k / 10);
      const row = k % 10;
      dr.lx = W * 0.06 + (colsCount > 1 ? col / (colsCount - 1) : 0.5) * W * 0.88;
      dr.ly = H * 0.975 + row * H * 0.0016;
      dr.d = rng() * 0.22;
    }

    // Fibonacci sphere points ordered from top (-1) to bottom (+1)
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const spherePts = new Array(N);
    for (let k = 0; k < N; k++) {
      const y = -1 + (2 * k + 1) / N;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = k * goldenAngle;
      spherePts[k] = { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
    }

    // Pair drones to sphere points by vertical band then horizontal order
    const byY = drones.map((_, i) => i).sort((ia, ib) => drones[ia].ty - drones[ib].ty);
    const bandCount = Math.max(1, Math.round(Math.sqrt(N) / 1.4));

    for (let b = 0; b < bandCount; b++) {
      const iStart = Math.floor((b * N) / bandCount);
      const iEnd = Math.floor(((b + 1) * N) / bandCount);
      const droneSlice = byY.slice(iStart, iEnd).sort((ia, ib) => drones[ia].tx - drones[ib].tx);
      const sphereSlice = spherePts.slice(iStart, iEnd).sort((pa, pb) => pa.x - pb.x);

      for (let j = 0; j < droneSlice.length; j++) {
        const dr = drones[droneSlice[j]];
        const spPt = sphereSlice[j];
        dr.gx = spPt.x;
        dr.gy = spPt.y;
        dr.gz = spPt.z;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Fireworks Simulation & Rendering
  // ---------------------------------------------------------------------------
  function pickFireworkTarget() {
    const excl = layout ? layout.exclRect : null;
    let bx = W * (0.04 + Math.random() * 0.92);
    let by = horizon * (0.08 + Math.random() * 0.72);

    if (excl) {
      for (let attempt = 0; attempt < 30; attempt++) {
        if (bx < excl.x0 || bx > excl.x1 || by < excl.y0 || by > excl.y1) {
          break;
        }
        bx = W * (0.04 + Math.random() * 0.92);
        by = horizon * (0.08 + Math.random() * 0.72);
      }
    }
    return { bx, by };
  }

  function createBurstAt(bx, by, silent) {
    const count = 110 + Math.floor(Math.random() * 81);
    const baseSpeed = Math.min(W, H) * (0.20 + Math.random() * 0.12);
    const isRing = Math.random() < 0.30;
    const isWillow = Math.random() < 0.18;

    let colorStr = "rgb(255,200,120)";
    if (!isWillow) {
      const range = FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
      const hue = Math.round(range[0] + Math.random() * (range[1] - range[0]));
      colorStr = `hsl(${hue},100%,64%)`;
    }

    const drag = isWillow ? 1.6 : 1.1;
    const maxLifeBase = isWillow ? 2.6 : 1.3;
    const maxLifeSpan = isWillow ? 1.0 : 0.9;
    const tilt = (Math.random() - 0.5) * 0.9;
    const tiltCos = Math.cos(tilt);
    const tiltSin = Math.sin(tilt);

    for (let i = 0; i < count; i++) {
      let vx;
      let vy;
      if (isRing) {
        const ang = (i / count) * Math.PI * 2;
        vx = Math.cos(ang) * baseSpeed;
        vy = Math.sin(ang) * baseSpeed * tiltCos + Math.cos(ang) * baseSpeed * tiltSin * 0.25;
      } else {
        const ang = Math.random() * Math.PI * 2;
        const spd = baseSpeed * (0.35 + Math.random() * 0.75);
        vx = Math.cos(ang) * spd;
        vy = Math.sin(ang) * spd;
      }

      sparks.push({
        x: bx,
        y: by,
        vx,
        vy,
        life: 0,
        maxLife: maxLifeBase + Math.random() * maxLifeSpan,
        drag,
        color: colorStr
      });
    }

    flashes.push({
      x: bx,
      y: by,
      age: 0,
      color: colorStr
    });

    if (!silent) {
      sound.playBurst(bx, by, isWillow);
    }
  }

  function launchRocket() {
    const { bx, by } = pickFireworkTarget();
    const startX = clamp(bx + (Math.random() - 0.5) * W * 0.04, W * 0.02, W * 0.98);
    const duration = 0.9 + Math.random() * 0.6;
    rockets.push({
      sx: startX,
      sy: horizon + 4,
      bx,
      by,
      x: startX,
      y: horizon + 4,
      px: startX,
      py: horizon + 4,
      elapsed: 0,
      duration
    });
    sound.playLaunch(startX, duration);
  }

  function updateFireworks(dt, tLoop) {
    nextLaunchIn -= dt;
    if (nextLaunchIn <= 0) {
      const peakPhase = analyzed && tLoop >= 6 && tLoop <= 20;
      launchRocket();
      if (peakPhase && Math.random() < 0.3) {
        launchRocket();
      }
      nextLaunchIn = peakPhase
        ? 0.3 + Math.random() * 0.5
        : 0.9 + Math.random() * 1.3;
    }

    // Rockets rising
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.elapsed += dt;
      const p = clamp(r.elapsed / r.duration, 0, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      r.px = r.x;
      r.py = r.y;
      r.x = lerp(r.sx, r.bx, ease);
      r.y = lerp(r.sy, r.by, ease);

      if (p >= 1) {
        createBurstAt(r.bx, r.by, false);
        rockets.splice(i, 1);
      }
    }

    // Sparks falling with drag & gravity
    const gravity = H * 0.09;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      const damp = Math.exp(-s.drag * dt);
      s.vx *= damp;
      s.vy = s.vy * damp + gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }

    // Radial flashes fading over 0.6 s
    for (let i = flashes.length - 1; i >= 0; i--) {
      flashes[i].age += dt;
      if (flashes[i].age >= 0.6) {
        flashes.splice(i, 1);
      }
    }
  }

  function drawFireworks(targetCtx, rocketList, sparkList, flashList) {
    targetCtx.save();
    targetCtx.globalCompositeOperation = "lighter";

    // Soft radial burst flashes
    for (let i = 0; i < flashList.length; i++) {
      const f = flashList[i];
      const alpha = 0.22 * (1 - f.age / 0.6);
      if (alpha <= 0) continue;
      const r = 0.32 * Math.min(W, H);
      const grad = targetCtx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      grad.addColorStop(0, `rgba(255,235,200,${alpha.toFixed(3)})`);
      grad.addColorStop(1, "rgba(255,235,200,0)");
      targetCtx.fillStyle = grad;
      targetCtx.beginPath();
      targetCtx.arc(f.x, f.y, r, 0, Math.PI * 2);
      targetCtx.fill();
    }

    // Rising rocket streaks
    targetCtx.lineCap = "round";
    targetCtx.lineWidth = 2;
    targetCtx.strokeStyle = "rgba(255,220,180,0.8)";
    for (let i = 0; i < rocketList.length; i++) {
      const r = rocketList[i];
      const dx = r.x - r.px;
      const dy = r.y - r.py;
      targetCtx.beginPath();
      targetCtx.moveTo(r.x - dx * 2.2, r.y - dy * 2.2);
      targetCtx.lineTo(r.x, r.y);
      targetCtx.stroke();
    }

    // Burst sparks
    targetCtx.lineWidth = 1.8;
    for (let i = 0; i < sparkList.length; i++) {
      const s = sparkList[i];
      let alpha = Math.pow(1 - s.life / s.maxLife, 1.5);
      if (s.life > s.maxLife * 0.6) {
        alpha *= 0.6 + 0.4 * Math.sin(40 * s.life);
      }
      if (alpha <= 0.01) continue;
      targetCtx.globalAlpha = alpha;
      targetCtx.strokeStyle = s.color;
      targetCtx.beginPath();
      targetCtx.moveTo(s.x - s.vx * 0.07, s.y - s.vy * 0.07);
      targetCtx.lineTo(s.x, s.y);
      targetCtx.stroke();
    }

    targetCtx.restore();
  }

  // ---------------------------------------------------------------------------
  // 5. Drone Show Frame Renderer (Continuous 27 s Loop + Alive Portrait)
  // ---------------------------------------------------------------------------
  function getBlinkAmount(tTotal, forceEyesOpen) {
    if (forceEyesOpen) return 0;
    const tMod = ((tTotal % BLINK_PERIOD) + BLINK_PERIOD) % BLINK_PERIOD;
    for (let i = 0; i < BLINK_TIMES.length; i++) {
      const start = BLINK_TIMES[i];
      if (tMod >= start && tMod <= start + BLINK_DURATION) {
        const u = (tMod - start) / BLINK_DURATION;
        return Math.pow(Math.sin(Math.PI * u), 0.7);
      }
    }
    return 0;
  }

  function renderFrame(targetCtx, tLoop, tTotal, forceEyesOpen, fwState) {
    // 1) Sky vertical gradient (repainted every frame, no trails)
    const skyGrad = targetCtx.createLinearGradient(0, 0, 0, horizon);
    skyGrad.addColorStop(0, "#010207");
    skyGrad.addColorStop(1, "#0a0b1a");
    targetCtx.fillStyle = skyGrad;
    targetCtx.fillRect(0, 0, W, H);

    // 2) Fireworks behind drones
    drawFireworks(targetCtx, fwState.rockets, fwState.sparks, fwState.flashes);

    // 3) Drones
    if (drones.length > 0 && analyzed && layout) {
      const l = layout;
      const rot = 2 * Math.PI * (smootherstep((tLoop - 1.5) / 6.5) + smootherstep((tLoop - 19.6) / 6.5));
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);

      // Alive portrait breathing & blinking parameters
      const breathWave = Math.sin((2 * Math.PI * tLoop) / 4.8);
      const breathScale = 1 + 0.007 * breathWave;
      const breathLift = -0.003 * l.portraitH * breathWave;
      const pivotX = l.left + analyzed.faceBox.cx * l.scale;
      const pivotY = l.top + (analyzed.faceBox.y + analyzed.faceBox.h) * l.scale;
      const blinkAmt = getBlinkAmount(tTotal, forceEyesOpen);
      const fadeOut = tLoop >= 26.0 ? 1 - smootherstep((tLoop - 26.0) / 1.0) : 1;

      const R = droneRadius;
      const innerR = R * 0.58;
      const tau = Math.PI * 2;

      for (let i = 0; i < drones.length; i++) {
        const dr = drones[i];

        // Compute alive portrait target position
        let portX = dr.tx;
        let portY = dr.ty;
        if (!dr.isName) {
          portX = pivotX + (dr.tx - pivotX) * breathScale;
          portY = pivotY + (dr.ty - pivotY) * breathScale + breathLift;
          if (dr.isHair && dr.hairWeight > 0) {
            const w = dr.hairWeight;
            const yPx = dr.ty;
            portX +=
              w * (3.4 * Math.sin(1.1 * tLoop - yPx * 0.011) + Math.sin(2.3 * tLoop + yPx * 0.03)) +
              w * dr.hairSide * 1.1 * Math.sin(0.55 * tLoop - yPx * 0.0055);
            portY += w * 0.6 * Math.sin(1.1 * tLoop - yPx * 0.011 + 1.3);
          }
        }

        // Compute rotated 3D globe projection
        const rx = dr.gx * cosR + dr.gz * sinR;
        const rz = -dr.gx * sinR + dr.gz * cosR;
        const persp = 1 / (1.6 - rz * 0.5);
        const globeX = l.globeCx + rx * l.globeR * 1.25 * persp;
        const globeY = l.globeCy + dr.gy * l.globeR * 1.25 * persp;
        const globeBright = 0.35 + 0.65 * ((rz + 1) * 0.5);

        let x;
        let y;
        let alpha;

        if (tLoop < 1.2) {
          x = dr.lx;
          y = dr.ly;
          alpha = dr.baseAlpha * 0.5 * smootherstep((tLoop - dr.d * 2.5) / 0.5);
        } else if (tLoop < 4.0) {
          const q = smootherstep(((tLoop - 1.2) / 2.8 - dr.d) / (1 - dr.d));
          x = lerp(dr.lx, globeX, q);
          y = lerp(dr.ly, globeY, q);
          alpha = lerp(0.5, globeBright, q) * dr.baseAlpha;
        } else if (tLoop < 4.8) {
          x = globeX;
          y = globeY;
          alpha = globeBright * dr.baseAlpha;
        } else if (tLoop < 8.3) {
          const q = smootherstep(((tLoop - 4.8) / 3.5 - dr.d) / (1 - dr.d));
          x = lerp(globeX, portX, q);
          y = lerp(globeY, portY, q);
          alpha = lerp(globeBright, 1, q) * dr.baseAlpha;
        } else if (tLoop < 19.3) {
          x = portX;
          y = portY;
          alpha = dr.baseAlpha;
        } else if (tLoop < 22.8) {
          const q = smootherstep(((tLoop - 19.3) / 3.5 - dr.d) / (1 - dr.d));
          x = lerp(portX, globeX, q);
          y = lerp(portY, globeY, q);
          alpha = lerp(1, globeBright, q) * dr.baseAlpha;
        } else {
          const q = smootherstep(((tLoop - 22.8) / 3.4 - dr.d) / (1 - dr.d));
          x = lerp(globeX, dr.lx, q);
          y = lerp(globeY, dr.ly, q);
          alpha = lerp(globeBright, 0.5, q) * dr.baseAlpha * fadeOut;
        }

        // Eyelid blink handling during portrait hold
        let outerColor = dr.colorStr;
        let innerColor = dr.coreColorStr;

        if (dr.isEyelidOnly) {
          if (tLoop >= 8.3 && tLoop < 19.3 && blinkAmt > 0.01) {
            alpha = blinkAmt;
            outerColor = avgSkinDroneColor;
            innerColor = avgSkinCoreColor;
          } else {
            continue;
          }
        } else if (dr.isEyeDrone && tLoop >= 8.3 && tLoop < 19.3 && blinkAmt > 0.01) {
          const mr = lerp(dr.rgb[0], avgSkinDroneRGB[0], blinkAmt);
          const mg = lerp(dr.rgb[1], avgSkinDroneRGB[1], blinkAmt);
          const mb = lerp(dr.rgb[2], avgSkinDroneRGB[2], blinkAmt);
          outerColor = rgbStr(mr, mg, mb);
          innerColor = mixTowardWhiteStr(mr, mg, mb, 0.7);
        }

        if (alpha <= 0.01) continue;

        targetCtx.globalAlpha = alpha;
        targetCtx.fillStyle = outerColor;
        targetCtx.beginPath();
        targetCtx.arc(x, y, R, 0, tau);
        targetCtx.fill();

        targetCtx.fillStyle = innerColor;
        targetCtx.beginPath();
        targetCtx.arc(x, y, innerR, 0, tau);
        targetCtx.fill();
      }

      targetCtx.globalAlpha = 1;
    }

    // 4) Skyline drawn on top of everything each frame
    targetCtx.drawImage(skylineCanvas, 0, 0, W, H);
  }

  // ---------------------------------------------------------------------------
  // 8. Save Complete Snapshot View
  // ---------------------------------------------------------------------------
  function saveSnapshot() {
    const snapCanvas = document.createElement("canvas");
    snapCanvas.width = Math.max(1, Math.round(W * dpr));
    snapCanvas.height = Math.max(1, Math.round(H * dpr));
    const snapCtx = snapCanvas.getContext("2d");
    snapCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Save the current live fireworks arrays so we can generate a clean ring of 6 bursts without touching live state
    const prevRockets = rockets;
    const prevSparks = sparks;
    const prevFlashes = flashes;

    rockets = [];
    sparks = [];
    flashes = [];

    // Ring of 6 silent, freshly made bursts around the portrait (never covering face/name)
    const centerX = layout ? layout.globeCx : W * 0.5;
    const centerY = layout ? layout.globeCy : horizon * 0.45;
    const rx = layout && layout.portraitW ? Math.max(layout.portraitW * 0.78, W * 0.28) : W * 0.34;
    const ry = layout && layout.blockH ? Math.max(layout.blockH * 0.62, horizon * 0.30) : horizon * 0.32;

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      let bx = clamp(centerX + Math.cos(ang) * rx, W * 0.06, W * 0.94);
      let by = clamp(centerY + Math.sin(ang) * ry, horizon * 0.10, horizon * 0.78);
      if (layout && layout.exclRect) {
        const ex = layout.exclRect;
        if (bx > ex.x0 && bx < ex.x1 && by > ex.y0 && by < ex.y1) {
          bx = Math.cos(ang) >= 0 ? Math.min(W * 0.94, ex.x1 + W * 0.05) : Math.max(W * 0.06, ex.x0 - W * 0.05);
        }
      }
      createBurstAt(bx, by, true);
    }

    // Advance the 6 bursts ~0.55 s in small steps so they are open and dramatic
    const stepDt = 0.025;
    for (let elapsed = 0; elapsed < 0.55; elapsed += stepDt) {
      const gravity = H * 0.09;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += stepDt;
        const damp = Math.exp(-s.drag * stepDt);
        s.vx *= damp;
        s.vy = s.vy * damp + gravity * stepDt;
        s.x += s.vx * stepDt;
        s.y += s.vy * stepDt;
      }
      for (let i = flashes.length - 1; i >= 0; i--) {
        flashes[i].age += stepDt;
      }
    }

    const snapFw = { rockets, sparks, flashes };
    renderFrame(snapCtx, 14.0, 0, true, snapFw);

    // Restore live fireworks state untouched
    rockets = prevRockets;
    sparks = prevSparks;
    flashes = prevFlashes;

    const slug = currentName
      ? currentName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
      : "";
    const filename = slug ? `${slug}-drone-show.png` : "drone-show.png";

    const link = document.createElement("a");
    link.download = filename;
    link.href = snapCanvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // ---------------------------------------------------------------------------
  // Photo Loading, Rebuild & UI Wiring
  // ---------------------------------------------------------------------------
  function showWelcome(visible) {
    if (visible) {
      welcomeNameInput.value = currentName;
      welcomeEl.classList.remove("hidden");
    } else {
      welcomeEl.classList.add("hidden");
    }
  }

  function resizeAndRebuild() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    horizon = H * 0.965;

    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildSkyline();
    layout = computeLayout();
    buildDrones();
  }

  function loadPhotoSrc(src, resetClock) {
    if (!src) {
      analyzed = null;
      drones = [];
      layout = computeLayout();
      showWelcome(true);
      return;
    }

    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      try {
        analyzed = analyzePhoto(img);
        currentPhotoSrc = src;
        showWelcome(false);
        layout = computeLayout();
        buildDrones();
        if (resetClock) {
          showTime = 0;
        }
      } catch (err) {
        console.warn("Could not read pixels from photo:", err);
        analyzed = null;
        drones = [];
        showWelcome(true);
      }
    };
    img.onerror = () => {
      console.warn("Could not load photo source.");
      analyzed = null;
      drones = [];
      showWelcome(true);
    };
    img.src = src;
  }

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target && e.target.result;
      if (typeof dataUrl === "string") {
        loadPhotoSrc(dataUrl, true);
      }
    };
    reader.readAsDataURL(file);
  }

  function updateName(newRawName) {
    currentName = cleanName(newRawName);
    localStorage.setItem("droneShowName", currentName);
    welcomeNameInput.value = currentName;
    if (analyzed) {
      layout = computeLayout();
      buildDrones();
    }
  }

  function promptForName() {
    const entered = window.prompt("Name to write in drones (leave empty for none):", currentName);
    if (entered !== null) {
      updateName(entered);
    }
  }

  function openBirthdayNote() {
    if (birthdayModal) birthdayModal.classList.remove("hidden");
  }

  function closeBirthdayNote() {
    if (birthdayModal) birthdayModal.classList.add("hidden");
  }

  function bumpControlsActivity() {
    if (!controlsEl) return;
    controlsEl.classList.remove("faded");
    if (hideControlsTimer) clearTimeout(hideControlsTimer);
    hideControlsTimer = setTimeout(() => {
      controlsEl.classList.add("faded");
    }, 2800);
  }

  if (birthdayTicker) {
    birthdayTicker.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.resumeOnGesture();
      openBirthdayNote();
    });
  }

  if (btnNote) {
    btnNote.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.resumeOnGesture();
      if (birthdayModal && !birthdayModal.classList.contains("hidden")) {
        closeBirthdayNote();
      } else {
        openBirthdayNote();
      }
    });
  }

  if (birthdayClose) {
    birthdayClose.addEventListener("click", (e) => {
      e.stopPropagation();
      closeBirthdayNote();
    });
  }

  if (birthdayModal) {
    birthdayModal.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target === birthdayModal) closeBirthdayNote();
    });
  }

  // Click sky to jump straight to portrait reveal (t = 4.8)
  canvas.addEventListener("click", () => {
    sound.resumeOnGesture();
    bumpControlsActivity();
    if (analyzed) {
      showTime = 4.8;
    }
  });

  // Bottom bar button actions (guarded in case #controls is commented out)
  if (btnPhoto && fileInput) {
    btnPhoto.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.resumeOnGesture();
      fileInput.click();
    });
  }

  if (welcomeChooseBtn && fileInput) {
    welcomeChooseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.resumeOnGesture();
      fileInput.click();
    });
  }

  if (welcomeNameInput) {
    welcomeNameInput.addEventListener("input", () => {
      updateName(welcomeNameInput.value);
    });
  }

  if (btnName) {
    btnName.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.resumeOnGesture();
      promptForName();
    });
  }

  if (btnReplay) {
    btnReplay.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.resumeOnGesture();
      showTime = 0;
    });
  }

  if (btnSave) {
    btnSave.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.resumeOnGesture();
      saveSnapshot();
    });
  }

  if (btnSound) {
    btnSound.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.toggle();
    });
  }

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      if (fileInput.files && fileInput.files[0]) {
        handleFile(fileInput.files[0]);
        fileInput.value = "";
      }
    });
  }

  // Drag-and-drop photo anywhere on page
  window.addEventListener("dragover", (e) => {
    e.preventDefault();
    document.body.classList.add("drag-over");
  });

  window.addEventListener("dragleave", (e) => {
    if (e.relatedTarget === null) {
      document.body.classList.remove("drag-over");
    }
  });

  window.addEventListener("drop", (e) => {
    e.preventDefault();
    document.body.classList.remove("drag-over");
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  // Keyboard shortcuts: U photo, N name, R replay, S save, M sound
  window.addEventListener("keydown", (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    sound.resumeOnGesture();
    bumpControlsActivity();

    const key = e.key.toLowerCase();
    if (key === "escape") closeBirthdayNote();
    else if (key === "l") openBirthdayNote();
    else if (key === "u") fileInput.click();
    else if (key === "n") promptForName();
    else if (key === "r") showTime = 0;
    else if (key === "s") {
      e.preventDefault();
      saveSnapshot();
    } else if (key === "m") {
      sound.toggle();
    }
  });

  // Real user-activation gestures unlock Web Audio; mousemove only refreshes control bar visibility
  window.addEventListener("mousemove", bumpControlsActivity, { passive: true });
  ["pointerdown", "touchend", "click"].forEach((evt) => {
    window.addEventListener(
      evt,
      () => {
        sound.resumeOnGesture();
        bumpControlsActivity();
      },
      { passive: true }
    );
  });

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeAndRebuild, 80);
  });

  // ---------------------------------------------------------------------------
  // Main 60 fps Animation Loop
  // ---------------------------------------------------------------------------
  function tick(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    showTime = (showTime + dt) % LOOP_DURATION;
    totalTime += dt;

    updateFireworks(dt, showTime);
    renderFrame(ctx, showTime, totalTime, false, { rockets, sparks, flashes });

    requestAnimationFrame(tick);
  }

  // Initialize scene and start
  resizeAndRebuild();
  bumpControlsActivity();
  loadPhotoSrc(currentPhotoSrc, true);
  requestAnimationFrame((t) => {
    lastFrameMs = t;
    tick(t);
  });
})();
