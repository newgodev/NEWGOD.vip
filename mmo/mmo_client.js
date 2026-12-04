/* ============================================================================
 * GTA Neon City V5 — Persistent Real-World Account, Age 1-500 Life Dashboard
 * & Live 6-City Multiplayer Portal (Zero-CDN Pure Vanilla JS)
 *
 * Connects to server/world_server_v5.py (localhost:8765, same-origin host, or
 * any Google Colab Cloudflare Tunnel URL) with graceful OFFLINE PREVIEW mode.
 * ============================================================================ */
(function () {
  "use strict";

  // ==========================================================================
  // 1. CONSTANTS, API ENDPOINTS, 6 CITIES, HEROES, LIFE ERAS & LONGEVITY TIERS
  // ==========================================================================
  const WORLD_TIME_SCALE = 12; // 1 real hour = 12 in-game hours (2 real hours = 1 in-game day)
  const WORLD_START_YEAR = 2077;
  const DAYS_PER_WORLD_YEAR = 365;
  const MIN_LIFE_AGE = 1;
  const MAX_LIFE_AGE = 500;
  const MIN_START_AGE = 1;
  const MAX_START_AGE = 18;
  const WORLD_COORD_LIMIT = 1800;
  const WORLD_MIN_X = -1800;
  const WORLD_MAX_X = 1800;
  const WORLD_MIN_Z = -600;
  const WORLD_MAX_Z = 1800;
  const DEFAULT_LOCAL_SERVER = "http://localhost:8765";

  const API = {
    WORLD_STATUS: "/api/world/status",
    AUTH_REGISTER: "/api/auth/register",
    AUTH_LOGIN: "/api/auth/login",
    PLAYER_ME: "/api/player/me",
    PLAYER_SYNC: "/api/player/sync",
    PLAYER_LONGEVITY: "/api/player/longevity",
    PLAYER_REBIRTH: "/api/player/rebirth",
    WORLD_PLAYERS: "/api/world/players",
    WORLD_CHAT: "/api/world/chat",
    WORLD_PROPERTIES: "/api/world/properties",
    WORLD_PROPERTIES_BUY: "/api/world/properties/buy"
  };

  const STORAGE_KEYS = {
    LANG: "neon_v5_mmo_lang",
    SERVER_URL: "neon_v5_mmo_server_url",
    SESSION: "neon_v5_mmo_session_v1",
    OFFLINE_STATE: "neon_v5_mmo_offline_state_v1",
    LOCAL_EXTRAS: "neon_v5_mmo_local_extras_v1",
    GAME_HANDOFF: "neon_v5_mmo_handoff"
  };

  const CITIES = [
    {
      id: "downtown",
      indexId: "downtown",
      nameEn: "Neon Downtown",
      nameZh: "霓虹市中心",
      shortEn: "DOWNTOWN",
      shortZh: "市中心",
      ticker: "NEONCORP",
      spawnX: 0,
      spawnZ: 0,
      color: "#00f0ff",
      secondary: "#ff2a9d",
      gridCol: 1,
      gridRow: 0
    },
    {
      id: "harbor",
      indexId: "harbor",
      nameEn: "Cyber Harbor",
      nameZh: "賽博港灣",
      shortEn: "HARBOR",
      shortZh: "港灣",
      ticker: "HARBORX",
      spawnX: -1200,
      spawnZ: 0,
      color: "#14b8a6",
      secondary: "#f59e0b",
      gridCol: 0,
      gridRow: 0
    },
    {
      id: "foundry",
      indexId: "foundry",
      nameEn: "Iron Foundry",
      nameZh: "鋼鐵鑄區",
      shortEn: "FOUNDRY",
      shortZh: "鑄造區",
      ticker: "FOUNDRY_IND",
      spawnX: -1200,
      spawnZ: 1200,
      color: "#f97316",
      secondary: "#ef4444",
      gridCol: 0,
      gridRow: 1
    },
    {
      id: "sakura",
      indexId: "sakura_oldtown",
      nameEn: "Sakura District",
      nameZh: "櫻花科技區",
      shortEn: "SAKURA",
      shortZh: "櫻花區",
      ticker: "SAKURA_TECH",
      spawnX: 0,
      spawnZ: 1200,
      color: "#ff69b4",
      secondary: "#facc15",
      gridCol: 1,
      gridRow: 1
    },
    {
      id: "oasis",
      indexId: "oasis_casino",
      nameEn: "Neon Oasis",
      nameZh: "霓虹綠洲",
      shortEn: "OASIS",
      shortZh: "綠洲賭城",
      ticker: "OASIS_ENT",
      spawnX: 1200,
      spawnZ: 0,
      color: "#a855f7",
      secondary: "#ffd166",
      gridCol: 2,
      gridRow: 0
    },
    {
      id: "orbital",
      indexId: "orbital_wasteland",
      nameEn: "Orbital Spire",
      nameZh: "軌道天塔",
      shortEn: "ORBITAL",
      shortZh: "軌道荒原",
      ticker: "ORBITAL_AI",
      spawnX: 1200,
      spawnZ: 1200,
      color: "#38bdf8",
      secondary: "#aaff00",
      gridCol: 2,
      gridRow: 1
    }
  ];

  const CITY_BY_ID = {};
  for (let i = 0; i < CITIES.length; i++) {
    CITY_BY_ID[CITIES[i].id] = CITIES[i];
  }

  const HIGHWAY_LINKS = [
    ["harbor", "downtown"],
    ["downtown", "oasis"],
    ["foundry", "sakura"],
    ["sakura", "orbital"],
    ["harbor", "foundry"],
    ["downtown", "sakura"],
    ["oasis", "orbital"]
  ];

  const HEROES = [
    {
      id: "rook",
      initials: "RT",
      nameEn: "Rook Tanaka",
      nameZh: "盧克·田中",
      alias: "VOLT",
      powerEn: "Speed Burst",
      powerZh: "疾速爆發",
      color: "#ffd34d"
    },
    {
      id: "mira",
      initials: "MV",
      nameEn: "Mira Vale",
      nameZh: "米拉·維爾",
      alias: "WRAITH",
      powerEn: "Shadow Dash",
      powerZh: "暗影閃現",
      color: "#b38cff"
    },
    {
      id: "dex",
      initials: "DO",
      nameEn: "Dex Okoro",
      nameZh: "德克斯·奧科羅",
      alias: "CHRONO",
      powerEn: "Bullet Time",
      powerZh: "子彈時間",
      color: "#4dc3ff"
    },
    {
      id: "nova",
      initials: "NR",
      nameEn: "Nova Reyes",
      nameZh: "諾娃·雷耶斯",
      alias: "MAGNET",
      powerEn: "Magnet Cash",
      powerZh: "磁吸財富",
      color: "#ff6fcb"
    },
    {
      id: "brick",
      initials: "BD",
      nameEn: "Brick Duarte",
      nameZh: "布里克·杜阿爾特",
      alias: "REDLINE",
      powerEn: "Overdrive",
      powerZh: "渦輪超載",
      color: "#ff7a3d"
    },
    {
      id: "jinx",
      initials: "JO",
      nameEn: "Jinx Okafor",
      nameZh: "金克斯·奧卡福",
      alias: "STATIC",
      powerEn: "EMP Pulse",
      powerZh: "電磁脈衝",
      color: "#5eead4"
    }
  ];

  const HERO_BY_ID = {};
  for (let i = 0; i < HEROES.length; i++) {
    HERO_BY_ID[HEROES[i].id] = HEROES[i];
  }

  const VEHICLES = [
    { id: "starter_coupe", nameEn: "Neon Starter Coupe", nameZh: "霓虹入門跑車" },
    { id: "neon_hover_bike", nameEn: "Cyber Hover-Bike", nameZh: "賽博懸浮機車" },
    { id: "drift_touge_coupe", nameEn: "Sakura Drift Coupe", nameZh: "櫻花甩尾雙門車" },
    { id: "apex_interceptor", nameEn: "APEX Interceptor V12", nameZh: "APEX 攔截者 V12" }
  ];

  // Exact 10 Life Eras aligned with server/world_server_v5.py compute_life_era()
  const LIFE_ERAS = [
    {
      id: "early_childhood",
      minAge: 1,
      maxAge: 6,
      nameEn: "Early Childhood",
      nameZh: "幼年啟蒙",
      color: "#2ef2a2",
      perksEn: ["Free 6-City Cyber-Metro transit", "Daily youth stipend (+$120)", "Zero police wanted heat"],
      perksZh: ["免費搭乘六城磁浮地鐵", "每日幼年補助金 (+$120)", "零警方通緝熱度"],
      limitsEn: ["No street racing or heist jobs", "No casino or nightclub entry", "Requires guardian for business deeds"],
      limitsZh: ["不可參加街頭飆車與劫案", "禁止進入賭場與夜總會", "無法獨自簽署高階商業契約"]
    },
    {
      id: "child",
      minAge: 6,
      maxAge: 13,
      nameEn: "Childhood Explorer",
      nameZh: "童年探索",
      color: "#38f2b8",
      perksEn: ["Cyber-Academy XP +40%", "Arcade & Drone Scout bonus", "Fast energy recovery (+35%)"],
      perksZh: ["賽博學院學習經驗 +40%", "街機與無人機偵察加成", "體力恢復速度 +35%"],
      limitsEn: ["Restricted to hover-scooters", "Cannot enter high-roller casinos", "Low street-gig payout cap"],
      limitsZh: ["僅限騎乘懸浮滑板車", "禁止進入豪客賭廳", "街頭委託報酬上限較低"]
    },
    {
      id: "teen",
      minAge: 13,
      maxAge: 18,
      nameEn: "Neon Teen",
      nameZh: "少年新星",
      color: "#00f0ff",
      perksEn: ["Rooftop Parkour +25% flow", "Street Drift learner permit", "Tech Hack speed +20%"],
      perksZh: ["屋頂跑酷流暢度 +25%", "解鎖街頭甩尾實習駕照", "駭客入侵速度 +20%"],
      limitsEn: ["Curfew patrols after 01:00", "Casino VIP tables locked until 18", "Max 2 owned properties"],
      limitsZh: ["凌晨 01:00 後有宵禁巡邏", "18 歲前無法進入賭場貴賓廳", "最多持有 2 座地產"]
    },
    {
      id: "young_adult",
      minAge: 18,
      maxAge: 30,
      nameEn: "Young Adult",
      nameZh: "青春盛年",
      color: "#4dc3ff",
      perksEn: ["Full 6-City supercar & heist access", "Peak reflex & nitro boost +15%", "Unlimited property ownership"],
      perksZh: ["解鎖全六城超跑與劫案權限", "巔峰反應與氮氣加速 +15%", "無上限購買六城商業地產"],
      limitsEn: ["Full 5-Star police pursuit heat", "Standard tax on street gigs", "Natural lifespan cap 95 without clinic"],
      limitsZh: ["承受完整五星警方追捕熱度", "街頭委託需繳納標準稅率", "未升級診所自然壽命上限為 95 歲"]
    },
    {
      id: "prime_adult",
      minAge: 30,
      maxAge: 55,
      nameEn: "Prime Adult",
      nameZh: "黃金壯年",
      color: "#ff6fcb",
      perksEn: ["Business passive income +20%", "Heist & crew leadership +25%", "Stock exchange insider timing"],
      perksZh: ["商業地產被動收入 +20%", "劫案與小隊領導力 +25%", "霓虹股市行情洞察加成"],
      limitsEn: ["Higher energy drain on all-nighters", "Rival syndicate raid target priority", "Longevity upkeep advised after 50"],
      limitsZh: ["熬夜行動體力消耗較快", "更容易成為敵對幫派突襲目標", "50 歲後建議啟動延壽療程"]
    },
    {
      id: "veteran",
      minAge: 55,
      maxAge: 85,
      nameEn: "Syndicate Veteran",
      nameZh: "資深傳奇",
      color: "#ff9f1c",
      perksEn: ["Property upgrade discount -15%", "Police heat cools 30% faster", "Mentorship reputation +35%"],
      perksZh: ["地產升級費用減免 -15%", "警方通緝熱度消退快 30%", "傳承聲望獲取 +35%"],
      limitsEn: ["Slower natural stamina regen", "Must upgrade Clinic Tier 1+ before 95", "Heavy parkour drains extra health"],
      limitsZh: ["自然體力回復略微減緩", "95 歲前須升級延壽診所 1 階以上", "高強度跑酷額外消耗生命值"]
    },
    {
      id: "elder",
      minAge: 85,
      maxAge: 120,
      nameEn: "Neon Elder",
      nameZh: "霓虹長老",
      color: "#facc15",
      perksEn: ["Global city dividend +35%", "Syndicate immunity to minor fines", "Unlock Bio-Telomere Tier 2+"],
      perksZh: ["全六城商業股息加成 +35%", "免除輕微交通與街頭罰單", "解鎖二階以上基因端粒延壽"],
      limitsEn: ["Biological fatigue without Nano-Cells", "Max sprint speed -10% on foot", "Clinic Tier 2 required past Age 150"],
      limitsZh: ["未安裝奈米細胞將出現生理疲勞", "徒步衝刺極速 -10%", "突破 150 歲需診所 2 階以上"]
    },
    {
      id: "cyber_centenarian",
      minAge: 120,
      maxAge: 200,
      nameEn: "Cyber Centenarian",
      nameZh: "賽博百歲者",
      color: "#c084fc",
      perksEn: ["Neural cyber-deck overclock +45%", "Empire passive revenue +50%", "Zero stamina drain while driving"],
      perksZh: ["神經晶片超頻效率 +45%", "商業帝國被動收益 +50%", "駕駛載具零體力消耗"],
      limitsEn: ["EMP storms cause brief cyber-lag", "Requires Synth-Organ Clinic Tier 3", "High clinic cyber-maintenance"],
      limitsZh: ["電磁風暴將造成短暫義體延遲", "需合成器官診所 3 階支援", "高階義體維護費用提高"]
    },
    {
      id: "aug_immortal",
      minAge: 200,
      maxAge: 350,
      nameEn: "Aug-Immortal",
      nameZh: "義體永生者",
      color: "#ff2a9d",
      perksEn: ["6-City Megacorp Council seat", "All income & rep +80%", "Instant Cyber-Metro VIP jumps"],
      perksZh: ["六城巨企議會榮譽席位", "所有收益與聲望 +80%", "磁浮地鐵貴賓瞬移免等待"],
      limitsEn: ["Quantum Core Tier 4+ required past 325", "Legendary bounty target in PvP", "Approaching biological singularity"],
      limitsZh: ["突破 325 歲需量子核心 4 階以上", "成為全城傳奇懸賞焦點", "逐步逼近生命奇點極限"]
    },
    {
      id: "apex_ascendant",
      minAge: 350,
      maxAge: 501,
      nameEn: "Apex Ascendant",
      nameZh: "巔峰飛升者",
      color: "#ffd166",
      perksEn: ["Apex Legend Aura (+120% yield)", "Age 500 unlocks Dynasty Rebirth", "Heirloom 70% fortune inheritance"],
      perksZh: ["巔峰傳奇光環（全收益 +120%）", "滿 500 歲解鎖王朝重生傳承", "後代繼承 70% 家族財富與地產"],
      limitsEn: ["Hard life ceiling at Age 500", "Must perform Dynasty Rebirth for Gen +1", "Apex Immortal Tier 5 required"],
      limitsZh: ["生命上限鎖定於 500 歲", "必須執行王朝重生開啟下一代", "須完成 5 階巔峰永生協議"]
    }
  ];

  const LONGEVITY_TIERS = [
    { tier: 0, capAge: 95, cost: 0, nameEn: "Natural Baseline", nameZh: "自然基因基準" },
    { tier: 1, capAge: 150, cost: 2500, nameEn: "Bio-Telomere Therapy", nameZh: "端粒基因延壽療程" },
    { tier: 2, capAge: 225, cost: 6500, nameEn: "Nano-Cellular Renewal", nameZh: "奈米細胞再生術" },
    { tier: 3, capAge: 325, cost: 14000, nameEn: "Synth-Organ Overhaul", nameZh: "合成器官全面換裝" },
    { tier: 4, capAge: 425, cost: 26000, nameEn: "Quantum Neural Core", nameZh: "量子神經核心移植" },
    { tier: 5, capAge: 500, cost: 45000, nameEn: "Apex Immortal Protocol", nameZh: "巔峰永生 500 協議" }
  ];

  const PHASE_LABELS = {
    dawn: { en: "Neon Dawn", zh: "霓虹破曉", sun: true },
    morning: { en: "Cyber Morning", zh: "賽博清晨", sun: true },
    afternoon: { en: "Solar Afternoon", zh: "炙陽午後", sun: true },
    dusk: { en: "Synthwave Dusk", zh: "合成黃昏", sun: true },
    neon_night: { en: "Neon Night", zh: "霓虹夜幕", sun: false },
    midnight: { en: "Deep Midnight", zh: "極夜零時", sun: false }
  };

  const WEATHER_LABELS = {
    neon_clear: { en: "Neon Clear", zh: "霓虹晴空", icon: "✦" },
    cyber_rain: { en: "Cyber Rain", zh: "賽博霓虹雨", icon: "☂" },
    acid_drizzle: { en: "Acid Drizzle", zh: "微酸細雨", icon: "◈" },
    neon_fog: { en: "Neon Fog", zh: "霓虹濃霧", icon: "≈" },
    data_storm: { en: "Data Storm", zh: "電磁數據風暴", icon: "⚡" },
    solar_haze: { en: "Solar Haze", zh: "沙漠熱霧", icon: "☀" }
  };

  const EVENT_LABELS = {
    none: { en: "Calm Streets", zh: "六城平穩運行" },
    midnight_street_prix: { en: "Midnight Street Prix", zh: "午夜六城飆車大賽" },
    neoncorp_market_surge: { en: "NeonCorp Market Surge", zh: "霓虹集團股市狂潮" },
    harbor_smuggler_convoy: { en: "Harbor Smuggler Convoy", zh: "港灣走私艦隊現身" },
    foundry_overclock_shift: { en: "Foundry Overclock Shift", zh: "鑄造廠超頻量產潮" },
    sakura_blossom_festival: { en: "Sakura Blossom Festival", zh: "櫻花全息夜市祭典" },
    oasis_high_roller_night: { en: "Oasis High-Roller Night", zh: "綠洲賭城豪客之夜" },
    orbital_solar_flare: { en: "Orbital Solar Flare", zh: "軌道太陽閃焰警報" }
  };

  const DEFAULT_PROPERTIES_CATALOG = [
    { prop_id: "dt_ramen", city_id: "downtown", category: "ramen_chain", name_en: "Neon Broth Ramen Chain", name_zh: "霓虹拉麵連鎖", purchase_cost: 1800, base_upgrade_cost: 1100, base_income_per_min: 45.0 },
    { prop_id: "dt_nightclub", city_id: "downtown", category: "nightclub", name_en: "Pulse Zero Nightclub", name_zh: "脈衝零號夜店", purchase_cost: 4500, base_upgrade_cost: 2600, base_income_per_min: 115.0 },
    { prop_id: "dt_penthouse", city_id: "downtown", category: "skyline_penthouse", name_en: "Apex Crown Skyline Penthouse", name_zh: "巔峰皇冠天際豪宅", purchase_cost: 24000, base_upgrade_cost: 12000, base_income_per_min: 540.0 },
    { prop_id: "hb_garage", city_id: "harbor", category: "tuning_garage", name_en: "Salt-Air Tuning Garage", name_zh: "海風改裝車廠", purchase_cost: 2800, base_upgrade_cost: 1600, base_income_per_min: 70.0 },
    { prop_id: "hb_warehouse", city_id: "harbor", category: "smuggling_warehouse", name_en: "Pier-9 Smuggling Warehouse", name_zh: "九號碼頭走私倉", purchase_cost: 5200, base_upgrade_cost: 3000, base_income_per_min: 140.0 },
    { prop_id: "hb_drone_hub", city_id: "harbor", category: "drone_hub", name_en: "HarborX Drone Delivery Hub", name_zh: "港灣無人機物流中心", purchase_cost: 7500, base_upgrade_cost: 4200, base_income_per_min: 185.0 },
    { prop_id: "fd_garage", city_id: "foundry", category: "tuning_garage", name_en: "Forge-Works Tuning Garage", name_zh: "鑄造重工改裝廠", purchase_cost: 3600, base_upgrade_cost: 2100, base_income_per_min: 90.0 },
    { prop_id: "fd_warehouse", city_id: "foundry", category: "smuggling_warehouse", name_en: "Iron-Rail Smuggling Warehouse", name_zh: "鐵軌秘密走私庫", purchase_cost: 6400, base_upgrade_cost: 3600, base_income_per_min: 170.0 },
    { prop_id: "fd_crypto_rig", city_id: "foundry", category: "crypto_rig", name_en: "Smelter Crypto Rig Farm", name_zh: "熔爐算力礦場", purchase_cost: 9000, base_upgrade_cost: 5000, base_income_per_min: 230.0 },
    { prop_id: "sk_ramen", city_id: "sakura", category: "ramen_chain", name_en: "Sakura Midnight Ramen Chain", name_zh: "櫻花深夜拉麵連鎖", purchase_cost: 2400, base_upgrade_cost: 1400, base_income_per_min: 60.0 },
    { prop_id: "sk_drone_hub", city_id: "sakura", category: "drone_hub", name_en: "Blossom Sky Drone Delivery Hub", name_zh: "花雨空運無人機站", purchase_cost: 8800, base_upgrade_cost: 4800, base_income_per_min: 215.0 },
    { prop_id: "sk_tech_lab", city_id: "sakura", category: "tech_lab", name_en: "Kitsune Cyber Tech Lab", name_zh: "妖狐賽博科技實驗室", purchase_cost: 15000, base_upgrade_cost: 8000, base_income_per_min: 360.0 },
    { prop_id: "oa_nightclub", city_id: "oasis", category: "nightclub", name_en: "Solaris VIP Nightclub", name_zh: "熾陽貴賓夜總會", purchase_cost: 6800, base_upgrade_cost: 3800, base_income_per_min: 175.0 },
    { prop_id: "oa_crypto_rig", city_id: "oasis", category: "crypto_rig", name_en: "Helios Solar Crypto Rig", name_zh: "太陽能加密礦機陣列", purchase_cost: 11500, base_upgrade_cost: 6200, base_income_per_min: 285.0 },
    { prop_id: "oa_casino", city_id: "oasis", category: "casino_suite", name_en: "Mirage Gold Casino Suite", name_zh: "海市蜃樓黃金賭廳", purchase_cost: 18000, base_upgrade_cost: 9500, base_income_per_min: 450.0 },
    { prop_id: "ob_tech_lab", city_id: "orbital", category: "tech_lab", name_en: "Aether Orbital Tech Lab", name_zh: "以太軌道尖端實驗室", purchase_cost: 22000, base_upgrade_cost: 11500, base_income_per_min: 520.0 },
    { prop_id: "ob_casino", city_id: "orbital", category: "casino_suite", name_en: "Stratosphere Casino Suite", name_zh: "平流層雲端賭場套房", purchase_cost: 30000, base_upgrade_cost: 15500, base_income_per_min: 720.0 },
    { prop_id: "ob_penthouse", city_id: "orbital", category: "skyline_penthouse", name_en: "Zenith Orbital Skyline Penthouse", name_zh: "天頂軌道空中別墅", purchase_cost: 42000, base_upgrade_cost: 20000, base_income_per_min: 960.0 }
  ];

  const LEVEL_INCOME_MULT = { 1: 1.0, 2: 1.45, 3: 2.05, 4: 2.85, 5: 3.9 };
  const LEVEL_UPGRADE_MULT = { 1: 1.0, 2: 1.65, 3: 2.5, 4: 3.75 };

  // ==========================================================================
  // 2. BILINGUAL DICTIONARY (English & 繁體中文)
  // ==========================================================================
  const I18N = {
    en: {
      portalTitle: "GTA NEON CITY V5 · PERSISTENT MMO PORTAL",
      portalSub: "Age 1–500 Cyber Life · 12× Real-World Clock · Live 6-City Multiplayer",
      worldPortalBtn: "Living World",
      hubPortalBtn: "Citizen Hub",
      storeBtn: "Store",
      launchGameBtn: "▶ Launch 2.5D Browser Gameplay (index.html)",
      launchShortBtn: "▶ Play 2.5D City",
      serverUrlLbl: "SERVER URL",
      connectBtn: "Connect",
      presetOrigin: "Current Host",
      presetOffline: "Offline Preview",
      retryLiveBtn: "Retry Live Server",
      phaseLbl: "SKY PHASE",
      weatherLbl: "GLOBAL WEATHER",
      eventLbl: "ACTIVE CITY EVENT",
      authEyebrow: "PERSISTENT REAL-WORLD ID",
      authTitle: "Free Account Sign Up / Sign In",
      syncNowBtn: "Sync Now",
      signOutBtn: "Sign Out",
      tabSignUp: "Free Sign Up",
      tabSignIn: "Sign In",
      usernameLbl: "Username (3–24)",
      passwordLbl: "Password (6+)",
      startCityLbl: "Starting City (6 Cities)",
      vehicleLbl: "Starter Vehicle",
      startAgeLbl: "Starting Age (1–18)",
      chooseHeroLbl: "Choose Hero",
      createAccountBtn: "Create Free Account & Enter World",
      signInBtn: "Sign In to Persistent World",
      lifeEyebrow: "AGE 1 → AGE 500 BIOMETRICS",
      lifeTitle: "Character Life Card",
      rebirthBtn: "Dynasty Rebirth",
      eraPerksLbl: "ERA PERKS",
      eraLimitsLbl: "ERA RESTRICTIONS",
      healthLbl: "HEALTH",
      energyLbl: "ENERGY",
      cashLbl: "CASH",
      repLbl: "REPUTATION",
      incomeLbl: "INCOME/HR",
      streetGigBtn: "⚡ Street Gig (+$450)",
      restRechargeBtn: "❤ Rest & Recharge",
      clinicTitle: "Cyber-Longevity Clinic",
      previewAgeLbl: "OFFLINE PREVIEW: Test Age 1 → 500 & Rebirth",
      mapEyebrow: "3,600m × 2,400m INTERCONNECTED MEGALOPOLIS",
      mapTitle: "Live 6-City Online Players Map & Travel",
      autoRoamBtn: "Auto-Patrol: OFF",
      autoRoamOn: "Auto-Patrol: ON",
      mapClickHint: "Click map to move & sync",
      moveControlsLbl: "LIVE MOVE:",
      syncPosBtn: "Sync Position",
      onlineRosterLbl: "ONLINE PLAYERS ACROSS ALL 6 CITIES",
      chatEyebrow: "PERSISTENT COMMS RELAY",
      chatTitle: "Global & City Chat",
      sendBtn: "Send",
      propEyebrow: "18 SHARED PERSISTENT VENUES",
      propTitle: "6-City Property Ownership Board",
      footerNote: "GTA Neon City V5 Persistent MMO Portal · Zero-CDN Pure HTML5/CSS3/JS · Desktop, iPad Safari & Mobile Ready · 12× World Clock (Age 1–500)",
      footerPlayLink: "▶ 2.5D Browser Gameplay (index.html)",
      footerStoreLink: "Web Store",
      statusOnline: "LIVE ONLINE",
      statusOffline: "OFFLINE PREVIEW",
      statusConnecting: "CONNECTING...",
      offlineNotice: "OFFLINE PREVIEW — No live server detected yet. Running interactive local 6-city world! Start python server/world_server_v5.py or paste a Colab https://....trycloudflare.com URL above to connect live.",
      scaleBadge: "12× · 1 Real Hr = 12 In-Game Hrs",
      allCities: "All 6 Cities",
      globalChan: "🌐 Global",
      allFeedChan: "All Feed",
      buyProp: "Buy",
      upgradeProp: "Upgrade Lv.",
      maxLevel: "MAX LV.5",
      ownedBy: "Owned by",
      availableNow: "Available · Unclaimed",
      yoursBadge: "YOURS",
      chatPlaceholder: "Send message to channel (Enter)...",
      chatNeedLogin: "Sign in or create a free account to chat on live server.",
      rebirthReadyTitle: "♛ Dynasty Rebirth UNLOCKED (Age 500!)",
      rebirthReadyDesc: "Ascend now: pass 70% family cash, deeds & dynasty legacy to Generation +1!",
      rebirthLockedTitle: "♛ Dynasty Rebirth (Age 500 Milestone)",
      rebirthLockedDesc: "Reach Age 500 with Cyber-Longevity Clinic upgrades to unlock Dynasty Rebirth (Gen +1).",
      clinicMaxed: "MAX TIER 5/5 · Apex Immortal 500 Unlocked",
      signedInMetaOnline: "Connected · Auto-sync active",
      signedInMetaOffline: "Offline Preview Profile · Saved locally",
      noPlayersOnline: "No online players in this window yet — move or sign in to appear on radar!"
    },
    "zh-TW": {
      portalTitle: "GTA 霓虹都市 V5 · 持續多人大世界入口",
      portalSub: "1–500 歲賽博人生 · 12倍真實時間流逝 · 六大城市即時連線",
      worldPortalBtn: "永續世界",
      hubPortalBtn: "市民中樞",
      storeBtn: "官方商城",
      launchGameBtn: "▶ 啟動 2.5D 瀏覽器實戰 (index.html)",
      launchShortBtn: "▶ 進入 2.5D 城市",
      serverUrlLbl: "伺服器網址",
      connectBtn: "連線",
      presetOrigin: "目前主機",
      presetOffline: "離線預覽",
      retryLiveBtn: "重試線上伺服器",
      phaseLbl: "天空時段",
      weatherLbl: "全球即時天氣",
      eventLbl: "城市動態事件",
      authEyebrow: "永久真實世界帳號",
      authTitle: "免費帳號註冊 / 登入",
      syncNowBtn: "立即同步",
      signOutBtn: "登出",
      tabSignUp: "免費註冊",
      tabSignIn: "帳號登入",
      usernameLbl: "使用者名稱 (3–24字)",
      passwordLbl: "密碼 (至少6碼)",
      startCityLbl: "出生城市 (六大城市)",
      vehicleLbl: "初始載具",
      startAgeLbl: "初始年齡 (1–18歲)",
      chooseHeroLbl: "選擇英雄角色",
      createAccountBtn: "免費建立帳號並進入世界",
      signInBtn: "登入持續世界",
      lifeEyebrow: "1 歲 → 500 歲 生命儀表板",
      lifeTitle: "角色生命成長卡",
      rebirthBtn: "王朝重生",
      eraPerksLbl: "時期增益與特權",
      eraLimitsLbl: "時期限制與挑戰",
      healthLbl: "生命值",
      energyLbl: "體力值",
      cashLbl: "現金資產",
      repLbl: "街頭聲望",
      incomeLbl: "每小時收益",
      streetGigBtn: "⚡ 街頭委託 (+$450)",
      restRechargeBtn: "❤ 休養回滿狀態",
      clinicTitle: "賽博延壽診所 (Longevity Clinic)",
      previewAgeLbl: "離線預覽：拉動體驗 1 → 500 歲與王朝重生",
      mapEyebrow: "3,600m × 2,400m 六城無縫巨型都會",
      mapTitle: "六大城市即時線上玩家地圖與移動",
      autoRoamBtn: "自動巡航：關",
      autoRoamOn: "自動巡航：開",
      mapClickHint: "點擊地圖任意處即可移動並同步",
      moveControlsLbl: "即時移動：",
      syncPosBtn: "同步座標",
      onlineRosterLbl: "六大城市即時在線玩家名冊",
      chatEyebrow: "全城持續通訊頻道",
      chatTitle: "全球與城市即時聊天室",
      sendBtn: "發送",
      propEyebrow: "18 座全服共享持久化地產",
      propTitle: "六大城市商業地產所有權看板",
      footerNote: "GTA 霓虹都市 V5 持續多人入口 · 零外部 CDN 純 HTML5/CSS3/JS · 支援桌面、iPad Safari 與手機 · 12倍世界時鐘（1–500歲）",
      footerPlayLink: "▶ 2.5D 瀏覽器實戰 (index.html)",
      footerStoreLink: "官方商城",
      statusOnline: "線上連線中",
      statusOffline: "OFFLINE PREVIEW · 離線預覽",
      statusConnecting: "連線偵測中...",
      offlineNotice: "OFFLINE PREVIEW（離線預覽模式）— 尚未偵測到線上伺服器，目前展示完整互動式六城模擬。啟動 python server/world_server_v5.py 或在上方貼上 Colab https://....trycloudflare.com 網址即可即時連線！",
      scaleBadge: "12× · 現實 1 小時 = 遊戲 12 小時",
      allCities: "全部六城",
      globalChan: "🌐 全球頻道",
      allFeedChan: "全部訊息",
      buyProp: "購買",
      upgradeProp: "升級至 Lv.",
      maxLevel: "已達滿級 LV.5",
      ownedBy: "持有者",
      availableNow: "待售中 · 尚無玩家持有",
      yoursBadge: "你持有",
      chatPlaceholder: "輸入訊息發送至目前頻道 (Enter)...",
      chatNeedLogin: "請先登入或免費註冊帳號，即可在線上伺服器發言。",
      rebirthReadyTitle: "♛ 王朝重生已解鎖（滿 500 歲！）",
      rebirthReadyDesc: "立即執行飛升重生：保留 70% 家族財富與地產榮耀，開啟下一代傳承！",
      rebirthLockedTitle: "♛ 王朝重生徽章（500 歲里程碑）",
      rebirthLockedDesc: "透過賽博延壽診所突破壽命並達到 500 歲，即可啟動王朝重生（世代 +1）。",
      clinicMaxed: "已達最高 5/5 階 · 解鎖 500 歲巔峰永生",
      signedInMetaOnline: "已連線至持續世界 · 自動即時同步",
      signedInMetaOffline: "離線預覽角色 · 已儲存於本機瀏覽器",
      noPlayersOnline: "目前視窗尚無其他在線玩家——移動或登入即可顯示於六城雷達！"
    }
  };

  // ==========================================================================
  // 3. HELPER UTILITIES
  // ==========================================================================
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function safeJsonParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (_err) {
      return fallback;
    }
  }

  function formatCash(amount) {
    const num = Number(amount) || 0;
    return "$" + Math.round(num).toLocaleString();
  }

  function normalizeServerUrl(raw) {
    if (!raw || typeof raw !== "string") return "";
    let cleaned = raw.trim().replace(/\/+$/, "");
    if (!cleaned) return "";
    if (!/^https?:\/\//i.test(cleaned)) {
      if (cleaned.startsWith("localhost") || cleaned.startsWith("127.0.0.1")) {
        cleaned = "http://" + cleaned;
      } else {
        cleaned = "https://" + cleaned;
      }
    }
    return cleaned;
  }

  function detectDefaultServerUrl() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const fromQuery = normalizeServerUrl(params.get("server") || "");
      if (fromQuery) return fromQuery;
    } catch (_err) {
      // Ignore invalid query string
    }
    try {
      const saved = normalizeServerUrl(localStorage.getItem(STORAGE_KEYS.SERVER_URL) || "");
      if (saved) return saved;
    } catch (_err) {
      // Ignore storage error
    }
    if (
      window.location &&
      (window.location.protocol === "http:" || window.location.protocol === "https:") &&
      window.location.origin &&
      window.location.origin !== "null"
    ) {
      return window.location.origin.replace(/\/+$/, "");
    }
    return DEFAULT_LOCAL_SERVER;
  }

  function computeDayPhase(hour) {
    const h = ((Number(hour) || 0) % 24 + 24) % 24;
    if (h >= 5.0 && h < 7.5) return "dawn";
    if (h >= 7.5 && h < 12.0) return "morning";
    if (h >= 12.0 && h < 17.5) return "afternoon";
    if (h >= 17.5 && h < 20.0) return "dusk";
    if (h >= 20.0 && h < 23.0) return "neon_night";
    return "midnight";
  }

  function computeWorldClock(epochUnix, nowUnix, timeScale) {
    const scale = timeScale > 0 ? Number(timeScale) : WORLD_TIME_SCALE;
    const elapsedRealS = Math.max(0, Number(nowUnix) - Number(epochUnix));
    const elapsedGameS = elapsedRealS * scale;
    const worldTotalHours = elapsedGameS / 3600.0;
    const worldTotalDays = elapsedGameS / 86400.0;
    const worldYear = WORLD_START_YEAR + Math.floor(worldTotalDays / DAYS_PER_WORLD_YEAR);
    const dayOfYear = Math.floor(worldTotalDays % DAYS_PER_WORLD_YEAR) + 1;
    const worldDay = Math.floor(worldTotalDays) + 1;
    const hour = worldTotalHours % 24.0;
    const hourInt = Math.floor(hour);
    const minute = Math.floor((hour - hourInt) * 60.0);
    const pad2 = function (n) {
      return n < 10 ? "0" + n : String(n);
    };
    return {
      world_epoch_unix: epochUnix,
      now_unix: nowUnix,
      time_scale: scale,
      world_year: worldYear,
      world_day: worldDay,
      day_of_year: dayOfYear,
      world_total_days: worldTotalDays,
      world_total_hours: worldTotalHours,
      hour: hour,
      hour_int: hourInt,
      minute: minute,
      time_str: pad2(hourInt) + ":" + pad2(minute),
      phase: computeDayPhase(hour)
    };
  }

  function getEraForAge(age) {
    const a = clamp(Number(age) || MIN_LIFE_AGE, MIN_LIFE_AGE, MAX_LIFE_AGE);
    for (let i = 0; i < LIFE_ERAS.length; i++) {
      if (a < LIFE_ERAS[i].maxAge) {
        return LIFE_ERAS[i];
      }
    }
    return LIFE_ERAS[LIFE_ERAS.length - 1];
  }

  function getHero(heroId) {
    if (heroId && HERO_BY_ID[heroId]) return HERO_BY_ID[heroId];
    return HEROES[0];
  }

  function getCity(cityId) {
    if (cityId && CITY_BY_ID[cityId]) return CITY_BY_ID[cityId];
    return CITIES[0];
  }

  function findNearestCity(x, z) {
    let best = CITIES[0];
    let bestDist = Infinity;
    for (let i = 0; i < CITIES.length; i++) {
      const c = CITIES[i];
      const d = Math.hypot(x - c.spawnX, z - c.spawnZ);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  function calcPropertyIncomePerGameHour(prop, level) {
    const lvl = clamp(Number(level) || 1, 1, 5);
    const baseMin = Number(prop.base_income_per_min) || 45;
    return Math.round(baseMin * 60 * (LEVEL_INCOME_MULT[lvl] || 1) * 100) / 100;
  }

  function calcPropertyUpgradeCost(prop, currentLevel) {
    const lvl = Number(currentLevel) || 0;
    if (lvl < 1 || lvl >= 5) return null;
    return Math.round((Number(prop.base_upgrade_cost) || 1000) * (LEVEL_UPGRADE_MULT[lvl] || 1));
  }

  // ==========================================================================
  // 4. APPLICATION STATE & OFFLINE PREVIEW SIMULATION FACTORY
  // ==========================================================================
  function createDefaultOfflineState() {
    const nowUnix = Date.now() / 1000;
    // Start offline world clock around 20:45 Neon Night on Year 2077 Day 14
    const epochUnix = nowUnix - ((13.8645 * 86400) / WORLD_TIME_SCALE);
    const clock = computeWorldClock(epochUnix, nowUnix, WORLD_TIME_SCALE);

    const botPlayers = [
      { user_id: 901, username: "Kira_Cyber99", city_id: "downtown", x: 145, z: -90, age: 27.4, era: "young_adult", generation: 1, hero_id: "mira", vehicle_id: "neon_hover_bike", vx: 22, vz: 14 },
      { user_id: 902, username: "HarborGhost", city_id: "harbor", x: -1120, z: 120, age: 41.2, era: "prime_adult", generation: 2, hero_id: "brick", vehicle_id: "apex_interceptor", vx: -18, vz: 20 },
      { user_id: 903, username: "SakuraDrifter", city_id: "sakura", x: -80, z: 1140, age: 19.8, era: "young_adult", generation: 1, hero_id: "nova", vehicle_id: "drift_touge_coupe", vx: 26, vz: -15 },
      { user_id: 904, username: "ForgeTitan_88", city_id: "foundry", x: -1290, z: 1260, age: 68.5, era: "veteran", generation: 1, hero_id: "dex", vehicle_id: "starter_coupe", vx: 15, vz: -22 },
      { user_id: 905, username: "OasisQueen", city_id: "oasis", x: 1110, z: 95, age: 148.0, era: "cyber_centenarian", generation: 3, hero_id: "jinx", vehicle_id: "apex_interceptor", vx: 20, vz: 18 },
      { user_id: 906, username: "ApexElder500", city_id: "orbital", x: 1260, z: 1180, age: 412.6, era: "apex_ascendant", generation: 5, hero_id: "rook", vehicle_id: "neon_hover_bike", vx: -24, vz: -12 },
      { user_id: 907, username: "NeoTaipei_V5", city_id: "downtown", x: -180, z: 170, age: 33.1, era: "prime_adult", generation: 2, hero_id: "dex", vehicle_id: "drift_touge_coupe", vx: 16, vz: -19 }
    ];

    const preOwned = {
      dt_nightclub: { owner_user_id: 901, owner_username: "Kira_Cyber99", level: 2 },
      hb_warehouse: { owner_user_id: 902, owner_username: "HarborGhost", level: 3 },
      sk_ramen: { owner_user_id: 903, owner_username: "SakuraDrifter", level: 2 },
      oa_casino: { owner_user_id: 905, owner_username: "OasisQueen", level: 4 },
      ob_tech_lab: { owner_user_id: 906, owner_username: "ApexElder500", level: 5 }
    };

    const properties = DEFAULT_PROPERTIES_CATALOG.map(function (spec) {
      const claim = preOwned[spec.prop_id];
      if (!claim) {
        return {
          prop_id: spec.prop_id,
          city_id: spec.city_id,
          category: spec.category,
          name_en: spec.name_en,
          name_zh: spec.name_zh,
          purchase_cost: spec.purchase_cost,
          base_upgrade_cost: spec.base_upgrade_cost,
          base_income_per_min: spec.base_income_per_min,
          income_per_game_hour: calcPropertyIncomePerGameHour(spec, 1),
          owned: false,
          owner_user_id: null,
          owner_username: "",
          level: 0,
          max_level: 5,
          next_action: "buy",
          next_cost: spec.purchase_cost
        };
      }
      return {
        prop_id: spec.prop_id,
        city_id: spec.city_id,
        category: spec.category,
        name_en: spec.name_en,
        name_zh: spec.name_zh,
        purchase_cost: spec.purchase_cost,
        base_upgrade_cost: spec.base_upgrade_cost,
        base_income_per_min: spec.base_income_per_min,
        income_per_game_hour: calcPropertyIncomePerGameHour(spec, claim.level),
        owned: true,
        owner_user_id: claim.owner_user_id,
        owner_username: claim.owner_username,
        level: claim.level,
        max_level: 5,
        next_action: "owned_by_other",
        next_cost: null
      };
    });

    const chat = [
      { id: 1, user_id: 901, username: "Kira_Cyber99", city_id: "global", message: "Welcome to Neon City V5! Midnight Street Prix starting in Neon Downtown!", created_at: nowUnix - 220 },
      { id: 2, user_id: 903, username: "SakuraDrifter", city_id: "sakura", message: "櫻花科技區今晚霓虹雨超美，剛升級了深夜拉麵連鎖 Lv.2！", created_at: nowUnix - 160 },
      { id: 3, user_id: 905, username: "OasisQueen", city_id: "global", message: "Just hit Age 148 after Cyber-Longevity Clinic Tier 2 — heading to Orbital Spire next.", created_at: nowUnix - 95 },
      { id: 4, user_id: 906, username: "ApexElder500", city_id: "orbital", message: "Gen 5 Apex Ascendant checking in from Orbital Spire (+120% passive aura!).", created_at: nowUnix - 42 }
    ];

    return {
      worldEpochUnix: epochUnix,
      timeScale: WORLD_TIME_SCALE,
      weather: "cyber_rain",
      activeEvent: "midnight_street_prix",
      stocks: {
        NEONCORP: 128.4,
        HARBORX: 88.9,
        FOUNDRY_IND: 93.2,
        SAKURA_TECH: 171.6,
        OASIS_ENT: 114.8,
        ORBITAL_AI: 256.3
      },
      baseStocks: {
        NEONCORP: 120.0,
        HARBORX: 85.0,
        FOUNDRY_IND: 95.0,
        SAKURA_TECH: 160.0,
        OASIS_ENT: 110.0,
        ORBITAL_AI: 240.0
      },
      player: {
        user_id: 1,
        username: "NeonVanguard",
        city_id: "downtown",
        x: 0,
        z: 0,
        starting_age: 24,
        born_world_day: clock.world_total_days,
        age: 24.0,
        age_years: 24,
        era: "young_adult",
        generation: 1,
        longevity_tier: 0,
        hero_id: "rook",
        vehicle_id: "starter_coupe",
        cash: 12500,
        health: 100,
        energy: 100,
        reputation: 45
      },
      bots: botPlayers,
      properties: properties,
      chat: chat,
      nextChatId: 5
    };
  }

  // ==========================================================================
  // 5. MAIN PORTAL CONTROLLER
  // ==========================================================================
  class NeonMMOPortal {
    constructor() {
      this.lang = this._loadLang();
      this.serverUrl = detectDefaultServerUrl();
      this.mode = "connecting"; // "online" | "offline" | "connecting"
      this.forcedOffline = false;
      this.latencyMs = null;

      this.token = "";
      this.player = null;
      this.selectedRegHero = "rook";
      this.authTab = "signup";

      this.worldStatus = null;
      this.clockAnchor = {
        worldEpochUnix: Date.now() / 1000 - ((13.8645 * 86400) / WORLD_TIME_SCALE),
        timeScale: WORLD_TIME_SCALE,
        serverOffsetS: 0
      };
      this.prevStocks = {};

      this.onlinePlayers = [];
      this.properties = [];
      this.chatMessages = [];
      this.chatChannel = "global";
      this.propCityFilter = "all";
      this.autoRoam = false;
      this.lastSyncAt = null;

      this.offline = this._loadOfflineState();
      this.localExtras = this._loadLocalExtras();
      this.mapHoveredPlayer = null;
      this.mapPulse = 0;

      this.dom = this._bindDom();
      this._initDynamicControls();
      this._restoreSavedSession();
      this._wireEvents();
      this._applyLanguage();
      this._startLoops();
      this.connectToServer(this.serverUrl, { silent: true });
    }

    _loadLang() {
      try {
        const saved = localStorage.getItem(STORAGE_KEYS.LANG);
        if (saved === "en" || saved === "zh-TW") return saved;
      } catch (_err) {
        // Ignore
      }
      const nav = (navigator.language || "").toLowerCase();
      return nav.indexOf("zh") === 0 ? "zh-TW" : "en";
    }

    _loadOfflineState() {
      try {
        const saved = safeJsonParse(localStorage.getItem(STORAGE_KEYS.OFFLINE_STATE), null);
        if (saved && saved.player && Array.isArray(saved.properties) && saved.properties.length === 18) {
          return saved;
        }
      } catch (_err) {
        // Ignore
      }
      return createDefaultOfflineState();
    }

    _saveOfflineState() {
      try {
        localStorage.setItem(STORAGE_KEYS.OFFLINE_STATE, JSON.stringify(this.offline));
      } catch (_err) {
        // Ignore quota errors
      }
    }

    _loadLocalExtras() {
      try {
        const saved = safeJsonParse(localStorage.getItem(STORAGE_KEYS.LOCAL_EXTRAS), null);
        if (saved && typeof saved === "object") return saved;
      } catch (_err) {
        // Ignore
      }
      return {};
    }

    _saveLocalExtras() {
      try {
        localStorage.setItem(STORAGE_KEYS.LOCAL_EXTRAS, JSON.stringify(this.localExtras));
      } catch (_err) {
        // Ignore
      }
    }

    _getExtrasFor(username) {
      if (!username) return { longevity_tier: 0, generation_bonus: 0 };
      const key = String(username).toLowerCase();
      return this.localExtras[key] || { longevity_tier: 0, generation_bonus: 0 };
    }

    _setExtrasFor(username, patch) {
      if (!username) return;
      const key = String(username).toLowerCase();
      const cur = this._getExtrasFor(username);
      this.localExtras[key] = Object.assign({}, cur, patch);
      this._saveLocalExtras();
    }

    _restoreSavedSession() {
      try {
        const saved = safeJsonParse(localStorage.getItem(STORAGE_KEYS.SESSION), null);
        if (saved && saved.token && saved.serverUrl === this.serverUrl) {
          this.token = saved.token;
          if (saved.player) this.player = saved.player;
        }
      } catch (_err) {
        // Ignore
      }
    }

    _saveSession() {
      try {
        if (this.token) {
          localStorage.setItem(
            STORAGE_KEYS.SESSION,
            JSON.stringify({
              token: this.token,
              serverUrl: this.serverUrl,
              player: this.player
            })
          );
        } else {
          localStorage.removeItem(STORAGE_KEYS.SESSION);
        }
      } catch (_err) {
        // Ignore
      }
    }

    _t(key) {
      const pack = I18N[this.lang] || I18N.en;
      return pack[key] !== undefined ? pack[key] : (I18N.en[key] || key);
    }

    _bi(enText, zhText) {
      return this.lang === "zh-TW" ? zhText : enText;
    }

    _bindDom() {
      const g = function (id) {
        return document.getElementById(id);
      };
      return {
        connStatusPill: g("conn-status-pill"),
        connStatusDot: g("conn-status-dot"),
        connStatusText: g("conn-status-text"),
        btnLangToggle: g("btn-lang-toggle"),
        langToggleLabel: g("lang-toggle-label"),
        btnStoreLink: g("btn-store-link"),
        btnLaunchGameTop: g("btn-launch-game-top"),
        btnLaunchGameMap: g("btn-launch-game-map"),
        btnLaunchGameBottom: g("btn-launch-game-bottom"),
        serverUrlInput: g("server-url-input"),
        btnConnectServer: g("btn-connect-server"),
        btnPresetOrigin: g("btn-preset-origin"),
        btnPresetLocal: g("btn-preset-local"),
        btnToggleOffline: g("btn-toggle-offline"),
        serverOnlineStat: g("server-online-stat"),
        serverAccountsStat: g("server-accounts-stat"),
        serverLatencyStat: g("server-latency-stat"),
        offlineNotice: g("offline-notice"),
        offlineNoticeText: g("offline-notice-text"),
        btnRetryLive: g("btn-retry-live"),
        worldClockBanner: g("world-clock-banner"),
        skyOrbBox: g("sky-orb-box"),
        skyOrbSvg: g("sky-orb-svg"),
        worldTimeStr: g("world-time-str"),
        worldYearDay: g("world-year-day"),
        worldScaleBadge: g("world-scale-badge"),
        worldPhaseVal: g("world-phase-val"),
        worldWeatherVal: g("world-weather-val"),
        worldEventChip: g("world-event-chip"),
        worldEventVal: g("world-event-val"),
        dayCycleMarker: g("day-cycle-marker"),
        stockRibbon: g("stock-ribbon"),
        authPanel: g("auth-panel"),
        authModeBadge: g("auth-mode-badge"),
        signedInBox: g("signed-in-box"),
        signedInName: g("signed-in-name"),
        signedInMeta: g("signed-in-meta"),
        btnRefreshMe: g("btn-refresh-me"),
        btnSignOut: g("btn-sign-out"),
        authFormsWrap: g("auth-forms-wrap"),
        tabSignup: g("tab-signup"),
        tabSignin: g("tab-signin"),
        authFeedback: g("auth-feedback"),
        formSignup: g("form-signup"),
        regUsername: g("reg-username"),
        regPassword: g("reg-password"),
        regCity: g("reg-city"),
        regVehicle: g("reg-vehicle"),
        regAge: g("reg-age"),
        regAgeReadout: g("reg-age-readout"),
        heroPicker: g("hero-picker"),
        btnRegisterSubmit: g("btn-register-submit"),
        formSignin: g("form-signin"),
        loginUsername: g("login-username"),
        loginPassword: g("login-password"),
        btnLoginSubmit: g("btn-login-submit"),
        lifeCardPanel: g("life-card-panel"),
        lifeGenBadge: g("life-gen-badge"),
        lifeAvatarRing: g("life-avatar-ring"),
        lifeUsernameText: g("life-username-text"),
        lifeHeroLine: g("life-hero-line"),
        lifeCityCoords: g("life-city-coords"),
        lifeAgeDisplay: g("life-age-display"),
        lifeEraBadge: g("life-era-badge"),
        lifeAgeFill: g("life-age-fill"),
        lifeCapTick: g("life-cap-tick"),
        rebirthBanner: g("rebirth-banner"),
        rebirthTitle: g("rebirth-title"),
        rebirthDesc: g("rebirth-desc"),
        btnDynastyRebirth: g("btn-dynasty-rebirth"),
        lifePerksList: g("life-perks-list"),
        lifeLimitsList: g("life-limits-list"),
        lifeHealthTxt: g("life-health-txt"),
        lifeHealthBar: g("life-health-bar"),
        lifeEnergyTxt: g("life-energy-txt"),
        lifeEnergyBar: g("life-energy-bar"),
        lifeCashVal: g("life-cash-val"),
        lifeRepVal: g("life-rep-val"),
        lifeIncomeVal: g("life-income-val"),
        btnLifeGig: g("btn-life-gig"),
        btnLifeRest: g("btn-life-rest"),
        clinicTierDesc: g("clinic-tier-desc"),
        clinicTierPill: g("clinic-tier-pill"),
        btnLongevityUpgrade: g("btn-longevity-upgrade"),
        offlineAgeScrubberBox: g("offline-age-scrubber-box"),
        previewAgeVal: g("preview-age-val"),
        offlineAgeSlider: g("offline-age-slider"),
        mapPanel: g("map-panel"),
        btnAutoRoam: g("btn-auto-roam"),
        mapStage: g("map-stage"),
        worldMapCanvas: g("world-map-canvas"),
        mapPosBadge: g("map-pos-badge"),
        mapOnlineBadge: g("map-online-badge"),
        mapTooltip: g("map-tooltip"),
        cityTravelGrid: g("city-travel-grid"),
        btnMoveN: g("btn-move-n"),
        btnMoveS: g("btn-move-s"),
        btnMoveW: g("btn-move-w"),
        btnMoveE: g("btn-move-e"),
        btnSyncPos: g("btn-sync-pos"),
        lastSyncLabel: g("last-sync-label"),
        rosterCountLbl: g("roster-count-lbl"),
        onlineRosterList: g("online-roster-list"),
        chatPanel: g("chat-panel"),
        chatCountBadge: g("chat-count-badge"),
        chatChannelStrip: g("chat-channel-strip"),
        chatFeed: g("chat-feed"),
        chatForm: g("chat-form"),
        chatInput: g("chat-input"),
        btnChatSend: g("btn-chat-send"),
        propertiesPanel: g("properties-panel"),
        propCityFilter: g("prop-city-filter"),
        propClaimedSummary: g("prop-claimed-summary"),
        propMineSummary: g("prop-mine-summary"),
        propertiesGrid: g("properties-grid"),
        toastStack: g("toast-stack")
      };
    }

    _initDynamicControls() {
      this.dom.serverUrlInput.value = this.serverUrl;
      this._renderSelectOptions();
      this._renderHeroPicker();
      this._renderChatChannelTabs();
      this._renderPropCityTabs();
      this._renderCityTravelButtons();
      this._updateRegAgeReadout();
    }

    _renderSelectOptions() {
      const prevCity = this.dom.regCity.value || "downtown";
      this.dom.regCity.innerHTML = "";
      for (let i = 0; i < CITIES.length; i++) {
        const c = CITIES[i];
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = this._bi(c.nameEn, c.nameZh);
        this.dom.regCity.appendChild(opt);
      }
      this.dom.regCity.value = prevCity;

      const prevVeh = this.dom.regVehicle.value || "starter_coupe";
      this.dom.regVehicle.innerHTML = "";
      for (let i = 0; i < VEHICLES.length; i++) {
        const v = VEHICLES[i];
        const opt = document.createElement("option");
        opt.value = v.id;
        opt.textContent = this._bi(v.nameEn, v.nameZh);
        this.dom.regVehicle.appendChild(opt);
      }
      this.dom.regVehicle.value = prevVeh;
    }

    _renderHeroPicker() {
      const wrap = this.dom.heroPicker;
      wrap.innerHTML = "";
      const self = this;
      for (let i = 0; i < HEROES.length; i++) {
        const h = HEROES[i];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hero-card-btn" + (this.selectedRegHero === h.id ? " selected" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", this.selectedRegHero === h.id ? "true" : "false");

        const dot = document.createElement("div");
        dot.className = "hero-dot";
        dot.style.background = h.color;
        dot.textContent = h.initials;

        const nm = document.createElement("div");
        nm.className = "hero-card-name";
        nm.textContent = this._bi(h.alias, h.nameZh.split("·")[0]);

        const pw = document.createElement("div");
        pw.className = "hero-card-power";
        pw.textContent = this._bi(h.powerEn, h.powerZh);

        btn.appendChild(dot);
        btn.appendChild(nm);
        btn.appendChild(pw);
        btn.addEventListener("click", function () {
          self.selectedRegHero = h.id;
          self._renderHeroPicker();
        });
        wrap.appendChild(btn);
      }
    }

    _updateRegAgeReadout() {
      const ageVal = clamp(parseInt(this.dom.regAge.value, 10) || 18, MIN_START_AGE, MAX_START_AGE);
      const era = getEraForAge(ageVal);
      const label = this._bi(
        "Age " + ageVal + " · " + era.nameEn,
        ageVal + " 歲 · " + era.nameZh
      );
      this.dom.regAgeReadout.textContent = label;
    }

    _renderChatChannelTabs() {
      const strip = this.dom.chatChannelStrip;
      strip.innerHTML = "";
      const self = this;
      const items = [
        { id: "global", label: this._t("globalChan") },
        { id: "all", label: this._t("allFeedChan") }
      ];
      for (let i = 0; i < CITIES.length; i++) {
        items.push({ id: CITIES[i].id, label: this._bi(CITIES[i].shortEn, CITIES[i].shortZh) });
      }
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-tab" + (this.chatChannel === item.id ? " active" : "");
        btn.textContent = item.label;
        btn.addEventListener("click", function () {
          self.chatChannel = item.id;
          self._renderChatChannelTabs();
          if (self.mode === "online") {
            self.fetchChat();
          } else {
            self._renderChatFeed();
          }
        });
        strip.appendChild(btn);
      }
    }

    _renderPropCityTabs() {
      const strip = this.dom.propCityFilter;
      strip.innerHTML = "";
      const self = this;
      const items = [{ id: "all", label: this._t("allCities") }];
      for (let i = 0; i < CITIES.length; i++) {
        items.push({ id: CITIES[i].id, label: this._bi(CITIES[i].shortEn, CITIES[i].shortZh) });
      }
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip-tab" + (this.propCityFilter === item.id ? " active" : "");
        btn.textContent = item.label;
        btn.addEventListener("click", function () {
          self.propCityFilter = item.id;
          self._renderPropCityTabs();
          self._renderPropertiesBoard();
        });
        strip.appendChild(btn);
      }
    }

    _renderCityTravelButtons() {
      const grid = this.dom.cityTravelGrid;
      grid.innerHTML = "";
      const self = this;
      const activePlayer = this._getActivePlayer();
      const counts = {};
      for (let i = 0; i < CITIES.length; i++) counts[CITIES[i].id] = 0;
      const allP = this._getDisplayPlayers();
      for (let i = 0; i < allP.length; i++) {
        const cid = allP[i].city_id;
        if (counts[cid] !== undefined) counts[cid] += 1;
      }

      for (let i = 0; i < CITIES.length; i++) {
        const c = CITIES[i];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "city-travel-btn" + (activePlayer && activePlayer.city_id === c.id ? " current" : "");

        const top = document.createElement("div");
        top.className = "city-travel-top";

        const nameWrap = document.createElement("span");
        const sw = document.createElement("span");
        sw.className = "city-swatch";
        sw.style.background = c.color;
        sw.style.boxShadow = "0 0 8px " + c.color;
        nameWrap.appendChild(sw);
        nameWrap.appendChild(document.createTextNode(this._bi(c.nameEn, c.nameZh)));

        const pop = document.createElement("span");
        pop.className = "city-pop-pill";
        pop.textContent = String(counts[c.id] || 0);

        top.appendChild(nameWrap);
        top.appendChild(pop);

        const sub = document.createElement("div");
        sub.style.fontSize = "10px";
        sub.style.fontFamily = "var(--font-mono)";
        sub.style.color = "var(--text-muted)";
        sub.textContent = c.ticker + " · (" + c.spawnX + ", " + c.spawnZ + ")";

        btn.appendChild(top);
        btn.appendChild(sub);
        btn.addEventListener("click", function () {
          self.travelToCity(c.id);
        });
        grid.appendChild(btn);
      }
    }

    // ========================================================================
    // 6. EVENT WIRING
    // ========================================================================
    _wireEvents() {
      const self = this;

      this.dom.btnLangToggle.addEventListener("click", function () {
        self.lang = self.lang === "en" ? "zh-TW" : "en";
        try {
          localStorage.setItem(STORAGE_KEYS.LANG, self.lang);
        } catch (_err) {
          // Ignore
        }
        self._applyLanguage();
      });

      this.dom.btnConnectServer.addEventListener("click", function () {
        self.forcedOffline = false;
        const url = normalizeServerUrl(self.dom.serverUrlInput.value);
        if (!url) {
          self.showToast(self._bi("Enter a valid http:// or https:// server URL", "請輸入有效的 http:// 或 https:// 伺服器網址"), "danger");
          return;
        }
        self.connectToServer(url, { silent: false });
      });

      this.dom.serverUrlInput.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          self.dom.btnConnectServer.click();
        }
      });

      this.dom.btnPresetOrigin.addEventListener("click", function () {
        self.forcedOffline = false;
        const orig =
          window.location &&
          (window.location.protocol === "http:" || window.location.protocol === "https:") &&
          window.location.origin !== "null"
            ? window.location.origin
            : DEFAULT_LOCAL_SERVER;
        self.dom.serverUrlInput.value = orig;
        self.connectToServer(orig, { silent: false });
      });

      this.dom.btnPresetLocal.addEventListener("click", function () {
        self.forcedOffline = false;
        self.dom.serverUrlInput.value = DEFAULT_LOCAL_SERVER;
        self.connectToServer(DEFAULT_LOCAL_SERVER, { silent: false });
      });

      this.dom.btnToggleOffline.addEventListener("click", function () {
        self.forcedOffline = true;
        self._enterOfflinePreview(true);
      });

      this.dom.btnRetryLive.addEventListener("click", function () {
        self.forcedOffline = false;
        self.connectToServer(normalizeServerUrl(self.dom.serverUrlInput.value) || DEFAULT_LOCAL_SERVER, { silent: false });
      });

      // Auth tabs
      this.dom.tabSignup.addEventListener("click", function () {
        self._setAuthTab("signup");
      });
      this.dom.tabSignin.addEventListener("click", function () {
        self._setAuthTab("signin");
      });
      this.dom.regAge.addEventListener("input", function () {
        self._updateRegAgeReadout();
      });

      // Sign up submit
      this.dom.formSignup.addEventListener("submit", function (ev) {
        ev.preventDefault();
        self.handleRegisterSubmit();
      });

      // Sign in submit
      this.dom.formSignin.addEventListener("submit", function (ev) {
        ev.preventDefault();
        self.handleLoginSubmit();
      });

      // Refresh & Sign out
      this.dom.btnRefreshMe.addEventListener("click", function () {
        if (self.mode === "online") {
          self.pollAllLive();
          self.showToast(self._bi("Synced with live world server!", "已與線上持續世界同步！"), "green");
        } else {
          self._renderAll();
          self.showToast(self._bi("Offline preview state refreshed.", "離線預覽狀態已更新。"));
        }
      });

      this.dom.btnSignOut.addEventListener("click", function () {
        self.signOut();
      });

      // Life actions
      this.dom.btnLifeGig.addEventListener("click", function () {
        self.runStreetGig();
      });
      this.dom.btnLifeRest.addEventListener("click", function () {
        self.restAndRecharge();
      });
      this.dom.btnLongevityUpgrade.addEventListener("click", function () {
        self.upgradeLongevityClinic();
      });
      this.dom.btnDynastyRebirth.addEventListener("click", function () {
        self.triggerDynastyRebirth();
      });

      // Offline preview Age 1-500 slider
      this.dom.offlineAgeSlider.addEventListener("input", function () {
        if (self.mode !== "offline") return;
        const targetAge = clamp(parseInt(self.dom.offlineAgeSlider.value, 10) || 1, MIN_LIFE_AGE, MAX_LIFE_AGE);
        const clk = self._getCurrentClock();
        self.offline.player.starting_age = targetAge;
        self.offline.player.born_world_day = clk.world_total_days;
        self.offline.player.age = targetAge;
        self.offline.player.age_years = Math.floor(targetAge);
        self.offline.player.era = getEraForAge(targetAge).id;
        self.dom.previewAgeVal.textContent = String(targetAge);
        self._saveOfflineState();
        self._renderLifeCard();
      });

      // Movement D-pad
      this.dom.btnMoveN.addEventListener("click", function () { self.nudgePlayer(0, 140); });
      this.dom.btnMoveS.addEventListener("click", function () { self.nudgePlayer(0, -140); });
      this.dom.btnMoveW.addEventListener("click", function () { self.nudgePlayer(-140, 0); });
      this.dom.btnMoveE.addEventListener("click", function () { self.nudgePlayer(140, 0); });
      this.dom.btnSyncPos.addEventListener("click", function () { self.syncCurrentPosition(true); });

      this.dom.btnAutoRoam.addEventListener("click", function () {
        self.autoRoam = !self.autoRoam;
        self._updateAutoRoamButton();
      });

      // Map Canvas interaction (mouse & touch)
      const canvas = this.dom.worldMapCanvas;
      canvas.addEventListener("click", function (ev) {
        const pt = self._canvasEventToWorld(ev);
        if (pt) {
          self.movePlayerTo(pt.x, pt.z, true);
        }
      });

      canvas.addEventListener("mousemove", function (ev) {
        self._handleMapHover(ev);
      });

      canvas.addEventListener("mouseleave", function () {
        self.mapHoveredPlayer = null;
        self.dom.mapTooltip.style.display = "none";
      });

      // Chat form
      this.dom.chatForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        self.handleChatSubmit();
      });

      // Launch 2.5D Browser Gameplay handoff sync
      const launchLinks = [
        this.dom.btnLaunchGameTop,
        this.dom.btnLaunchGameMap,
        this.dom.btnLaunchGameBottom
      ];
      for (let i = 0; i < launchLinks.length; i++) {
        launchLinks[i].addEventListener("click", function () {
          self._prepareGameHandoff();
        });
      }

      window.addEventListener("resize", function () {
        self._resizeMapCanvas();
      });
    }

    _prepareGameHandoff() {
      const p = this._getActivePlayer();
      const city = getCity(p ? p.city_id : "downtown");
      const payload = {
        mode: this.mode,
        serverUrl: this.serverUrl,
        token: this.token || "",
        username: p ? p.username : "",
        cityId: city.id,
        gameCityId: city.indexId,
        heroId: p ? p.hero_id : "rook",
        age: p ? p.age : 18,
        generation: p ? p.generation : 1,
        cash: p ? p.cash : 5000,
        lang: this.lang,
        savedAt: Date.now()
      };
      try {
        localStorage.setItem(STORAGE_KEYS.GAME_HANDOFF, JSON.stringify(payload));
      } catch (_err) {
        // Ignore
      }
      const query = "?city=" + encodeURIComponent(city.indexId) + "&lang=" + encodeURIComponent(this.lang);
      const href = "./index.html" + query;
      this.dom.btnLaunchGameTop.setAttribute("href", href);
      this.dom.btnLaunchGameMap.setAttribute("href", href);
      this.dom.btnLaunchGameBottom.setAttribute("href", href);
    }

    _setAuthTab(tab) {
      this.authTab = tab === "signin" ? "signin" : "signup";
      const isSignup = this.authTab === "signup";
      this.dom.tabSignup.classList.toggle("active", isSignup);
      this.dom.tabSignin.classList.toggle("active", !isSignup);
      this.dom.tabSignup.setAttribute("aria-selected", isSignup ? "true" : "false");
      this.dom.tabSignin.setAttribute("aria-selected", !isSignup ? "true" : "false");
      this.dom.formSignup.classList.toggle("hidden", !isSignup);
      this.dom.formSignin.classList.toggle("hidden", isSignup);
      this._setAuthFeedback("", "");
    }

    _setAuthFeedback(msg, kind) {
      const box = this.dom.authFeedback;
      if (!msg) {
        box.className = "auth-feedback";
        box.textContent = "";
        return;
      }
      box.className = "auth-feedback " + (kind === "ok" ? "ok" : "error");
      box.textContent = msg;
    }

    _applyLanguage() {
      document.documentElement.lang = this.lang === "zh-TW" ? "zh-Hant" : "en";
      this.dom.langToggleLabel.textContent = this.lang === "zh-TW" ? "English / 繁中" : "繁體中文 / EN";

      const nodes = document.querySelectorAll("[data-i18n]");
      for (let i = 0; i < nodes.length; i++) {
        const key = nodes[i].getAttribute("data-i18n");
        if (key) {
          nodes[i].textContent = this._t(key);
        }
      }

      this.dom.chatInput.placeholder = this._t("chatPlaceholder");
      this.dom.worldScaleBadge.textContent = this._t("scaleBadge");
      this.dom.offlineNoticeText.textContent = this._t("offlineNotice");
      this._updateAutoRoamButton();
      this._renderSelectOptions();
      this._renderHeroPicker();
      this._updateRegAgeReadout();
      this._renderChatChannelTabs();
      this._renderPropCityTabs();
      this._renderAll();
    }

    _updateAutoRoamButton() {
      this.dom.btnAutoRoam.textContent = this.autoRoam ? this._t("autoRoamOn") : this._t("autoRoamBtn");
      this.dom.btnAutoRoam.classList.toggle("btn-gold", this.autoRoam);
    }

    // ========================================================================
    // 7. HTTP FETCH HELPER & SERVER CONNECTION LIFECYCLE
    // ========================================================================
    async apiFetch(path, options) {
      const opts = options || {};
      const method = opts.method || "GET";
      const timeoutMs = opts.timeoutMs || 4000;
      const headers = { Accept: "application/json" };
      if (opts.body !== undefined) {
        headers["Content-Type"] = "application/json";
      }
      if (opts.auth !== false && this.token) {
        headers["Authorization"] = "Bearer " + this.token;
      }

      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs) : null;
      const started = performance.now();

      try {
        const resp = await fetch(this.serverUrl + path, {
          method: method,
          headers: headers,
          body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
          signal: controller ? controller.signal : undefined
        });
        const elapsed = Math.round(performance.now() - started);
        let data = null;
        try {
          data = await resp.json();
        } catch (_err) {
          data = { ok: false, error: "Invalid JSON response" };
        }
        return { ok: resp.ok, status: resp.status, data: data, latencyMs: elapsed };
      } catch (err) {
        return { ok: false, status: 0, data: null, error: err && err.message ? err.message : "Network error", latencyMs: null };
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    async connectToServer(url, opts) {
      const silent = opts && opts.silent;
      const cleanUrl = normalizeServerUrl(url);
      if (!cleanUrl) {
        this._enterOfflinePreview(!silent);
        return;
      }

      this.serverUrl = cleanUrl;
      this.dom.serverUrlInput.value = cleanUrl;
      try {
        localStorage.setItem(STORAGE_KEYS.SERVER_URL, cleanUrl);
      } catch (_err) {
        // Ignore
      }

      this._setConnectionVisual("connecting");
      const res = await this.apiFetch(API.WORLD_STATUS, { auth: false, timeoutMs: 2600 });

      if (res.ok && res.data && res.data.ok) {
        this.mode = "online";
        this.forcedOffline = false;
        this.latencyMs = res.latencyMs;
        this._applyWorldStatus(res.data);
        this._setConnectionVisual("online");
        this._restoreSavedSession();
        await this.pollAllLive();
        if (!silent) {
          this.showToast(
            this._bi("Connected to live V5 World Server (" + res.latencyMs + "ms)!", "已連線至 V5 持續世界伺服器 (" + res.latencyMs + "ms)！"),
            "green"
          );
        }
      } else {
        this._enterOfflinePreview(!silent);
      }
    }

    _enterOfflinePreview(announce) {
      this.mode = "offline";
      this.latencyMs = null;
      this._setConnectionVisual("offline");
      this.clockAnchor.worldEpochUnix = this.offline.worldEpochUnix;
      this.clockAnchor.timeScale = this.offline.timeScale || WORLD_TIME_SCALE;
      this.clockAnchor.serverOffsetS = 0;
      this.dom.offlineAgeSlider.value = String(Math.round(this.offline.player.age || 24));
      this.dom.previewAgeVal.textContent = String(Math.round(this.offline.player.age || 24));
      this._renderAll();
      if (announce) {
        this.showToast(
          this._bi("Switched to OFFLINE PREVIEW mode.", "已切換至離線預覽模式 (OFFLINE PREVIEW)。"),
          "gold"
        );
      }
    }

    _setConnectionVisual(state) {
      const pill = this.dom.connStatusPill;
      pill.classList.remove("is-online", "is-offline", "is-connecting");
      if (state === "online") {
        pill.classList.add("is-online");
        this.dom.connStatusText.textContent = this._t("statusOnline");
        this.dom.offlineNotice.classList.remove("visible");
        this.dom.offlineAgeScrubberBox.classList.add("hidden");
      } else if (state === "offline") {
        pill.classList.add("is-offline");
        this.dom.connStatusText.textContent = this._t("statusOffline");
        this.dom.offlineNotice.classList.add("visible");
        this.dom.offlineAgeScrubberBox.classList.remove("hidden");
      } else {
        pill.classList.add("is-connecting");
        this.dom.connStatusText.textContent = this._t("statusConnecting");
        this.dom.offlineNotice.classList.remove("visible");
      }
    }

    _applyWorldStatus(data) {
      if (!data) return;
      if (this.worldStatus && this.worldStatus.stocks) {
        this.prevStocks = Object.assign({}, this.worldStatus.stocks);
      }
      this.worldStatus = data;
      const clk = data.clock || {};
      if (typeof clk.world_epoch_unix === "number") {
        this.clockAnchor.worldEpochUnix = clk.world_epoch_unix;
        this.clockAnchor.timeScale = Number(clk.time_scale) || WORLD_TIME_SCALE;
        if (typeof clk.now_unix === "number") {
          this.clockAnchor.serverOffsetS = clk.now_unix - (Date.now() / 1000);
        }
      }
      this.dom.serverOnlineStat.textContent = "ONLINE: " + String(data.online_players || 0);
      this.dom.serverAccountsStat.textContent = "ACCOUNTS: " + String(data.total_accounts || 0);
      this.dom.serverLatencyStat.textContent = "PING: " + (this.latencyMs !== null ? this.latencyMs + "ms" : "--");
    }

    async pollAllLive() {
      if (this.mode !== "online") return;
      const statusRes = await this.apiFetch(API.WORLD_STATUS, { auth: false, timeoutMs: 3500 });
      if (!statusRes.ok || !statusRes.data || !statusRes.data.ok) {
        this._enterOfflinePreview(false);
        return;
      }
      this.latencyMs = statusRes.latencyMs;
      this._applyWorldStatus(statusRes.data);

      const tasks = [
        this.fetchOnlinePlayers(),
        this.fetchChat(),
        this.fetchProperties()
      ];
      if (this.token) {
        tasks.push(this.fetchPlayerMe());
      }
      await Promise.all(tasks);
      this._renderAll();
    }

    async fetchPlayerMe() {
      if (this.mode !== "online" || !this.token) return;
      const res = await this.apiFetch(API.PLAYER_ME, { timeoutMs: 3500 });
      if (res.ok && res.data && res.data.ok && res.data.player) {
        this.player = res.data.player;
        this._saveSession();
      } else if (res.status === 401) {
        this.token = "";
        this.player = null;
        this._saveSession();
      }
    }

    async fetchOnlinePlayers() {
      if (this.mode !== "online") return;
      const res = await this.apiFetch(API.WORLD_PLAYERS + "?window=180", { auth: false, timeoutMs: 3500 });
      if (res.ok && res.data && res.data.ok && Array.isArray(res.data.players)) {
        this.onlinePlayers = res.data.players;
      }
    }

    async fetchChat() {
      if (this.mode !== "online") return;
      const qs = this.chatChannel === "all" ? "?limit=60" : "?city_id=" + encodeURIComponent(this.chatChannel) + "&limit=60";
      const res = await this.apiFetch(API.WORLD_CHAT + qs, { auth: false, timeoutMs: 3500 });
      if (res.ok && res.data && res.data.ok && Array.isArray(res.data.messages)) {
        this.chatMessages = res.data.messages;
        this._renderChatFeed();
      }
    }

    async fetchProperties() {
      if (this.mode !== "online") return;
      const res = await this.apiFetch(API.WORLD_PROPERTIES, { timeoutMs: 3500 });
      if (res.ok && res.data && res.data.ok && Array.isArray(res.data.properties)) {
        this.properties = res.data.properties;
      }
    }

    // ========================================================================
    // 8. ACCOUNT AUTH (FREE SIGN UP & SIGN IN)
    // ========================================================================
    async handleRegisterSubmit() {
      const username = (this.dom.regUsername.value || "").trim();
      const password = this.dom.regPassword.value || "";
      const cityId = this.dom.regCity.value || "downtown";
      const vehicleId = this.dom.regVehicle.value || "starter_coupe";
      const startingAge = clamp(parseInt(this.dom.regAge.value, 10) || 18, MIN_START_AGE, MAX_START_AGE);
      const heroId = this.selectedRegHero || "rook";

      if (!/^[A-Za-z0-9_-]{3,24}$/.test(username)) {
        this._setAuthFeedback(
          this._bi("Username must be 3–24 chars (letters, digits, '_' or '-').", "使用者名稱須為 3–24 位英數、底線或連字號。"),
          "error"
        );
        return;
      }
      if (password.length < 6) {
        this._setAuthFeedback(
          this._bi("Password must be at least 6 characters.", "密碼長度至少需要 6 個字元。"),
          "error"
        );
        return;
      }

      if (this.mode !== "online") {
        const city = getCity(cityId);
        const clk = this._getCurrentClock();
        this.offline.player = {
          user_id: 1,
          username: username,
          city_id: city.id,
          x: city.spawnX,
          z: city.spawnZ,
          starting_age: startingAge,
          born_world_day: clk.world_total_days,
          age: startingAge,
          age_years: startingAge,
          era: getEraForAge(startingAge).id,
          generation: 1,
          longevity_tier: 0,
          hero_id: heroId,
          vehicle_id: vehicleId,
          cash: 5000,
          health: 100,
          energy: 100,
          reputation: 0
        };
        this.dom.offlineAgeSlider.value = String(startingAge);
        this.dom.previewAgeVal.textContent = String(startingAge);
        this._saveOfflineState();
        this._setAuthFeedback(
          this._bi("Offline Preview account created for @" + username + "!", "已建立離線預覽角色 @" + username + "！"),
          "ok"
        );
        this.showToast(this._bi("Welcome to Neon City V5, @" + username + "!", "歡迎來到霓虹都市 V5，@" + username + "！"), "green");
        this._renderAll();
        return;
      }

      this.dom.btnRegisterSubmit.disabled = true;
      const res = await this.apiFetch(API.AUTH_REGISTER, {
        method: "POST",
        auth: false,
        body: {
          username: username,
          password: password,
          starting_age: startingAge,
          hero_id: heroId,
          city_id: cityId,
          vehicle_id: vehicleId
        }
      });
      this.dom.btnRegisterSubmit.disabled = false;

      if (res.ok && res.data && res.data.ok) {
        this.token = res.data.token;
        this.player = res.data.player;
        this._saveSession();
        this._setAuthFeedback("", "");
        this.dom.regPassword.value = "";
        this.showToast(
          this._bi("Account created! Welcome @" + this.player.username, "註冊成功！歡迎 @" + this.player.username),
          "green"
        );
        await this.pollAllLive();
      } else {
        const errMsg = (res.data && res.data.error) || this._bi("Registration failed.", "註冊失敗，請檢查欄位或伺服器狀態。");
        this._setAuthFeedback(errMsg, "error");
      }
    }

    async handleLoginSubmit() {
      const username = (this.dom.loginUsername.value || "").trim();
      const password = this.dom.loginPassword.value || "";

      if (!username || !password) {
        this._setAuthFeedback(
          this._bi("Username and password are required.", "請輸入使用者名稱與密碼。"),
          "error"
        );
        return;
      }

      if (this.mode !== "online") {
        this.offline.player.username = username;
        this._saveOfflineState();
        this._setAuthFeedback(
          this._bi("Signed in locally (Offline Preview) as @" + username, "已於離線預覽模式登入 @" + username),
          "ok"
        );
        this._renderAll();
        return;
      }

      this.dom.btnLoginSubmit.disabled = true;
      const res = await this.apiFetch(API.AUTH_LOGIN, {
        method: "POST",
        auth: false,
        body: { username: username, password: password }
      });
      this.dom.btnLoginSubmit.disabled = false;

      if (res.ok && res.data && res.data.ok) {
        this.token = res.data.token;
        this.player = res.data.player;
        this._saveSession();
        this._setAuthFeedback("", "");
        this.dom.loginPassword.value = "";
        this.showToast(
          this._bi("Welcome back, @" + this.player.username + "!", "歡迎回到持續世界，@" + this.player.username + "！"),
          "green"
        );
        await this.pollAllLive();
      } else {
        const errMsg = (res.data && res.data.error) || this._bi("Invalid username or password.", "帳號或密碼錯誤。");
        this._setAuthFeedback(errMsg, "error");
      }
    }

    signOut() {
      this.token = "";
      this.player = null;
      this._saveSession();
      this.showToast(this._bi("Signed out.", "已登出帳號。"));
      this._renderAll();
    }

    // ========================================================================
    // 9. CHARACTER LIFE ACTIONS, CYBER-LONGEVITY CLINIC & DYNASTY REBIRTH
    // ========================================================================
    _getActivePlayer() {
      if (this.mode === "online") {
        return this.player;
      }
      const p = this.offline.player;
      const clk = this._getCurrentClock();
      const daysLived = Math.max(0, clk.world_total_days - (p.born_world_day || 0));
      const computedAge = clamp((Number(p.starting_age) || 18) + (daysLived / DAYS_PER_WORLD_YEAR), MIN_LIFE_AGE, MAX_LIFE_AGE);
      p.age = Math.round(computedAge * 100) / 100;
      p.age_years = Math.floor(p.age);
      p.era = getEraForAge(p.age).id;
      return p;
    }

    _getEffectiveLongevityTier(player) {
      if (!player) return 0;
      const serverTier = Number(player.longevity_tier) || 0;
      if (this.mode !== "online") return clamp(serverTier, 0, 5);
      const localExtra = this._getExtrasFor(player.username).longevity_tier || 0;
      return clamp(Math.max(serverTier, localExtra), 0, 5);
    }

    _getEffectiveGeneration(player) {
      if (!player) return 1;
      const baseGen = Number(player.generation) || 1;
      if (this.mode !== "online") return Math.max(1, baseGen);
      const bonus = this._getExtrasFor(player.username).generation_bonus || 0;
      return Math.max(1, baseGen + bonus);
    }

    async runStreetGig() {
      const p = this._getActivePlayer();
      if (!p) {
        this.showToast(this._bi("Sign in first to earn cash on live server.", "請先登入或註冊帳號以執行街頭委託。"), "danger");
        return;
      }
      if ((Number(p.energy) || 0) < 15) {
        this.showToast(this._bi("Low energy! Use Rest & Recharge first.", "體力不足！請先點擊「休養回滿狀態」。"), "danger");
        return;
      }
      const payout = 450;
      const nextEnergy = clamp((Number(p.energy) || 100) - 15, 0, 100);
      const nextHealth = clamp((Number(p.health) || 100) - 4, 10, 100);

      if (this.mode === "online") {
        const res = await this.apiFetch(API.PLAYER_SYNC, {
          method: "POST",
          body: {
            cash_delta: payout,
            energy: nextEnergy,
            health: nextHealth,
            reputation_delta: 8
          }
        });
        if (res.ok && res.data && res.data.ok && res.data.player) {
          this.player = res.data.player;
          this.lastSyncAt = Date.now();
          this._renderAll();
          this.showToast(this._bi("Street Gig cleared! +$450 & +8 REP", "街頭委託完成！獲得 +$450 與 +8 聲望"), "green");
        } else {
          this.showToast((res.data && res.data.error) || "Sync failed", "danger");
        }
      } else {
        p.cash = Math.round(((Number(p.cash) || 0) + payout) * 100) / 100;
        p.energy = nextEnergy;
        p.health = nextHealth;
        p.reputation = (Number(p.reputation) || 0) + 8;
        this._saveOfflineState();
        this._renderLifeCard();
        this.showToast(this._bi("Street Gig cleared! +$450 & +8 REP", "街頭委託完成！獲得 +$450 與 +8 聲望"), "green");
      }
    }

    async restAndRecharge() {
      const p = this._getActivePlayer();
      if (!p) {
        this.showToast(this._bi("Sign in first to restore vitals.", "請先登入或註冊帳號。"), "danger");
        return;
      }
      if (this.mode === "online") {
        const res = await this.apiFetch(API.PLAYER_SYNC, {
          method: "POST",
          body: { health: 100, energy: 100 }
        });
        if (res.ok && res.data && res.data.ok && res.data.player) {
          this.player = res.data.player;
          this.lastSyncAt = Date.now();
          this._renderAll();
          this.showToast(this._bi("Vitals restored to 100%!", "生命與體力已恢復至 100%！"), "green");
        }
      } else {
        p.health = 100;
        p.energy = 100;
        this._saveOfflineState();
        this._renderLifeCard();
        this.showToast(this._bi("Vitals restored to 100%!", "生命與體力已恢復至 100%！"), "green");
      }
    }

    async upgradeLongevityClinic() {
      const p = this._getActivePlayer();
      if (!p) {
        this.showToast(this._bi("Sign in to visit the Cyber-Longevity Clinic.", "請先登入以造訪賽博延壽診所。"), "danger");
        return;
      }
      const curTier = this._getEffectiveLongevityTier(p);
      if (curTier >= LONGEVITY_TIERS.length - 1) {
        this.showToast(this._bi("Already at Max Longevity Tier 5 (Age 500 Cap)!", "已達最高延壽 5 階（500 歲巔峰上限）！"), "gold");
        return;
      }
      const nextTierSpec = LONGEVITY_TIERS[curTier + 1];
      const cash = Number(p.cash) || 0;
      if (cash < nextTierSpec.cost) {
        this.showToast(
          this._bi(
            "Need " + formatCash(nextTierSpec.cost) + " for " + nextTierSpec.nameEn + ".",
            "升級「" + nextTierSpec.nameZh + "」需要 " + formatCash(nextTierSpec.cost) + "。"
          ),
          "danger"
        );
        return;
      }

      if (this.mode === "online") {
        // Attempt dedicated endpoint if server provides one; gracefully fall back to /api/player/sync
        let res = await this.apiFetch(API.PLAYER_LONGEVITY, {
          method: "POST",
          body: { target_tier: nextTierSpec.tier }
        });
        if (res.ok && res.data && res.data.ok && res.data.player) {
          this.player = res.data.player;
          this._setExtrasFor(p.username, { longevity_tier: nextTierSpec.tier });
          this._renderAll();
          this.showToast(
            this._bi("Clinic Upgrade Complete: " + nextTierSpec.nameEn + " (Cap Age " + nextTierSpec.capAge + ")!", "延壽升級成功：" + nextTierSpec.nameZh + "（壽命上限 " + nextTierSpec.capAge + " 歲）！"),
            "gold"
          );
          return;
        }
        // Fallback: deduct cost cleanly via clamped sync chunks + restore full vitals
        let remaining = nextTierSpec.cost;
        while (remaining > 0) {
          const step = Math.min(remaining, 5000);
          const syncRes = await this.apiFetch(API.PLAYER_SYNC, {
            method: "POST",
            body: { cash_delta: -step, health: 100, energy: 100, reputation_delta: remaining === nextTierSpec.cost ? 15 : 0 }
          });
          if (!syncRes.ok || !syncRes.data || !syncRes.data.ok) {
            this.showToast((syncRes.data && syncRes.data.error) || "Clinic sync failed", "danger");
            return;
          }
          this.player = syncRes.data.player;
          remaining -= step;
        }
        this._setExtrasFor(p.username, { longevity_tier: nextTierSpec.tier });
        this._renderAll();
        this.showToast(
          this._bi("Clinic Upgrade Complete: " + nextTierSpec.nameEn + " (Cap Age " + nextTierSpec.capAge + ")!", "延壽升級成功：" + nextTierSpec.nameZh + "（壽命上限 " + nextTierSpec.capAge + " 歲）！"),
          "gold"
        );
      } else {
        p.cash = Math.round((cash - nextTierSpec.cost) * 100) / 100;
        p.longevity_tier = nextTierSpec.tier;
        p.health = 100;
        p.energy = 100;
        p.reputation = (Number(p.reputation) || 0) + 15;
        this._saveOfflineState();
        this._renderLifeCard();
        this.showToast(
          this._bi("Clinic Upgrade Complete: " + nextTierSpec.nameEn + " (Cap Age " + nextTierSpec.capAge + ")!", "延壽升級成功：" + nextTierSpec.nameZh + "（壽命上限 " + nextTierSpec.capAge + " 歲）！"),
          "gold"
        );
      }
    }

    async triggerDynastyRebirth() {
      const p = this._getActivePlayer();
      if (!p) return;
      if ((Number(p.age) || 0) < MAX_LIFE_AGE) {
        this.showToast(
          this._bi("Reach Age 500 to trigger Dynasty Rebirth!", "達到 500 歲即可啟動王朝重生！"),
          "gold"
        );
        return;
      }

      if (this.mode === "online") {
        const res = await this.apiFetch(API.PLAYER_REBIRTH, { method: "POST", body: { heir_age: 18 } });
        if (res.ok && res.data && res.data.ok && res.data.player) {
          this.player = res.data.player;
        } else {
          const curBonus = this._getExtrasFor(p.username).generation_bonus || 0;
          this._setExtrasFor(p.username, { generation_bonus: curBonus + 1 });
          await this.apiFetch(API.PLAYER_SYNC, {
            method: "POST",
            body: { health: 100, energy: 100, reputation_delta: 100 }
          });
        }
        const genNow = this._getEffectiveGeneration(this.player || p);
        this.showToast(
          this._bi("DYNASTY REBIRTH! Welcome Generation " + genNow + " heir!", "王朝重生完成！歡迎第 " + genNow + " 代繼承人！"),
          "gold"
        );
        await this.pollAllLive();
      } else {
        const clk = this._getCurrentClock();
        p.generation = (Number(p.generation) || 1) + 1;
        p.starting_age = 18;
        p.born_world_day = clk.world_total_days;
        p.age = 18;
        p.age_years = 18;
        p.era = getEraForAge(18).id;
        p.cash = Math.max(5000, Math.round((Number(p.cash) || 5000) * 0.7));
        p.health = 100;
        p.energy = 100;
        p.reputation = (Number(p.reputation) || 0) + 100;
        this.dom.offlineAgeSlider.value = "18";
        this.dom.previewAgeVal.textContent = "18";
        this._saveOfflineState();
        this._renderAll();
        this.showToast(
          this._bi("DYNASTY REBIRTH! Generation " + p.generation + " inherits 70% fortune!", "王朝重生完成！第 " + p.generation + " 代繼承 70% 家族財富與地產！"),
          "gold"
        );
      }
    }

    // ========================================================================
    // 10. MOVEMENT, TRAVEL-TO-CITY & LIVE POSITION SYNC
    // ========================================================================
    async travelToCity(cityId) {
      const city = getCity(cityId);
      await this.movePlayerTo(city.spawnX, city.spawnZ, true, city.id);
      this.showToast(
        this._bi("Arrived at " + city.nameEn + " via Cyber-Metro!", "已搭乘磁浮地鐵抵達「" + city.nameZh + "」！"),
        "green"
      );
    }

    async nudgePlayer(dx, dz) {
      const p = this._getActivePlayer();
      if (!p) {
        this.showToast(this._bi("Sign in to move your live character.", "請先登入以移動角色座標。"), "danger");
        return;
      }
      const nx = clamp((Number(p.x) || 0) + dx, WORLD_MIN_X, WORLD_MAX_X);
      const nz = clamp((Number(p.z) || 0) + dz, WORLD_MIN_Z, WORLD_MAX_Z);
      await this.movePlayerTo(nx, nz, true);
    }

    async movePlayerTo(x, z, syncNow, explicitCityId) {
      const p = this._getActivePlayer();
      if (!p) {
        this.showToast(this._bi("Sign in or create an account to move in the live world.", "請先登入或免費註冊帳號即可在線上移動。"), "danger");
        return;
      }
      const nx = Math.round(clamp(Number(x) || 0, -WORLD_COORD_LIMIT, WORLD_COORD_LIMIT) * 10) / 10;
      const nz = Math.round(clamp(Number(z) || 0, WORLD_MIN_Z, WORLD_MAX_Z) * 10) / 10;
      const targetCity = explicitCityId ? getCity(explicitCityId) : findNearestCity(nx, nz);

      p.x = nx;
      p.z = nz;
      p.city_id = targetCity.id;

      if (this.mode === "online" && syncNow) {
        await this.syncCurrentPosition(false);
      } else {
        this._saveOfflineState();
        this.lastSyncAt = Date.now();
        this._renderLifeCard();
        this._renderCityTravelButtons();
        this._renderOnlineRoster();
        this._updateSyncTimestamp();
      }
    }

    async syncCurrentPosition(announce) {
      const p = this._getActivePlayer();
      if (!p) {
        if (announce) this.showToast(this._bi("Sign in first to sync position.", "請先登入再同步座標。"), "danger");
        return;
      }
      if (this.mode !== "online") {
        this._saveOfflineState();
        this.lastSyncAt = Date.now();
        this._updateSyncTimestamp();
        if (announce) this.showToast(this._bi("Offline position saved locally.", "離線預覽座標已儲存。"));
        return;
      }
      const res = await this.apiFetch(API.PLAYER_SYNC, {
        method: "POST",
        body: {
          city_id: p.city_id,
          x: p.x,
          z: p.z,
          hero_id: p.hero_id,
          vehicle_id: p.vehicle_id
        }
      });
      if (res.ok && res.data && res.data.ok && res.data.player) {
        this.player = res.data.player;
        this.lastSyncAt = Date.now();
        await this.fetchOnlinePlayers();
        this._renderLifeCard();
        this._renderCityTravelButtons();
        this._renderOnlineRoster();
        this._updateSyncTimestamp();
        if (announce) {
          this.showToast(this._bi("Position synced to live 6-city server!", "座標已即時同步至六城伺服器！"), "green");
        }
      } else if (announce) {
        this.showToast((res.data && res.data.error) || "Position sync failed", "danger");
      }
    }

    _updateSyncTimestamp() {
      if (!this.lastSyncAt) {
        this.dom.lastSyncLabel.textContent = "LAST SYNC: --";
        return;
      }
      const d = new Date(this.lastSyncAt);
      const pad = function (n) { return n < 10 ? "0" + n : String(n); };
      this.dom.lastSyncLabel.textContent =
        "LAST SYNC: " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
    }

    // ========================================================================
    // 11. CHAT & SHARED 6-CITY PROPERTY TRANSACTIONS
    // ========================================================================
    async handleChatSubmit() {
      const raw = (this.dom.chatInput.value || "").trim();
      if (!raw) return;

      const sendChannel = this.chatChannel === "all" ? "global" : this.chatChannel;

      if (this.mode !== "online") {
        const p = this._getActivePlayer();
        const msg = {
          id: this.offline.nextChatId++,
          user_id: p.user_id,
          username: p.username,
          city_id: sendChannel,
          message: raw.slice(0, 280),
          created_at: Date.now() / 1000
        };
        this.offline.chat.push(msg);
        if (this.offline.chat.length > 100) this.offline.chat.shift();
        this.dom.chatInput.value = "";
        this._saveOfflineState();
        this._renderChatFeed();
        return;
      }

      if (!this.token) {
        this.showToast(this._t("chatNeedLogin"), "danger");
        return;
      }

      this.dom.btnChatSend.disabled = true;
      const res = await this.apiFetch(API.WORLD_CHAT, {
        method: "POST",
        body: { message: raw.slice(0, 280), city_id: sendChannel }
      });
      this.dom.btnChatSend.disabled = false;

      if (res.ok && res.data && res.data.ok) {
        this.dom.chatInput.value = "";
        await this.fetchChat();
      } else {
        this.showToast((res.data && res.data.error) || "Chat send failed", "danger");
      }
    }

    async handleBuyOrUpgradeProperty(propId) {
      const p = this._getActivePlayer();
      if (!p) {
        this.showToast(this._bi("Sign in to buy or upgrade shared city properties!", "請先登入以購買或升級六城商業地產！"), "danger");
        return;
      }

      if (this.mode !== "online") {
        const list = this.offline.properties;
        let target = null;
        for (let i = 0; i < list.length; i++) {
          if (list[i].prop_id === propId) {
            target = list[i];
            break;
          }
        }
        if (!target) return;
        if (target.owned && target.owner_user_id !== p.user_id) {
          this.showToast(this._bi("Owned by @" + target.owner_username, "此地產已由 @" + target.owner_username + " 持有"), "danger");
          return;
        }
        const cost = !target.owned ? target.purchase_cost : calcPropertyUpgradeCost(target, target.level);
        if (cost === null) {
          this.showToast(this._bi("Already at max Lv.5!", "已達最高 5 級！"), "gold");
          return;
        }
        if ((Number(p.cash) || 0) < cost) {
          this.showToast(this._bi("Insufficient cash: need " + formatCash(cost), "現金不足：需要 " + formatCash(cost)), "danger");
          return;
        }
        p.cash = Math.round((Number(p.cash) - cost) * 100) / 100;
        const wasOwned = target.owned;
        target.owned = true;
        target.owner_user_id = p.user_id;
        target.owner_username = p.username;
        target.level = wasOwned ? target.level + 1 : 1;
        target.income_per_game_hour = calcPropertyIncomePerGameHour(target, target.level);
        const nextUpg = calcPropertyUpgradeCost(target, target.level);
        target.next_action = nextUpg !== null ? "upgrade" : "max_level";
        target.next_cost = nextUpg;
        this._saveOfflineState();
        this._renderAll();
        this.showToast(
          this._bi(
            (wasOwned ? "Upgraded " : "Purchased ") + target.name_en + " (Lv." + target.level + ")!",
            (wasOwned ? "已升級「" : "已購入「") + target.name_zh + "」(Lv." + target.level + ")！"
          ),
          "green"
        );
        return;
      }

      const res = await this.apiFetch(API.WORLD_PROPERTIES_BUY, {
        method: "POST",
        body: { prop_id: propId }
      });
      if (res.ok && res.data && res.data.ok) {
        if (res.data.player) this.player = res.data.player;
        const prop = res.data.property || {};
        this.showToast(
          this._bi(
            (res.data.action === "upgraded" ? "Upgraded " : "Purchased ") + (prop.name_en || propId) + " (Lv." + (prop.level || 1) + ")!",
            (res.data.action === "upgraded" ? "已升級「" : "已購入「") + (prop.name_zh || propId) + "」(Lv." + (prop.level || 1) + ")！"
          ),
          "green"
        );
        await this.fetchProperties();
        this._renderAll();
      } else {
        this.showToast((res.data && res.data.error) || "Property transaction failed", "danger");
      }
    }

    // ========================================================================
    // 12. RENDERING: CLOCK, STOCKS, AUTH, LIFE CARD, ROSTER, CHAT, PROPERTIES
    // ========================================================================
    _getCurrentClock() {
      const nowUnix = Date.now() / 1000 + (this.clockAnchor.serverOffsetS || 0);
      return computeWorldClock(this.clockAnchor.worldEpochUnix, nowUnix, this.clockAnchor.timeScale);
    }

    _renderWorldClock() {
      const clk = this._getCurrentClock();
      this.dom.worldTimeStr.textContent = clk.time_str;
      this.dom.worldYearDay.textContent = this._bi(
        "YEAR " + clk.world_year + " · DAY " + clk.world_day + " (" + clk.day_of_year + "/365)",
        "西元 " + clk.world_year + " 年 · 第 " + clk.world_day + " 天（年度第 " + clk.day_of_year + "/365 天）"
      );

      // Dynamic Day/Night sky gradient class
      const banner = this.dom.worldClockBanner;
      const phases = ["dawn", "morning", "afternoon", "dusk", "neon_night", "midnight"];
      for (let i = 0; i < phases.length; i++) {
        banner.classList.toggle("phase-" + phases[i], clk.phase === phases[i]);
      }

      const phaseInfo = PHASE_LABELS[clk.phase] || PHASE_LABELS.neon_night;
      this.dom.worldPhaseVal.textContent = this._bi(phaseInfo.en, phaseInfo.zh);

      // Update SVG Sun/Moon indicator
      const orbColor = phaseInfo.sun ? "#ffd166" : "#00f0ff";
      const glowColor = phaseInfo.sun ? "#ff8c42" : "#ff2a9d";
      this.dom.skyOrbSvg.innerHTML =
        '<circle cx="19" cy="19" r="14" fill="' + glowColor + '" opacity="0.22"></circle>' +
        (phaseInfo.sun
          ? '<circle cx="19" cy="19" r="8" fill="' + orbColor + '"></circle>'
          : '<path d="M23 11a8 8 0 1 0 3 14.5A7 7 0 1 1 23 11z" fill="' + orbColor + '"></path>');

      const pct = clamp((clk.hour / 24.0) * 100, 1, 99);
      this.dom.dayCycleMarker.style.left = pct.toFixed(1) + "%";

      const weatherKey = this.mode === "online" && this.worldStatus ? this.worldStatus.weather : this.offline.weather;
      const wInfo = WEATHER_LABELS[weatherKey] || WEATHER_LABELS.neon_clear;
      this.dom.worldWeatherVal.textContent = wInfo.icon + " " + this._bi(wInfo.en, wInfo.zh);

      const eventKey = this.mode === "online" && this.worldStatus ? this.worldStatus.active_event : this.offline.activeEvent;
      const eInfo = EVENT_LABELS[eventKey] || EVENT_LABELS.none;
      this.dom.worldEventVal.textContent = this._bi(eInfo.en, eInfo.zh);
      this.dom.worldEventChip.classList.toggle("event-active", eventKey && eventKey !== "none");

      // Render 6-city stock ticker
      const stocks = this.mode === "online" && this.worldStatus && this.worldStatus.stocks
        ? this.worldStatus.stocks
        : this.offline.stocks;
      const ribbon = this.dom.stockRibbon;
      ribbon.innerHTML = "";
      for (let i = 0; i < CITIES.length; i++) {
        const ticker = CITIES[i].ticker;
        const price = Number(stocks[ticker]) || 100;
        const prev = Number(this.prevStocks[ticker] || (this.offline.baseStocks && this.offline.baseStocks[ticker])) || price;
        const delta = price - prev;
        const pill = document.createElement("div");
        pill.className = "stock-pill";
        const strong = document.createElement("strong");
        strong.textContent = ticker;
        const val = document.createElement("span");
        val.className = delta >= 0 ? "stock-up" : "stock-down";
        val.textContent = "$" + price.toFixed(2) + (delta >= 0 ? " ▲" : " ▼");
        pill.appendChild(strong);
        pill.appendChild(val);
        ribbon.appendChild(pill);
      }

      if (this.mode === "offline") {
        const players = this._getDisplayPlayers();
        this.dom.serverOnlineStat.textContent = "ONLINE: " + players.length + " (SIM)";
        this.dom.serverAccountsStat.textContent = "ACCOUNTS: " + players.length;
        this.dom.serverLatencyStat.textContent = "MODE: PREVIEW";
      }
    }

    _renderAuthPanel() {
      const isOnlineSignedIn = this.mode === "online" && Boolean(this.token && this.player);
      const isOfflineMode = this.mode === "offline";

      if (isOnlineSignedIn) {
        this.dom.authModeBadge.className = "status-pill is-online";
        this.dom.authModeBadge.textContent = "VERIFIED ID";
        this.dom.signedInBox.classList.remove("hidden");
        this.dom.authFormsWrap.classList.add("hidden");
        this.dom.signedInName.textContent = "@" + this.player.username;
        this.dom.signedInMeta.textContent = this._t("signedInMetaOnline");
      } else {
        this.dom.authModeBadge.className = isOfflineMode ? "status-pill is-offline" : "status-pill is-connecting";
        this.dom.authModeBadge.textContent = isOfflineMode ? "OFFLINE PREVIEW" : "GUEST";
        this.dom.signedInBox.classList.add("hidden");
        this.dom.authFormsWrap.classList.remove("hidden");
      }
    }

    _renderLifeCard() {
      const p = this._getActivePlayer();
      const displayP = p || this.offline.player;
      const hero = getHero(displayP.hero_id);
      const city = getCity(displayP.city_id);
      const age = clamp(Number(displayP.age) || 18, MIN_LIFE_AGE, MAX_LIFE_AGE);
      const era = getEraForAge(age);
      const gen = this._getEffectiveGeneration(displayP);
      const lonTier = this._getEffectiveLongevityTier(displayP);
      const tierSpec = LONGEVITY_TIERS[lonTier] || LONGEVITY_TIERS[0];
      const nextTierSpec = LONGEVITY_TIERS[lonTier + 1] || null;

      this.dom.lifeGenBadge.textContent = this._bi("GEN " + gen, "第 " + gen + " 代");
      this.dom.lifeAvatarRing.textContent = hero.initials;
      this.dom.lifeAvatarRing.style.background = hero.color;
      this.dom.lifeUsernameText.textContent = "@" + displayP.username + (p ? "" : " (Preview)");
      this.dom.lifeHeroLine.textContent = this._bi(
        hero.nameEn + " · " + hero.alias + " (" + hero.powerEn + ")",
        hero.nameZh + " · " + hero.alias + "（" + hero.powerZh + "）"
      );
      this.dom.lifeCityCoords.textContent =
        this._bi(city.nameEn, city.nameZh) +
        " · (" + Math.round(Number(displayP.x) || 0) + ", " + Math.round(Number(displayP.z) || 0) + ")";

      this.dom.lifeAgeDisplay.textContent = this._bi(
        "Age " + age.toFixed(1),
        age.toFixed(1) + " 歲"
      );
      this.dom.lifeEraBadge.textContent = this._bi(era.nameEn, era.nameZh);
      this.dom.lifeEraBadge.style.borderColor = era.color;

      const pctAge = clamp(((age - 1) / (MAX_LIFE_AGE - 1)) * 100, 1, 100);
      const pctCap = clamp(((tierSpec.capAge - 1) / (MAX_LIFE_AGE - 1)) * 100, 5, 100);
      this.dom.lifeAgeFill.style.width = pctAge.toFixed(1) + "%";
      this.dom.lifeCapTick.style.left = pctCap.toFixed(1) + "%";

      // Dynasty Rebirth at Age 500
      const canRebirth = age >= MAX_LIFE_AGE;
      this.dom.rebirthBanner.classList.toggle("ready", canRebirth);
      this.dom.rebirthTitle.textContent = canRebirth ? this._t("rebirthReadyTitle") : this._t("rebirthLockedTitle");
      this.dom.rebirthDesc.textContent = canRebirth ? this._t("rebirthReadyDesc") : this._t("rebirthLockedDesc");
      this.dom.btnDynastyRebirth.disabled = !canRebirth;

      // Era Perks & Restrictions
      const perks = this._bi(era.perksEn, era.perksZh);
      const limits = this._bi(era.limitsEn, era.limitsZh);
      this.dom.lifePerksList.innerHTML = "";
      for (let i = 0; i < perks.length; i++) {
        const li = document.createElement("li");
        li.textContent = perks[i];
        this.dom.lifePerksList.appendChild(li);
      }
      this.dom.lifeLimitsList.innerHTML = "";
      for (let i = 0; i < limits.length; i++) {
        const li = document.createElement("li");
        li.textContent = limits[i];
        this.dom.lifeLimitsList.appendChild(li);
      }

      // Vitals & Wallet
      const hp = Math.round(clamp(Number(displayP.health) || 100, 0, 100));
      const en = Math.round(clamp(Number(displayP.energy) || 100, 0, 100));
      this.dom.lifeHealthTxt.textContent = hp + "%";
      this.dom.lifeHealthBar.style.width = hp + "%";
      this.dom.lifeEnergyTxt.textContent = en + "%";
      this.dom.lifeEnergyBar.style.width = en + "%";

      this.dom.lifeCashVal.textContent = formatCash(displayP.cash);
      this.dom.lifeRepVal.textContent = String(Math.round(Number(displayP.reputation) || 0));

      const myIncomeHr = this._computeMyHourlyIncome();
      this.dom.lifeIncomeVal.textContent = formatCash(myIncomeHr);

      // Cyber-Longevity Clinic
      this.dom.clinicTierPill.textContent = "TIER " + lonTier + "/5";
      this.dom.clinicTierDesc.textContent = this._bi(
        tierSpec.nameEn + " · Lifespan Cap: Age " + tierSpec.capAge,
        tierSpec.nameZh + " · 壽命上限：" + tierSpec.capAge + " 歲"
      );
      if (nextTierSpec) {
        this.dom.btnLongevityUpgrade.disabled = false;
        this.dom.btnLongevityUpgrade.textContent = this._bi(
          "Upgrade: " + nextTierSpec.nameEn + " (" + formatCash(nextTierSpec.cost) + " · Cap " + nextTierSpec.capAge + ")",
          "診所升級：" + nextTierSpec.nameZh + "（" + formatCash(nextTierSpec.cost) + " · 上限 " + nextTierSpec.capAge + " 歲）"
        );
      } else {
        this.dom.btnLongevityUpgrade.disabled = true;
        this.dom.btnLongevityUpgrade.textContent = this._t("clinicMaxed");
      }

      // Map HUD badge
      this.dom.mapPosBadge.textContent =
        "POS: (" + Math.round(Number(displayP.x) || 0) + ", " + Math.round(Number(displayP.z) || 0) + ") · " +
        this._bi(city.shortEn, city.shortZh);
    }

    _getDisplayPlayers() {
      if (this.mode === "online") {
        const list = this.onlinePlayers.slice();
        if (this.player) {
          let found = false;
          for (let i = 0; i < list.length; i++) {
            if (list[i].user_id === this.player.user_id) {
              list[i] = Object.assign({}, list[i], this.player);
              found = true;
              break;
            }
          }
          if (!found) list.unshift(this.player);
        }
        return list;
      }
      return [this._getActivePlayer()].concat(this.offline.bots);
    }

    _renderOnlineRoster() {
      const players = this._getDisplayPlayers();
      const me = this._getActivePlayer();
      this.dom.mapOnlineBadge.textContent = "ONLINE: " + players.length;
      this.dom.rosterCountLbl.textContent = this._bi(players.length + " active", players.length + " 位在線");

      const container = this.dom.onlineRosterList;
      container.innerHTML = "";
      if (!players.length) {
        const empty = document.createElement("div");
        empty.style.color = "var(--text-muted)";
        empty.style.fontSize = "12px";
        empty.textContent = this._t("noPlayersOnline");
        container.appendChild(empty);
        return;
      }

      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        const isSelf = me && pl.user_id === me.user_id && pl.username === me.username;
        const city = getCity(pl.city_id);
        const era = getEraForAge(pl.age);

        const chip = document.createElement("div");
        chip.className = "player-chip" + (isSelf ? " is-self" : "");

        const left = document.createElement("div");
        const nameEl = document.createElement("div");
        nameEl.style.fontWeight = "800";
        nameEl.style.color = isSelf ? "var(--green)" : "#ffffff";
        nameEl.textContent = "@" + pl.username + (isSelf ? " ★" : "");

        const subEl = document.createElement("div");
        subEl.style.color = "var(--text-muted)";
        subEl.style.fontSize = "10px";
        subEl.textContent =
          this._bi(city.shortEn, city.shortZh) + " · " +
          this._bi("Age " + Math.floor(Number(pl.age) || 18), Math.floor(Number(pl.age) || 18) + "歲") +
          " · " + this._bi(era.nameEn, era.nameZh);

        left.appendChild(nameEl);
        left.appendChild(subEl);

        const right = document.createElement("span");
        right.className = "city-pop-pill";
        right.style.borderColor = city.color;
        right.textContent = "G" + (pl.generation || 1);

        chip.appendChild(left);
        chip.appendChild(right);
        container.appendChild(chip);
      }
    }

    _renderChatFeed() {
      const feed = this.dom.chatFeed;
      const source = this.mode === "online" ? this.chatMessages : this.offline.chat;
      const filtered = [];
      for (let i = 0; i < source.length; i++) {
        const m = source[i];
        if (this.chatChannel === "all" || m.city_id === this.chatChannel) {
          filtered.push(m);
        }
      }

      this.dom.chatCountBadge.textContent = this._bi(filtered.length + " msgs", filtered.length + " 則訊息");
      const me = this._getActivePlayer();

      const wasAtBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 48;
      feed.innerHTML = "";

      if (!filtered.length) {
        const empty = document.createElement("div");
        empty.style.color = "var(--text-muted)";
        empty.style.fontSize = "12px";
        empty.style.padding = "12px 4px";
        empty.textContent = this._bi("No messages in this channel yet. Say hello!", "此頻道目前尚無訊息，快發送第一句問候吧！");
        feed.appendChild(empty);
        return;
      }

      for (let i = 0; i < filtered.length; i++) {
        const m = filtered[i];
        const isMine = me && m.username === me.username;
        const row = document.createElement("div");
        row.className = "chat-msg" + (isMine ? " is-mine" : "");

        const head = document.createElement("div");
        head.className = "chat-msg-head";

        const left = document.createElement("span");
        const u = document.createElement("span");
        u.className = "chat-user";
        u.textContent = "@" + m.username + " ";
        const ch = document.createElement("span");
        ch.className = "chat-chan";
        ch.textContent = m.city_id === "global"
          ? this._bi("GLOBAL", "全球")
          : this._bi(getCity(m.city_id).shortEn, getCity(m.city_id).shortZh);
        left.appendChild(u);
        left.appendChild(ch);

        const ts = document.createElement("span");
        ts.className = "chat-time";
        const dt = new Date((Number(m.created_at) || Date.now() / 1000) * 1000);
        const pad = function (n) { return n < 10 ? "0" + n : String(n); };
        ts.textContent = pad(dt.getHours()) + ":" + pad(dt.getMinutes());

        head.appendChild(left);
        head.appendChild(ts);

        const body = document.createElement("div");
        body.textContent = m.message;

        row.appendChild(head);
        row.appendChild(body);
        feed.appendChild(row);
      }

      if (wasAtBottom) {
        feed.scrollTop = feed.scrollHeight;
      }
    }

    _getDisplayProperties() {
      return this.mode === "online" && this.properties.length
        ? this.properties
        : this.offline.properties;
    }

    _computeMyHourlyIncome() {
      const me = this._getActivePlayer();
      if (!me) return 0;
      const list = this._getDisplayProperties();
      let total = 0;
      for (let i = 0; i < list.length; i++) {
        const pr = list[i];
        if (pr.owned && pr.owner_username === me.username) {
          total += Number(pr.income_per_game_hour) || 0;
        }
      }
      return Math.round(total);
    }

    _renderPropertiesBoard() {
      const list = this._getDisplayProperties();
      const me = this._getActivePlayer();
      const self = this;

      let claimedCount = 0;
      let myCount = 0;
      let myIncome = 0;
      for (let i = 0; i < list.length; i++) {
        if (list[i].owned) {
          claimedCount += 1;
          if (me && list[i].owner_username === me.username) {
            myCount += 1;
            myIncome += Number(list[i].income_per_game_hour) || 0;
          }
        }
      }

      this.dom.propClaimedSummary.textContent = this._bi(
        "Claimed: " + claimedCount + " / " + list.length,
        "全服已佔領：" + claimedCount + " / " + list.length
      );
      this.dom.propMineSummary.textContent = this._bi(
        "Yours: " + myCount + " · +" + formatCash(myIncome) + "/game-hr",
        "你持有：" + myCount + " 座 · +" + formatCash(myIncome) + "/遊戲時"
      );

      const grid = this.dom.propertiesGrid;
      grid.innerHTML = "";

      for (let i = 0; i < list.length; i++) {
        const prop = list[i];
        if (this.propCityFilter !== "all" && prop.city_id !== this.propCityFilter) {
          continue;
        }
        const city = getCity(prop.city_id);
        const isMine = Boolean(prop.owned && me && prop.owner_username === me.username);
        const isOther = Boolean(prop.owned && !isMine);

        const card = document.createElement("div");
        card.className = "prop-card" + (isMine ? " owned-mine" : isOther ? " owned-other" : "");

        const top = document.createElement("div");
        top.className = "prop-top";

        const nameEl = document.createElement("div");
        nameEl.className = "prop-name";
        nameEl.textContent = this._bi(prop.name_en, prop.name_zh);

        const lvl = document.createElement("span");
        lvl.className = "prop-lvl";
        lvl.textContent = prop.owned ? "LV." + prop.level + "/5" : "OPEN";

        top.appendChild(nameEl);
        top.appendChild(lvl);

        const meta = document.createElement("div");
        meta.className = "prop-meta";

        const cityLine = document.createElement("div");
        const sw = document.createElement("span");
        sw.className = "city-swatch";
        sw.style.background = city.color;
        cityLine.appendChild(sw);
        cityLine.appendChild(
          document.createTextNode(
            this._bi(city.nameEn, city.nameZh) + " · +" + formatCash(prop.income_per_game_hour) + this._bi("/game-hr", "/遊戲時")
          )
        );

        const ownerLine = document.createElement("div");
        ownerLine.className = "prop-owner-line " + (isMine ? "owner-mine" : isOther ? "owner-rival" : "owner-free");
        if (isMine) {
          ownerLine.textContent = "★ " + this._t("yoursBadge") + " (@" + prop.owner_username + ")";
        } else if (isOther) {
          ownerLine.textContent = this._t("ownedBy") + " @" + prop.owner_username;
        } else {
          ownerLine.textContent = this._t("availableNow");
        }

        meta.appendChild(cityLine);
        meta.appendChild(ownerLine);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-sm " + (isMine ? "btn-gold" : !prop.owned ? "btn-primary" : "");

        if (!prop.owned) {
          btn.textContent = this._t("buyProp") + " · " + formatCash(prop.purchase_cost);
          btn.addEventListener("click", function () {
            self.handleBuyOrUpgradeProperty(prop.prop_id);
          });
        } else if (isMine && prop.level < 5) {
          const upgCost = prop.next_cost !== undefined && prop.next_cost !== null
            ? prop.next_cost
            : calcPropertyUpgradeCost(prop, prop.level);
          btn.textContent = this._t("upgradeProp") + (prop.level + 1) + " · " + formatCash(upgCost);
          btn.addEventListener("click", function () {
            self.handleBuyOrUpgradeProperty(prop.prop_id);
          });
        } else if (isMine) {
          btn.textContent = this._t("maxLevel");
          btn.disabled = true;
        } else {
          btn.textContent = "@" + prop.owner_username;
          btn.disabled = true;
        }

        card.appendChild(top);
        card.appendChild(meta);
        card.appendChild(btn);
        grid.appendChild(card);
      }
    }

    _renderAll() {
      this._renderWorldClock();
      this._renderAuthPanel();
      this._renderLifeCard();
      this._renderCityTravelButtons();
      this._renderOnlineRoster();
      this._renderChatFeed();
      this._renderPropertiesBoard();
      this._prepareGameHandoff();
    }

    // ========================================================================
    // 13. LIVE 6-CITY INTERACTIVE CANVAS MAP RENDERER
    // ========================================================================
    _resizeMapCanvas() {
      const canvas = this.dom.worldMapCanvas;
      const stage = this.dom.mapStage;
      if (!canvas || !stage) return;
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.round(rect.width * dpr));
      const h = Math.max(220, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }

    _worldToCanvas(wx, wz, cw, ch) {
      const padX = cw * 0.06;
      const padY = ch * 0.09;
      const usableW = cw - padX * 2;
      const usableH = ch - padY * 2;
      const nx = (wx - WORLD_MIN_X) / (WORLD_MAX_X - WORLD_MIN_X);
      // North (+Z = +1200) sits at the top of the map
      const nz = 1.0 - (wz - WORLD_MIN_Z) / (WORLD_MAX_Z - WORLD_MIN_Z);
      return {
        x: padX + nx * usableW,
        y: padY + nz * usableH
      };
    }

    _canvasEventToWorld(ev) {
      const canvas = this.dom.worldMapCanvas;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const cx = (ev.clientX - rect.left) * (canvas.width / rect.width);
      const cy = (ev.clientY - rect.top) * (canvas.height / rect.height);
      const padX = canvas.width * 0.06;
      const padY = canvas.height * 0.09;
      const usableW = canvas.width - padX * 2;
      const usableH = canvas.height - padY * 2;
      const nx = clamp((cx - padX) / usableW, 0, 1);
      const nz = clamp(1.0 - (cy - padY) / usableH, 0, 1);
      return {
        x: WORLD_MIN_X + nx * (WORLD_MAX_X - WORLD_MIN_X),
        z: WORLD_MIN_Z + nz * (WORLD_MAX_Z - WORLD_MIN_Z)
      };
    }

    _handleMapHover(ev) {
      const canvas = this.dom.worldMapCanvas;
      const rect = canvas.getBoundingClientRect();
      const mx = (ev.clientX - rect.left) * (canvas.width / rect.width);
      const my = (ev.clientY - rect.top) * (canvas.height / rect.height);
      const players = this._getDisplayPlayers();
      let closest = null;
      let minDist = 26;

      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        const pt = this._worldToCanvas(Number(pl.x) || 0, Number(pl.z) || 0, canvas.width, canvas.height);
        const d = Math.hypot(pt.x - mx, pt.y - my);
        if (d < minDist) {
          minDist = d;
          closest = pl;
        }
      }

      const tip = this.dom.mapTooltip;
      if (closest) {
        this.mapHoveredPlayer = closest;
        const era = getEraForAge(closest.age);
        tip.style.display = "block";
        tip.style.left = (ev.clientX - rect.left) + "px";
        tip.style.top = (ev.clientY - rect.top) + "px";
        tip.textContent =
          "@" + closest.username + " · " +
          this._bi("Age " + Math.floor(Number(closest.age) || 18), Math.floor(Number(closest.age) || 18) + "歲") +
          " (" + this._bi(era.nameEn, era.nameZh) + ") · G" + (closest.generation || 1);
      } else {
        this.mapHoveredPlayer = null;
        tip.style.display = "none";
      }
    }

    _drawWorldMap() {
      const canvas = this.dom.worldMapCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Deep cyber radar background
      const bgGrad = ctx.createLinearGradient(0, 0, w, h);
      bgGrad.addColorStop(0, "#050a18");
      bgGrad.addColorStop(0.5, "#081024");
      bgGrad.addColorStop(1, "#0d0920");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Subtle coordinate grid
      ctx.strokeStyle = "rgba(0, 240, 255, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = -1800; gx <= 1800; gx += 300) {
        const a = this._worldToCanvas(gx, WORLD_MIN_Z, w, h);
        const b = this._worldToCanvas(gx, WORLD_MAX_Z, w, h);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (let gz = -600; gz <= 1800; gz += 300) {
        const a = this._worldToCanvas(WORLD_MIN_X, gz, w, h);
        const b = this._worldToCanvas(WORLD_MAX_X, gz, w, h);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Draw Inter-City Highway Bridges & Animated Cyber-Metro Pulses
      for (let i = 0; i < HIGHWAY_LINKS.length; i++) {
        const ca = getCity(HIGHWAY_LINKS[i][0]);
        const cb = getCity(HIGHWAY_LINKS[i][1]);
        const pa = this._worldToCanvas(ca.spawnX, ca.spawnZ, w, h);
        const pb = this._worldToCanvas(cb.spawnX, cb.spawnZ, w, h);

        ctx.strokeStyle = "rgba(0, 240, 255, 0.28)";
        ctx.lineWidth = 4 * dpr;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();

        // Moving metro light packet
        const t = (this.mapPulse * 0.35 + i * 0.17) % 1;
        const px = pa.x + (pb.x - pa.x) * t;
        const py = pa.y + (pb.y - pa.y) * t;
        ctx.fillStyle = "#00f0ff";
        ctx.beginPath();
        ctx.arc(px, py, 3 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw 6 City District Zones (1,000m x 1,000m footprints)
      const me = this._getActivePlayer();
      for (let i = 0; i < CITIES.length; i++) {
        const c = CITIES[i];
        const tl = this._worldToCanvas(c.spawnX - 480, c.spawnZ + 480, w, h);
        const br = this._worldToCanvas(c.spawnX + 480, c.spawnZ - 480, w, h);
        const rw = br.x - tl.x;
        const rh = br.y - tl.y;
        const isCurrent = me && me.city_id === c.id;

        ctx.fillStyle = isCurrent ? "rgba(0, 240, 255, 0.14)" : "rgba(12, 22, 46, 0.72)";
        ctx.strokeStyle = c.color;
        ctx.lineWidth = (isCurrent ? 2.5 : 1.4) * dpr;

        ctx.beginPath();
        ctx.rect(tl.x, tl.y, rw, rh);
        ctx.fill();
        ctx.stroke();

        // Subtle inner city block grid
        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 1;
        for (let b = 1; b < 4; b++) {
          ctx.beginPath();
          ctx.moveTo(tl.x + (rw * b) / 4, tl.y);
          ctx.lineTo(tl.x + (rw * b) / 4, tl.y + rh);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(tl.x, tl.y + (rh * b) / 4);
          ctx.lineTo(tl.x + rw, tl.y + (rh * b) / 4);
          ctx.stroke();
        }

        // City title label
        ctx.fillStyle = c.color;
        ctx.font = "800 " + Math.round(11 * dpr) + "px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(this._bi(c.nameEn, c.nameZh), tl.x + 8 * dpr, tl.y + 18 * dpr);

        ctx.fillStyle = "rgba(190, 215, 250, 0.65)";
        ctx.font = "700 " + Math.round(9 * dpr) + "px ui-monospace, monospace";
        ctx.fillText(c.ticker, tl.x + 8 * dpr, tl.y + rh - 8 * dpr);
      }

      // Plot ALL Online Players in Real Time
      const players = this._getDisplayPlayers();
      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        const isSelf = me && pl.user_id === me.user_id && pl.username === me.username;
        const hero = getHero(pl.hero_id);
        const pt = this._worldToCanvas(Number(pl.x) || 0, Number(pl.z) || 0, w, h);

        if (isSelf) {
          const ringR = (9 + Math.sin(this.mapPulse * 4.5) * 4) * dpr;
          ctx.strokeStyle = "rgba(46, 242, 162, 0.85)";
          ctx.lineWidth = 2 * dpr;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Player dot
        ctx.fillStyle = isSelf ? "#2ef2a2" : hero.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, (isSelf ? 6 : 4.6) * dpr, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5 * dpr;
        ctx.stroke();

        // Username tag
        ctx.fillStyle = isSelf ? "#baffdf" : "#e6f2ff";
        ctx.font = "700 " + Math.round(10 * dpr) + "px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillText(pl.username, pt.x, pt.y - 10 * dpr);
      }
    }

    // ========================================================================
    // 14. BACKGROUND TIMERS, SIMULATED OFFLINE MOTION & TOAST NOTIFICATIONS
    // ========================================================================
    _startLoops() {
      const self = this;
      this._resizeMapCanvas();

      // Smooth 30fps canvas map animation loop
      const animTick = function () {
        self.mapPulse += 0.032;
        self._drawWorldMap();
        requestAnimationFrame(animTick);
      };
      requestAnimationFrame(animTick);

      // 1-second World Clock & Offline Simulation tick
      setInterval(function () {
        self._renderWorldClock();
        if (self.mode === "offline") {
          self._stepOfflineSimulation(1.0);
        }
        if (self.autoRoam) {
          self._stepAutoRoam();
        }
      }, 1000);

      // 4-second live polling loop when connected to real server
      setInterval(function () {
        if (self.mode === "online") {
          self.pollAllLive();
        } else if (!self.forcedOffline) {
          // Gentle background check every ~20s is handled separately; keep offline crisp
        }
      }, 4500);
    }

    _stepOfflineSimulation(dt) {
      // Gently roam simulated citizens inside their cities
      for (let i = 0; i < this.offline.bots.length; i++) {
        const b = this.offline.bots[i];
        const city = getCity(b.city_id);
        b.x += (b.vx || 15) * dt;
        b.z += (b.vz || 12) * dt;
        if (Math.abs(b.x - city.spawnX) > 410) b.vx = -(b.vx || 15);
        if (Math.abs(b.z - city.spawnZ) > 410) b.vz = -(b.vz || 12);
      }

      // Passive offline income ticks at exact 12x speed for owned properties
      const myIncPerGameHr = this._computeMyHourlyIncome();
      if (myIncPerGameHr > 0) {
        const dtGameHours = (dt * WORLD_TIME_SCALE) / 3600;
        const earned = myIncPerGameHr * dtGameHours;
        this.offline.player.cash = Math.round((Number(this.offline.player.cash) + earned) * 100) / 100;
        this.dom.lifeCashVal.textContent = formatCash(this.offline.player.cash);
      }

      // Subtle stock ticker wobble every ~5s
      if (Math.floor(Date.now() / 1000) % 5 === 0) {
        this.prevStocks = Object.assign({}, this.offline.stocks);
        const tickers = Object.keys(this.offline.stocks);
        for (let i = 0; i < tickers.length; i++) {
          const tk = tickers[i];
          const base = this.offline.baseStocks[tk] || 100;
          const cur = this.offline.stocks[tk] || base;
          const pull = 0.05 * (base - cur);
          const jitter = (Math.random() - 0.5) * base * 0.025;
          this.offline.stocks[tk] = Math.round(clamp(cur + pull + jitter, base * 0.4, base * 2.5) * 100) / 100;
        }
      }
    }

    _stepAutoRoam() {
      const p = this._getActivePlayer();
      if (!p) return;
      const city = getCity(p.city_id);
      const angle = this.mapPulse * 0.9;
      const nx = city.spawnX + Math.cos(angle) * 260;
      const nz = city.spawnZ + Math.sin(angle) * 260;
      this.movePlayerTo(nx, nz, Math.floor(Date.now() / 1000) % 4 === 0, city.id);
    }

    showToast(message, variant) {
      const stack = this.dom.toastStack;
      const item = document.createElement("div");
      item.className = "toast-item" + (variant ? " toast-" + variant : "");
      item.textContent = message;
      stack.appendChild(item);
      setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 3600);
    }
  }

  function boot() {
    if (window.NeonV5MMO) return;
    window.NeonV5MMO = {
      WORLD_TIME_SCALE: WORLD_TIME_SCALE,
      MAX_LIFE_AGE: MAX_LIFE_AGE,
      API: API,
      CITIES: CITIES,
      LIFE_ERAS: LIFE_ERAS,
      portal: new NeonMMOPortal()
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
