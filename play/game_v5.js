/* GTA Neon City V5: MEGAWORLD — Zero-Install Web Browser Edition
 * 100% Self-Contained HTML5 Canvas 2.5D Extruded Cyberpunk Engine (60 FPS)
 * Supports PC, Mac, iPad Safari & Mobile Touch | 6 Cities | 4 Modes | APEX Flow x1-x10 | WebAudio Synth
 */
(function () {
  "use strict";

  // =========================================================================
  // 1. CONSTANTS, 6 NEON CITIES & 4 PLAY MODES
  // =========================================================================
  const CITIES = [
    {
      id: "downtown",
      name: "Downtown",
      zh: "霓虹中心区",
      short: "DOWNTOWN",
      taglineEn: "Megacorp Towers · Heavy Neon Rain",
      taglineZh: "巨企摩天楼 · 赛博霓虹雨",
      seed: 101,
      cols: 6,
      rows: 6,
      blockSize: 320,
      roadWidth: 168,
      minH: 130,
      maxH: 310,
      gravity: 740,
      trafficCount: 22,
      rampCount: 8,
      weather: "rain",
      style: "megacorp",
      billboards: ["NEON V5", "APEX LAB", "CYBER 24H", "JINX EMP", "HYPER V12"],
      colors: {
        bg: "#070b17",
        asphalt: "#0f1526",
        roadGlow: "#15223d",
        lane: "rgba(0, 240, 255, 0.34)",
        curb: "#00f0ff",
        primary: "#00f0ff",
        secondary: "#ff2a9d",
        accent: "#9d4edd",
        wallDark: "#121a30",
        wallLight: "#1b2747",
        roof: "#0d1324",
        windows: ["#00f0ff", "#ff47b6", "#ffd166", "#7b8cff"],
        weatherColor: "rgba(110, 235, 255, 0.42)"
      }
    },
    {
      id: "harbor",
      name: "Harbor",
      zh: "赛博海港区",
      short: "HARBOR",
      taglineEn: "Cyber Docks · Misty Aqua Sweepers",
      taglineZh: "赛博集装箱港 · 海雾高速弯",
      seed: 207,
      cols: 6,
      rows: 5,
      blockSize: 330,
      roadWidth: 184,
      minH: 85,
      maxH: 210,
      gravity: 740,
      trafficCount: 19,
      rampCount: 9,
      weather: "mist",
      style: "dock",
      billboards: ["PIER 09", "AQUA RAIL", "CARGO X", "SEA SYNC", "DOCK 77"],
      colors: {
        bg: "#051018",
        asphalt: "#0b1b26",
        roadGlow: "#102c3d",
        lane: "rgba(0, 255, 213, 0.34)",
        curb: "#00ffd5",
        primary: "#00ffd5",
        secondary: "#ff9f1c",
        accent: "#38b6ff",
        wallDark: "#0e2230",
        wallLight: "#173447",
        roof: "#0a1924",
        windows: ["#00ffd5", "#ff9f1c", "#72efdd", "#56cfe1"],
        weatherColor: "rgba(120, 255, 235, 0.36)"
      }
    },
    {
      id: "foundry",
      name: "Foundry",
      zh: "熔炉工业城",
      short: "FOUNDRY",
      taglineEn: "Molten Smelters · Technical Chicanes",
      taglineZh: "炽铁熔炉区 · 工业飞跃道",
      seed: 313,
      cols: 6,
      rows: 6,
      blockSize: 300,
      roadWidth: 162,
      minH: 110,
      maxH: 255,
      gravity: 750,
      trafficCount: 20,
      rampCount: 10,
      weather: "embers",
      style: "industrial",
      billboards: ["FORGE 9", "TITAN CO", "MAGMA V8", "SMELT X", "REACTOR"],
      colors: {
        bg: "#120a09",
        asphalt: "#1c1211",
        roadGlow: "#2e1a15",
        lane: "rgba(255, 136, 0, 0.38)",
        curb: "#ff5a00",
        primary: "#ff6d00",
        secondary: "#ffb703",
        accent: "#e63946",
        wallDark: "#241614",
        wallLight: "#36201c",
        roof: "#1a0f0e",
        windows: ["#ff6d00", "#ffb703", "#ff3b5c", "#ffd6a5"],
        weatherColor: "rgba(255, 130, 40, 0.72)"
      }
    },
    {
      id: "sakura_oldtown",
      name: "Sakura Oldtown",
      zh: "樱花旧城区",
      short: "SAKURA",
      taglineEn: "Neon Pagodas · Drifting Blossom Petals",
      taglineZh: "霓虹古塔街 · 樱花雨漂移",
      seed: 419,
      cols: 6,
      rows: 6,
      blockSize: 295,
      roadWidth: 160,
      minH: 105,
      maxH: 240,
      gravity: 730,
      trafficCount: 18,
      rampCount: 8,
      weather: "sakura",
      style: "pagoda",
      billboards: ["SAKURA", "RAMEN 24", "KITSUNE", "ZEN DRIFT", "NEON TEA"],
      colors: {
        bg: "#120818",
        asphalt: "#1b1024",
        roadGlow: "#2d173b",
        lane: "rgba(255, 110, 199, 0.36)",
        curb: "#ff6ec7",
        primary: "#ff6ec7",
        secondary: "#ff3355",
        accent: "#38f2b8",
        wallDark: "#24132e",
        wallLight: "#361c45",
        roof: "#1c0e26",
        windows: ["#ff6ec7", "#ff4d6d", "#ffd6e7", "#38f2b8"],
        weatherColor: "rgba(255, 148, 214, 0.8)"
      }
    },
    {
      id: "oasis_casino",
      name: "Oasis Casino",
      zh: "绿洲赌城",
      short: "OASIS",
      taglineEn: "Gold Marquee Strip · High-Stakes Drift",
      taglineZh: "黄金不夜大道 · 豪赌飞驰",
      seed: 523,
      cols: 6,
      rows: 5,
      blockSize: 335,
      roadWidth: 182,
      minH: 120,
      maxH: 285,
      gravity: 740,
      trafficCount: 23,
      rampCount: 9,
      weather: "gold",
      style: "casino",
      billboards: ["JACKPOT", "ROYAL 777", "OASIS VIP", "GOLD RUSH", "LUXE V5"],
      colors: {
        bg: "#120e1b",
        asphalt: "#191529",
        roadGlow: "#2b2142",
        lane: "rgba(255, 209, 102, 0.38)",
        curb: "#ffd166",
        primary: "#ffd166",
        secondary: "#06d6a0",
        accent: "#c77dff",
        wallDark: "#221a36",
        wallLight: "#332652",
        roof: "#171126",
        windows: ["#ffd166", "#06d6a0", "#e0aaff", "#fff3b0"],
        weatherColor: "rgba(255, 218, 115, 0.62)"
      }
    },
    {
      id: "orbital_wasteland",
      name: "Orbital Wasteland",
      zh: "轨道荒原",
      short: "ORBITAL",
      taglineEn: "Spaceport Monoliths · Low-G Hyper Ramps",
      taglineZh: "航天巨构区 · 低重力超跃",
      seed: 631,
      cols: 6,
      rows: 6,
      blockSize: 330,
      roadWidth: 188,
      minH: 140,
      maxH: 325,
      gravity: 510,
      trafficCount: 17,
      rampCount: 12,
      weather: "ion",
      style: "orbital",
      billboards: ["ORBIT 01", "LOW-G", "ION DRIVE", "STARPORT", "APEX MAX"],
      colors: {
        bg: "#080a12",
        asphalt: "#111521",
        roadGlow: "#1a2433",
        lane: "rgba(170, 255, 0, 0.36)",
        curb: "#aaff00",
        primary: "#aaff00",
        secondary: "#00d9ff",
        accent: "#ff6b35",
        wallDark: "#161d2b",
        wallLight: "#212d42",
        roof: "#0f1420",
        windows: ["#aaff00", "#00d9ff", "#ff6b35", "#d9ff66"],
        weatherColor: "rgba(175, 255, 90, 0.56)"
      }
    }
  ];

  const MODES = [
    {
      id: "sprint",
      name: "Neon Sprint",
      full: "Neon Sprint (Checkpoints & Police Escape)",
      zh: "霓虹竞速",
      zhFull: "霓虹竞速 (检查点与警车逃脱)",
      short: "SPRINT"
    },
    {
      id: "stunt",
      name: "APEX Stunt Attack",
      full: "APEX Flow Stunt Attack (2-Min Score C -> SSS)",
      zh: "APEX特技赛",
      zhFull: "APEX流派特技赛 (2分钟冲刺 C→SSS)",
      short: "APEX 2M"
    },
    {
      id: "survival",
      name: "5-Star Survival",
      full: "5-Star Police Survival",
      zh: "五星生存",
      zhFull: "五星警匪生存 (极限突围)",
      short: "5★ SURVIVE"
    },
    {
      id: "showcase",
      name: "AI Auto-Pilot",
      full: "AI Auto-Pilot Showcase",
      zh: "AI巡航演示",
      zhFull: "AI自动巡航演示 (6城实况)",
      short: "AI DEMO"
    }
  ];

  const RANK_TIERS = [
    { rank: "C", min: 0, color: "#9eb4d4" },
    { rank: "B", min: 4000, color: "#4dd0e1" },
    { rank: "A", min: 10000, color: "#2ef2a2" },
    { rank: "S", min: 20000, color: "#ffd166" },
    { rank: "SS", min: 35000, color: "#ff79c6" },
    { rank: "SSS", min: 55000, color: "#ff3b5c" }
  ];

  const FLOW_COLORS = [
    "#00f0ff",
    "#00ffd5",
    "#2ef2a2",
    "#aaff00",
    "#ffd166",
    "#ff9f1c",
    "#ff5a00",
    "#ff2a9d",
    "#c77dff",
    "#ffffff"
  ];

  // =========================================================================
  // 1B. 12x PERSISTENT WORLD CLOCK, WEATHER, LIFE ERAS, GHOSTS & CYBER BREACH
  // =========================================================================
  const WORLD_TIME_SCALE = 12; // 1 real hour = 12 in-game hours (2 real hours = 1 day)
  const WORLD_EPOCH_UNIX = 1704067200; // 2024-01-01T00:00:00Z
  const WORLD_START_YEAR = 2077;
  const DAYS_PER_WORLD_YEAR = 365;
  const WORLD_POLL_INTERVAL_S = 10;
  const CLOUD_SAVE_INTERVAL_S = 30;
  const WEATHER_POOL_SIZE = 160;
  const SPLASH_POOL_SIZE = 28;
  const LOCAL_CITIZEN_KEY = "gta_neon_v5_citizen_v1";

  const WORLD_SEASONS = [
    { id: "spring", en: "Spring", zh: "春" },
    { id: "summer", en: "Summer", zh: "夏" },
    { id: "autumn", en: "Autumn", zh: "秋" },
    { id: "winter", en: "Winter", zh: "冬" }
  ];

  const SYNC_WEATHER_ORDER = [
    "neon_rain",
    "cyber_fog",
    "harbor_storm",
    "festival_lights"
  ];

  const SYNC_WEATHER_LABELS = {
    neon_rain: { en: "NEON RAIN", zh: "霓虹雨" },
    cyber_fog: { en: "CYBER FOG", zh: "赛博雾" },
    harbor_storm: { en: "HARBOR STORM", zh: "港湾风暴" },
    festival_lights: { en: "FESTIVAL LIGHTS", zh: "庆典烟火" }
  };

  const LIFE_ERAS = [
    { id: "early_childhood", minAge: 1, maxAge: 6, en: "Early Childhood", zh: "幼年启蒙", color: "#2ef2a2" },
    { id: "child", minAge: 6, maxAge: 13, en: "Childhood Explorer", zh: "童年探索", color: "#38f2b8" },
    { id: "teen", minAge: 13, maxAge: 18, en: "Neon Teen", zh: "少年新星", color: "#00f0ff" },
    { id: "young_adult", minAge: 18, maxAge: 30, en: "Young Adult", zh: "青春盛年", color: "#4dc3ff" },
    { id: "prime_adult", minAge: 30, maxAge: 55, en: "Prime Adult", zh: "黄金壮年", color: "#ff6fcb" },
    { id: "veteran", minAge: 55, maxAge: 85, en: "Syndicate Veteran", zh: "资深传奇", color: "#ff9f1c" },
    { id: "elder", minAge: 85, maxAge: 120, en: "Neon Elder", zh: "霓虹长老", color: "#facc15" },
    { id: "cyber_centenarian", minAge: 120, maxAge: 200, en: "Cyber Centenarian", zh: "赛博百岁者", color: "#c084fc" },
    { id: "aug_immortal", minAge: 200, maxAge: 350, en: "Aug-Immortal", zh: "义体永生者", color: "#ff2a9d" },
    { id: "apex_ascendant", minAge: 350, maxAge: 501, en: "Apex Ascendant", zh: "巅峰飞升者", color: "#ffd166" }
  ];

  const BREACH_HEX_POOL = [
    "7A", "E9", "C4", "1C", "BD", "55", "FF", "9E",
    "3D", "A2", "8B", "4F", "D1", "6C", "0F", "B8"
  ];

  const OFFLINE_GHOST_ROSTER = [
    { username: "NovaK_77", age: 24 },
    { username: "KairoDrift", age: 42 },
    { username: "SakuraZero", age: 118 },
    { username: "MinaPulse", age: 19 },
    { username: "VexPrime", age: 305 },
    { username: "LunaApex", age: 71 },
    { username: "JinTurbo", age: 28 },
    { username: "SoraByte", age: 164 },
    { username: "RyoSpark", age: 36 },
    { username: "AegisOne", age: 412 }
  ];

  const FESTIVAL_PALETTE = ["#ffd166", "#ff2a9d", "#00f0ff", "#2ef2a2", "#c77dff"];

  // =========================================================================
  // 2. MATH & SEEDED PRNG HELPERS
  // =========================================================================
  function createRng(seed) {
    let s = seed >>> 0;
    return function nextRand() {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function wrapAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function distSq(ax, ay, bx, by) {
    const dx = ax - bx;
    const dy = ay - by;
    return dx * dx + dy * dy;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, "0") + ":" + String(r).padStart(2, "0");
  }

  function computeStyleRank(score) {
    let chosen = RANK_TIERS[0];
    for (let i = 0; i < RANK_TIERS.length; i++) {
      if (score >= RANK_TIERS[i].min) chosen = RANK_TIERS[i];
    }
    return chosen;
  }

  function clearNode(el) {
    if (!el) return;
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function resolveLifeEra(ageVal) {
    const a = clamp(Number(ageVal) || 22, 1, 500);
    for (let i = 0; i < LIFE_ERAS.length; i++) {
      const era = LIFE_ERAS[i];
      if (a >= era.minAge && a < era.maxAge) return era;
    }
    return LIFE_ERAS[LIFE_ERAS.length - 1];
  }

  function normalizeDayPhase(rawPhase, hourFloat) {
    const p = String(rawPhase || "").trim().toLowerCase();
    if (p === "dawn") return "dawn";
    if (p === "day" || p === "morning" || p === "afternoon") return "day";
    if (p === "dusk" || p === "sunset") return "dusk";
    if (p === "midnight") return "midnight";
    if (p === "night" || p === "neon_night") return "night";
    const h = ((Number(hourFloat) || 0) % 24 + 24) % 24;
    if (h >= 5.0 && h < 7.5) return "dawn";
    if (h >= 7.5 && h < 17.5) return "day";
    if (h >= 17.5 && h < 20.0) return "dusk";
    if (h >= 20.0 && h < 23.0) return "night";
    return "midnight";
  }

  function computeNightFactor(hourFloat) {
    const h = ((Number(hourFloat) || 0) % 24 + 24) % 24;
    if (h < 5.0 || h >= 21.0) return 1.0;
    if (h < 8.0) return clamp(1.0 - (h - 5.0) / 3.0, 0.08, 1.0);
    if (h < 17.0) return 0.08;
    return clamp(0.08 + ((h - 17.0) / 4.0) * 0.92, 0.08, 1.0);
  }

  function computeLocalWorldClock(nowUnix, epochUnix, timeScale) {
    const scale = timeScale > 0 ? timeScale : WORLD_TIME_SCALE;
    const epoch = isFinite(epochUnix) ? epochUnix : WORLD_EPOCH_UNIX;
    const elapsedReal = Math.max(0, nowUnix - epoch);
    const elapsedGameS = elapsedReal * scale;
    const totalHours = elapsedGameS / 3600;
    const totalDays = elapsedGameS / 86400;
    const worldYear = WORLD_START_YEAR + Math.floor(totalDays / DAYS_PER_WORLD_YEAR);
    const dayOfYear = (Math.floor(totalDays) % DAYS_PER_WORLD_YEAR) + 1;
    const seasonIdx = Math.floor(((dayOfYear - 1) / DAYS_PER_WORLD_YEAR) * 4) % 4;
    const seasonObj = WORLD_SEASONS[seasonIdx];
    const hourFloat = totalHours % 24;
    const hourInt = Math.floor(hourFloat);
    const minute = Math.floor((hourFloat - hourInt) * 60);
    const timeStr = String(hourInt).padStart(2, "0") + ":" + String(minute).padStart(2, "0");
    const phase = normalizeDayPhase("", hourFloat);
    const nightFactor = computeNightFactor(hourFloat);
    return {
      worldYear,
      dayOfYear,
      worldDay: Math.floor(totalDays) + 1,
      season: seasonObj.en,
      seasonZh: seasonObj.zh,
      hour: hourFloat,
      hourInt,
      minute,
      timeStr,
      timeScale: Math.round(scale),
      phase,
      daylightFactor: clamp(1 - nightFactor, 0, 1),
      nightFactor,
      formattedClock:
        "Y" + worldYear + " · " + seasonObj.en + " · Day " + dayOfYear + " · " + timeStr + " (" + Math.round(scale) + "×)"
    };
  }

  function normalizeSyncWeather(rawWeather, activeEvent, cityCfg, worldHourSlot) {
    const ev = String(activeEvent || "").trim().toLowerCase();
    if (ev.indexOf("festival") !== -1 || ev.indexOf("firework") !== -1 || ev.indexOf("carnival") !== -1) {
      return "festival_lights";
    }
    const w = String(rawWeather || "").trim().toLowerCase();
    if (w === "festival_lights" || w === "festival") return "festival_lights";
    if (w === "harbor_storm" || w === "data_storm" || w === "storm") return "harbor_storm";
    if (w === "cyber_fog" || w === "neon_fog" || w === "fog" || w === "mist" || w === "solar_haze") return "cyber_fog";
    if (w === "neon_rain" || w === "cyber_rain" || w === "acid_drizzle" || w === "rain") return "neon_rain";
    // Deterministic 6-city synchronized fallback cycling smoothly with 12x clock + city vibe
    if (cityCfg) {
      if (cityCfg.id === "harbor") return "harbor_storm";
      if (cityCfg.id === "sakura_oldtown" || cityCfg.id === "oasis_casino") return "festival_lights";
      if (cityCfg.id === "foundry" || cityCfg.id === "orbital_wasteland") return "cyber_fog";
      if (cityCfg.id === "downtown") return "neon_rain";
    }
    const slot = Math.abs(Math.floor(Number(worldHourSlot) || 0));
    return SYNC_WEATHER_ORDER[slot % SYNC_WEATHER_ORDER.length];
  }

  function normalizeServerCityId(rawCity) {
    const s = String(rawCity || "").trim().toLowerCase();
    if (s === "sakura") return "sakura_oldtown";
    if (s === "oasis") return "oasis_casino";
    if (s === "orbital") return "orbital_wasteland";
    return s;
  }

  // =========================================================================
  // 3. PROCEDURAL WEBAUDIO SYNTH ENGINE (ZERO AUDIO FILES)
  // =========================================================================
  class SynthAudio {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.unlocked = false;
      this.noiseBuffer = null;
      this.engineOsc = null;
      this.engineGain = null;
      this.engineFilter = null;
      this.driftSrc = null;
      this.driftGain = null;
      this.driftFilter = null;
      this.lastSirenTime = 0;
      this.lastCrashTime = 0;
    }

    unlock() {
      if (this.unlocked && this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(function () {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(function () {});
        }
        this._buildNoiseBuffer();
        this._setupContinuousLoops();
        this.unlocked = true;
      } catch (_err) {
        this.ctx = null;
      }
    }

    _buildNoiseBuffer() {
      if (!this.ctx) return;
      const sr = this.ctx.sampleRate;
      const len = sr * 1.5;
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }

    _setupContinuousLoops() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Subtle cyberpunk engine synth hum
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(52, now);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(190, now);
      gain.gain.setValueAtTime(0.0001, now);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      this.engineOsc = osc;
      this.engineFilter = filter;
      this.engineGain = gain;

      // Continuous filtered drift screech channel
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        src.loop = true;
        const dFilter = this.ctx.createBiquadFilter();
        dFilter.type = "bandpass";
        dFilter.frequency.setValueAtTime(1350, now);
        dFilter.Q.setValueAtTime(4.2, now);
        const dGain = this.ctx.createGain();
        dGain.gain.setValueAtTime(0.0001, now);
        src.connect(dFilter);
        dFilter.connect(dGain);
        dGain.connect(this.ctx.destination);
        src.start(now);
        this.driftSrc = src;
        this.driftFilter = dFilter;
        this.driftGain = dGain;
      }
    }

    setEnabled(flag) {
      this.enabled = !!flag;
      if (!this.enabled) {
        this.silenceLoops();
      } else {
        this.unlock();
      }
    }

    silenceLoops() {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.engineGain) this.engineGain.gain.setTargetAtTime(0.0001, now, 0.05);
      if (this.driftGain) this.driftGain.gain.setTargetAtTime(0.0001, now, 0.05);
    }

    updateContinuous(speedRatio, boosting, drifting, driftIntensity, flowLevel, active) {
      if (!this.ctx || !this.unlocked || !this.enabled || !active || this.ctx.state !== "running") {
        this.silenceLoops();
        return;
      }
      const now = this.ctx.currentTime;
      if (this.engineOsc && this.engineGain && this.engineFilter) {
        const targetFreq = 46 + speedRatio * 125 + (boosting ? 42 : 0) + flowLevel * 4.5;
        const targetCut = 170 + speedRatio * 520 + (boosting ? 460 : 0);
        const targetVol = 0.014 + speedRatio * 0.022 + (boosting ? 0.014 : 0);
        this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
        this.engineFilter.frequency.setTargetAtTime(targetCut, now, 0.06);
        this.engineGain.gain.setTargetAtTime(targetVol, now, 0.08);
      }
      if (this.driftGain && this.driftFilter) {
        const dVol = drifting ? clamp(driftIntensity * 0.042, 0.008, 0.048) : 0.0001;
        const dFreq = 1150 + flowLevel * 95 + driftIntensity * 420;
        this.driftFilter.frequency.setTargetAtTime(dFreq, now, 0.05);
        this.driftGain.gain.setTargetAtTime(dVol, now, 0.05);
      }
    }

    _ready() {
      return !!(this.enabled && this.ctx && this.unlocked && this.ctx.state === "running");
    }

    playFlowRelease(flowLevel) {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const base = 260 + flowLevel * 38;
      // Rising turbo slingshot chord
      [1, 1.25, 1.5].forEach((mult, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? "sawtooth" : "triangle";
        osc.frequency.setValueAtTime(base * mult * 0.82, now);
        osc.frequency.exponentialRampToValueAtTime(base * mult * 1.48, now + 0.24);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.055 / (idx + 1), now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      });
      // Turbo air-whoosh punch
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.frequency.setValueAtTime(600, now);
        filt.frequency.exponentialRampToValueAtTime(2800, now + 0.22);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        src.connect(filt);
        filt.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + 0.28);
      }
    }

    playNearMiss() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = "bandpass";
        filt.Q.setValueAtTime(2.6, now);
        filt.frequency.setValueAtTime(2400, now);
        filt.frequency.exponentialRampToValueAtTime(360, now + 0.19);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.085, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
        src.connect(filt);
        filt.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + 0.22);
      }
      const ping = this.ctx.createOscillator();
      const pGain = this.ctx.createGain();
      ping.type = "sine";
      ping.frequency.setValueAtTime(880, now);
      ping.frequency.exponentialRampToValueAtTime(1420, now + 0.12);
      pGain.gain.setValueAtTime(0.045, now);
      pGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      ping.connect(pGain);
      pGain.connect(this.ctx.destination);
      ping.start(now);
      ping.stop(now + 0.15);
    }

    playSirenBlip() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastSirenTime < 1.85) return;
      this.lastSirenTime = now;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.linearRampToValueAtTime(980, now + 0.14);
      osc.frequency.linearRampToValueAtTime(610, now + 0.29);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.042, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
    }

    playCheckpoint() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.065, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }

    playCash() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.setValueAtTime(1320, now + 0.045);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    }

    playRampLaunch() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.28);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.31);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.33);
    }

    playEmpBlast() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(190, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.55);
      subGain.gain.setValueAtTime(0.18, now);
      subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      sub.connect(subGain);
      subGain.connect(this.ctx.destination);
      sub.start(now);
      sub.stop(now + 0.62);

      const zap = this.ctx.createOscillator();
      const zapGain = this.ctx.createGain();
      zap.type = "sawtooth";
      zap.frequency.setValueAtTime(1600, now);
      zap.frequency.exponentialRampToValueAtTime(120, now + 0.42);
      zapGain.gain.setValueAtTime(0.065, now);
      zapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      zap.connect(zapGain);
      zapGain.connect(this.ctx.destination);
      zap.start(now);
      zap.stop(now + 0.46);
    }

    playCrash(heavy) {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      if (now - this.lastCrashTime < 0.16) return;
      this.lastCrashTime = now;
      const dur = heavy ? 0.28 : 0.16;
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = "lowpass";
        filt.frequency.setValueAtTime(heavy ? 950 : 680, now);
        filt.frequency.exponentialRampToValueAtTime(110, now + dur);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(heavy ? 0.13 : 0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(filt);
        filt.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + dur + 0.02);
      }
      const thud = this.ctx.createOscillator();
      const tGain = this.ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(125, now);
      thud.frequency.exponentialRampToValueAtTime(38, now + 0.15);
      tGain.gain.setValueAtTime(heavy ? 0.12 : 0.065, now);
      tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      thud.connect(tGain);
      tGain.connect(this.ctx.destination);
      thud.start(now);
      thud.stop(now + 0.18);
    }

    playRankUp() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      [440, 554.37, 659.25, 880].forEach((f, idx) => {
        const t = now + idx * 0.05;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, t);
        const flt = this.ctx.createBiquadFilter();
        flt.type = "lowpass";
        flt.frequency.setValueAtTime(2600, t);
        gain.gain.setValueAtTime(0.055, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
        osc.connect(flt);
        flt.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    }

    playCityWarp() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(1120, now + 0.24);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    }

    playBreachHit(rowIdx) {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const freq = 540 + (rowIdx || 0) * 180;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, now + 0.11);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    playBreachMiss() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.linearRampToValueAtTime(98, now + 0.16);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }

    playBreachSuccess() {
      if (!this._ready()) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        const t = now + idx * 0.048;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.06, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.26);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.28);
      });
    }
  }

  // =========================================================================
  // 4. PROCEDURAL 2.5D CYBERPUNK CITY GENERATOR
  // =========================================================================
  function buildCityWorld(cityCfg) {
    const rng = createRng(cityCfg.seed);
    const cols = cityCfg.cols;
    const rows = cityCfg.rows;
    const blockSize = cityCfg.blockSize;
    const roadW = cityCfg.roadWidth;
    const stride = blockSize + roadW;
    const worldW = cols * stride + roadW;
    const worldH = rows * stride + roadW;

    const roadCentersX = [];
    const roadCentersY = [];
    for (let c = 0; c <= cols; c++) {
      roadCentersX.push(roadW * 0.5 + c * stride);
    }
    for (let r = 0; r <= rows; r++) {
      roadCentersY.push(roadW * 0.5 + r * stride);
    }

    const buildings = [];
    const streetLamps = [];
    const ramps = [];
    const plazas = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = roadW + c * stride;
        const by = roadW + r * stride;

        // Place corner neon streetlamps
        streetLamps.push(
          { x: bx - 10, y: by - 10 },
          { x: bx + blockSize + 10, y: by + blockSize + 10 }
        );

        // Make one central plaza block open in each city for stunt freedom
        const isCenterPlaza = (c === Math.floor(cols / 2) && r === Math.floor(rows / 2));
        if (isCenterPlaza) {
          plazas.push({ x: bx, y: by, w: blockSize, h: blockSize });
          // Add a central monument tower in the plaza center
          const mw = blockSize * 0.34;
          const mh = blockSize * 0.34;
          buildings.push({
            x: bx + (blockSize - mw) * 0.5,
            y: by + (blockSize - mh) * 0.5,
            w: mw,
            d: mh,
            h: cityCfg.maxH * 1.15,
            neon: cityCfg.colors.primary,
            neonAlt: cityCfg.colors.secondary,
            winColor: cityCfg.colors.windows[0],
            winSeed: Math.floor(rng() * 10000),
            billboard: cityCfg.billboards[0],
            hasHelipad: true,
            tiered: cityCfg.style === "pagoda" || cityCfg.style === "casino",
            landmark: true
          });
          continue;
        }

        // Subdivide each city block into 1, 2, or 4 extruded skyscrapers
        const pad = 16;
        const innerW = blockSize - pad * 2;
        const innerH = blockSize - pad * 2;
        const layoutRoll = rng();
        const subRects = [];

        if (layoutRoll < 0.25) {
          subRects.push({ x: bx + pad, y: by + pad, w: innerW, d: innerH });
        } else if (layoutRoll < 0.62) {
          const splitH = rng() > 0.5;
          const gap = 16;
          if (splitH) {
            const w1 = innerW * (0.44 + rng() * 0.14);
            subRects.push({ x: bx + pad, y: by + pad, w: w1 - gap * 0.5, d: innerH });
            subRects.push({ x: bx + pad + w1 + gap * 0.5, y: by + pad, w: innerW - w1 - gap * 0.5, d: innerH });
          } else {
            const d1 = innerH * (0.44 + rng() * 0.14);
            subRects.push({ x: bx + pad, y: by + pad, w: innerW, d: d1 - gap * 0.5 });
            subRects.push({ x: bx + pad, y: by + pad + d1 + gap * 0.5, w: innerW, d: innerH - d1 - gap * 0.5 });
          }
        } else {
          const gap = 14;
          const hw = (innerW - gap) * 0.5;
          const hd = (innerH - gap) * 0.5;
          subRects.push({ x: bx + pad, y: by + pad, w: hw, d: hd });
          subRects.push({ x: bx + pad + hw + gap, y: by + pad, w: hw, d: hd });
          subRects.push({ x: bx + pad, y: by + pad + hd + gap, w: hw, d: hd });
          subRects.push({ x: bx + pad + hw + gap, y: by + pad + hd + gap, w: hw, d: hd });
        }

        for (let i = 0; i < subRects.length; i++) {
          const sr = subRects[i];
          const height = lerp(cityCfg.minH, cityCfg.maxH, Math.pow(rng(), 0.85));
          const neon = rng() > 0.45 ? cityCfg.colors.primary : (rng() > 0.5 ? cityCfg.colors.secondary : cityCfg.colors.accent);
          const winColor = cityCfg.colors.windows[Math.floor(rng() * cityCfg.colors.windows.length)];
          const hasBillboard = rng() < 0.34;
          buildings.push({
            x: sr.x,
            y: sr.y,
            w: sr.w,
            d: sr.d,
            h: height,
            neon: neon,
            neonAlt: cityCfg.colors.secondary,
            winColor: winColor,
            winSeed: Math.floor(rng() * 10000),
            billboard: hasBillboard ? cityCfg.billboards[Math.floor(rng() * cityCfg.billboards.length)] : null,
            hasHelipad: height > cityCfg.maxH * 0.78 && sr.w > 110 && sr.d > 110,
            tiered: (cityCfg.style === "pagoda" && rng() < 0.75) || (cityCfg.style === "casino" && rng() < 0.35),
            landmark: false
          });
        }
      }
    }

    // Place Stunt Ramps cleanly along straight road segments (away from intersections)
    const usedRampKeys = new Set();
    let attempts = 0;
    while (ramps.length < cityCfg.rampCount && attempts < 140) {
      attempts++;
      const horizontal = rng() > 0.5;
      if (horizontal) {
        const rIdx = 1 + Math.floor(rng() * (rows - 1));
        const cIdx = Math.floor(rng() * cols);
        const key = "H" + rIdx + "_" + cIdx;
        if (usedRampKeys.has(key)) continue;
        usedRampKeys.add(key);
        const dir = rng() > 0.5 ? 0 : Math.PI;
        const laneOffset = (dir === 0 ? 1 : -1) * (roadW * 0.22);
        ramps.push({
          x: roadW + cIdx * stride + blockSize * 0.5,
          y: roadCentersY[rIdx] + laneOffset,
          w: 84,
          h: 36,
          angle: dir
        });
      } else {
        const cIdx = 1 + Math.floor(rng() * (cols - 1));
        const rIdx = Math.floor(rng() * rows);
        const key = "V" + cIdx + "_" + rIdx;
        if (usedRampKeys.has(key)) continue;
        usedRampKeys.add(key);
        const dir = rng() > 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5;
        const laneOffset = (dir > 0 ? -1 : 1) * (roadW * 0.22);
        ramps.push({
          x: roadCentersX[cIdx] + laneOffset,
          y: roadW + rIdx * stride + blockSize * 0.5,
          w: 84,
          h: 36,
          angle: dir
        });
      }
    }

    return {
      cfg: cityCfg,
      cols,
      rows,
      blockSize,
      roadW,
      stride,
      worldW,
      worldH,
      roadCentersX,
      roadCentersY,
      buildings,
      streetLamps,
      ramps,
      plazas
    };
  }

  // =========================================================================
  // 5. MAIN GAME ENGINE
  // =========================================================================
  class NeonCityV5Engine {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");
      this.miniCanvas = document.getElementById("minimap-canvas");
      this.miniCtx = this.miniCanvas.getContext("2d");

      this.audio = new SynthAudio();
      this.dpr = 1;
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;

      // Localization: "bi" (bilingual EN/ZH), "en", "zh"
      this.lang = "bi";
      this.cityIndex = 0;
      this.modeIndex = 0;
      this.autoAI = true; // AI drives live behind the start modal!
      this.started = false;
      this.runOver = false;
      this.paused = false;

      // Input state
      this.keys = {};
      this.touch = {
        active: false,
        steer: 0,
        gas: false,
        brake: false,
        drift: false,
        boost: false
      };

      // World & entities
      this.world = null;
      this.player = null;
      this.traffic = [];
      this.police = [];
      this.cashOrbs = [];
      this.repairCrates = [];
      this.checkpoint = null;
      this.particles = [];
      this.skidmarks = [];
      this.shockwaves = [];
      this.weatherPool = this._allocateWeatherPool(WEATHER_POOL_SIZE);
      this.weatherParticles = this.weatherPool;
      this.splashPool = this._allocateSplashPool(SPLASH_POOL_SIZE);
      this.splashRings = this.splashPool;
      this.ghostCitizens = [];
      this.remotePlayersCache = [];
      this.lightningFlash = 0;

      // Live 12x Persistent World Clock & Synchronized Weather state
      this.worldSim = {
        online: false,
        epochUnix: WORLD_EPOCH_UNIX,
        timeOffsetS: 0,
        timeScale: WORLD_TIME_SCALE,
        serverAnchor: null,
        clock: computeLocalWorldClock(Date.now() / 1000, WORLD_EPOCH_UNIX, WORLD_TIME_SCALE),
        weather: "neon_rain",
        serverWeather: "",
        activeEvent: "none",
        onlineCount: 0,
        pollTimer: 0,
        pollInFlight: false
      };

      // Citizen Age (1..500), XP & 30s Cloud Auto-Save state
      this.citizen = this._loadLocalCitizen();
      this.cloudSync = {
        timer: 0,
        inFlight: false,
        lastSavedCash: 0,
        status: "local",
        lastSaveAt: 0
      };

      // Playable Cyber Breach 3-Row Hacking Minigame state
      this.breach = {
        open: false,
        active: false,
        won: false,
        failed: false,
        rows: [],
        targets: [],
        currentRow: 0,
        focusedCol: 0,
        timeLeft: 18,
        maxTime: 18,
        streak: 0,
        cellButtons: []
      };

      this.starNodes = [];

      // Camera
      this.cam = { x: 0, y: 0, zoom: 1, shake: 0, shakeX: 0, shakeY: 0 };

      // Session telemetry
      this.score = 0;
      this.cash = 0;
      this.timer = 45;
      this.elapsed = 0;
      this.checkpointsCleared = 0;
      this.wantedStars = 1;
      this.maxFlowReached = 1;
      this.nearMissCount = 0;
      this.stuntCount = 0;
      this.policeStunnedCount = 0;
      this.lastRank = "C";
      this.showcaseSwitchTimer = 24;
      this.fpsSmooth = 60;
      this.hudTick = 0;
      this.miniTick = 0;
      this.aiStuckTimer = 0;
      this.aiReverseTimer = 0;
      this.aiDriftHold = 0;
      this.aiDriftCooldown = 0;
      this.calloutQueue = [];

      // DOM refs
      this.dom = this._collectDom();

      this._initUI();
      this._bindInputs();
      this._handleResize();
      this.loadCity(0, true);
      this.setMode(0, true);
      this.autoAI = true; // Live AI cruise behind welcome modal
      this._syncButtons();
      this._pollWorldSimulation();

      // Start 60 FPS loop
      this.lastFrameTime = performance.now();
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    _collectDom() {
      return {
        cityStrip: document.getElementById("city-strip"),
        modeStrip: document.getElementById("mode-strip"),
        brandDot: document.getElementById("brand-dot"),
        btnCyberBreach: document.getElementById("btn-cyber-breach"),
        breachBtnLabel: document.getElementById("breach-btn-label"),
        aiBtn: document.getElementById("btn-ai-toggle"),
        aiLabel: document.getElementById("ai-label"),
        touchBtn: document.getElementById("btn-touch-toggle"),
        langBtn: document.getElementById("btn-lang-toggle"),
        langLabel: document.getElementById("lang-label"),
        audioBtn: document.getElementById("btn-audio-toggle"),
        audioLabel: document.getElementById("audio-label"),
        restartBtn: document.getElementById("btn-restart"),
        hudSyncDot: document.getElementById("hud-sync-dot"),
        hudWorldClock: document.getElementById("hud-world-clock"),
        hudWorldPhase: document.getElementById("hud-world-phase"),
        hudWeatherTag: document.getElementById("hud-weather-tag"),
        hudOnlineCount: document.getElementById("hud-online-count"),
        hudCitizenAge: document.getElementById("hud-citizen-age"),
        hudCitizenEra: document.getElementById("hud-citizen-era"),
        hudCitizenXp: document.getElementById("hud-citizen-xp"),
        hudCloudStatus: document.getElementById("hud-cloud-status"),
        hudModeShort: document.getElementById("hud-mode-short"),
        hudScore: document.getElementById("hud-score"),
        hudTimer: document.getElementById("hud-timer"),
        hudCash: document.getElementById("hud-cash"),
        hudRank: document.getElementById("hud-rank"),
        rankRow: document.getElementById("rank-row"),
        hudStars: document.getElementById("hud-stars"),
        hudHpTxt: document.getElementById("hud-hp-txt"),
        hudHpBar: document.getElementById("hud-hp-bar"),
        hudObjective: document.getElementById("hud-objective"),
        hudCityName: document.getElementById("hud-city-name"),
        calloutZone: document.getElementById("callout-zone"),
        flowPanel: document.getElementById("flow-panel"),
        hudFlowMult: document.getElementById("hud-flow-mult"),
        hudFlowStatus: document.getElementById("hud-flow-status"),
        hudFlowBar: document.getElementById("hud-flow-bar"),
        hudFlowSpeed: document.getElementById("hud-flow-speed"),
        hudFlowBank: document.getElementById("hud-flow-bank"),
        hudSpeed: document.getElementById("hud-speed"),
        hudFps: document.getElementById("hud-fps"),
        hudNitroTxt: document.getElementById("hud-nitro-txt"),
        hudNitroBar: document.getElementById("hud-nitro-bar"),
        hudEmpTxt: document.getElementById("hud-emp-txt"),
        hudEmpBar: document.getElementById("hud-emp-bar"),
        startModal: document.getElementById("start-modal"),
        btnPlayNow: document.getElementById("btn-play-now"),
        btnWatchAi: document.getElementById("btn-watch-ai"),
        resultModal: document.getElementById("result-modal"),
        resultEyebrow: document.getElementById("result-eyebrow"),
        resultTitle: document.getElementById("result-title"),
        resultSub: document.getElementById("result-sub"),
        resScore: document.getElementById("res-score"),
        resBest: document.getElementById("res-best"),
        resFlow: document.getElementById("res-flow"),
        resStunts: document.getElementById("res-stunts"),
        btnPlayAgain: document.getElementById("btn-play-again"),
        btnNextCityRes: document.getElementById("btn-next-city-res"),
        breachModal: document.getElementById("breach-modal"),
        breachEyebrow: document.getElementById("breach-eyebrow"),
        breachTitle: document.getElementById("breach-title"),
        breachSub: document.getElementById("breach-sub"),
        breachSlot0: document.getElementById("breach-slot-0"),
        breachSlot1: document.getElementById("breach-slot-1"),
        breachSlot2: document.getElementById("breach-slot-2"),
        breachStreak: document.getElementById("breach-streak"),
        breachRewardPreview: document.getElementById("breach-reward-preview"),
        breachTimerTxt: document.getElementById("breach-timer-txt"),
        breachTimerBar: document.getElementById("breach-timer-bar"),
        breachGrid: document.getElementById("breach-grid"),
        breachStatusMsg: document.getElementById("breach-status-msg"),
        btnBreachNew: document.getElementById("btn-breach-new"),
        btnBreachClose: document.getElementById("btn-breach-close"),
        tSteerPad: document.getElementById("t-steer-pad"),
        tSteerKnob: document.getElementById("t-steer-knob"),
        tGas: document.getElementById("t-gas"),
        tBrake: document.getElementById("t-brake"),
        tDrift: document.getElementById("t-drift"),
        tBoost: document.getElementById("t-boost"),
        tEmp: document.getElementById("t-emp"),
        tCity: document.getElementById("t-city"),
        tMode: document.getElementById("t-mode")
      };
    }

    _t(en, zh) {
      if (this.lang === "en") return en;
      if (this.lang === "zh") return zh;
      return en + " / " + zh;
    }

    _initUI() {
      // Build 6 City selector chips safely via DOM APIs
      clearNode(this.dom.cityStrip);
      CITIES.forEach((city, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-btn";
        btn.dataset.cityIdx = String(idx);
        const swatch = document.createElement("span");
        swatch.className = "swatch";
        swatch.style.background = city.colors.primary;
        swatch.style.boxShadow = "0 0 8px " + city.colors.primary;
        const txt = document.createElement("span");
        txt.className = "chip-txt";
        txt.textContent = city.name;
        btn.appendChild(swatch);
        btn.appendChild(txt);
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.switchCity(idx);
        });
        this.dom.cityStrip.appendChild(btn);
      });

      // Build 4 Mode selector chips safely via DOM APIs
      clearNode(this.dom.modeStrip);
      MODES.forEach((mode, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-btn";
        btn.dataset.modeIdx = String(idx);
        btn.textContent = mode.name;
        btn.addEventListener("click", () => {
          this.audio.unlock();
          if (!this.started) {
            this.started = true;
            this.dom.startModal.classList.add("hidden");
          }
          this.setMode(idx, false);
        });
        this.dom.modeStrip.appendChild(btn);
      });

      // Pre-allocate 5 Wanted Star spans once (zero per-frame DOM allocation, pure DOM API)
      clearNode(this.dom.hudStars);
      this.starNodes = [];
      for (let s = 1; s <= 5; s++) {
        const st = document.createElement("span");
        st.className = "star-off";
        st.textContent = "\u2605";
        this.dom.hudStars.appendChild(st);
        this.starNodes.push(st);
      }

      // Auto-detect touch devices (iPad Safari, iOS, Android tablets/phones)
      const isCoarse =
        (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0;
      if (isCoarse) {
        document.body.classList.add("touch-enabled");
      }

      // Header buttons
      this.dom.btnCyberBreach.addEventListener("click", () => {
        this.audio.unlock();
        this.toggleBreachModal();
      });

      this.dom.aiBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.toggleAutoAI();
      });

      this.dom.touchBtn.addEventListener("click", () => {
        this.audio.unlock();
        document.body.classList.toggle("touch-enabled");
      });

      this.dom.langBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.lang = this.lang === "bi" ? "en" : this.lang === "en" ? "zh" : "bi";
        this._applyLanguage();
      });

      this.dom.audioBtn.addEventListener("click", () => {
        this.audio.setEnabled(!this.audio.enabled);
        this._syncButtons();
      });

      this.dom.restartBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.restartRun();
      });

      // Cyber Breach modal buttons
      this.dom.btnBreachNew.addEventListener("click", () => {
        this.audio.unlock();
        this.startBreachRound();
      });

      this.dom.btnBreachClose.addEventListener("click", () => {
        this.audio.unlock();
        this.closeBreachModal();
      });

      // Start modal actions
      this.dom.btnPlayNow.addEventListener("click", () => {
        this.audio.unlock();
        this.started = true;
        this.dom.startModal.classList.add("hidden");
        this.autoAI = (this.modeIndex === 3);
        this.restartRun();
        this.audio.playFlowRelease(2);
      });

      this.dom.btnWatchAi.addEventListener("click", () => {
        this.audio.unlock();
        this.started = true;
        this.dom.startModal.classList.add("hidden");
        this.setMode(3, false);
        this.audio.playCityWarp();
      });

      // Result modal actions
      this.dom.btnPlayAgain.addEventListener("click", () => {
        this.audio.unlock();
        this.dom.resultModal.classList.add("hidden");
        this.restartRun();
      });

      this.dom.btnNextCityRes.addEventListener("click", () => {
        this.audio.unlock();
        this.dom.resultModal.classList.add("hidden");
        this.switchCity((this.cityIndex + 1) % CITIES.length);
        this.restartRun();
      });

      this._applyLanguage();
    }

    _applyLanguage() {
      const lbl = this.lang === "bi" ? "EN / 中文" : this.lang === "en" ? "EN" : "中文";
      this.dom.langLabel.textContent = lbl;

      const map = {
        backStore: this._t("Store", "返回商店"),
        navStore: this._t("Store", "商店"),
        navWorld: this._t("World Portal", "世界大厅"),
        navHub: this._t("Citizen Hub", "市民中樞"),
        navMmo: this._t("MMO", "在线MMO"),
        navWiki: this._t("Wiki", "百科"),
        touchBtn: this._t("Touch", "触控"),
        restartBtn: this._t("Reset", "重开"),
        modeLbl: this._t("MODE", "模式"),
        scoreLbl: this._t("SCORE", "分数"),
        timeLbl: this._t("TIME", "时间"),
        cashLbl: this._t("CASH", "现金"),
        rankLbl: this._t("STYLE RANK", "评级"),
        wantedLbl: this._t("HEAT", "通缉"),
        hullLbl: this._t("HULL", "护甲")
      };
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (map[key]) el.textContent = map[key];
      });

      this.dom.breachBtnLabel.textContent = this._t("Breach [H]", "黑客入侵 [H]");

      // Update city chips
      const cityBtns = this.dom.cityStrip.querySelectorAll(".chip-btn");
      cityBtns.forEach((btn, idx) => {
        const c = CITIES[idx];
        const span = btn.querySelector(".chip-txt");
        if (span) {
          span.textContent = this.lang === "zh" ? c.zh : this.lang === "en" ? c.name : c.name + " " + c.zh;
        }
      });

      // Update mode chips
      const modeBtns = this.dom.modeStrip.querySelectorAll(".chip-btn");
      modeBtns.forEach((btn, idx) => {
        const m = MODES[idx];
        btn.textContent = this.lang === "zh" ? m.zh : this.lang === "en" ? m.name : m.name + " · " + m.zh;
      });

      this._syncButtons();
    }

    _syncButtons() {
      const cityBtns = this.dom.cityStrip.querySelectorAll(".chip-btn");
      cityBtns.forEach((b, i) => b.classList.toggle("active", i === this.cityIndex));

      const modeBtns = this.dom.modeStrip.querySelectorAll(".chip-btn");
      modeBtns.forEach((b, i) => b.classList.toggle("mode-active", i === this.modeIndex));

      this.dom.aiBtn.classList.toggle("active", this.autoAI);
      this.dom.aiLabel.textContent = this.autoAI
        ? this._t("AUTO AI [P]: ON", "AI巡航 [P]: 开")
        : this._t("AUTO AI [P]: OFF", "AI巡航 [P]: 关");

      this.dom.audioLabel.textContent = this.audio.enabled
        ? this._t("SFX: ON", "音效: 开")
        : this._t("SFX: OFF", "音效: 关");

      const cfg = CITIES[this.cityIndex];
      this.dom.brandDot.style.background = cfg.colors.primary;
      this.dom.brandDot.style.boxShadow = "0 0 10px " + cfg.colors.primary;
      this.dom.hudCityName.textContent = this.lang === "zh" ? cfg.zh : cfg.short;
      this.dom.hudModeShort.textContent = MODES[this.modeIndex].short;
    }

    _bindInputs() {
      const unlockOnce = () => {
        this.audio.unlock();
      };
      window.addEventListener("pointerdown", unlockOnce, { passive: true });
      window.addEventListener("touchstart", unlockOnce, { passive: true });

      window.addEventListener("keydown", (e) => {
        this.audio.unlock();
        const code = e.code;
        if (
          code === "ArrowUp" ||
          code === "ArrowDown" ||
          code === "ArrowLeft" ||
          code === "ArrowRight" ||
          code === "Space" ||
          code === "Tab"
        ) {
          e.preventDefault();
        }

        // Cyber Breach Hacking Minigame modal keyboard controls
        if (this.breach.open) {
          if (!e.repeat) {
            if (code === "Escape" || code === "KeyH") {
              e.preventDefault();
              this.closeBreachModal();
              return;
            }
            if (this.breach.active) {
              if (code >= "Digit1" && code <= "Digit4") {
                e.preventDefault();
                this._selectBreachCell(this.breach.currentRow, parseInt(code.charAt(5), 10) - 1);
                return;
              }
              if (code >= "Numpad1" && code <= "Numpad4") {
                e.preventDefault();
                this._selectBreachCell(this.breach.currentRow, parseInt(code.charAt(6), 10) - 1);
                return;
              }
              if (code === "ArrowLeft" || code === "KeyA") {
                e.preventDefault();
                this.breach.focusedCol = (this.breach.focusedCol + 3) % 4;
                this._highlightBreachFocus();
                return;
              }
              if (code === "ArrowRight" || code === "KeyD") {
                e.preventDefault();
                this.breach.focusedCol = (this.breach.focusedCol + 1) % 4;
                this._highlightBreachFocus();
                return;
              }
              if (code === "Enter" || code === "Space") {
                e.preventDefault();
                this._selectBreachCell(this.breach.currentRow, this.breach.focusedCol);
                return;
              }
            } else if (code === "Enter" || code === "Space") {
              e.preventDefault();
              this.startBreachRound();
              return;
            }
          }
          return;
        }

        // Quick-start on Enter / Space / W while welcome modal is up
        if (!this.started && (code === "Enter" || code === "Space" || code === "KeyW" || code === "ArrowUp")) {
          this.started = true;
          this.dom.startModal.classList.add("hidden");
          this.autoAI = (this.modeIndex === 3);
          this.restartRun();
          this.audio.playFlowRelease(2);
          return;
        }

        if (this.runOver && (code === "Enter" || code === "KeyR")) {
          this.dom.resultModal.classList.add("hidden");
          this.restartRun();
          return;
        }

        if (!e.repeat) {
          if (code === "KeyH") {
            e.preventDefault();
            this.toggleBreachModal();
            return;
          }
          if (code === "Tab") {
            this.switchCity((this.cityIndex + 1) % CITIES.length);
            return;
          }
          if (code === "KeyM") {
            this.setMode((this.modeIndex + 1) % MODES.length, false);
            return;
          }
          if (code === "KeyP") {
            this.toggleAutoAI();
            return;
          }
          if (code === "KeyQ") {
            this.triggerEmp();
            return;
          }
          if (code === "KeyR") {
            this.restartRun();
            return;
          }
          if (code >= "Digit1" && code <= "Digit6") {
            const idx = parseInt(code.charAt(5), 10) - 1;
            if (idx >= 0 && idx < CITIES.length) this.switchCity(idx);
            return;
          }
        }
        this.keys[code] = true;
      });

      window.addEventListener("keyup", (e) => {
        this.keys[e.code] = false;
      });

      window.addEventListener("blur", () => {
        this.keys = {};
        this.audio.silenceLoops();
      });

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          this.keys = {};
          this.audio.silenceLoops();
        }
      });

      window.addEventListener("resize", () => this._handleResize());
      window.addEventListener("orientationchange", () => {
        setTimeout(() => this._handleResize(), 120);
      });

      // Multi-touch Steering Pad (PointerEvent with pointerId lock)
      let steerPointerId = null;
      const updateSteerFromClientX = (clientX) => {
        const rect = this.dom.tSteerPad.getBoundingClientRect();
        const mid = rect.left + rect.width * 0.5;
        const half = Math.max(24, rect.width * 0.42);
        const norm = clamp((clientX - mid) / half, -1, 1);
        this.touch.steer = Math.abs(norm) < 0.08 ? 0 : norm;
        this.dom.tSteerKnob.style.transform = "translateX(" + Math.round(this.touch.steer * 52) + "px)";
        this.dom.tSteerPad.setAttribute("aria-valuenow", String(Math.round(this.touch.steer * 100)));
      };

      const resetSteer = () => {
        steerPointerId = null;
        this.touch.steer = 0;
        this.dom.tSteerKnob.style.transform = "translateX(0px)";
        this.dom.tSteerPad.setAttribute("aria-valuenow", "0");
      };

      this.dom.tSteerPad.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.audio.unlock();
        if (this.autoAI && this.started) this.autoAI = false;
        steerPointerId = e.pointerId;
        if (this.dom.tSteerPad.setPointerCapture) {
          try { this.dom.tSteerPad.setPointerCapture(e.pointerId); } catch (_err) {}
        }
        updateSteerFromClientX(e.clientX);
      });

      this.dom.tSteerPad.addEventListener("pointermove", (e) => {
        if (e.pointerId !== steerPointerId) return;
        e.preventDefault();
        updateSteerFromClientX(e.clientX);
      });

      this.dom.tSteerPad.addEventListener("pointerup", (e) => {
        if (e.pointerId === steerPointerId) resetSteer();
      });
      this.dom.tSteerPad.addEventListener("pointercancel", (e) => {
        if (e.pointerId === steerPointerId) resetSteer();
      });

      // Helper for holdable touch buttons
      const bindHoldButton = (el, propName) => {
        const activeIds = new Set();
        el.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          this.audio.unlock();
          if (this.autoAI && this.started) {
            this.autoAI = false;
            this._syncButtons();
          }
          activeIds.add(e.pointerId);
          this.touch[propName] = true;
          el.classList.add("pressed");
          if (el.setPointerCapture) {
            try { el.setPointerCapture(e.pointerId); } catch (_err) {}
          }
        });
        const release = (e) => {
          activeIds.delete(e.pointerId);
          if (activeIds.size === 0) {
            this.touch[propName] = false;
            el.classList.remove("pressed");
          }
        };
        el.addEventListener("pointerup", release);
        el.addEventListener("pointercancel", release);
      };

      bindHoldButton(this.dom.tGas, "gas");
      bindHoldButton(this.dom.tBrake, "brake");
      bindHoldButton(this.dom.tDrift, "drift");
      bindHoldButton(this.dom.tBoost, "boost");

      // Tap buttons in touch cluster
      this.dom.tEmp.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.audio.unlock();
        this.dom.tEmp.classList.add("pressed");
        this.triggerEmp();
        setTimeout(() => this.dom.tEmp.classList.remove("pressed"), 140);
      });

      this.dom.tCity.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.audio.unlock();
        this.switchCity((this.cityIndex + 1) % CITIES.length);
      });

      this.dom.tMode.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.audio.unlock();
        this.setMode((this.modeIndex + 1) % MODES.length, false);
      });
    }

    _handleResize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.viewW = window.innerWidth;
      this.viewH = window.innerHeight;
      this.canvas.width = Math.floor(this.viewW * this.dpr);
      this.canvas.height = Math.floor(this.viewH * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this._initWeather();
    }

    // =========================================================================
    // 6. WORLD LOADING, MODE MANAGEMENT & ENTITY SPAWNING
    // =========================================================================
    loadCity(index, silent) {
      this.cityIndex = ((index % CITIES.length) + CITIES.length) % CITIES.length;
      const cfg = CITIES[this.cityIndex];
      this.world = buildCityWorld(cfg);

      // Update CSS accent tokens dynamically per city
      document.documentElement.style.setProperty("--accent-primary", cfg.colors.primary);
      document.documentElement.style.setProperty("--accent-secondary", cfg.colors.secondary);

      this._resetPlayerPosition();
      this._spawnTraffic();
      this._spawnCashOrbs(18);
      this._spawnCheckpoint();
      this.repairCrates = [];
      this.skidmarks = [];
      this.particles = [];
      this.shockwaves = [];
      this._resetSplashPool();
      this._initWeather();
      this._refreshSyncedWeather();
      this._syncGhostCitizens();
      this._spawnPoliceForMode();
      this._syncButtons();

      if (!silent) {
        this.audio.playCityWarp();
        this.pushCallout(
          this._t("CITY WARP: " + cfg.name.toUpperCase(), "切换城市: " + cfg.zh),
          "cyan"
        );
      }
    }

    switchCity(index) {
      this.showcaseSwitchTimer = 24;
      this.loadCity(index, false);
    }

    setMode(index, silent) {
      this.modeIndex = ((index % MODES.length) + MODES.length) % MODES.length;
      const m = MODES[this.modeIndex];
      this.autoAI = (this.modeIndex === 3);
      this.restartRun();
      this._syncButtons();
      if (!silent) {
        this.pushCallout(
          this._t("MODE: " + m.name.toUpperCase(), "模式: " + m.zh),
          "pink"
        );
      }
    }

    toggleAutoAI() {
      this.autoAI = !this.autoAI;
      this._syncButtons();
      this.pushCallout(
        this.autoAI
          ? this._t("AUTO AI PILOT ENGAGED", "AI 自动驾驶已开启")
          : this._t("MANUAL CONTROL", "已切换手动驾驶"),
        this.autoAI ? "cyan" : "gold"
      );
    }

    restartRun() {
      this.runOver = false;
      this.dom.resultModal.classList.add("hidden");
      this.score = 0;
      this.cash = 0;
      this.cloudSync.lastSavedCash = 0;
      this.elapsed = 0;
      this.checkpointsCleared = 0;
      this.maxFlowReached = 1;
      this.nearMissCount = 0;
      this.stuntCount = 0;
      this.policeStunnedCount = 0;
      this.lastRank = "C";
      this.showcaseSwitchTimer = 24;
      this.skidmarks = [];
      this.particles = [];
      this.shockwaves = [];
      this.repairCrates = [];

      if (this.modeIndex === 0) {
        this.timer = 45;
        this.wantedStars = 1;
      } else if (this.modeIndex === 1) {
        this.timer = 120;
        this.wantedStars = 0;
      } else if (this.modeIndex === 2) {
        this.timer = 0;
        this.wantedStars = 5;
      } else {
        this.timer = 0;
        this.wantedStars = 2;
      }

      this._resetPlayerPosition();
      this._spawnTraffic();
      this._spawnCashOrbs(20);
      this._spawnCheckpoint();
      this._spawnPoliceForMode();
      if (this.modeIndex === 2) {
        this._spawnRepairCrate();
        this._spawnRepairCrate();
      }
      this._syncButtons();
    }

    _resetPlayerPosition() {
      const w = this.world;
      const startX = w.roadCentersX[Math.min(1, w.roadCentersX.length - 1)];
      const startY = w.roadCentersY[Math.floor(w.roadCentersY.length / 2)];
      this.player = {
        x: startX,
        y: startY,
        z: 0,
        vx: 140,
        vy: 0,
        vz: 0,
        angle: 0,
        angularVel: 0,
        speed: 140,
        width: 24,
        length: 44,
        hp: 100,
        maxHp: 100,
        nitro: 100,
        empCharge: 100,
        overdriveTimer: 0,
        flowLevel: 1,
        flowTimer: 0,
        flowMaxTimer: 7.0,
        driftActive: false,
        wasDrifting: false,
        driftCharge: 0,
        driftScore: 0,
        driftSlip: 0,
        airTime: 0,
        invulnTimer: 0,
        boosting: false
      };
      this.cam.x = startX;
      this.cam.y = startY;
      this.cam.zoom = 1;
      this.cam.shake = 0;
    }

    _randomRoadPoint(minDistFromPlayer) {
      const w = this.world;
      for (let tries = 0; tries < 30; tries++) {
        const onHoriz = Math.random() > 0.5;
        let x, y;
        if (onHoriz) {
          const rIdx = Math.floor(Math.random() * w.roadCentersY.length);
          x = w.roadW * 0.6 + Math.random() * (w.worldW - w.roadW * 1.2);
          y = w.roadCentersY[rIdx] + (Math.random() - 0.5) * (w.roadW * 0.35);
        } else {
          const cIdx = Math.floor(Math.random() * w.roadCentersX.length);
          x = w.roadCentersX[cIdx] + (Math.random() - 0.5) * (w.roadW * 0.35);
          y = w.roadW * 0.6 + Math.random() * (w.worldH - w.roadW * 1.2);
        }
        if (
          !minDistFromPlayer ||
          !this.player ||
          distSq(x, y, this.player.x, this.player.y) >= minDistFromPlayer * minDistFromPlayer
        ) {
          return { x, y };
        }
      }
      return { x: w.roadCentersX[1], y: w.roadCentersY[1] };
    }

    _spawnCheckpoint() {
      const pt = this._randomRoadPoint(620);
      // Snap checkpoint cleanly to nearest road intersection for clear readability
      const w = this.world;
      let bestX = w.roadCentersX[0];
      let bestY = w.roadCentersY[0];
      let bestDx = 1e9;
      let bestDy = 1e9;
      for (let i = 0; i < w.roadCentersX.length; i++) {
        const d = Math.abs(pt.x - w.roadCentersX[i]);
        if (d < bestDx) { bestDx = d; bestX = w.roadCentersX[i]; }
      }
      for (let j = 0; j < w.roadCentersY.length; j++) {
        const d = Math.abs(pt.y - w.roadCentersY[j]);
        if (d < bestDy) { bestDy = d; bestY = w.roadCentersY[j]; }
      }
      if (this.player && distSq(bestX, bestY, this.player.x, this.player.y) < 420 * 420) {
        bestX = w.roadCentersX[(w.roadCentersX.indexOf(bestX) + 2) % w.roadCentersX.length];
        bestY = w.roadCentersY[(w.roadCentersY.indexOf(bestY) + 2) % w.roadCentersY.length];
      }
      this.checkpoint = { x: bestX, y: bestY, radius: 56, pulse: 0 };
    }

    _spawnCashOrbs(count) {
      this.cashOrbs = [];
      for (let i = 0; i < count; i++) {
        const pt = this._randomRoadPoint(220);
        this.cashOrbs.push({
          x: pt.x,
          y: pt.y,
          val: 100 + Math.floor(Math.random() * 3) * 50,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    _spawnRepairCrate() {
      const pt = this._randomRoadPoint(450);
      this.repairCrates.push({ x: pt.x, y: pt.y, phase: Math.random() * Math.PI * 2 });
    }

    _spawnTraffic() {
      this.traffic = [];
      const w = this.world;
      const bodyPalette = ["#334155", "#1e293b", "#475569", "#3b2d54", "#1b3a4b", "#5c4033", "#e2b93b"];
      const neonTrim = [w.cfg.colors.primary, w.cfg.colors.secondary, "#ffd166", "#38bdf8", "#a855f7"];

      for (let i = 0; i < w.cfg.trafficCount; i++) {
        const horizontal = i % 2 === 0;
        const dirSign = Math.random() > 0.5 ? 1 : -1;
        const laneShift = w.roadW * 0.22;
        let x, y, angle;
        if (horizontal) {
          const rIdx = Math.floor(Math.random() * w.roadCentersY.length);
          x = 120 + Math.random() * (w.worldW - 240);
          y = w.roadCentersY[rIdx] + dirSign * laneShift;
          angle = dirSign > 0 ? 0 : Math.PI;
        } else {
          const cIdx = Math.floor(Math.random() * w.roadCentersX.length);
          x = w.roadCentersX[cIdx] - dirSign * laneShift;
          y = 120 + Math.random() * (w.worldH - 240);
          angle = dirSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        }
        if (this.player && distSq(x, y, this.player.x, this.player.y) < 280 * 280) {
          x = (x + 560) % (w.worldW - 200) + 100;
        }
        const isVan = Math.random() < 0.22;
        this.traffic.push({
          x,
          y,
          angle,
          speed: isVan ? 115 + Math.random() * 45 : 145 + Math.random() * 85,
          vx: Math.cos(angle) * 140,
          vy: Math.sin(angle) * 140,
          length: isVan ? 50 : 40,
          width: isVan ? 24 : 20,
          color: bodyPalette[i % bodyPalette.length],
          trim: neonTrim[i % neonTrim.length],
          turnCooldown: 0,
          nearMissCooldown: 0,
          shoveVx: 0,
          shoveVy: 0
        });
      }
    }

    _spawnPoliceForMode() {
      this.police = [];
      let desired = 0;
      if (this.modeIndex === 0) desired = Math.min(5, 1 + this.wantedStars);
      else if (this.modeIndex === 1) desired = 1;
      else if (this.modeIndex === 2) desired = 7;
      else desired = 3;

      for (let i = 0; i < desired; i++) {
        this._spawnOnePolice(i % 3 === 2 && this.modeIndex === 2);
      }
    }

    _spawnOnePolice(heavy) {
      const pt = this._randomRoadPoint(560);
      this.police.push({
        x: pt.x,
        y: pt.y,
        vx: 0,
        vy: 0,
        angle: Math.random() * Math.PI * 2,
        speed: 0,
        maxSpeed: heavy ? 430 : 485,
        length: heavy ? 52 : 44,
        width: heavy ? 26 : 22,
        heavy: !!heavy,
        stunTimer: 0,
        sirenPhase: Math.random() * Math.PI * 2,
        nearMissCooldown: 0,
        ramCooldown: 0
      });
    }

    _allocateWeatherPool(count) {
      const pool = new Array(count);
      for (let i = 0; i < count; i++) {
        pool[i] = {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          speed: 0.7 + (i % 7) * 0.12,
          len: 12 + (i % 9) * 2.4,
          phase: (i * 0.618) % (Math.PI * 2),
          size: 1.6 + (i % 5) * 0.6,
          colorIdx: i % 5,
          active: true
        };
      }
      return pool;
    }

    _allocateSplashPool(count) {
      const pool = new Array(count);
      for (let i = 0; i < count; i++) {
        pool[i] = { x: 0, y: 0, r: 0, alpha: 0, active: false };
      }
      return pool;
    }

    _resetSplashPool() {
      for (let i = 0; i < this.splashPool.length; i++) {
        this.splashPool[i].active = false;
        this.splashPool[i].alpha = 0;
      }
    }

    _spawnPooledSplash(x, y) {
      for (let i = 0; i < this.splashPool.length; i++) {
        const sr = this.splashPool[i];
        if (!sr.active) {
          sr.x = x;
          sr.y = y;
          sr.r = 2;
          sr.alpha = 0.48;
          sr.active = true;
          return;
        }
      }
    }

    _initWeather() {
      // Zero-allocation in-place reset of pre-allocated weather particle pool
      const activeLimit = this.viewW < 640 ? 90 : WEATHER_POOL_SIZE;
      const vw = Math.max(320, this.viewW);
      const vh = Math.max(240, this.viewH);
      for (let i = 0; i < this.weatherPool.length; i++) {
        const wp = this.weatherPool[i];
        wp.active = i < activeLimit;
        wp.x = Math.random() * (vw + 120);
        wp.y = Math.random() * vh;
        wp.speed = 0.65 + Math.random() * 0.9;
        wp.len = 11 + Math.random() * 20;
        wp.phase = Math.random() * Math.PI * 2;
        wp.size = 1.6 + Math.random() * 3.0;
        wp.colorIdx = i % FESTIVAL_PALETTE.length;
      }
    }

    // =========================================================================
    // 6B. 12x WORLD SIM SYNC, ONLINE GHOST CITIZENS, CLOUD SAVE & CYBER BREACH
    // =========================================================================
    _loadLocalCitizen() {
      const fallback = {
        username: "Runner",
        age: 22,
        xp: 0,
        breachesWon: 0,
        lifetimeCash: 0
      };
      try {
        const raw = window.localStorage.getItem(LOCAL_CITIZEN_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            fallback.username = String(parsed.username || fallback.username).slice(0, 24);
            fallback.age = clamp(Number(parsed.age) || 22, 1, 500);
            fallback.xp = Math.max(0, Math.floor(Number(parsed.xp) || 0));
            fallback.breachesWon = Math.max(0, Math.floor(Number(parsed.breachesWon) || 0));
            fallback.lifetimeCash = Math.max(0, Math.floor(Number(parsed.lifetimeCash) || 0));
          }
        }
        // Also hydrate username/age from existing MMO session if logged in
        const sessRaw = window.localStorage.getItem("neon_v5_mmo_session_v1");
        if (sessRaw) {
          const sess = JSON.parse(sessRaw);
          if (sess && sess.player && typeof sess.player === "object") {
            if (sess.player.username) fallback.username = String(sess.player.username).slice(0, 24);
            if (isFinite(Number(sess.player.age))) {
              fallback.age = clamp(Number(sess.player.age), 1, 500);
            }
          }
        }
      } catch (_err) {
        // Ignore storage errors in restricted environments
      }
      return fallback;
    }

    _saveLocalCitizen() {
      try {
        window.localStorage.setItem(LOCAL_CITIZEN_KEY, JSON.stringify(this.citizen));
      } catch (_err) {
        // Ignore storage quota errors
      }
    }

    _getSavedAuthToken() {
      try {
        const sessRaw = window.localStorage.getItem("neon_v5_mmo_session_v1");
        if (sessRaw) {
          const sess = JSON.parse(sessRaw);
          if (sess && typeof sess.token === "string" && sess.token.trim()) {
            return sess.token.trim();
          }
        }
        const handoffRaw = window.localStorage.getItem("neon_v5_mmo_handoff");
        if (handoffRaw) {
          const h = JSON.parse(handoffRaw);
          if (h && typeof h.token === "string" && h.token.trim()) {
            return h.token.trim();
          }
        }
        const directKeys = ["neon_v5_token", "neon_v5_auth_token", "v5_auth_token", "auth_token", "token"];
        for (let i = 0; i < directKeys.length; i++) {
          const val = window.localStorage.getItem(directKeys[i]);
          if (val && val.trim()) return val.trim();
        }
      } catch (_err) {
        return "";
      }
      return "";
    }

    _refreshSyncedWeather() {
      const cfg = this.world ? this.world.cfg : CITIES[this.cityIndex];
      const slot = Math.floor((this.worldSim.clock.worldDay * 6 + this.worldSim.clock.hourInt) / 4);
      this.worldSim.weather = normalizeSyncWeather(
        this.worldSim.serverWeather,
        this.worldSim.activeEvent,
        cfg,
        slot
      );
    }

    _applyWorldSimPayload(data) {
      if (!data || typeof data !== "object") return;
      const clk = (data.clock && typeof data.clock === "object") ? data.clock : data;
      const nowClient = Date.now() / 1000;

      if (isFinite(Number(clk.world_epoch_unix))) {
        this.worldSim.epochUnix = Number(clk.world_epoch_unix);
      }
      if (isFinite(Number(clk.now_unix))) {
        this.worldSim.timeOffsetS = Number(clk.now_unix) - nowClient;
      }
      if (isFinite(Number(clk.time_scale || data.time_scale))) {
        const sc = Number(clk.time_scale || data.time_scale);
        if (sc > 0) this.worldSim.timeScale = sc;
      }

      const computed = computeLocalWorldClock(
        nowClient + this.worldSim.timeOffsetS,
        this.worldSim.epochUnix,
        this.worldSim.timeScale
      );

      // Respect explicit server fields when supplied
      if (isFinite(Number(clk.world_year || data.world_year))) {
        computed.worldYear = Math.floor(Number(clk.world_year || data.world_year));
      }
      if (isFinite(Number(clk.day_of_year || clk.world_day || data.world_day))) {
        computed.dayOfYear = Math.max(1, Math.floor(Number(clk.day_of_year || clk.world_day || data.world_day)));
      }
      if (typeof (clk.season || data.season) === "string" && (clk.season || data.season).trim()) {
        computed.season = String(clk.season || data.season).trim();
      }
      const srvHour = clk.hour !== undefined ? clk.hour : (clk.hour_24 !== undefined ? clk.hour_24 : data.world_hour);
      if (isFinite(Number(srvHour))) {
        computed.hour = ((Number(srvHour) % 24) + 24) % 24;
        computed.hourInt = Math.floor(computed.hour);
        computed.minute = isFinite(Number(clk.minute))
          ? Math.floor(Number(clk.minute)) % 60
          : Math.floor((computed.hour - computed.hourInt) * 60);
        computed.timeStr = String(computed.hourInt).padStart(2, "0") + ":" + String(computed.minute).padStart(2, "0");
        computed.nightFactor = computeNightFactor(computed.hour);
        computed.daylightFactor = clamp(1 - computed.nightFactor, 0, 1);
      }
      if (clk.phase || data.phase || clk.time_of_day_phase) {
        computed.phase = normalizeDayPhase(clk.phase || data.phase || clk.time_of_day_phase, computed.hour);
      }
      computed.formattedClock =
        "Y" + computed.worldYear + " · " + computed.season + " · Day " + computed.dayOfYear +
        " · " + computed.timeStr + " (" + Math.round(this.worldSim.timeScale) + "×)";

      this.worldSim.clock = computed;
      this.worldSim.serverAnchor = {
        receivedUnix: nowClient,
        worldYear: computed.worldYear,
        season: computed.season,
        seasonZh: computed.seasonZh,
        dayOfYear: computed.dayOfYear,
        worldDay: computed.worldDay,
        hour: computed.hour,
        timeScale: this.worldSim.timeScale
      };
      this.worldSim.online = true;

      const cityId = CITIES[this.cityIndex] ? CITIES[this.cityIndex].id : "downtown";
      let srvWeather = data.weather || data.world_weather || "";
      if (data.city_weather && typeof data.city_weather === "object") {
        srvWeather = data.city_weather[cityId] || srvWeather;
      }
      this.worldSim.serverWeather = String(srvWeather || "");
      this.worldSim.activeEvent = String(data.active_event || data.event || "none");
      this._refreshSyncedWeather();

      const rawPlayers = data.players || data.citizens || data.nearby_players;
      if (Array.isArray(rawPlayers)) {
        this.remotePlayersCache = rawPlayers;
        this.worldSim.onlineCount = rawPlayers.length;
        this._syncGhostCitizens();
      } else if (isFinite(Number(data.online_players))) {
        this.worldSim.onlineCount = Math.max(0, Math.floor(Number(data.online_players)));
      }
    }

    _fetchJsonQuiet(url, options) {
      if (typeof window.fetch !== "function") {
        return Promise.resolve(null);
      }
      let controller = null;
      let timerId = null;
      const reqOpts = Object.assign({ cache: "no-store" }, options || {});
      if (typeof window.AbortController === "function") {
        controller = new AbortController();
        reqOpts.signal = controller.signal;
        timerId = setTimeout(() => {
          try { controller.abort(); } catch (_err) {}
        }, 4000);
      }
      return window.fetch(url, reqOpts)
        .then((res) => {
          if (timerId) clearTimeout(timerId);
          if (!res || !res.ok) return null;
          return res.json().catch(() => null);
        })
        .catch(() => {
          if (timerId) clearTimeout(timerId);
          return null;
        });
    }

    _pollWorldSimulation() {
      if (this.worldSim.pollInFlight) return;
      if (window.location && window.location.protocol === "file:") {
        this.worldSim.online = false;
        return;
      }
      this.worldSim.pollInFlight = true;

      // Primary: /api/world/sim -> fallback /api/world/state -> fallback /api/world/status
      this._fetchJsonQuiet("/api/world/sim")
        .then((simData) => {
          if (simData && typeof simData === "object") {
            this._applyWorldSimPayload(simData);
            if (!Array.isArray(simData.players) && !Array.isArray(simData.citizens)) {
              return this._fetchJsonQuiet("/api/world/state").then((stateData) => {
                if (stateData && typeof stateData === "object") {
                  this._applyWorldSimPayload(stateData);
                }
              });
            }
            return null;
          }
          return this._fetchJsonQuiet("/api/world/state").then((stateData) => {
            if (stateData && typeof stateData === "object") {
              this._applyWorldSimPayload(stateData);
              return null;
            }
            return this._fetchJsonQuiet("/api/world/status").then((statusData) => {
              if (statusData && typeof statusData === "object") {
                this._applyWorldSimPayload(statusData);
                return this._fetchJsonQuiet("/api/world/players").then((plData) => {
                  if (plData && Array.isArray(plData.players)) {
                    this.remotePlayersCache = plData.players;
                    this.worldSim.onlineCount = plData.players.length;
                    this._syncGhostCitizens();
                  }
                });
              }
              this.worldSim.online = false;
              return null;
            });
          });
        })
        .finally(() => {
          this.worldSim.pollInFlight = false;
        });
    }

    _updateWorldClockAndSync(dt) {
      // Advance continuous 12x clock smoothly (honoring server anchor when online, else local 12x fallback)
      const nowClient = Date.now() / 1000;
      if (this.worldSim.online && this.worldSim.serverAnchor) {
        const anc = this.worldSim.serverAnchor;
        const deltaReal = Math.max(0, nowClient - anc.receivedUnix);
        const totalHours = anc.hour + (deltaReal * anc.timeScale) / 3600;
        const extraDays = Math.floor(totalHours / 24);
        const hourFloat = ((totalHours % 24) + 24) % 24;
        const hourInt = Math.floor(hourFloat);
        const minute = Math.floor((hourFloat - hourInt) * 60);
        const dayOfYear = ((anc.dayOfYear - 1 + extraDays) % DAYS_PER_WORLD_YEAR) + 1;
        const yearBump = Math.floor((anc.dayOfYear - 1 + extraDays) / DAYS_PER_WORLD_YEAR);
        const worldYear = anc.worldYear + yearBump;
        const timeStr = String(hourInt).padStart(2, "0") + ":" + String(minute).padStart(2, "0");
        const phase = normalizeDayPhase("", hourFloat);
        const nightFactor = computeNightFactor(hourFloat);
        const clk = this.worldSim.clock;
        clk.worldYear = worldYear;
        clk.dayOfYear = dayOfYear;
        clk.worldDay = anc.worldDay + extraDays;
        clk.season = anc.season;
        clk.seasonZh = anc.seasonZh;
        clk.hour = hourFloat;
        clk.hourInt = hourInt;
        clk.minute = minute;
        clk.timeStr = timeStr;
        clk.timeScale = Math.round(anc.timeScale);
        clk.phase = phase;
        clk.nightFactor = nightFactor;
        clk.daylightFactor = clamp(1 - nightFactor, 0, 1);
        clk.formattedClock =
          "Y" + worldYear + " · " + anc.season + " · Day " + dayOfYear + " · " + timeStr + " (" + clk.timeScale + "×)";
      } else {
        const nowUnix = nowClient + this.worldSim.timeOffsetS;
        this.worldSim.clock = computeLocalWorldClock(nowUnix, this.worldSim.epochUnix, this.worldSim.timeScale);
      }
      this._refreshSyncedWeather();

      this.worldSim.pollTimer += dt;
      if (this.worldSim.pollTimer >= WORLD_POLL_INTERVAL_S) {
        this.worldSim.pollTimer = 0;
        this._pollWorldSimulation();
      }

      // 30-second Cloud Auto-Save when logged in (reuses token from localStorage)
      this.cloudSync.timer += dt;
      if (this.cloudSync.timer >= CLOUD_SAVE_INTERVAL_S) {
        this.cloudSync.timer = 0;
        this.syncCloudSave(false);
      }

      // Lightning sheet decay during harbor_storm
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.8);
      } else if (this.worldSim.weather === "harbor_storm" && Math.random() < dt * 0.14) {
        this.lightningFlash = 0.55;
      }
    }

    syncCloudSave(force) {
      this._saveLocalCitizen();
      const token = this._getSavedAuthToken();
      if (!token) {
        this.cloudSync.status = "local";
        return Promise.resolve(false);
      }
      if (this.cloudSync.inFlight && !force) return Promise.resolve(false);
      if (window.location && window.location.protocol === "file:") {
        this.cloudSync.status = "local";
        return Promise.resolve(false);
      }

      this.cloudSync.inFlight = true;
      this.cloudSync.status = "saving";

      const p = this.player || { x: 0, y: 0, hp: 100 };
      const city = CITIES[this.cityIndex] || CITIES[0];
      const cashNow = Math.floor(this.cash);
      const cashDelta = clamp(cashNow - this.cloudSync.lastSavedCash, -50000, 50000);
      const bodyObj = {
        city_id: city.id,
        x: Math.round(p.x * 10) / 10,
        y: Math.round(p.y * 10) / 10,
        z: Math.round(p.y * 10) / 10,
        cash: cashNow,
        cash_delta: cashDelta,
        score: Math.floor(this.score),
        xp: this.citizen.xp,
        age: Math.round(this.citizen.age * 100) / 100,
        health: Math.round(clamp(p.hp, 0, 100)),
        mode_id: MODES[this.modeIndex].id,
        breaches_won: this.citizen.breachesWon
      };

      const reqInit = {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify(bodyObj)
      };

      return this._fetchJsonQuiet("/api/player/save", reqInit)
        .then((res) => {
          if (res && res.ok !== false) return res;
          // Seamless fallback to /api/player/sync if /api/player/save is not mounted
          return this._fetchJsonQuiet("/api/player/sync", reqInit);
        })
        .then((res) => {
          if (res && res.ok !== false) {
            this.cloudSync.lastSavedCash = cashNow;
            this.cloudSync.status = "synced";
            this.cloudSync.lastSaveAt = Date.now();
            const pl = res.player || res;
            if (pl && isFinite(Number(pl.age))) {
              this.citizen.age = clamp(Number(pl.age), 1, 500);
            }
            if (pl && typeof pl.username === "string" && pl.username.trim()) {
              this.citizen.username = pl.username.trim().slice(0, 24);
            }
            this._saveLocalCitizen();
            return true;
          }
          this.cloudSync.status = "local";
          return false;
        })
        .finally(() => {
          this.cloudSync.inFlight = false;
        });
    }

    _spawnOfflineGhosts() {
      const w = this.world;
      if (!w) return;
      const rng = createRng(w.cfg.seed * 17 + 99);
      const count = 6;
      const list = [];
      const myName = String(this.citizen.username || "").toLowerCase();

      for (let i = 0; i < count; i++) {
        const entry = OFFLINE_GHOST_ROSTER[(this.cityIndex * 2 + i) % OFFLINE_GHOST_ROSTER.length];
        if (entry.username.toLowerCase() === myName) continue;
        const horizontal = i % 2 === 0;
        const dirSign = rng() > 0.5 ? 1 : -1;
        const laneShift = w.roadW * 0.2;
        let x, y, angle;
        if (horizontal) {
          const rIdx = Math.floor(rng() * w.roadCentersY.length);
          x = 120 + rng() * (w.worldW - 240);
          y = w.roadCentersY[rIdx] + dirSign * laneShift;
          angle = dirSign > 0 ? 0 : Math.PI;
        } else {
          const cIdx = Math.floor(rng() * w.roadCentersX.length);
          x = w.roadCentersX[cIdx] - dirSign * laneShift;
          y = 120 + rng() * (w.worldH - 240);
          angle = dirSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        }
        list.push({
          id: "offline_" + w.cfg.id + "_" + i,
          username: entry.username,
          age: clamp(entry.age, 1, 500),
          x,
          y,
          targetX: x,
          targetY: y,
          angle,
          speed: 175 + rng() * 90,
          isRemote: false,
          pulsePhase: rng() * Math.PI * 2,
          turnCooldown: 0.8 + rng() * 1.6
        });
      }
      this.ghostCitizens = list;
    }

    _syncGhostCitizens() {
      const w = this.world;
      if (!w) return;
      const cityId = w.cfg.id;
      const myName = String(this.citizen.username || "").toLowerCase();
      const matched = [];

      if (Array.isArray(this.remotePlayersCache) && this.remotePlayersCache.length > 0) {
        for (let i = 0; i < this.remotePlayersCache.length; i++) {
          const rp = this.remotePlayersCache[i];
          if (!rp || typeof rp !== "object") continue;
          const uname = String(rp.username || rp.name || ("Citizen_" + (i + 1))).slice(0, 20);
          if (uname.toLowerCase() === myName) continue;
          const rpCity = normalizeServerCityId(rp.city_id || rp.city || cityId);
          if (rpCity && rpCity !== cityId) continue;

          // Map server coordinates cleanly into playable city road bounds
          const rawX = Number(rp.x);
          const rawY = Number(rp.y !== undefined ? rp.y : rp.z);
          const mappedX = isFinite(rawX)
            ? clamp(((rawX % w.worldW) + w.worldW) % w.worldW, 64, w.worldW - 64)
            : w.roadCentersX[i % w.roadCentersX.length];
          const mappedY = isFinite(rawY)
            ? clamp(((rawY % w.worldH) + w.worldH) % w.worldH, 64, w.worldH - 64)
            : w.roadCentersY[i % w.roadCentersY.length];

          // Reuse existing ghost object to keep smooth interpolation
          let existing = null;
          for (let j = 0; j < this.ghostCitizens.length; j++) {
            if (this.ghostCitizens[j].username === uname && this.ghostCitizens[j].isRemote) {
              existing = this.ghostCitizens[j];
              break;
            }
          }
          if (existing) {
            existing.targetX = mappedX;
            existing.targetY = mappedY;
            existing.age = clamp(Math.floor(Number(rp.age) || existing.age), 1, 500);
            matched.push(existing);
          } else {
            matched.push({
              id: "remote_" + uname,
              username: uname,
              age: clamp(Math.floor(Number(rp.age) || 24), 1, 500),
              x: mappedX,
              y: mappedY,
              targetX: mappedX,
              targetY: mappedY,
              angle: Number(rp.angle) || 0,
              speed: 190,
              isRemote: true,
              pulsePhase: i * 0.9,
              turnCooldown: 0
            });
          }
          if (matched.length >= 16) break;
        }
      }

      if (matched.length > 0) {
        this.ghostCitizens = matched;
      } else if (this.ghostCitizens.length === 0 || this.ghostCitizens[0].isRemote) {
        this._spawnOfflineGhosts();
      }
    }

    _updateGhostCitizens(dt) {
      const w = this.world;
      if (!w) return;
      for (let i = 0; i < this.ghostCitizens.length; i++) {
        const g = this.ghostCitizens[i];
        g.pulsePhase += dt * 3.4;

        if (g.isRemote) {
          const dx = g.targetX - g.x;
          const dy = g.targetY - g.y;
          const d = Math.hypot(dx, dy);
          if (d > 4) {
            const desiredA = Math.atan2(dy, dx);
            g.angle = wrapAngle(g.angle + clamp(wrapAngle(desiredA - g.angle), -5 * dt, 5 * dt));
            const step = 1 - Math.exp(-3.5 * dt);
            g.x += dx * step;
            g.y += dy * step;
          } else {
            // Gentle ambient cruise between polls so online ghosts feel alive
            g.x = clamp(g.x + Math.cos(g.angle) * 42 * dt, 48, w.worldW - 48);
            g.y = clamp(g.y + Math.sin(g.angle) * 42 * dt, 48, w.worldH - 48);
          }
          continue;
        }

        // Deterministic offline ambient ghost citizen cruising on the 6-city road grid
        g.turnCooldown = Math.max(0, g.turnCooldown - dt);
        g.x += Math.cos(g.angle) * g.speed * dt;
        g.y += Math.sin(g.angle) * g.speed * dt;

        if (g.x < 48 || g.x > w.worldW - 48 || g.y < 48 || g.y > w.worldH - 48) {
          g.angle = wrapAngle(g.angle + Math.PI);
          g.x = clamp(g.x, 56, w.worldW - 56);
          g.y = clamp(g.y, 56, w.worldH - 56);
          g.turnCooldown = 1.2;
        } else if (g.turnCooldown <= 0) {
          let nearX = false;
          let nearY = false;
          for (let c = 0; c < w.roadCentersX.length; c++) {
            if (Math.abs(g.x - w.roadCentersX[c]) < 18) { nearX = true; break; }
          }
          if (nearX) {
            for (let r = 0; r < w.roadCentersY.length; r++) {
              if (Math.abs(g.y - w.roadCentersY[r]) < 18) { nearY = true; break; }
            }
          }
          if (nearX && nearY && Math.sin(g.pulsePhase + i) > 0.25) {
            g.angle = wrapAngle(g.angle + (i % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5));
            g.turnCooldown = 2.2;
          }
        }

        if (this._pointInBuilding(g.x, g.y, 12)) {
          const pt = this._randomRoadPoint(300);
          g.x = pt.x;
          g.y = pt.y;
        }
      }
    }

    // --- Playable 3-Row Cyber-Grid Code Breach Minigame (H Key / HUD Button) ---
    toggleBreachModal() {
      if (this.breach.open) {
        this.closeBreachModal();
      } else {
        this.openBreachModal();
      }
    }

    openBreachModal() {
      if (!this.started) {
        this.started = true;
        this.dom.startModal.classList.add("hidden");
      }
      this.breach.open = true;
      this.paused = true;
      this.keys = {};
      this.audio.silenceLoops();
      this.dom.breachModal.classList.remove("hidden");
      this.startBreachRound();
    }

    closeBreachModal() {
      this.breach.open = false;
      this.breach.active = false;
      this.paused = false;
      this.dom.breachModal.classList.add("hidden");
      this.lastFrameTime = performance.now();
    }

    startBreachRound() {
      const b = this.breach;
      b.rows = [];
      b.targets = [];
      b.currentRow = 0;
      b.focusedCol = 0;
      b.maxTime = 18.0;
      b.timeLeft = b.maxTime;
      b.active = true;
      b.won = false;
      b.failed = false;

      // Build 3 unique rows of 4 hex codes each, picking 1 target hex per row
      for (let r = 0; r < 3; r++) {
        const shuffled = BREACH_HEX_POOL.slice();
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = shuffled[i];
          shuffled[i] = shuffled[j];
          shuffled[j] = tmp;
        }
        const rowCodes = shuffled.slice(0, 4);
        const targetCol = Math.floor(Math.random() * 4);
        b.rows.push(rowCodes);
        b.targets.push(rowCodes[targetCol]);
      }

      const previewCash = 850 + b.streak * 250;
      this.dom.breachStreak.textContent = "STREAK x" + b.streak;
      this.dom.breachRewardPreview.textContent = "+$" + previewCash.toLocaleString();
      this.dom.breachStatusMsg.className = "breach-status";
      this.dom.breachStatusMsg.textContent = this._t(
        "ROW 1 READY — Tap or press [1-4] to match " + b.targets[0],
        "第1行就绪 — 点击或按 [1-4] 匹配密钥 " + b.targets[0]
      );

      this._renderBreachGrid();
      this._updateBreachSlotsUI();
      this._updateBreachTimerUI();
    }

    _renderBreachGrid() {
      const b = this.breach;
      clearNode(this.dom.breachGrid);
      b.cellButtons = [];

      for (let r = 0; r < 3; r++) {
        const rowEl = document.createElement("div");
        rowEl.className = "breach-row" + (r === b.currentRow ? " active-row" : "");

        const lbl = document.createElement("span");
        lbl.className = "breach-row-lbl";
        lbl.textContent = "ROW " + (r + 1);
        rowEl.appendChild(lbl);

        const rowBtns = [];
        for (let c = 0; c < 4; c++) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "breach-cell";
          btn.disabled = r !== b.currentRow || !b.active;
          const codeSpan = document.createElement("span");
          codeSpan.textContent = b.rows[r][c];
          const keyHint = document.createElement("span");
          keyHint.className = "bc-key";
          keyHint.textContent = "[" + (c + 1) + "]";
          btn.appendChild(codeSpan);
          btn.appendChild(keyHint);

          ((rowIdx, colIdx) => {
            btn.addEventListener("click", () => {
              this.audio.unlock();
              this._selectBreachCell(rowIdx, colIdx);
            });
          })(r, c);

          rowEl.appendChild(btn);
          rowBtns.push(btn);
        }
        b.cellButtons.push({ rowEl, btns: rowBtns });
        this.dom.breachGrid.appendChild(rowEl);
      }
      this._highlightBreachFocus();
    }

    _highlightBreachFocus() {
      const b = this.breach;
      for (let r = 0; r < b.cellButtons.length; r++) {
        const group = b.cellButtons[r];
        group.rowEl.classList.toggle("active-row", b.active && r === b.currentRow);
        group.rowEl.classList.toggle("cleared-row", r < b.currentRow);
        for (let c = 0; c < group.btns.length; c++) {
          const btn = group.btns[c];
          btn.disabled = !b.active || r !== b.currentRow;
          btn.classList.toggle("focused", b.active && r === b.currentRow && c === b.focusedCol);
        }
      }
    }

    _updateBreachSlotsUI() {
      const b = this.breach;
      const slots = [this.dom.breachSlot0, this.dom.breachSlot1, this.dom.breachSlot2];
      for (let i = 0; i < 3; i++) {
        const sl = slots[i];
        sl.textContent = b.targets[i] || "--";
        sl.classList.toggle("done", i < b.currentRow || b.won);
        sl.classList.toggle("active", b.active && i === b.currentRow);
      }
    }

    _updateBreachTimerUI() {
      const b = this.breach;
      const pct = Math.round(clamp((b.timeLeft / b.maxTime) * 100, 0, 100));
      this.dom.breachTimerTxt.textContent = Math.max(0, b.timeLeft).toFixed(1) + "s";
      this.dom.breachTimerBar.style.width = pct + "%";
    }

    _selectBreachCell(rowIdx, colIdx) {
      const b = this.breach;
      if (!b.active || rowIdx !== b.currentRow) return;
      if (colIdx < 0 || colIdx > 3) return;
      b.focusedCol = colIdx;

      const chosen = b.rows[rowIdx][colIdx];
      const expected = b.targets[rowIdx];
      const btn = b.cellButtons[rowIdx] && b.cellButtons[rowIdx].btns[colIdx];

      if (chosen === expected) {
        if (btn) btn.classList.add("hit");
        b.currentRow++;
        b.focusedCol = 0;

        if (b.currentRow >= 3) {
          // BREACH COMPLETE! Award virtual cash + XP + Score + Citizen Age progression
          b.active = false;
          b.won = true;
          b.streak++;
          const speedBonus = Math.round(b.timeLeft * 45);
          const cashAward = 850 + (b.streak - 1) * 250 + speedBonus;
          const xpAward = 140 + b.streak * 35;
          const scoreAward = 1600 + speedBonus * 3;
          const ageGain = 0.25;

          this.cash += cashAward;
          this.score += scoreAward;
          this.citizen.xp += xpAward;
          this.citizen.breachesWon += 1;
          this.citizen.lifetimeCash += cashAward;
          this.citizen.age = clamp(Math.round((this.citizen.age + ageGain) * 100) / 100, 1, 500);
          this._saveLocalCitizen();

          if (this.player) {
            this.player.empCharge = Math.min(100, this.player.empCharge + 25);
            this.player.nitro = Math.min(100, this.player.nitro + 35);
          }

          this.audio.playBreachSuccess();
          this.dom.breachStreak.textContent = "STREAK x" + b.streak;
          this.dom.breachStatusMsg.className = "breach-status ok";
          this.dom.breachStatusMsg.textContent = this._t(
            "BREACH SUCCESS! +$" + cashAward + " · +" + xpAward + " XP · +" + scoreAward + " SCORE",
            "入侵成功! +$" + cashAward + " · +" + xpAward + " 经验 · +" + scoreAward + " 分"
          );
          this.pushCallout(
            this._t("CYBER HEIST +$" + cashAward + " +" + xpAward + "XP", "黑客劫案 +$" + cashAward + " +" + xpAward + "经验"),
            "gold"
          );
          this.syncCloudSave(true);
        } else {
          this.audio.playBreachHit(rowIdx);
          this.dom.breachStatusMsg.className = "breach-status ok";
          this.dom.breachStatusMsg.textContent = this._t(
            "ROW " + (rowIdx + 1) + " LOCKED! Match " + b.targets[b.currentRow] + " in ROW " + (b.currentRow + 1),
            "第" + (rowIdx + 1) + "行破解! 请在第" + (b.currentRow + 1) + "行匹配 " + b.targets[b.currentRow]
          );
        }
        this._updateBreachSlotsUI();
        this._highlightBreachFocus();
      } else {
        // Wrong cell: glitch penalty
        b.timeLeft = Math.max(0, b.timeLeft - 2.5);
        this.audio.playBreachMiss();
        if (btn) {
          btn.classList.add("miss");
          setTimeout(() => btn.classList.remove("miss"), 320);
        }
        this.dom.breachStatusMsg.className = "breach-status err";
        this.dom.breachStatusMsg.textContent = this._t(
          "ICE MISMATCH (" + chosen + ")! -2.5s · Target: " + expected,
          "密钥错误 (" + chosen + ")! -2.5秒 · 目标: " + expected
        );
        this._updateBreachTimerUI();
      }
    }

    _updateBreachTimer(dt) {
      const b = this.breach;
      if (!b.open || !b.active) return;
      b.timeLeft -= dt;
      if (b.timeLeft <= 0) {
        b.timeLeft = 0;
        b.active = false;
        b.failed = true;
        b.streak = 0;
        this.audio.playBreachMiss();
        this.dom.breachStreak.textContent = "STREAK x0";
        this.dom.breachStatusMsg.className = "breach-status err";
        this.dom.breachStatusMsg.textContent = this._t(
          "FIREWALL LOCKED! Press Enter or click NEW BREACH to retry.",
          "防火墙已锁定! 按回车或点击再次入侵重试。"
        );
        this._highlightBreachFocus();
      }
      this._updateBreachTimerUI();
    }

    // =========================================================================
    // 7. CALLOUTS, PARTICLES, EMP OVERDRIVE & STORAGE
    // =========================================================================
    pushCallout(text, styleClass) {
      const el = document.createElement("div");
      el.className = "callout-pill " + (styleClass || "");
      el.textContent = text;
      this.dom.calloutZone.appendChild(el);
      while (this.dom.calloutZone.children.length > 3) {
        this.dom.calloutZone.removeChild(this.dom.calloutZone.firstChild);
      }
      setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 1750);
    }

    spawnBurst(x, y, color, count, speedMin, speedMax, size) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 260) this.particles.shift();
        const a = Math.random() * Math.PI * 2;
        const spd = lerp(speedMin, speedMax, Math.random());
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.25 + Math.random() * 0.4,
          maxLife: 0.65,
          color,
          size: size || (2 + Math.random() * 3)
        });
      }
    }

    triggerEmp() {
      const p = this.player;
      if (!p || this.runOver) return;
      if (p.empCharge < 100) {
        this.pushCallout(this._t("EMP CHARGING " + Math.floor(p.empCharge) + "%", "EMP充能中 " + Math.floor(p.empCharge) + "%"), "pink");
        return;
      }
      p.empCharge = 0;
      p.overdriveTimer = 4.2;
      p.nitro = 100;
      p.flowTimer = Math.max(p.flowTimer, p.flowMaxTimer);
      this.cam.shake = Math.max(this.cam.shake, 16);
      this.audio.playEmpBlast();

      this.shockwaves.push({
        x: p.x,
        y: p.y,
        r: 22,
        maxR: 450,
        color: this.world.cfg.colors.primary,
        alpha: 1
      });
      this.shockwaves.push({
        x: p.x,
        y: p.y,
        r: 10,
        maxR: 320,
        color: "#ffd166",
        alpha: 0.9
      });
      this.spawnBurst(p.x, p.y, "#00f0ff", 32, 120, 420, 4);
      this.spawnBurst(p.x, p.y, "#ffd166", 18, 90, 320, 3);

      let stunnedNow = 0;
      for (let i = 0; i < this.police.length; i++) {
        const cop = this.police[i];
        const dx = cop.x - p.x;
        const dy = cop.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 450) {
          cop.stunTimer = 4.8;
          const nx = d > 1 ? dx / d : 1;
          const ny = d > 1 ? dy / d : 0;
          cop.vx = nx * 460;
          cop.vy = ny * 460;
          stunnedNow++;
          this.policeStunnedCount++;
          this.spawnBurst(cop.x, cop.y, "#00f0ff", 14, 60, 220, 3);
        }
      }

      for (let i = 0; i < this.traffic.length; i++) {
        const tr = this.traffic[i];
        const dx = tr.x - p.x;
        const dy = tr.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 340 && d > 1) {
          tr.shoveVx += (dx / d) * 320;
          tr.shoveVy += (dy / d) * 320;
        }
      }

      const bonus = (350 + stunnedNow * 400) * p.flowLevel;
      this.score += bonus;
      this.pushCallout(
        stunnedNow > 0
          ? this._t("HERO EMP! " + stunnedNow + " COPS STUNNED +" + bonus, "英雄EMP! 瘫痪" + stunnedNow + "辆警车 +" + bonus)
          : this._t("HERO EMP OVERDRIVE! SHIELD ON", "英雄EMP超载! 护盾全开"),
        "gold"
      );
    }

    _getBestScoreKey() {
      return "gta_neon_v5_best_" + MODES[this.modeIndex].id;
    }

    _saveBestScore(val) {
      try {
        const key = this._getBestScoreKey();
        const prev = parseInt(window.localStorage.getItem(key) || "0", 10) || 0;
        const best = Math.max(prev, Math.floor(val));
        window.localStorage.setItem(key, String(best));
        return best;
      } catch (_err) {
        return Math.floor(val);
      }
    }

    _finishRun(reasonEn, reasonZh) {
      if (this.runOver) return;
      this.runOver = true;
      this.audio.silenceLoops();
      const finalScore = Math.floor(this.score);
      const best = this._saveBestScore(finalScore);
      const rankInfo = computeStyleRank(finalScore);
      const city = CITIES[this.cityIndex];
      const mode = MODES[this.modeIndex];

      this.dom.resultEyebrow.textContent = this._t(reasonEn, reasonZh);
      if (this.modeIndex === 1) {
        this.dom.resultTitle.textContent = "APEX RANK: " + rankInfo.rank;
      } else if (this.modeIndex === 2) {
        this.dom.resultTitle.textContent = this._t("SURVIVED " + formatTime(this.elapsed), "生存时长 " + formatTime(this.elapsed));
      } else {
        this.dom.resultTitle.textContent = this._t(this.checkpointsCleared + " CHECKPOINTS", "通过 " + this.checkpointsCleared + " 个检查点");
      }
      this.dom.resultSub.textContent =
        city.name + " (" + city.zh + ") · " + mode.name + " · $" + Math.floor(this.cash);
      this.dom.resScore.textContent = finalScore.toLocaleString();
      this.dom.resBest.textContent = best.toLocaleString();
      this.dom.resFlow.textContent = "x" + this.maxFlowReached;
      this.dom.resStunts.textContent = String(this.nearMissCount + this.stuntCount);
      this.dom.resultModal.classList.remove("hidden");
    }

    // =========================================================================
    // 8. COLLISION, RAYCASTING & SMART WEB AUTO AI PILOT
    // =========================================================================
    _pointInBuilding(px, py, pad) {
      const blds = this.world.buildings;
      for (let i = 0; i < blds.length; i++) {
        const b = blds[i];
        if (px >= b.x - pad && px <= b.x + b.w + pad && py >= b.y - pad && py <= b.y + b.d + pad) {
          return b;
        }
      }
      return null;
    }

    _raycastClearance(ox, oy, angle, maxDist) {
      const w = this.world;
      const step = 28;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      for (let d = 32; d <= maxDist; d += step) {
        const rx = ox + cos * d;
        const ry = oy + sin * d;
        if (rx < 28 || rx > w.worldW - 28 || ry < 28 || ry > w.worldH - 28) {
          return d / maxDist;
        }
        if (this._pointInBuilding(rx, ry, 14)) {
          return d / maxDist;
        }
        // Check traffic ahead
        for (let i = 0; i < this.traffic.length; i++) {
          const t = this.traffic[i];
          if (distSq(rx, ry, t.x, t.y) < 30 * 30) {
            return (d * 0.92) / maxDist;
          }
        }
      }
      return 1.0;
    }

    _computeAutoAI(dt) {
      const p = this.player;
      const w = this.world;

      // Determine AI goal point (checkpoint, nearest ramp/cash in stunt mode, or repair/open road in survival)
      let targetX = this.checkpoint ? this.checkpoint.x : w.worldW * 0.5;
      let targetY = this.checkpoint ? this.checkpoint.y : w.worldH * 0.5;

      if (this.modeIndex === 1 && w.ramps.length > 0 && this.cashOrbs.length > 0) {
        // Alternate between nearest cash orb & stunt ramp for huge stunt scores
        let bestDist = 1e12;
        for (let i = 0; i < this.cashOrbs.length; i++) {
          const orb = this.cashOrbs[i];
          const ds = distSq(p.x, p.y, orb.x, orb.y);
          if (ds < bestDist) { bestDist = ds; targetX = orb.x; targetY = orb.y; }
        }
      } else if (this.modeIndex === 2 && p.hp < 65 && this.repairCrates.length > 0) {
        targetX = this.repairCrates[0].x;
        targetY = this.repairCrates[0].y;
      }

      // Snap intermediate road-grid navigation waypoint so AI rides clean avenues
      let nearRX = w.roadCentersX[0];
      let nearRY = w.roadCentersY[0];
      let minDx = 1e9;
      let minDy = 1e9;
      for (let i = 0; i < w.roadCentersX.length; i++) {
        const d = Math.abs(p.x - w.roadCentersX[i]);
        if (d < minDx) { minDx = d; nearRX = w.roadCentersX[i]; }
      }
      for (let j = 0; j < w.roadCentersY.length; j++) {
        const d = Math.abs(p.y - w.roadCentersY[j]);
        if (d < minDy) { minDy = d; nearRY = w.roadCentersY[j]; }
      }

      let navX = targetX;
      let navY = targetY;
      const dxT = targetX - p.x;
      const dyT = targetY - p.y;
      const distT = Math.hypot(dxT, dyT);

      // If target isn't along our current road corridor, steer via nearest intersection
      if (distT > 260) {
        const onHorizRoad = minDy < w.roadW * 0.42;
        const onVertRoad = minDx < w.roadW * 0.42;
        if (onHorizRoad && Math.abs(dyT) > w.roadW * 0.7 && Math.abs(dxT) > 90) {
          // Pick intersection X closer to targetX
          let bestIX = nearRX;
          let bestScore = 1e9;
          for (let i = 0; i < w.roadCentersX.length; i++) {
            const cx = w.roadCentersX[i];
            const score = Math.abs(cx - targetX) + Math.abs(cx - p.x) * 0.45;
            if (score < bestScore) { bestScore = score; bestIX = cx; }
          }
          navX = bestIX;
          navY = nearRY;
        } else if (onVertRoad && Math.abs(dxT) > w.roadW * 0.7 && Math.abs(dyT) > 90) {
          let bestIY = nearRY;
          let bestScore = 1e9;
          for (let j = 0; j < w.roadCentersY.length; j++) {
            const cy = w.roadCentersY[j];
            const score = Math.abs(cy - targetY) + Math.abs(cy - p.y) * 0.45;
            if (score < bestScore) { bestScore = score; bestIY = cy; }
          }
          navX = nearRX;
          navY = bestIY;
        }
      }

      // Anti-stuck recovery
      if (p.speed < 48) {
        this.aiStuckTimer += dt;
        if (this.aiStuckTimer > 0.65) {
          this.aiReverseTimer = 0.55;
          this.aiStuckTimer = 0;
        }
      } else {
        this.aiStuckTimer = Math.max(0, this.aiStuckTimer - dt * 2);
      }

      if (this.aiReverseTimer > 0) {
        this.aiReverseTimer -= dt;
        return { throttle: -0.9, steer: 0.85, drift: false, boost: false };
      }

      // 7-ray whisker obstacle avoidance
      const rayAngles = [-1.02, -0.62, -0.26, 0, 0.26, 0.62, 1.02];
      const rayMax = 285;
      const clear = rayAngles.map((a) => this._raycastClearance(p.x, p.y, p.angle + a, rayMax));

      const desiredAngle = Math.atan2(navY - p.y, navX - p.x);
      let angleErr = wrapAngle(desiredAngle - p.angle);

      // Blend obstacle repulsion with target steering
      let avoidSteer = 0;
      const leftOpen = clear[0] * 0.5 + clear[1] * 0.9 + clear[2] * 1.1;
      const rightOpen = clear[6] * 0.5 + clear[5] * 0.9 + clear[4] * 1.1;
      const frontClear = clear[3];

      if (frontClear < 0.78 || clear[2] < 0.65 || clear[4] < 0.65) {
        const urgency = clamp(1.15 - Math.min(frontClear, clear[2], clear[4]), 0, 1);
        avoidSteer = (rightOpen > leftOpen ? 1 : -1) * urgency * 1.45;
      }

      let steer = clamp(angleErr * 1.45 + avoidSteer, -1, 1);
      let throttle = frontClear < 0.34 ? 0.35 : 1.0;

      // Smart Drift-to-FLOW chaining on wide turns!
      this.aiDriftCooldown = Math.max(0, this.aiDriftCooldown - dt);
      let drift = false;
      if (this.aiDriftHold > 0) {
        this.aiDriftHold -= dt;
        drift = true;
        if (p.driftCharge >= 0.38 || frontClear < 0.32 || this.aiDriftHold <= 0) {
          // Clean release to earn APEX FLOW x1..x10!
          drift = false;
          this.aiDriftHold = 0;
          this.aiDriftCooldown = 1.1;
        }
      } else if (
        this.aiDriftCooldown <= 0 &&
        p.speed > 235 &&
        Math.abs(angleErr) > 0.34 &&
        frontClear > 0.44
      ) {
        this.aiDriftHold = 0.76;
        drift = true;
      }

      // Smart Boost on open straights
      const boost = !drift && frontClear > 0.88 && Math.abs(angleErr) < 0.22 && p.nitro > 35;

      // Smart EMP when police surround AI
      if (p.empCharge >= 100 && this.started) {
        let closeCops = 0;
        for (let i = 0; i < this.police.length; i++) {
          if (this.police[i].stunTimer <= 0 && distSq(p.x, p.y, this.police[i].x, this.police[i].y) < 260 * 260) {
            closeCops++;
          }
        }
        if (closeCops >= 2 || (this.modeIndex === 3 && closeCops >= 1 && p.flowLevel >= 3)) {
          this.triggerEmp();
        }
      }

      return { throttle, steer, drift, boost };
    }

    _readControls(dt) {
      if (this.autoAI || !this.started) {
        return this._computeAutoAI(dt);
      }

      const k = this.keys;
      let throttle = 0;
      if (k.KeyW || k.ArrowUp || this.touch.gas) throttle += 1;
      if (k.KeyS || k.ArrowDown || this.touch.brake) throttle -= 1;

      let steer = 0;
      if (k.KeyA || k.ArrowLeft) steer -= 1;
      if (k.KeyD || k.ArrowRight) steer += 1;
      if (Math.abs(this.touch.steer) > Math.abs(steer)) {
        steer = this.touch.steer;
      }

      const drift = !!(k.Space || this.touch.drift);
      const boost = !!(k.ShiftLeft || k.ShiftRight || this.touch.boost);
      return { throttle, steer, drift, boost };
    }

    // =========================================================================
    // 9. PHYSICS UPDATE: APEX FLOW-CHAIN, TRAFFIC, POLICE & MODE LOGIC
    // =========================================================================
    _update(dt) {
      if (this.runOver || this.paused) {
        this.audio.silenceLoops();
        return;
      }

      const p = this.player;
      const w = this.world;
      this.elapsed += dt;

      // Mode timers & showcase auto-city rotation
      if (this.started) {
        if (this.modeIndex === 0 || this.modeIndex === 1) {
          this.timer -= dt;
          if (this.timer <= 0) {
            this.timer = 0;
            this._finishRun("TIME UP", "时间耗尽");
            return;
          }
        } else if (this.modeIndex === 2) {
          this.timer = this.elapsed;
          this.score += dt * 45 * p.flowLevel;
        } else if (this.modeIndex === 3) {
          this.timer = this.elapsed;
          this.showcaseSwitchTimer -= dt;
          if (this.showcaseSwitchTimer <= 0) {
            this.showcaseSwitchTimer = 24;
            this.switchCity((this.cityIndex + 1) % CITIES.length);
            return;
          }
        }
      }

      const ctrl = this._readControls(dt);
      p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      p.overdriveTimer = Math.max(0, p.overdriveTimer - dt);

      // Passive EMP regen
      if (p.overdriveTimer <= 0) {
        p.empCharge = Math.min(100, p.empCharge + dt * 3.8);
      }

      // APEX Flow-Chain Speed & Multiplier Scaling
      const flowSpeedMult = 1 + (p.flowLevel - 1) * 0.05; // +0% at x1 up to +45% at x10!
      const isOverdrive = p.overdriveTimer > 0;
      const canBoost = ctrl.boost && (p.nitro > 1 || isOverdrive);
      p.boosting = canBoost;

      const baseTopSpeed = 525 * flowSpeedMult * (canBoost || isOverdrive ? 1.32 : 1.0);
      const accel = (canBoost || isOverdrive ? 880 : 540) * (1 + (p.flowLevel - 1) * 0.025);

      if (canBoost && !isOverdrive) {
        p.nitro = Math.max(0, p.nitro - dt * 30);
      } else {
        p.nitro = Math.min(100, p.nitro + dt * (isOverdrive ? 50 : 7.5));
      }

      // Velocity decomposition into forward & lateral components
      const cosA = Math.cos(p.angle);
      const sinA = Math.sin(p.angle);
      const rightX = -sinA;
      const rightY = cosA;

      let vFwd = p.vx * cosA + p.vy * sinA;
      let vLat = p.vx * rightX + p.vy * rightY;

      const grounded = p.z <= 0.5;
      const wantsDrift = grounded && ctrl.drift && p.speed > 125 && (Math.abs(ctrl.steer) > 0.1 || p.driftActive);

      // Steering authority
      const speedFactor = clamp(Math.abs(vFwd) / 220, 0.25, 1.0);
      const reverseFlip = vFwd >= -20 ? 1 : -1;
      const turnRate = wantsDrift ? 3.25 : 2.55;
      if (grounded) {
        p.angle = wrapAngle(p.angle + ctrl.steer * turnRate * speedFactor * reverseFlip * dt);
      } else {
        // Light mid-air orientation control
        p.angle = wrapAngle(p.angle + ctrl.steer * 0.9 * dt);
      }

      // Recompute basis after yaw update
      const nCos = Math.cos(p.angle);
      const nSin = Math.sin(p.angle);
      const nRightX = -nSin;
      const nRightY = nCos;

      // Re-project existing world velocity onto new heading (creates natural drift slip!)
      vFwd = p.vx * nCos + p.vy * nSin;
      vLat = p.vx * nRightX + p.vy * nRightY;

      if (grounded) {
        if (ctrl.throttle > 0) {
          vFwd += ctrl.throttle * accel * dt;
        } else if (ctrl.throttle < 0) {
          if (vFwd > 30) {
            vFwd -= 680 * dt;
          } else {
            vFwd += ctrl.throttle * 280 * dt;
          }
        } else {
          // Rolling drag
          vFwd *= Math.exp(-1.15 * dt);
        }

        if (canBoost || isOverdrive) {
          vFwd += 260 * dt;
        }

        // Lateral grip vs Drift slide physics
        if (wantsDrift) {
          // Controlled high-style drift slide
          vLat *= Math.exp(-1.75 * dt);
          vLat += -ctrl.steer * 145 * dt;
          vLat = clamp(vLat, -290, 290);
          vFwd *= Math.exp(-0.32 * dt);
        } else {
          vLat *= Math.exp(-8.5 * dt);
        }

        vFwd = clamp(vFwd, -190, baseTopSpeed);
      }

      p.vx = nCos * vFwd + nRightX * vLat;
      p.vy = nSin * vFwd + nRightY * vLat;
      p.speed = Math.hypot(p.vx, p.vy);

      // Integrate position
      const prevX = p.x;
      const prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Vertical ramp jump physics
      if (p.z > 0 || p.vz > 0) {
        p.z += p.vz * dt;
        p.vz -= w.cfg.gravity * dt;
        p.airTime += dt;
        if (p.z <= 0) {
          p.z = 0;
          p.vz = 0;
          if (p.airTime > 0.32) {
            this.stuntCount++;
            const airBonus = Math.round(350 + p.airTime * 420) * p.flowLevel;
            this.score += airBonus;
            p.nitro = Math.min(100, p.nitro + 24);
            p.empCharge = Math.min(100, p.empCharge + 10);
            p.flowTimer = Math.max(p.flowTimer, p.flowMaxTimer);
            this.cam.shake = Math.max(this.cam.shake, 9);
            this.shockwaves.push({ x: p.x, y: p.y, r: 10, maxR: 130, color: w.cfg.colors.primary, alpha: 0.85 });
            this.spawnBurst(p.x, p.y, w.cfg.colors.primary, 16, 60, 210, 3);
            this.audio.playFlowRelease(Math.min(10, p.flowLevel + 1));
            this.pushCallout(
              this._t("AIR STUNT! +" + airBonus, "腾空飞跃! +" + airBonus),
              "gold"
            );
          }
          p.airTime = 0;
        }
      }

      // APEX FLOW-CHAIN DRIFT CHARGE & CLEAN RELEASE
      const slipMag = Math.abs(vLat);
      p.driftSlip = slipMag;
      p.wasDrifting = p.driftActive;
      p.driftActive = wantsDrift && slipMag > 38;

      if (p.driftActive) {
        const rate = clamp(slipMag / 145, 0.5, 1.75);
        p.driftCharge = Math.min(1.6, p.driftCharge + dt * rate * 1.15);
        p.driftScore += dt * (220 + p.speed * 0.48) * rate;
        if (p.flowLevel > 1) {
          p.flowTimer = Math.max(p.flowTimer, p.flowMaxTimer * 0.85);
        }

        // Leave glowing dual tire skidmarks + sparks
        const rearX = p.x - nCos * 18;
        const rearY = p.y - nSin * 18;
        const pRearX = prevX - nCos * 18;
        const pRearY = prevY - nSin * 18;
        const fColor = FLOW_COLORS[Math.min(FLOW_COLORS.length - 1, p.flowLevel - 1)];
        this.skidmarks.push({
          x1: pRearX + nRightX * 9,
          y1: pRearY + nRightY * 9,
          x2: rearX + nRightX * 9,
          y2: rearY + nRightY * 9,
          color: fColor,
          alpha: 0.65
        });
        this.skidmarks.push({
          x1: pRearX - nRightX * 9,
          y1: pRearY - nRightY * 9,
          x2: rearX - nRightX * 9,
          y2: rearY - nRightY * 9,
          color: fColor,
          alpha: 0.65
        });
        if (this.skidmarks.length > 260) {
          this.skidmarks.splice(0, 2);
        }
        if (Math.random() < 0.65) {
          this.spawnBurst(rearX, rearY, fColor, 1, 30, 120, 2.4);
        }
      } else if (p.wasDrifting && p.driftCharge >= 0.3) {
        // CLEAN APEX DRIFT RELEASE! Build FLOW x1 -> x10 + turbo slingshot!
        p.flowLevel = Math.min(10, p.flowLevel + 1);
        this.maxFlowReached = Math.max(this.maxFlowReached, p.flowLevel);
        p.flowTimer = p.flowMaxTimer;
        const slingshot = 115 + p.flowLevel * 15;
        p.vx += nCos * slingshot;
        p.vy += nSin * slingshot;
        p.nitro = Math.min(100, p.nitro + 14 + p.flowLevel * 2);
        p.empCharge = Math.min(100, p.empCharge + 7);
        const pts = Math.round((150 + p.driftScore) * p.flowLevel);
        this.score += pts;
        p.driftCharge = 0;
        p.driftScore = 0;

        this.cam.shake = Math.max(this.cam.shake, 5 + p.flowLevel * 0.6);
        const fc = FLOW_COLORS[p.flowLevel - 1];
        this.shockwaves.push({ x: p.x, y: p.y, r: 8, maxR: 90 + p.flowLevel * 8, color: fc, alpha: 0.85 });
        this.spawnBurst(p.x - nCos * 20, p.y - nSin * 20, fc, 14, 70, 240, 3);
        this.audio.playFlowRelease(p.flowLevel);
        this.pushCallout(
          this._t("APEX FLOW x" + p.flowLevel + "! +" + pts, "极速连段 x" + p.flowLevel + "! +" + pts),
          p.flowLevel >= 7 ? "gold" : "cyan"
        );
      } else if (!p.driftActive) {
        p.driftCharge = Math.max(0, p.driftCharge - dt * 1.4);
        if (p.driftCharge <= 0.01) p.driftScore = 0;
      }

      // Boost exhaust particles
      if ((canBoost || isOverdrive) && grounded && Math.random() < 0.8) {
        const tailX = p.x - nCos * 22;
        const tailY = p.y - nSin * 22;
        this.spawnBurst(tailX, tailY, isOverdrive ? "#ffd166" : w.cfg.colors.primary, 2, 40, 130, 3.2);
      }

      // Flow combo decay timer
      if (p.flowLevel > 1) {
        p.flowTimer -= dt;
        if (p.flowTimer <= 0) {
          p.flowLevel = Math.max(1, p.flowLevel - 1);
          p.flowTimer = p.flowLevel > 1 ? p.flowMaxTimer * 0.65 : 0;
        }
      }

      // Check Building & Perimeter Wall Collisions
      this._resolvePlayerWorldCollisions();

      // Check Stunt Ramps
      if (grounded && p.speed > 175) {
        for (let i = 0; i < w.ramps.length; i++) {
          const rp = w.ramps[i];
          const dx = p.x - rp.x;
          const dy = p.y - rp.y;
          if (Math.abs(dx) < 42 && Math.abs(dy) < 42) {
            p.vz = clamp(p.speed * 0.54, 195, 360);
            p.z = 2;
            p.vx += nCos * 80;
            p.vy += nSin * 80;
            this.audio.playRampLaunch();
            this.spawnBurst(p.x, p.y, w.cfg.colors.secondary, 12, 60, 180, 3);
            break;
          }
        }
      }

      // Update Cash Orbs, Repair Crates & Checkpoints
      this._updateCollectibles(dt);

      // Update Traffic + Near-Miss Nitro Detection
      this._updateTraffic(dt);

      // Update Online / Offline Ambient Ghost Citizens
      this._updateGhostCitizens(dt);

      // Update Police Cruisers
      this._updatePolice(dt);

      // Update Particles, Shockwaves & Pooled Synchronized Weather
      this._updateEffects(dt);

      // Check Style Rank upgrades (especially exciting in Mode 2)
      const rankNow = computeStyleRank(this.score).rank;
      if (rankNow !== this.lastRank) {
        this.lastRank = rankNow;
        if (this.started && this.modeIndex === 1) {
          this.audio.playRankUp();
          this.pushCallout(
            this._t("STYLE RANK UP: " + rankNow + "!", "特技评级晋升: " + rankNow + "!"),
            "gold"
          );
        }
      }

      // Smooth dynamic camera with velocity look-ahead & FOV zoom
      const lookX = p.x + p.vx * 0.28;
      const lookY = p.y + p.vy * 0.28;
      this.cam.x = lerp(this.cam.x, lookX, 1 - Math.exp(-6.5 * dt));
      this.cam.y = lerp(this.cam.y, lookY, 1 - Math.exp(-6.5 * dt));

      const speedRatio = clamp(p.speed / 650, 0, 1.2);
      const targetZoom = clamp(1.04 - speedRatio * 0.22 - p.z * 0.0012, 0.72, 1.08);
      this.cam.zoom = lerp(this.cam.zoom, targetZoom, 1 - Math.exp(-4.5 * dt));

      if (this.cam.shake > 0.1) {
        this.cam.shakeX = (Math.random() - 0.5) * this.cam.shake * 2;
        this.cam.shakeY = (Math.random() - 0.5) * this.cam.shake * 2;
        this.cam.shake *= Math.exp(-10 * dt);
      } else {
        this.cam.shake = 0;
        this.cam.shakeX = 0;
        this.cam.shakeY = 0;
      }

      // Update procedural continuous audio loops
      this.audio.updateContinuous(
        clamp(p.speed / 620, 0, 1.25),
        p.boosting || isOverdrive,
        p.driftActive,
        clamp(p.driftSlip / 220, 0, 1),
        p.flowLevel,
        this.started && !this.runOver
      );
    }

    _resolvePlayerWorldCollisions() {
      const p = this.player;
      const w = this.world;
      const rad = 16;
      let hitWall = false;
      let impactSpeed = 0;

      // Perimeter barrier
      if (p.x < rad) { p.x = rad; impactSpeed = Math.max(impactSpeed, Math.abs(p.vx)); p.vx = Math.abs(p.vx) * 0.45; hitWall = true; }
      if (p.x > w.worldW - rad) { p.x = w.worldW - rad; impactSpeed = Math.max(impactSpeed, Math.abs(p.vx)); p.vx = -Math.abs(p.vx) * 0.45; hitWall = true; }
      if (p.y < rad) { p.y = rad; impactSpeed = Math.max(impactSpeed, Math.abs(p.vy)); p.vy = Math.abs(p.vy) * 0.45; hitWall = true; }
      if (p.y > w.worldH - rad) { p.y = w.worldH - rad; impactSpeed = Math.max(impactSpeed, Math.abs(p.vy)); p.vy = -Math.abs(p.vy) * 0.45; hitWall = true; }

      // Extruded buildings AABB collision
      const blds = w.buildings;
      for (let i = 0; i < blds.length; i++) {
        const b = blds[i];
        const nearX = clamp(p.x, b.x, b.x + b.w);
        const nearY = clamp(p.y, b.y, b.y + b.d);
        const dx = p.x - nearX;
        const dy = p.y - nearY;
        const dSq = dx * dx + dy * dy;
        if (dSq < rad * rad) {
          let nx = 0;
          let ny = 0;
          let overlap = 0;
          if (dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            nx = dx / d;
            ny = dy / d;
            overlap = rad - d;
          } else {
            // Inside rect fallback: push out along nearest face
            const dl = Math.abs(p.x - b.x);
            const dr = Math.abs(b.x + b.w - p.x);
            const dt = Math.abs(p.y - b.y);
            const db = Math.abs(b.y + b.d - p.y);
            const m = Math.min(dl, dr, dt, db);
            if (m === dl) { nx = -1; overlap = dl + rad; }
            else if (m === dr) { nx = 1; overlap = dr + rad; }
            else if (m === dt) { ny = -1; overlap = dt + rad; }
            else { ny = 1; overlap = db + rad; }
          }
          p.x += nx * overlap;
          p.y += ny * overlap;

          const vn = p.vx * nx + p.vy * ny;
          if (vn < 0) {
            impactSpeed = Math.max(impactSpeed, -vn);
            p.vx -= (1.42 * vn) * nx;
            p.vy -= (1.42 * vn) * ny;
            // Mild damping along tangent so sliding off walls feels natural
            p.vx *= 0.84;
            p.vy *= 0.84;
            hitWall = true;
          }
        }
      }

      if (hitWall && impactSpeed > 105) {
        this.cam.shake = Math.max(this.cam.shake, clamp(impactSpeed * 0.032, 4, 14));
        this.spawnBurst(p.x, p.y, "#ff5a00", 12, 60, 220, 3);
        this.audio.playCrash(impactSpeed > 240);

        if (p.overdriveTimer <= 0) {
          // Wall crash resets APEX FLOW chain!
          if (p.flowLevel > 1 || p.driftCharge > 0.35) {
            p.flowLevel = 1;
            p.flowTimer = 0;
            this.pushCallout(this._t("WALL CRASH! FLOW RESET", "撞墙! 连段重置"), "danger");
          }
          p.driftCharge = 0;
          p.driftScore = 0;
          if (this.started && p.invulnTimer <= 0 && (this.modeIndex === 0 || this.modeIndex === 2)) {
            const dmg = clamp(impactSpeed * 0.028, 3, 12);
            p.hp = Math.max(0, p.hp - dmg);
            p.invulnTimer = 0.4;
            if (p.hp <= 0) {
              this._finishRun("VEHICLE WRECKED", "载具损毁");
            }
          }
        }
      }
    }

    _updateCollectibles(dt) {
      const p = this.player;
      const w = this.world;

      // Checkpoint beacon
      if (this.checkpoint) {
        this.checkpoint.pulse += dt * 4;
        if (distSq(p.x, p.y, this.checkpoint.x, this.checkpoint.y) < (this.checkpoint.radius + 18) * (this.checkpoint.radius + 18)) {
          this.checkpointsCleared++;
          const bonus = 500 * p.flowLevel;
          this.score += bonus;
          this.cash += 250 * p.flowLevel;
          p.nitro = Math.min(100, p.nitro + 35);
          p.empCharge = Math.min(100, p.empCharge + 22);
          p.flowTimer = Math.max(p.flowTimer, p.flowMaxTimer);

          if (this.modeIndex === 0) {
            this.timer = Math.min(99, this.timer + 13);
            this.wantedStars = Math.min(5, 1 + Math.floor(this.checkpointsCleared / 2));
            if (this.police.length < Math.min(6, 1 + this.wantedStars)) {
              this._spawnOnePolice(this.wantedStars >= 4);
            }
          }

          this.shockwaves.push({ x: this.checkpoint.x, y: this.checkpoint.y, r: 12, maxR: 180, color: "#ffd166", alpha: 0.95 });
          this.spawnBurst(this.checkpoint.x, this.checkpoint.y, "#ffd166", 20, 70, 260, 3.5);
          this.audio.playCheckpoint();
          this.pushCallout(
            this.modeIndex === 0
              ? this._t("CHECKPOINT! +13s +" + bonus, "通过检查点! +13秒 +" + bonus)
              : this._t("BEACON CLEARED! +" + bonus, "信标达成! +" + bonus),
            "gold"
          );
          this._spawnCheckpoint();
        }
      }

      // Cash Orbs (magnetic pull during EMP Overdrive!)
      const pullRadius = p.overdriveTimer > 0 ? 240 : 48;
      for (let i = this.cashOrbs.length - 1; i >= 0; i--) {
        const orb = this.cashOrbs[i];
        orb.phase += dt * 3.5;
        const dx = p.x - orb.x;
        const dy = p.y - orb.y;
        const dSq = dx * dx + dy * dy;
        if (p.overdriveTimer > 0 && dSq < pullRadius * pullRadius && dSq > 16) {
          const d = Math.sqrt(dSq);
          orb.x += (dx / d) * 480 * dt;
          orb.y += (dy / d) * 480 * dt;
        }
        if (dSq < 36 * 36) {
          const gain = orb.val * p.flowLevel;
          this.cash += gain;
          this.score += gain;
          p.nitro = Math.min(100, p.nitro + 8);
          p.empCharge = Math.min(100, p.empCharge + 4);
          p.flowTimer = Math.max(p.flowTimer, p.flowMaxTimer * 0.85);
          this.spawnBurst(orb.x, orb.y, "#2ef2a2", 8, 40, 140, 2.5);
          this.audio.playCash();
          // Respawn orb elsewhere
          const np = this._randomRoadPoint(380);
          orb.x = np.x;
          orb.y = np.y;
        }
      }

      // Repair Crates (Survival mode)
      for (let i = this.repairCrates.length - 1; i >= 0; i--) {
        const cr = this.repairCrates[i];
        cr.phase += dt * 4;
        if (distSq(p.x, p.y, cr.x, cr.y) < 38 * 38) {
          p.hp = Math.min(p.maxHp, p.hp + 32);
          p.empCharge = Math.min(100, p.empCharge + 35);
          this.audio.playCheckpoint();
          this.spawnBurst(cr.x, cr.y, "#2ef2a2", 18, 60, 200, 3);
          this.pushCallout(this._t("HULL REPAIRED +32%", "护甲修复 +32%"), "cyan");
          const np = this._randomRoadPoint(500);
          cr.x = np.x;
          cr.y = np.y;
        }
      }
      if (this.modeIndex === 2 && this.repairCrates.length < 2) {
        this._spawnRepairCrate();
      }
    }

    _updateTraffic(dt) {
      const p = this.player;
      const w = this.world;

      for (let i = 0; i < this.traffic.length; i++) {
        const tr = this.traffic[i];
        tr.turnCooldown = Math.max(0, tr.turnCooldown - dt);
        tr.nearMissCooldown = Math.max(0, tr.nearMissCooldown - dt);

        tr.shoveVx *= Math.exp(-5 * dt);
        tr.shoveVy *= Math.exp(-5 * dt);

        tr.vx = Math.cos(tr.angle) * tr.speed + tr.shoveVx;
        tr.vy = Math.sin(tr.angle) * tr.speed + tr.shoveVy;
        tr.x += tr.vx * dt;
        tr.y += tr.vy * dt;

        // Turn cleanly at road intersections or wrap at edges
        if (tr.x < 45 || tr.x > w.worldW - 45 || tr.y < 45 || tr.y > w.worldH - 45) {
          tr.angle = wrapAngle(tr.angle + Math.PI);
          tr.x = clamp(tr.x, 52, w.worldW - 52);
          tr.y = clamp(tr.y, 52, w.worldH - 52);
          tr.turnCooldown = 1.2;
        } else if (tr.turnCooldown <= 0) {
          // Occasional clean 90-deg turns near intersections
          let nearX = false;
          let nearY = false;
          for (let c = 0; c < w.roadCentersX.length; c++) {
            if (Math.abs(tr.x - w.roadCentersX[c]) < 16) { nearX = true; break; }
          }
          if (nearX) {
            for (let r = 0; r < w.roadCentersY.length; r++) {
              if (Math.abs(tr.y - w.roadCentersY[r]) < 16) { nearY = true; break; }
            }
          }
          if (nearX && nearY && Math.random() < 0.25) {
            tr.angle = wrapAngle(tr.angle + (Math.random() > 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5));
            tr.turnCooldown = 2.0;
          }
        }

        // Prevent traffic clipping into buildings
        if (this._pointInBuilding(tr.x, tr.y, 12)) {
          const pt = this._randomRoadPoint(420);
          tr.x = pt.x;
          tr.y = pt.y;
          tr.shoveVx = 0;
          tr.shoveVy = 0;
        }

        // Player <-> Traffic interaction (skip if player jumped high over it!)
        if (p.z < 16) {
          const dx = p.x - tr.x;
          const dy = p.y - tr.y;
          const d = Math.hypot(dx, dy);

          if (d < 33) {
            // Collision!
            const nx = d > 0.1 ? dx / d : 1;
            const ny = d > 0.1 ? dy / d : 0;
            const overlap = 33 - d;
            p.x += nx * overlap * 0.7;
            p.y += ny * overlap * 0.7;
            tr.shoveVx -= nx * 240;
            tr.shoveVy -= ny * 240;
            p.vx = p.vx * 0.68 + nx * 110;
            p.vy = p.vy * 0.68 + ny * 110;
            this.cam.shake = Math.max(this.cam.shake, 7);
            this.spawnBurst((p.x + tr.x) * 0.5, (p.y + tr.y) * 0.5, "#ffd166", 10, 50, 180, 2.5);
            this.audio.playCrash(false);
            tr.nearMissCooldown = 1.5;

            if (p.overdriveTimer <= 0 && this.started && p.invulnTimer <= 0) {
              if (this.modeIndex === 2) p.hp = Math.max(0, p.hp - 5);
              p.invulnTimer = 0.35;
              if (p.hp <= 0) this._finishRun("VEHICLE WRECKED", "载具损毁");
            }
          } else if (d < 74 && p.speed > 215 && tr.nearMissCooldown <= 0) {
            // NEAR-MISS NITRO!
            tr.nearMissCooldown = 2.0;
            this.nearMissCount++;
            p.nitro = Math.min(100, p.nitro + 18);
            p.empCharge = Math.min(100, p.empCharge + 8);
            p.flowTimer = Math.max(p.flowTimer, p.flowMaxTimer * 0.85);
            const bonus = 240 * p.flowLevel;
            this.score += bonus;
            this.spawnBurst((p.x + tr.x) * 0.5, (p.y + tr.y) * 0.5, "#00f0ff", 10, 40, 160, 2.5);
            this.audio.playNearMiss();
            this.pushCallout(
              this._t("NEAR MISS! +NITRO +" + bonus, "擦身闪避! +氮气 +" + bonus),
              "cyan"
            );
          }
        }
      }
    }

    _updatePolice(dt) {
      const p = this.player;
      const w = this.world;

      for (let i = 0; i < this.police.length; i++) {
        const cop = this.police[i];
        cop.sirenPhase += dt * 11;
        cop.nearMissCooldown = Math.max(0, cop.nearMissCooldown - dt);
        cop.ramCooldown = Math.max(0, cop.ramCooldown - dt);

        if (cop.stunTimer > 0) {
          cop.stunTimer -= dt;
          cop.vx *= Math.exp(-3.5 * dt);
          cop.vy *= Math.exp(-3.5 * dt);
          cop.x += cop.vx * dt;
          cop.y += cop.vy * dt;
          cop.angle += dt * 4.5;
          continue;
        }

        // Pursuit AI with lead prediction + obstacle avoidance
        const dxP = p.x - cop.x;
        const dyP = p.y - cop.y;
        const distP = Math.hypot(dxP, dyP);

        if (distP < 380 && this.started) {
          this.audio.playSirenBlip();
        }

        // Respawn police closer if player outran them far away
        if (distP > 1550) {
          const pt = this._randomRoadPoint(620);
          cop.x = pt.x;
          cop.y = pt.y;
          cop.vx = 0;
          cop.vy = 0;
          continue;
        }

        const lead = clamp(distP / 460, 0.1, 0.75);
        const aimX = p.x + p.vx * lead * 0.55;
        const aimY = p.y + p.vy * lead * 0.55;
        let targetAngle = Math.atan2(aimY - cop.y, aimX - cop.x);

        // Simple 3-ray building avoidance for police
        const cF = this._raycastClearance(cop.x, cop.y, cop.angle, 160);
        if (cF < 0.75) {
          const cL = this._raycastClearance(cop.x, cop.y, cop.angle - 0.65, 160);
          const cR = this._raycastClearance(cop.x, cop.y, cop.angle + 0.65, 160);
          targetAngle = cop.angle + (cR > cL ? 1.15 : -1.15);
        }

        const diff = wrapAngle(targetAngle - cop.angle);
        cop.angle = wrapAngle(cop.angle + clamp(diff, -3.4 * dt, 3.4 * dt));

        const aggroBoost = this.modeIndex === 2 ? 1.12 : 0.96 + this.wantedStars * 0.03;
        const desiredSpeed = cop.maxSpeed * aggroBoost;
        cop.vx = lerp(cop.vx, Math.cos(cop.angle) * desiredSpeed, 1 - Math.exp(-3.6 * dt));
        cop.vy = lerp(cop.vy, Math.sin(cop.angle) * desiredSpeed, 1 - Math.exp(-3.6 * dt));

        cop.x += cop.vx * dt;
        cop.y += cop.vy * dt;

        // Keep police outside buildings
        cop.x = clamp(cop.x, 24, w.worldW - 24);
        cop.y = clamp(cop.y, 24, w.worldH - 24);
        const hitB = this._pointInBuilding(cop.x, cop.y, 14);
        if (hitB) {
          const cx = hitB.x + hitB.w * 0.5;
          const cy = hitB.y + hitB.d * 0.5;
          const pushA = Math.atan2(cop.y - cy, cop.x - cx);
          cop.x += Math.cos(pushA) * 18;
          cop.y += Math.sin(pushA) * 18;
          cop.vx *= 0.4;
          cop.vy *= 0.4;
        }

        // Player <-> Police collision & Near-Miss
        if (p.z < 16) {
          const cd = Math.hypot(p.x - cop.x, p.y - cop.y);
          if (cd < 34) {
            const nx = cd > 0.1 ? (p.x - cop.x) / cd : 1;
            const ny = cd > 0.1 ? (p.y - cop.y) / cd : 0;
            const ov = 34 - cd;
            p.x += nx * ov * 0.65;
            p.y += ny * ov * 0.65;
            cop.x -= nx * ov * 0.45;
            cop.y -= ny * ov * 0.45;

            if (p.overdriveTimer > 0) {
              // Overdrive blasts police cruiser back!
              cop.stunTimer = 3.2;
              cop.vx = -nx * 420;
              cop.vy = -ny * 420;
              this.score += 400 * p.flowLevel;
              this.audio.playCrash(true);
              this.spawnBurst(cop.x, cop.y, "#ffd166", 14, 70, 240, 3);
            } else if (cop.ramCooldown <= 0) {
              cop.ramCooldown = 0.75;
              p.vx += nx * 165;
              p.vy += ny * 165;
              cop.vx -= nx * 130;
              cop.vy -= ny * 130;
              this.cam.shake = Math.max(this.cam.shake, 10);
              this.spawnBurst((p.x + cop.x) * 0.5, (p.y + cop.y) * 0.5, "#ff3b5c", 14, 60, 210, 3);
              this.audio.playCrash(true);
              if (this.started && p.invulnTimer <= 0 && (this.modeIndex === 0 || this.modeIndex === 2)) {
                const dmg = cop.heavy ? 16 : 11;
                p.hp = Math.max(0, p.hp - dmg);
                p.invulnTimer = 0.55;
                if (p.hp <= 0) {
                  this._finishRun("BUSTED BY 5-STAR POLICE", "被五星赛博警队拦截");
                  return;
                }
              }
            }
          } else if (cd < 76 && p.speed > 240 && cop.nearMissCooldown <= 0) {
            cop.nearMissCooldown = 2.2;
            this.nearMissCount++;
            p.nitro = Math.min(100, p.nitro + 22);
            p.empCharge = Math.min(100, p.empCharge + 10);
            p.flowTimer = Math.max(p.flowTimer, p.flowMaxTimer);
            const bonus = 320 * p.flowLevel;
            this.score += bonus;
            this.audio.playNearMiss();
            this.pushCallout(
              this._t("POLICE DODGE! +NITRO +" + bonus, "警车擦身! +氮气 +" + bonus),
              "pink"
            );
          }
        }
      }
    }

    _updateEffects(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= Math.exp(-3.5 * dt);
        pt.vy *= Math.exp(-3.5 * dt);
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 7.5) + 120 * dt;
        sw.alpha -= dt * 2.1;
        if (sw.alpha <= 0 || sw.r >= sw.maxR) this.shockwaves.splice(i, 1);
      }

      for (let i = this.skidmarks.length - 1; i >= 0; i--) {
        this.skidmarks[i].alpha -= dt * 0.08;
        if (this.skidmarks[i].alpha <= 0.02) this.skidmarks.splice(i, 1);
      }

      // Update Zero-Allocation Pooled 6-City Synchronized Weather Layer
      const syncWeather = this.worldSim.weather;
      const vw = this.viewW;
      const vh = this.viewH;
      const pool = this.weatherPool;
      for (let i = 0; i < pool.length; i++) {
        const wp = pool[i];
        if (!wp.active) continue;
        wp.phase += dt * (syncWeather === "festival_lights" ? 4.2 : 2.6);
        if (syncWeather === "cyber_fog") {
          wp.x += (32 + Math.sin(wp.phase * 0.5) * 18) * wp.speed * dt;
          wp.y += Math.cos(wp.phase * 0.4) * 14 * dt;
        } else if (syncWeather === "harbor_storm") {
          wp.x -= 340 * wp.speed * dt;
          wp.y += 780 * wp.speed * dt;
        } else if (syncWeather === "festival_lights") {
          if ((i & 3) === 0) {
            // Rising firework sparks
            wp.x += Math.sin(wp.phase * 1.4) * 45 * dt;
            wp.y -= 150 * wp.speed * dt;
          } else {
            // Drifting glowing festival confetti
            wp.x += (Math.sin(wp.phase) * 58 - 34) * wp.speed * dt;
            wp.y += 108 * wp.speed * dt;
          }
        } else {
          // neon_rain: crisp diagonal cyan-magenta rain streaks
          wp.x -= 185 * wp.speed * dt;
          wp.y += 610 * wp.speed * dt;
        }
        if (wp.y > vh + 28) { wp.y = -22; wp.x = Math.random() * (vw + 140); }
        if (wp.y < -28) { wp.y = vh + 22; wp.x = Math.random() * vw; }
        if (wp.x < -48) { wp.x = vw + 28; }
        if (wp.x > vw + 160) { wp.x = -32; }
      }

      // Pooled wet asphalt splash rings (zero allocations)
      if ((syncWeather === "neon_rain" || syncWeather === "harbor_storm") && Math.random() < (syncWeather === "harbor_storm" ? 0.58 : 0.36)) {
        this._spawnPooledSplash(
          this.cam.x + (Math.random() - 0.5) * vw * 0.9,
          this.cam.y + (Math.random() - 0.5) * vh * 0.9
        );
      }
      for (let i = 0; i < this.splashPool.length; i++) {
        const sr = this.splashPool[i];
        if (!sr.active) continue;
        sr.r += dt * 34;
        sr.alpha -= dt * 0.92;
        if (sr.alpha <= 0) sr.active = false;
      }
    }

    // =========================================================================
    // 10. 2.5D EXTRUDED CYBERPUNK CANVAS RENDERER (60 FPS)
    // =========================================================================
    _render() {
      const ctx = this.ctx;
      const w = this.world;
      const cfg = w.cfg;
      const col = cfg.colors;
      const vw = this.viewW;
      const vh = this.viewH;
      const cx = vw * 0.5;
      const cy = vh * 0.5;
      const camX = this.cam.x + this.cam.shakeX;
      const camY = this.cam.y + this.cam.shakeY;
      const zoom = this.cam.zoom;

      // Clear background
      ctx.fillStyle = col.bg;
      ctx.fillRect(0, 0, vw, vh);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(zoom, zoom);
      ctx.translate(-camX, -camY);

      // Visible world bounds for culling
      const pad = 280;
      const minX = camX - (vw * 0.5) / zoom - pad;
      const maxX = camX + (vw * 0.5) / zoom + pad;
      const minY = camY - (vh * 0.5) / zoom - pad;
      const maxY = camY + (vh * 0.5) / zoom + pad;

      // 1. Road Surface & Neon Grid
      this._drawRoadsAndPlazas(ctx, w, minX, maxX, minY, maxY);

      // 2. Wet Rain Asphalt Splashes & Skidmarks
      this._drawRoadFX(ctx, col);

      // 3. Stunt Ramps, Cash Orbs, Repair Crates & Checkpoint Base
      this._drawRampsAndPickups(ctx, w, minX, maxX, minY, maxY);

      // 4. Vehicles (Traffic, Multiplayer Ghost Citizens, Police, Player)
      for (let i = 0; i < this.traffic.length; i++) {
        const tr = this.traffic[i];
        if (tr.x > minX && tr.x < maxX && tr.y > minY && tr.y < maxY) {
          this._drawTrafficCar(ctx, tr);
        }
      }
      this._drawGhostCitizens(ctx, minX, maxX, minY, maxY);
      for (let i = 0; i < this.police.length; i++) {
        const cop = this.police[i];
        if (cop.x > minX && cop.x < maxX && cop.y > minY && cop.y < maxY) {
          this._drawPoliceCar(ctx, cop);
        }
      }
      this._drawPlayerCar(ctx, this.player, col);

      // 5. Shockwaves & Particles on street level
      for (let i = 0; i < this.shockwaves.length; i++) {
        const sw = this.shockwaves[i];
        ctx.save();
        ctx.globalAlpha = clamp(sw.alpha, 0, 1);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < this.particles.length; i++) {
        const pt = this.particles[i];
        ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      // 6. 2.5D EXTRUDED SKYSCRAPERS WITH PERSPECTIVE HEIGHT PARALLAX!
      this._drawExtrudedBuildings(ctx, w, camX, camY, minX, maxX, minY, maxY);

      // 7. 2.5D Checkpoint Holographic Light Pillar (rises above rooftops!)
      if (this.checkpoint) {
        this._drawCheckpointPillar(ctx, this.checkpoint, camX, camY, col);
      }

      ctx.restore();

      // 8. Live 12x Persistent Day/Night Sky Lighting Tint (Dawn/Day/Dusk/Night/Midnight)
      this._drawDayNightLighting(ctx, vw, vh);

      // 9. Screen-space Pooled Synchronized Weather & Speed Lines
      this._drawScreenAtmosphere(ctx, vw, vh, col);

      // 10. Off-screen Waypoint Arrow pointing to Checkpoint
      if (this.checkpoint) {
        this._drawWaypointArrow(ctx, vw, vh, camX, camY, zoom, col);
      }
    }

    _drawRoadsAndPlazas(ctx, w, minX, maxX, minY, maxY) {
      const col = w.cfg.colors;

      // Full city asphalt pad
      ctx.fillStyle = col.asphalt;
      ctx.fillRect(0, 0, w.worldW, w.worldH);

      // Subtle wet-sheen avenue strips
      ctx.fillStyle = col.roadGlow;
      for (let r = 0; r < w.roadCentersY.length; r++) {
        const ry = w.roadCentersY[r];
        if (ry + w.roadW < minY || ry - w.roadW > maxY) continue;
        ctx.fillRect(0, ry - w.roadW * 0.38, w.worldW, w.roadW * 0.76);
      }
      for (let c = 0; c < w.roadCentersX.length; c++) {
        const rx = w.roadCentersX[c];
        if (rx + w.roadW < minX || rx - w.roadW > maxX) continue;
        ctx.fillRect(rx - w.roadW * 0.38, 0, w.roadW * 0.76, w.worldH);
      }

      // Dashed neon centerlines
      ctx.strokeStyle = col.lane;
      ctx.lineWidth = 3;
      ctx.setLineDash([24, 22]);
      ctx.beginPath();
      for (let r = 0; r < w.roadCentersY.length; r++) {
        const ry = w.roadCentersY[r];
        if (ry < minY || ry > maxY) continue;
        ctx.moveTo(Math.max(0, minX), ry);
        ctx.lineTo(Math.min(w.worldW, maxX), ry);
      }
      for (let c = 0; c < w.roadCentersX.length; c++) {
        const rx = w.roadCentersX[c];
        if (rx < minX || rx > maxX) continue;
        ctx.moveTo(rx, Math.max(0, minY));
        ctx.lineTo(rx, Math.min(w.worldH, maxY));
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // City block sidewalks & neon curbs
      for (let r = 0; r < w.rows; r++) {
        for (let c = 0; c < w.cols; c++) {
          const bx = w.roadW + c * w.stride;
          const by = w.roadW + r * w.stride;
          if (bx + w.blockSize < minX || bx > maxX || by + w.blockSize < minY || by > maxY) continue;
          ctx.fillStyle = col.bg;
          ctx.fillRect(bx, by, w.blockSize, w.blockSize);
          ctx.strokeStyle = col.curb;
          ctx.globalAlpha = 0.32;
          ctx.lineWidth = 2;
          ctx.strokeRect(bx + 1, by + 1, w.blockSize - 2, w.blockSize - 2);
          ctx.globalAlpha = 1;
        }
      }

      // Central Plaza neon grid
      for (let i = 0; i < w.plazas.length; i++) {
        const pl = w.plazas[i];
        ctx.strokeStyle = col.secondary;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 2;
        ctx.strokeRect(pl.x + 12, pl.y + 12, pl.w - 24, pl.h - 24);
        ctx.globalAlpha = 1;
      }

      // City-specific street signatures
      if (w.cfg.style === "pagoda") {
        // Sakura Oldtown glowing overhead lantern strings at intersections
        for (let r = 1; r < w.roadCentersY.length - 1; r++) {
          const ry = w.roadCentersY[r];
          if (ry < minY || ry > maxY) continue;
          for (let c = 1; c < w.roadCentersX.length - 1; c++) {
            const rx = w.roadCentersX[c];
            if (rx < minX || rx > maxX) continue;
            for (let k = -2; k <= 2; k++) {
              ctx.fillStyle = k % 2 === 0 ? "#ff3355" : "#ff6ec7";
              ctx.beginPath();
              ctx.arc(rx + k * 24, ry - 48, 3.6, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      } else if (w.cfg.style === "orbital") {
        // Orbital Wasteland plasma ion rings at major intersections
        ctx.strokeStyle = col.primary;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 2;
        for (let r = 1; r < w.roadCentersY.length - 1; r++) {
          const ry = w.roadCentersY[r];
          if (ry < minY || ry > maxY) continue;
          for (let c = 1; c < w.roadCentersX.length - 1; c++) {
            const rx = w.roadCentersX[c];
            if (rx < minX || rx > maxX) continue;
            ctx.beginPath();
            ctx.arc(rx, ry, 42, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      } else if (w.cfg.style === "dock") {
        // Harbor waterfront shimmer border along city perimeter
        ctx.fillStyle = "rgba(0, 255, 213, 0.12)";
        ctx.fillRect(0, 0, w.worldW, 24);
        ctx.fillRect(0, w.worldH - 24, w.worldW, 24);
      }

      // Streetlamp wet light pools (brighter multi-halo glow at Dusk / Night / Midnight!)
      const nightGlow = this.worldSim.clock ? this.worldSim.clock.nightFactor : 0.85;
      const outerLampR = 38 + nightGlow * 42;
      const outerLampAlpha = 0.04 + nightGlow * 0.14;
      for (let i = 0; i < w.streetLamps.length; i++) {
        const sl = w.streetLamps[i];
        if (sl.x < minX || sl.x > maxX || sl.y < minY || sl.y > maxY) continue;
        ctx.fillStyle = col.primary;
        ctx.globalAlpha = outerLampAlpha;
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, outerLampR, 0, Math.PI * 2);
        ctx.fill();
        if (nightGlow > 0.35) {
          ctx.fillStyle = "#fff4d2";
          ctx.globalAlpha = nightGlow * 0.22;
          ctx.beginPath();
          ctx.arc(sl.x, sl.y, 18 + nightGlow * 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = nightGlow > 0.45 ? "#ffffff" : col.primary;
        ctx.globalAlpha = 0.5 + nightGlow * 0.48;
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, 3.2 + nightGlow * 1.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Outer neon hologram perimeter fence
      ctx.strokeStyle = col.secondary;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w.worldW - 6, w.worldH - 6);
    }

    _drawRoadFX(ctx, col) {
      // Pooled wet asphalt rain splash rings (zero allocations)
      ctx.strokeStyle = col.primary;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < this.splashPool.length; i++) {
        const sr = this.splashPool[i];
        if (!sr.active) continue;
        ctx.globalAlpha = clamp(sr.alpha, 0, 1);
        ctx.beginPath();
        ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Glowing APEX Drift Skidmarks
      ctx.lineWidth = 3.2;
      for (let i = 0; i < this.skidmarks.length; i++) {
        const sk = this.skidmarks[i];
        ctx.globalAlpha = sk.alpha;
        ctx.strokeStyle = sk.color;
        ctx.beginPath();
        ctx.moveTo(sk.x1, sk.y1);
        ctx.lineTo(sk.x2, sk.y2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    _drawRampsAndPickups(ctx, w, minX, maxX, minY, maxY) {
      const col = w.cfg.colors;
      const t = this.elapsed;

      // Glowing Stunt Ramps
      for (let i = 0; i < w.ramps.length; i++) {
        const rp = w.ramps[i];
        if (rp.x < minX || rp.x > maxX || rp.y < minY || rp.y > maxY) continue;
        ctx.save();
        ctx.translate(rp.x, rp.y);
        ctx.rotate(rp.angle);
        ctx.fillStyle = "rgba(18, 28, 52, 0.9)";
        ctx.fillRect(-rp.w * 0.5, -rp.h * 0.5, rp.w, rp.h);
        ctx.strokeStyle = col.secondary;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-rp.w * 0.5, -rp.h * 0.5, rp.w, rp.h);
        // Animated launch chevrons
        for (let k = -1; k <= 1; k++) {
          const shift = ((t * 48 + k * 24 + 48) % 66) - 33;
          ctx.strokeStyle = k === 0 ? "#ffd166" : col.primary;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(shift - 8, -11);
          ctx.lineTo(shift + 5, 0);
          ctx.lineTo(shift - 8, 11);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Cash Orbs
      for (let i = 0; i < this.cashOrbs.length; i++) {
        const orb = this.cashOrbs[i];
        if (orb.x < minX || orb.x > maxX || orb.y < minY || orb.y > maxY) continue;
        const pulse = 1 + Math.sin(orb.phase) * 0.18;
        ctx.fillStyle = "rgba(46, 242, 162, 0.22)";
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, 17 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#2ef2a2";
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, 7.5 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#061412";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", orb.x, orb.y + 0.5);
      }

      // Survival Repair Crates
      for (let i = 0; i < this.repairCrates.length; i++) {
        const cr = this.repairCrates[i];
        const pulse = 1 + Math.sin(cr.phase) * 0.15;
        ctx.save();
        ctx.translate(cr.x, cr.y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = "rgba(46, 242, 162, 0.28)";
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#0d2820";
        ctx.strokeStyle = "#2ef2a2";
        ctx.lineWidth = 2.5;
        ctx.fillRect(-12, -12, 24, 24);
        ctx.strokeRect(-12, -12, 24, 24);
        ctx.fillStyle = "#2ef2a2";
        ctx.fillRect(-3, -8, 6, 16);
        ctx.fillRect(-8, -3, 16, 6);
        ctx.restore();
      }

      // Checkpoint Asphalt Ring
      if (this.checkpoint) {
        const cp = this.checkpoint;
        const rPulse = cp.radius + Math.sin(cp.pulse) * 6;
        ctx.save();
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, rPulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(255, 209, 102, 0.14)";
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, rPulse * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    _drawTrafficCar(ctx, tr) {
      ctx.save();
      ctx.translate(tr.x, tr.y);
      ctx.rotate(tr.angle);

      // Soft ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(-tr.length * 0.5 + 3, -tr.width * 0.5 + 4, tr.length, tr.width);

      // Headlight beam on wet road (intensifies at Dusk / Night / Midnight!)
      const nightGlow = this.worldSim.clock ? this.worldSim.clock.nightFactor : 0.85;
      const beamLen = 36 + nightGlow * 54;
      ctx.fillStyle = "rgba(255, 246, 210, " + (0.04 + nightGlow * 0.22).toFixed(2) + ")";
      ctx.beginPath();
      ctx.moveTo(tr.length * 0.48, -tr.width * 0.35);
      ctx.lineTo(tr.length * 0.48 + beamLen, -tr.width * (0.72 + nightGlow * 0.45));
      ctx.lineTo(tr.length * 0.48 + beamLen, tr.width * (0.72 + nightGlow * 0.45));
      ctx.lineTo(tr.length * 0.48, tr.width * 0.35);
      ctx.closePath();
      ctx.fill();

      // Chassis
      ctx.fillStyle = tr.color;
      ctx.fillRect(-tr.length * 0.5, -tr.width * 0.5, tr.length, tr.width);
      // Cabin roof
      ctx.fillStyle = "rgba(10, 16, 30, 0.78)";
      ctx.fillRect(-tr.length * 0.22, -tr.width * 0.36, tr.length * 0.46, tr.width * 0.72);
      // Neon side trim
      ctx.fillStyle = tr.trim;
      ctx.fillRect(-tr.length * 0.42, -tr.width * 0.5, tr.length * 0.84, 2);
      ctx.fillRect(-tr.length * 0.42, tr.width * 0.5 - 2, tr.length * 0.84, 2);
      // Tail lights
      ctx.fillStyle = "#ff3b5c";
      ctx.fillRect(-tr.length * 0.5, -tr.width * 0.42, 3, tr.width * 0.84);
      ctx.restore();
    }

    _drawGhostCitizens(ctx, minX, maxX, minY, maxY) {
      const nightGlow = this.worldSim.clock ? this.worldSim.clock.nightFactor : 0.85;
      for (let i = 0; i < this.ghostCitizens.length; i++) {
        const g = this.ghostCitizens[i];
        if (g.x < minX || g.x > maxX || g.y < minY || g.y > maxY) continue;

        const pulse = 1 + Math.sin(g.pulsePhase) * 0.1;

        ctx.save();
        ctx.translate(g.x, g.y);

        // Pulsing cyan-ringed multiplayer hologram aura
        ctx.strokeStyle = "#00f0ff";
        ctx.globalAlpha = 0.52 + Math.sin(g.pulsePhase) * 0.18;
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(0, 0, 29 * pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "rgba(0, 240, 255, 0.12)";
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();

        // Rotated translucent ghost supercar body
        ctx.save();
        ctx.rotate(g.angle);

        // Night headlight cone for ghost citizens
        if (nightGlow > 0.25) {
          ctx.fillStyle = "rgba(0, 240, 255, " + (nightGlow * 0.18).toFixed(2) + ")";
          ctx.beginPath();
          ctx.moveTo(20, -7);
          ctx.lineTo(20 + 68 * nightGlow, -24);
          ctx.lineTo(20 + 68 * nightGlow, 24);
          ctx.lineTo(20, 7);
          ctx.closePath();
          ctx.fill();
        }

        ctx.globalAlpha = 0.68;
        ctx.fillStyle = "rgba(12, 32, 54, 0.85)";
        ctx.strokeStyle = "#00f0ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(22, -7);
        ctx.lineTo(22, 7);
        ctx.lineTo(10, 11);
        ctx.lineTo(-21, 10);
        ctx.lineTo(-21, -10);
        ctx.lineTo(10, -11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Ghost canopy & cyan thruster bar
        ctx.fillStyle = "rgba(0, 240, 255, 0.36)";
        ctx.fillRect(-8, -6, 15, 12);
        ctx.fillStyle = "#5cf7ff";
        ctx.fillRect(-21, -8, 3, 16);
        ctx.restore();

        // Crisp floating Citizen Username & Age tag above ghost car
        const tagText = g.username + " · Age " + Math.floor(g.age);
        ctx.globalAlpha = 0.94;
        ctx.font = "bold 10px monospace";
        const tw = Math.max(76, ctx.measureText(tagText).width + 12);
        const th = 16;
        const tx = -tw * 0.5;
        const ty = -42;
        ctx.fillStyle = "rgba(6, 14, 28, 0.86)";
        ctx.fillRect(tx, ty, tw, th);
        ctx.strokeStyle = g.isRemote ? "#2ef2a2" : "#00f0ff";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(tx, ty, tw, th);
        ctx.fillStyle = g.isRemote ? "#b8ffe1" : "#c4fbff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(tagText, 0, ty + th * 0.5 + 0.5);

        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    _drawPoliceCar(ctx, cop) {
      ctx.save();
      ctx.translate(cop.x, cop.y);
      ctx.rotate(cop.angle);

      const flashRed = Math.sin(cop.sirenPhase) > 0;
      const lightColor = cop.stunTimer > 0 ? "#00f0ff" : (flashRed ? "#ff2a55" : "#2e9dff");

      // Wet road siren reflection pool
      ctx.fillStyle = lightColor;
      ctx.globalAlpha = cop.stunTimer > 0 ? 0.16 : 0.24;
      ctx.beginPath();
      ctx.arc(0, 0, cop.heavy ? 54 : 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(-cop.length * 0.5 + 3, -cop.width * 0.5 + 4, cop.length, cop.width);

      // Tactical black & white interceptor body
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-cop.length * 0.5, -cop.width * 0.5, cop.length, cop.width);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(-cop.length * 0.18, -cop.width * 0.46, cop.length * 0.42, cop.width * 0.92);
      ctx.strokeStyle = lightColor;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-cop.length * 0.5, -cop.width * 0.5, cop.length, cop.width);

      // Dual red/blue lightbar
      ctx.fillStyle = flashRed ? "#ff2a55" : "#224477";
      ctx.fillRect(-3, -cop.width * 0.4, 7, cop.width * 0.38);
      ctx.fillStyle = flashRed ? "#551122" : "#2e9dff";
      ctx.fillRect(-3, 1, 7, cop.width * 0.38);

      // EMP Stun electric ring
      if (cop.stunTimer > 0) {
        ctx.strokeStyle = "#00f0ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 26 + Math.sin(this.elapsed * 26) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawPlayerCar(ctx, p, col) {
      const fColor = FLOW_COLORS[Math.min(FLOW_COLORS.length - 1, p.flowLevel - 1)];
      const airScale = 1 + p.z * 0.0052;

      // Ground drop shadow (shifts away as car launches vertically!)
      ctx.save();
      ctx.translate(p.x + p.z * 0.35 + 4, p.y + p.z * 0.45 + 5);
      ctx.rotate(p.angle);
      ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
      ctx.fillRect(-p.length * 0.5, -p.width * 0.5, p.length, p.width);
      ctx.restore();

      ctx.save();
      ctx.translate(p.x, p.y - p.z * 0.35);
      ctx.scale(airScale, airScale);
      ctx.rotate(p.angle);

      // Underglow aura synced with APEX FLOW color
      ctx.fillStyle = p.overdriveTimer > 0 ? "#ffd166" : fColor;
      ctx.globalAlpha = p.overdriveTimer > 0 ? 0.32 : (0.16 + p.flowLevel * 0.018);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.length * 0.72, p.width * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Headlight cones on wet asphalt (piercing dual beams at Dusk / Night / Midnight!)
      const nightGlow = this.worldSim.clock ? this.worldSim.clock.nightFactor : 0.85;
      const headLen = 92 + nightGlow * 95;
      const headSpread = 1.25 + nightGlow * 0.75;
      ctx.fillStyle = "rgba(190, 248, 255, " + (0.07 + nightGlow * 0.25).toFixed(2) + ")";
      ctx.beginPath();
      ctx.moveTo(p.length * 0.46, -p.width * 0.36);
      ctx.lineTo(p.length * 0.46 + headLen, -p.width * headSpread);
      ctx.lineTo(p.length * 0.46 + headLen, p.width * headSpread);
      ctx.lineTo(p.length * 0.46, p.width * 0.36);
      ctx.closePath();
      ctx.fill();
      if (nightGlow > 0.35) {
        ctx.fillStyle = "rgba(255, 252, 232, " + (nightGlow * 0.16).toFixed(2) + ")";
        ctx.beginPath();
        ctx.moveTo(p.length * 0.48, -p.width * 0.26);
        ctx.lineTo(p.length * 0.48 + headLen * 0.72, -p.width * 0.7);
        ctx.lineTo(p.length * 0.48 + headLen * 0.72, p.width * 0.7);
        ctx.lineTo(p.length * 0.48, p.width * 0.26);
        ctx.closePath();
        ctx.fill();
      }

      // Boost / Overdrive twin afterburner flames
      if (p.boosting || p.overdriveTimer > 0) {
        const flLen = 18 + Math.random() * 18;
        ctx.fillStyle = p.overdriveTimer > 0 ? "#ffd166" : col.primary;
        ctx.beginPath();
        ctx.moveTo(-p.length * 0.5, -7);
        ctx.lineTo(-p.length * 0.5 - flLen, -4);
        ctx.lineTo(-p.length * 0.5, -1);
        ctx.moveTo(-p.length * 0.5, 1);
        ctx.lineTo(-p.length * 0.5 - flLen, 4);
        ctx.lineTo(-p.length * 0.5, 7);
        ctx.fill();
      }

      // Cyberpunk Supercar Wedge Silhouette
      ctx.fillStyle = "#10192e";
      ctx.beginPath();
      ctx.moveTo(p.length * 0.54, -p.width * 0.34);
      ctx.lineTo(p.length * 0.54, p.width * 0.34);
      ctx.lineTo(p.length * 0.25, p.width * 0.52);
      ctx.lineTo(-p.length * 0.5, p.width * 0.48);
      ctx.lineTo(-p.length * 0.5, -p.width * 0.48);
      ctx.lineTo(p.length * 0.25, -p.width * 0.52);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = p.overdriveTimer > 0 ? "#ffd166" : fColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Cockpit glass canopy
      ctx.fillStyle = "#060b16";
      ctx.beginPath();
      ctx.moveTo(p.length * 0.16, -p.width * 0.3);
      ctx.lineTo(p.length * 0.16, p.width * 0.3);
      ctx.lineTo(-p.length * 0.22, p.width * 0.34);
      ctx.lineTo(-p.length * 0.22, -p.width * 0.34);
      ctx.closePath();
      ctx.fill();

      // Rear glowing lightbar
      ctx.fillStyle = "#ff2a9d";
      ctx.fillRect(-p.length * 0.5, -p.width * 0.44, 3.5, p.width * 0.88);
      // Front LED DRLs
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(p.length * 0.46, -p.width * 0.34, 3.5, 5);
      ctx.fillRect(p.length * 0.46, p.width * 0.34 - 5, 3.5, 5);

      // EMP Overdrive Energy Shield ring
      if (p.overdriveTimer > 0) {
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, 32, this.elapsed * 4, this.elapsed * 4 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
    }

    _drawExtrudedBuildings(ctx, w, camX, camY, minX, maxX, minY, maxY) {
      const col = w.cfg.colors;
      const blds = w.buildings;
      const visible = [];

      for (let i = 0; i < blds.length; i++) {
        const b = blds[i];
        if (b.x + b.w < minX || b.x > maxX || b.y + b.d < minY || b.y > maxY) continue;
        const bcx = b.x + b.w * 0.5;
        const bcy = b.y + b.d * 0.5;
        visible.push({ b, dSq: distSq(bcx, bcy, camX, camY) });
      }

      // Painter's algorithm: farthest from camera first so closer towers overlap naturally!
      visible.sort((a, b) => b.dSq - a.dSq);

      const pFactor = 0.00145; // Perspective extrusion scale
      const px = this.player.x;
      const py = this.player.y;

      for (let i = 0; i < visible.length; i++) {
        const b = visible[i].b;
        const ext = 1 + b.h * pFactor;

        const bx1 = b.x;
        const by1 = b.y;
        const bx2 = b.x + b.w;
        const by2 = b.y + b.d;

        const rx1 = camX + (bx1 - camX) * ext;
        const ry1 = camY + (by1 - camY) * ext;
        const rx2 = camX + (bx2 - camX) * ext;
        const ry2 = camY + (by2 - camY) * ext;

        // If roof visually overhangs the player car, slightly soften roof opacity for clarity
        const overhangsPlayer = px > rx1 - 24 && px < rx2 + 24 && py > ry1 - 24 && py < ry2 + 24;
        ctx.globalAlpha = overhangsPlayer ? 0.58 : 0.96;

        // Draw only visible side faces facing toward the camera
        if (camY > by2) {
          this._drawFacadeQuad(ctx, bx1, by2, bx2, by2, rx2, ry2, rx1, ry1, col.wallLight, b.winColor, b.neon, true);
        } else if (camY < by1) {
          this._drawFacadeQuad(ctx, bx1, by1, bx2, by1, rx2, ry1, rx1, ry1, col.wallDark, b.winColor, b.neon, true);
        }

        if (camX > bx2) {
          this._drawFacadeQuad(ctx, bx2, by1, bx2, by2, rx2, ry2, rx2, ry1, col.wallDark, b.winColor, b.neon, false);
        } else if (camX < bx1) {
          this._drawFacadeQuad(ctx, bx1, by1, bx1, by2, rx1, ry2, rx1, ry1, col.wallLight, b.winColor, b.neon, false);
        }

        // Rooftop plane
        const rw = rx2 - rx1;
        const rd = ry2 - ry1;
        ctx.fillStyle = col.roof;
        ctx.fillRect(rx1, ry1, rw, rd);

        // Glowing Neon Roof Perimeter Trim
        ctx.strokeStyle = b.neon;
        ctx.lineWidth = b.landmark ? 3.2 : 2.1;
        ctx.strokeRect(rx1, ry1, rw, rd);

        // City-specific rooftop accents (Casino marquees & Foundry molten vents)
        if (w.cfg.style === "casino" && rw > 60 && rd > 60) {
          const phase = Math.floor(this.elapsed * 5 + b.winSeed) % 2;
          ctx.fillStyle = phase === 0 ? "#ffd166" : "#06d6a0";
          for (let m = 0; m < 4; m++) {
            const mx = lerp(rx1 + 10, rx2 - 10, m / 3);
            ctx.fillRect(mx - 2, ry1 + 4, 4, 4);
            ctx.fillRect(mx - 2, ry2 - 8, 4, 4);
          }
        } else if (w.cfg.style === "industrial" && rw > 55 && rd > 55) {
          const glow = 0.35 + Math.sin(this.elapsed * 4 + b.winSeed) * 0.2;
          ctx.fillStyle = "rgba(255, 90, 0, " + glow.toFixed(2) + ")";
          ctx.beginPath();
          ctx.arc(rx1 + rw * 0.5, ry1 + rd * 0.5, Math.min(rw, rd) * 0.18, 0, Math.PI * 2);
          ctx.fill();
        }

        // Inner mechanical roof detail or Sakura Pagoda tier!
        if (b.tiered && rw > 54 && rd > 54) {
          const inset = 0.22;
          const tx1 = rx1 + rw * inset;
          const ty1 = ry1 + rd * inset;
          const tw = rw * (1 - inset * 2);
          const td = rd * (1 - inset * 2);
          ctx.fillStyle = col.wallLight;
          ctx.fillRect(tx1, ty1, tw, td);
          ctx.strokeStyle = b.neonAlt;
          ctx.lineWidth = 1.8;
          ctx.strokeRect(tx1, ty1, tw, td);
        } else if (b.hasHelipad && rw > 80 && rd > 80) {
          const hcx = rx1 + rw * 0.5;
          const hcy = ry1 + rd * 0.5;
          const hr = Math.min(rw, rd) * 0.28;
          ctx.strokeStyle = "#ffd166";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(hcx, hcy, hr, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#ffd166";
          ctx.font = "bold " + Math.round(hr * 1.1) + "px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("H", hcx, hcy + 1);
        } else if (rw > 48 && rd > 48) {
          // Subtle rooftop HVAC box + blinking aviation beacon
          ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
          ctx.fillRect(rx1 + rw * 0.16, ry1 + rd * 0.16, rw * 0.34, rd * 0.28);
          if ((b.winSeed & 3) === 0) {
            const blink = Math.sin(this.elapsed * 4 + b.winSeed) > 0.1;
            ctx.fillStyle = blink ? "#ff3b5c" : "#4a1220";
            ctx.beginPath();
            ctx.arc(rx2 - 12, ry1 + 12, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Holo-billboard sign on rooftop edge
        if (b.billboard && rw > 76 && rd > 52) {
          const bw = Math.min(rw * 0.78, 96);
          const bh = 18;
          const bx = rx1 + (rw - bw) * 0.5;
          const by = ry1 + rd * 0.5 - bh * 0.5;
          ctx.fillStyle = "rgba(6, 10, 22, 0.86)";
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeStyle = b.neon;
          ctx.lineWidth = 1.4;
          ctx.strokeRect(bx, by, bw, bh);
          ctx.fillStyle = b.neon;
          ctx.font = "bold 10px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(b.billboard, bx + bw * 0.5, by + bh * 0.5 + 0.5);
        }
      }
      ctx.globalAlpha = 1;
    }

    _drawFacadeQuad(ctx, x1, y1, x2, y2, x3, y3, x4, y4, wallColor, winColor, neonColor, isHoriz) {
      ctx.fillStyle = wallColor;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.closePath();
      ctx.fill();

      // Illuminated cyberpunk window strips interpolated across wall height (brighter at night)
      const nightGlow = this.worldSim.clock ? this.worldSim.clock.nightFactor : 0.85;
      ctx.strokeStyle = winColor;
      ctx.lineWidth = 1.4;
      const floors = 4;
      for (let f = 1; f <= floors; f++) {
        const t = f / (floors + 1);
        const lx = lerp(x1, x4, t);
        const ly = lerp(y1, y4, t);
        const rx = lerp(x2, x3, t);
        const ry = lerp(y2, y3, t);
        ctx.globalAlpha = 0.24 + nightGlow * 0.34;
        ctx.beginPath();
        ctx.moveTo(lerp(lx, rx, 0.1), lerp(ly, ry, 0.1));
        ctx.lineTo(lerp(lx, rx, 0.9), lerp(ly, ry, 0.9));
        ctx.stroke();
      }

      // Vertical edge accent line
      ctx.globalAlpha = isHoriz ? 0.45 : 0.32;
      ctx.strokeStyle = neonColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x4, y4);
      ctx.moveTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.stroke();
      ctx.globalAlpha = 0.96;
    }

    _drawCheckpointPillar(ctx, cp, camX, camY, col) {
      const topX = camX + (cp.x - camX) * 1.55;
      const topY = camY + (cp.y - camY) * 1.55;
      const grad = ctx.createLinearGradient(cp.x, cp.y, topX, topY);
      grad.addColorStop(0, "rgba(255, 209, 102, 0.55)");
      grad.addColorStop(0.5, col.primary);
      grad.addColorStop(1, "rgba(0, 240, 255, 0)");

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cp.x, cp.y);
      ctx.lineTo(topX, topY);
      ctx.stroke();

      ctx.strokeStyle = "#ffffff";
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cp.x, cp.y);
      ctx.lineTo(topX, topY);
      ctx.stroke();
      ctx.restore();
    }

    _drawDayNightLighting(ctx, vw, vh) {
      const clk = this.worldSim.clock;
      if (!clk) return;
      const phase = clk.phase;
      ctx.save();

      if (phase === "dawn") {
        // Warm cyber-amber dawn horizon wash
        const grad = ctx.createLinearGradient(0, 0, 0, vh);
        grad.addColorStop(0, "rgba(42, 34, 92, 0.18)");
        grad.addColorStop(0.55, "rgba(255, 146, 92, 0.10)");
        grad.addColorStop(1, "rgba(255, 184, 108, 0.14)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, vw, vh);
      } else if (phase === "day") {
        // Crisp sunlit daytime clarity lift
        ctx.globalCompositeOperation = "screen";
        const grad = ctx.createLinearGradient(0, 0, vw, vh);
        grad.addColorStop(0, "rgba(130, 210, 255, 0.13)");
        grad.addColorStop(1, "rgba(255, 240, 200, 0.09)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, vw, vh);
      } else if (phase === "dusk") {
        // Synthwave magenta-orange twilight gradient
        const grad = ctx.createLinearGradient(0, 0, 0, vh);
        grad.addColorStop(0, "rgba(38, 16, 68, 0.24)");
        grad.addColorStop(0.55, "rgba(255, 64, 140, 0.12)");
        grad.addColorStop(1, "rgba(255, 136, 48, 0.16)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, vw, vh);
      } else if (phase === "night") {
        // Deep cobalt neon night tint
        ctx.fillStyle = "rgba(6, 12, 34, 0.24)";
        ctx.fillRect(0, 0, vw, vh);
      } else {
        // Midnight ultra-deep obsidian vignette
        const rad = ctx.createRadialGradient(vw * 0.5, vh * 0.5, Math.min(vw, vh) * 0.18, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.78);
        rad.addColorStop(0, "rgba(4, 8, 22, 0.18)");
        rad.addColorStop(1, "rgba(2, 4, 14, 0.42)");
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, vw, vh);
      }

      // Brief lightning sheet flash during harbor_storm
      if (this.lightningFlash > 0.01) {
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = "rgba(180, 245, 255, " + (this.lightningFlash * 0.34).toFixed(3) + ")";
        ctx.fillRect(0, 0, vw, vh);
      }

      ctx.restore();
    }

    _drawScreenAtmosphere(ctx, vw, vh, col) {
      const syncWeather = this.worldSim.weather;
      const pool = this.weatherPool;
      ctx.save();

      if (syncWeather === "cyber_fog") {
        // Layered drifting neon mist bands (zero-allocation pooled)
        for (let i = 0; i < pool.length; i++) {
          const wp = pool[i];
          if (!wp.active || (i & 3) !== 0) continue;
          const fogW = 140 + wp.size * 58;
          const fogH = 26 + wp.size * 12;
          ctx.fillStyle = (i & 4) === 0 ? "rgba(0, 240, 255, 0.065)" : "rgba(199, 125, 255, 0.055)";
          ctx.beginPath();
          ctx.ellipse(wp.x, wp.y, fogW * 0.5, fogH * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (syncWeather === "harbor_storm") {
        // Intense slanted aqua-electric storm squall streaks
        ctx.strokeStyle = "rgba(110, 255, 240, 0.52)";
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        for (let i = 0; i < pool.length; i++) {
          const wp = pool[i];
          if (!wp.active) continue;
          ctx.moveTo(wp.x, wp.y);
          ctx.lineTo(wp.x - wp.len * 0.58, wp.y + wp.len * 1.35);
        }
        ctx.stroke();
      } else if (syncWeather === "festival_lights") {
        // Vibrant festival confetti & rising glowing firework sparks
        for (let i = 0; i < pool.length; i++) {
          const wp = pool[i];
          if (!wp.active) continue;
          ctx.fillStyle = FESTIVAL_PALETTE[wp.colorIdx];
          if ((i & 3) === 0) {
            // Firework spark glow
            ctx.globalAlpha = 0.82;
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, wp.size * 0.95, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 0.24;
            ctx.beginPath();
            ctx.arc(wp.x, wp.y, wp.size * 2.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Twirling neon confetti ribbon
            ctx.globalAlpha = 0.82;
            ctx.save();
            ctx.translate(wp.x, wp.y);
            ctx.rotate(wp.phase);
            ctx.fillRect(-wp.size * 1.3, -wp.size * 0.55, wp.size * 2.6, wp.size * 1.1);
            ctx.restore();
          }
        }
        ctx.globalAlpha = 1;
      } else {
        // neon_rain: diagonal cyan-magenta cyberpunk rain streaks (2 batched strokes, zero allocations)
        ctx.lineWidth = 1.35;
        ctx.strokeStyle = "rgba(0, 240, 255, 0.46)";
        ctx.beginPath();
        for (let i = 0; i < pool.length; i += 2) {
          const wp = pool[i];
          if (!wp.active) continue;
          ctx.moveTo(wp.x, wp.y);
          ctx.lineTo(wp.x - wp.len * 0.3, wp.y + wp.len);
        }
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 42, 157, 0.40)";
        ctx.beginPath();
        for (let i = 1; i < pool.length; i += 2) {
          const wp = pool[i];
          if (!wp.active) continue;
          ctx.moveTo(wp.x, wp.y);
          ctx.lineTo(wp.x - wp.len * 0.3, wp.y + wp.len);
        }
        ctx.stroke();
      }

      // High-velocity neon speed lines when boosting or high FLOW!
      const p = this.player;
      if (p.speed > 420 || p.boosting || p.overdriveTimer > 0) {
        const intensity = clamp((p.speed - 380) / 360, 0.15, 0.65);
        const cx = vw * 0.5;
        const cy = vh * 0.5;
        ctx.strokeStyle = p.overdriveTimer > 0 ? "#ffd166" : FLOW_COLORS[p.flowLevel - 1];
        ctx.globalAlpha = intensity * 0.45;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + this.elapsed * 0.6;
          const r1 = Math.min(vw, vh) * 0.34;
          const r2 = Math.max(vw, vh) * 0.62;
          ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
          ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        }
        ctx.stroke();
      }

      ctx.restore();
    }

    _drawWaypointArrow(ctx, vw, vh, camX, camY, zoom, col) {
      const cp = this.checkpoint;
      const sx = vw * 0.5 + (cp.x - camX) * zoom;
      const sy = vh * 0.5 + (cp.y - camY) * zoom;
      if (sx > 60 && sx < vw - 60 && sy > 90 && sy < vh - 90) return;

      const ang = Math.atan2(sy - vh * 0.5, sx - vw * 0.5);
      const ax = vw * 0.5 + Math.cos(ang) * (vw * 0.5 - 64);
      const ay = vh * 0.5 + Math.sin(ang) * (vh * 0.5 - 110);
      const clampedX = clamp(ax, 54, vw - 54);
      const clampedY = clamp(ay, 118, vh - 140);
      const meters = Math.round(Math.hypot(cp.x - this.player.x, cp.y - this.player.y) * 0.35);

      ctx.save();
      ctx.translate(clampedX, clampedY);
      ctx.rotate(ang);
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = col.primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-10, -10);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-10, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = "#ffe6a3";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText(meters + "m", clampedX, clampedY + 22);
      ctx.restore();
    }

    _renderMinimap() {
      const mctx = this.miniCtx;
      const mw = this.miniCanvas.width;
      const mh = this.miniCanvas.height;
      const w = this.world;
      const col = w.cfg.colors;
      const sx = mw / w.worldW;
      const sy = mh / w.worldH;

      mctx.fillStyle = "rgba(6, 10, 22, 0.94)";
      mctx.fillRect(0, 0, mw, mh);

      // Draw city blocks
      mctx.fillStyle = col.wallLight;
      for (let i = 0; i < w.buildings.length; i++) {
        const b = w.buildings[i];
        mctx.fillRect(b.x * sx, b.y * sy, Math.max(2, b.w * sx), Math.max(2, b.d * sy));
      }

      // Cash dots
      mctx.fillStyle = "#2ef2a2";
      for (let i = 0; i < this.cashOrbs.length; i++) {
        const orb = this.cashOrbs[i];
        mctx.fillRect(orb.x * sx - 1, orb.y * sy - 1, 2.2, 2.2);
      }

      // Online / Ambient Ghost Citizen dots (cyan rings)
      mctx.strokeStyle = "#00f0ff";
      mctx.fillStyle = "rgba(0, 240, 255, 0.72)";
      mctx.lineWidth = 1.2;
      for (let i = 0; i < this.ghostCitizens.length; i++) {
        const g = this.ghostCitizens[i];
        mctx.beginPath();
        mctx.arc(g.x * sx, g.y * sy, 2.5, 0, Math.PI * 2);
        mctx.fill();
        mctx.stroke();
      }

      // Police flashing dots
      for (let i = 0; i < this.police.length; i++) {
        const cop = this.police[i];
        mctx.fillStyle = cop.stunTimer > 0 ? "#00f0ff" : (Math.sin(cop.sirenPhase) > 0 ? "#ff3b5c" : "#38bdf8");
        mctx.beginPath();
        mctx.arc(cop.x * sx, cop.y * sy, 3.2, 0, Math.PI * 2);
        mctx.fill();
      }

      // Checkpoint beacon pulse
      if (this.checkpoint) {
        mctx.strokeStyle = "#ffd166";
        mctx.lineWidth = 2;
        mctx.beginPath();
        mctx.arc(this.checkpoint.x * sx, this.checkpoint.y * sy, 5 + Math.sin(this.elapsed * 6) * 2, 0, Math.PI * 2);
        mctx.stroke();
      }

      // Player triangle
      const p = this.player;
      mctx.save();
      mctx.translate(p.x * sx, p.y * sy);
      mctx.rotate(p.angle);
      mctx.fillStyle = "#ffffff";
      mctx.beginPath();
      mctx.moveTo(6, 0);
      mctx.lineTo(-4, -4);
      mctx.lineTo(-4, 4);
      mctx.closePath();
      mctx.fill();
      mctx.restore();
    }

    // =========================================================================
    // 11. THROTTLED HUD UPDATES & MAIN 60 FPS GAME LOOP
    // =========================================================================
    _updateHUD() {
      const p = this.player;
      const city = CITIES[this.cityIndex];
      const rankInfo = computeStyleRank(this.score);

      this.dom.hudScore.textContent = Math.floor(this.score).toLocaleString();
      this.dom.hudTimer.textContent = formatTime(this.timer);
      this.dom.hudCash.textContent = "$" + Math.floor(this.cash).toLocaleString();

      this.dom.hudRank.textContent = rankInfo.rank;
      this.dom.hudRank.style.color = rankInfo.color;
      this.dom.rankRow.style.display = (this.modeIndex === 1 || this.modeIndex === 3) ? "flex" : "none";

      // Wanted Stars (pure DOM class toggling on pre-allocated star spans)
      for (let s = 0; s < this.starNodes.length; s++) {
        this.starNodes[s].className = (s + 1) <= this.wantedStars ? "star-on" : "star-off";
      }

      // 12x Persistent World Clock, Phase, Weather & Online Ghost Citizens HUD
      const clk = this.worldSim.clock;
      if (clk) {
        const seasonLbl = this.lang === "zh" ? clk.seasonZh : clk.season;
        this.dom.hudWorldClock.textContent =
          "Y" + clk.worldYear + " · " + seasonLbl + " · Day " + clk.dayOfYear + " · " + clk.timeStr + " (" + clk.timeScale + "×)";
        this.dom.hudWorldPhase.textContent = clk.phase.toUpperCase();
        this.dom.hudSyncDot.classList.toggle("offline", !this.worldSim.online);
      }

      const wMeta = SYNC_WEATHER_LABELS[this.worldSim.weather] || SYNC_WEATHER_LABELS.neon_rain;
      this.dom.hudWeatherTag.textContent = this.lang === "zh" ? wMeta.zh : wMeta.en;

      const remoteCount = this.worldSim.online
        ? Math.max(this.worldSim.onlineCount, this.ghostCitizens.filter((g) => g.isRemote).length)
        : this.ghostCitizens.length;
      this.dom.hudOnlineCount.textContent = this.worldSim.online
        ? this._t(remoteCount + " LIVE", remoteCount + " 在线")
        : this._t(remoteCount + " GHOSTS", remoteCount + " 巡航");

      // Citizen Age (1..500), Era & 30s Cloud Auto-Save HUD Pill
      const ageDisp = Math.floor(clamp(this.citizen.age, 1, 500));
      const era = resolveLifeEra(ageDisp);
      this.dom.hudCitizenAge.textContent = this.lang === "zh" ? ("年龄 " + ageDisp) : ("AGE " + ageDisp);
      this.dom.hudCitizenEra.textContent = this.lang === "zh" ? era.zh : era.en;
      this.dom.hudCitizenEra.style.color = era.color;
      this.dom.hudCitizenXp.textContent = this.citizen.xp.toLocaleString() + " XP";

      const cs = this.cloudSync.status;
      this.dom.hudCloudStatus.classList.toggle("synced", cs === "synced");
      this.dom.hudCloudStatus.classList.toggle("saving", cs === "saving");
      this.dom.hudCloudStatus.textContent =
        cs === "synced"
          ? this._t("CLOUD SAVED", "云端已存")
          : cs === "saving"
            ? this._t("SYNCING...", "同步中...")
            : this._t("LOCAL SAVE", "本地存档");

      const hpPct = Math.round(clamp(p.hp, 0, 100));
      this.dom.hudHpTxt.textContent = hpPct + "%";
      this.dom.hudHpBar.style.width = hpPct + "%";

      // Objective prompt per mode
      if (this.modeIndex === 0) {
        this.dom.hudObjective.textContent = this._t(
          "Checkpoint #" + (this.checkpointsCleared + 1) + " · Outrun Police",
          "冲向检查点 #" + (this.checkpointsCleared + 1) + " · 甩开警车"
        );
      } else if (this.modeIndex === 1) {
        this.dom.hudObjective.textContent = this._t(
          "Chain Drift FLOW x10 & Ramps -> SSS!",
          "漂移连段 FLOW x10 与飞跃冲击 SSS!"
        );
      } else if (this.modeIndex === 2) {
        this.dom.hudObjective.textContent = this._t(
          "5-Star Heat! Use [Q] EMP & Repair Crates",
          "五星通缉! 用 [Q] EMP 与绿箱续命"
        );
      } else {
        this.dom.hudObjective.textContent = this._t(
          "AI Tour: " + city.name + " (Next " + Math.ceil(this.showcaseSwitchTimer) + "s)",
          "AI巡航: " + city.zh + " (" + Math.ceil(this.showcaseSwitchTimer) + "秒换城)"
        );
      }

      // APEX Flow Gauge
      const fColor = FLOW_COLORS[p.flowLevel - 1];
      this.dom.hudFlowMult.textContent = "FLOW x" + p.flowLevel;
      this.dom.hudFlowMult.style.color = fColor;
      this.dom.flowPanel.classList.toggle("hot", p.flowLevel >= 4 && p.flowLevel < 9);
      this.dom.flowPanel.classList.toggle("maxed", p.flowLevel >= 9);

      let flowPct = 0;
      if (p.driftActive) {
        flowPct = clamp((p.driftCharge / 0.3) * 100, 12, 100);
        this.dom.hudFlowStatus.textContent = p.driftCharge >= 0.3
          ? this._t("RELEASE FOR SLINGSHOT!", "松开漂移触发弹射!")
          : this._t("BUILDING DRIFT...", "漂移蓄力中...");
      } else if (p.flowLevel > 1) {
        flowPct = clamp((p.flowTimer / p.flowMaxTimer) * 100, 0, 100);
        this.dom.hudFlowStatus.textContent = this._t("FLOW ACTIVE · CHAIN IT!", "连段生效 · 继续漂移!");
      } else {
        flowPct = 0;
        this.dom.hudFlowStatus.textContent = this._t("HOLD SPACE TO DRIFT", "按住空格漂移蓄流");
      }
      this.dom.hudFlowBar.style.width = Math.round(flowPct) + "%";
      this.dom.hudFlowSpeed.textContent = "TOP SPD +" + ((p.flowLevel - 1) * 5) + "%";
      this.dom.hudFlowBank.textContent = "DRIFT +" + Math.round(p.driftScore);

      // Speedometer, Nitro & EMP
      const kmh = Math.round(p.speed * 0.48);
      this.dom.hudSpeed.textContent = String(kmh);
      this.dom.hudFps.textContent = Math.round(this.fpsSmooth) + " FPS";

      const nPct = Math.round(clamp(p.nitro, 0, 100));
      this.dom.hudNitroTxt.textContent = p.overdriveTimer > 0 ? "MAX" : nPct + "%";
      this.dom.hudNitroBar.style.width = (p.overdriveTimer > 0 ? 100 : nPct) + "%";

      const ePct = Math.round(clamp(p.empCharge, 0, 100));
      this.dom.hudEmpTxt.textContent = p.overdriveTimer > 0 ? "ACTIVE" : (ePct >= 100 ? "READY" : ePct + "%");
      this.dom.hudEmpBar.style.width = (p.overdriveTimer > 0 ? 100 : ePct) + "%";
      this.dom.tEmp.classList.toggle("ready", ePct >= 100);
    }

    _loop(now) {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      const dt = clamp(rawDt, 0.001, 0.05);

      const instFps = rawDt > 0.001 ? 1 / rawDt : 60;
      this.fpsSmooth = lerp(this.fpsSmooth, clamp(instFps, 10, 144), 0.08);

      this._updateWorldClockAndSync(dt);
      this._updateBreachTimer(dt);
      this._update(dt);
      this._render();

      this.miniTick += dt;
      if (this.miniTick >= 0.05) {
        this.miniTick = 0;
        this._renderMinimap();
      }

      this.hudTick += dt;
      if (this.hudTick >= 0.075) {
        this.hudTick = 0;
        this._updateHUD();
      }

      requestAnimationFrame(this._loop);
    }
  }

  // Boot cleanly once DOM is ready
  function boot() {
    if (window.GTANeonV5) return;
    window.GTANeonV5 = {
      CITIES: CITIES,
      MODES: MODES,
      LIFE_ERAS: LIFE_ERAS,
      SYNC_WEATHER_ORDER: SYNC_WEATHER_ORDER,
      computeLocalWorldClock: computeLocalWorldClock,
      normalizeSyncWeather: normalizeSyncWeather,
      resolveLifeEra: resolveLifeEra,
      engine: new NeonCityV5Engine()
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
