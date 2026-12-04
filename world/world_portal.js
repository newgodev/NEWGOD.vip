/* ============================================================================
 * GTA NEON CITY V5: MEGAWORLD — Living World Citizen Web Portal (/world/)
 * Pure Vanilla ES6+ · Zero External CDN Dependencies · 100% XSS-Safe DOM Builders
 * Bilingual EN / 繁體中文 · Live SSE + Polling Fallback · Offline Demo Parity
 * ============================================================================ */
(function () {
  "use strict";

  // ==========================================================================
  // 1. CONSTANTS, API CONTRACT & CANONICAL V5 WORLD METADATA
  // ==========================================================================
  const WORLD_TIME_SCALE = 12; // 1 real hr = 12 game hrs (2 real hrs = 1 game day)
  const WORLD_START_YEAR = 2077;
  const DAYS_PER_YEAR = 365;
  const MIN_AGE = 1;
  const MAX_AGE = 500;
  const MIN_CANDIDATE_AGE = 21;
  const CAMPAIGN_DEPOSIT = 5000;
  const MARKET_CITY_TAX = 0.05;
  const POLL_INTERVAL_MS = 12000;

  const API = {
    WORLD_SIM: "/api/world/sim",
    WORLD_STATE: "/api/world/state",
    WORLD_STATUS: "/api/world/status",
    WORLD_STREAM: "/api/world/stream",
    WORLD_EVENTS_STREAM: "/api/world/events/stream",
    WORLD_EVENTS: "/api/world/events",
    WORLD_PLAYERS: "/api/world/players",
    SOCIETY_OVERVIEW: "/api/society/overview",
    AUTH_REGISTER: "/api/auth/register",
    AUTH_LOGIN: "/api/auth/login",
    PLAYER_ME: "/api/player/me",
    PLAYER_SYNC: "/api/player/sync",
    PLAYER_LONGEVITY: "/api/player/longevity",
    PLAYER_REBIRTH: "/api/player/rebirth",
    POLITICS_CITIES: "/api/politics/cities",
    POLITICS_REGISTER: "/api/politics/register",
    POLITICS_VOTE: "/api/politics/vote",
    POLITICS_POLICY: "/api/politics/policy",
    SYNDICATES_LIST: "/api/syndicates",
    SYNDICATES_SECTORS: "/api/syndicates/sectors",
    SYNDICATES_CREATE: "/api/syndicates/create",
    SYNDICATES_JOIN: "/api/syndicates/join",
    SYNDICATES_CONTEST: "/api/syndicates/contest",
    MARKET_CATALOG: "/api/market/catalog",
    MARKET_LISTINGS: "/api/market/listings",
    MARKET_LIST: "/api/market/list",
    MARKET_BUY: "/api/market/buy",
    MARKET_CRAFT: "/api/market/craft",
    CHRONICLE_LATEST: "/api/chronicle/latest",
    CHRONICLE_ARCHIVE: "/api/chronicle/archive"
  };

  const STORAGE_KEYS = {
    LANG: "neon_v5_lang",
    SESSION: "neon_v5_world_session_v1",
    GAME_HANDOFF: "neon_v5_mmo_handoff",
    ACTIVE_TAB: "neon_v5_world_tab_v1"
  };

  const CITIES = [
    { id: "neon_downtown", shortId: "downtown", nameEn: "Neon Downtown", nameZh: "霓虹市中心", ticker: "NEONCORP", color: "#5eead4" },
    { id: "harbor_docks", shortId: "harbor", nameEn: "Harbor Docks", nameZh: "霓虹貨櫃港", ticker: "HARBORX", color: "#2dd4bf" },
    { id: "skybridge_foundry", shortId: "foundry", nameEn: "Skybridge Foundry", nameZh: "鋼鐵高架工業區", ticker: "FOUNDRY_IND", color: "#f5c46b" },
    { id: "sakura_oldtown", shortId: "sakura", nameEn: "Sakura Oldtown", nameZh: "櫻花賽博古城", ticker: "SAKURA_TECH", color: "#ff4fb8" },
    { id: "oasis_casino", shortId: "oasis", nameEn: "Oasis Casino", nameZh: "霓虹賭城大道", ticker: "OASIS_ENT", color: "#a78bfa" },
    { id: "orbital_wasteland", shortId: "orbital", nameEn: "Orbital Wasteland", nameZh: "軌道荒原", ticker: "ORBITAL_AI", color: "#38bdf8" }
  ];

  const CITY_BY_ID = {};
  const CITY_ALIAS_MAP = {};
  for (let i = 0; i < CITIES.length; i++) {
    const c = CITIES[i];
    CITY_BY_ID[c.id] = c;
    CITY_ALIAS_MAP[c.id] = c.id;
    CITY_ALIAS_MAP[c.shortId] = c.id;
  }
  CITY_ALIAS_MAP.cyber_harbor = "harbor_docks";
  CITY_ALIAS_MAP.iron_foundry = "skybridge_foundry";
  CITY_ALIAS_MAP.sakura_district = "sakura_oldtown";
  CITY_ALIAS_MAP.neon_oasis = "oasis_casino";
  CITY_ALIAS_MAP.orbital_spire = "orbital_wasteland";

  function normalizeCityId(raw) {
    if (!raw || typeof raw !== "string") return "neon_downtown";
    const key = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
    return CITY_ALIAS_MAP[key] || "neon_downtown";
  }

  function cityShortId(canonicalId) {
    const c = CITY_BY_ID[normalizeCityId(canonicalId)];
    return c ? c.shortId : "downtown";
  }

  // Exact 6 Life Eras aligned with src/lifespan_v5.py (Age 1..500)
  const LIFE_ERAS = [
    { id: "neon_kid", minAge: 1, maxAge: 12, nameEn: "Neon Kid", nameZh: "霓虹幼童" },
    { id: "street_youth", minAge: 13, maxAge: 17, nameEn: "Street Youth", nameZh: "街頭少年" },
    { id: "prime_adult", minAge: 18, maxAge: 60, nameEn: "Prime Adult", nameZh: "黃金壯年" },
    { id: "cyber_veteran", minAge: 61, maxAge: 150, nameEn: "Cyber Veteran", nameZh: "賽博老將" },
    { id: "bio_synthetic_immortal", minAge: 151, maxAge: 350, nameEn: "Bio-Synthetic Immortal", nameZh: "生化永生者" },
    { id: "mythic_neon_ancient", minAge: 351, maxAge: 500, nameEn: "Mythic Neon Ancient", nameZh: "霓虹傳說古神" }
  ];

  // Exact 6 Longevity Clinic Tiers aligned with src/lifespan_v5.py
  const LONGEVITY_TIERS = [
    { tier: 0, nameEn: "Baseline Organic", nameZh: "原生有機體", cost: 0, capAge: 60, mitigation: "0%" },
    { tier: 1, nameEn: "Telomere Stabilizer", nameZh: "端粒穩定療程", cost: 25000, capAge: 100, mitigation: "25%" },
    { tier: 2, nameEn: "Nano-Vascular Mesh", nameZh: "奈米血管網格", cost: 75000, capAge: 150, mitigation: "50%" },
    { tier: 3, nameEn: "Synth-Organ Suite", nameZh: "合成器官模組", cost: 200000, capAge: 250, mitigation: "75%" },
    { tier: 4, nameEn: "Bio-Neural Chassis", nameZh: "生化神經骨架", cost: 500000, capAge: 350, mitigation: "90%" },
    { tier: 5, nameEn: "Mythic Chrono-Core", nameZh: "神話級永生核心", cost: 1250000, capAge: 500, mitigation: "100%" }
  ];

  const SEASONS = [
    { id: "spring", en: "Spring", zh: "春季" },
    { id: "summer", en: "Summer", zh: "夏季" },
    { id: "autumn", en: "Autumn", zh: "秋季" },
    { id: "winter", en: "Winter", zh: "冬季" }
  ];

  const PHASES = {
    dawn: { en: "Dawn", zh: "破曉" },
    day: { en: "Day", zh: "白晝" },
    dusk: { en: "Dusk", zh: "黃昏" },
    midnight: { en: "Midnight", zh: "午夜" }
  };

  const WEATHER_CATALOG = {
    clear: { en: "Clear Neon Sky", zh: "晴朗霓虹夜空", icon: "✦", tempC: 23 },
    neon_clear: { en: "Neon Clear", zh: "霓虹晴空", icon: "✦", tempC: 23 },
    neon_rain: { en: "Neon Rain", zh: "賽博霓虹雨", icon: "☂", tempC: 19 },
    cyber_rain: { en: "Cyber Rain", zh: "賽博霓虹雨", icon: "☂", tempC: 19 },
    acid_drizzle: { en: "Acid Drizzle", zh: "微酸細雨", icon: "◈", tempC: 17 },
    cyber_fog: { en: "Cyber Fog", zh: "全息濃霧", icon: "≈", tempC: 16 },
    neon_fog: { en: "Neon Fog", zh: "霓虹濃霧", icon: "≈", tempC: 16 },
    heatwave: { en: "Thermal Heatwave", zh: "高溫熱浪", icon: "☀", tempC: 33 },
    solar_haze: { en: "Solar Haze", zh: "沙漠熱霧", icon: "☀", tempC: 31 },
    harbor_storm: { en: "Harbor Electric Storm", zh: "港灣雷暴狂風", icon: "⚡", tempC: 18 },
    data_storm: { en: "Data Storm", zh: "電磁數據風暴", icon: "⚡", tempC: 21 },
    festival_lights: { en: "Festival Holo-Lights", zh: "霓虹慶典極光", icon: "★", tempC: 22 }
  };

  const NPC_STATE_LABELS = {
    sleeping: { en: "Sleeping / Rest Cycle", zh: "休眠充電中" },
    commuting: { en: "Inter-City Cyber-Metro Commute", zh: "跨城磁浮通勤中" },
    working: { en: "On Shift · Active Trade", zh: "輪班執勤中" },
    leisure: { en: "District Leisure & Plaza Stroll", zh: "城區休閒採買中" },
    nightlife: { en: "Neon Nightlife & Underground Hub", zh: "霓虹夜生活交流中" }
  };

  const INFRA_LABELS = {
    business: { en: "Business (+15% Revenue)", zh: "商業基建 (+15% 收益)" },
    racing: { en: "Racing (+15% Race Payouts)", zh: "競速基建 (+15% 賽事加成)" },
    longevity: { en: "Longevity (+15% Bio-Vitality)", zh: "長壽醫療 (+15% 生化活力)" }
  };

  const WORLD_EVENTS_MAP = {
    none: {
      titleEn: "Calm Megalopolis Pulse",
      titleZh: "六城平穩脈動",
      descEn: "All 6 districts operating on standard 12× persistent world schedules.",
      descZh: "六大賽博城市依 12 倍永續世界時鐘穩定運行。"
    },
    cyber_blackout: {
      titleEn: "Cyber Grid Blackout",
      titleZh: "賽博電網大停電",
      descEn: "Reduced security grids open stealth heist windows across Neon Downtown.",
      descZh: "霓虹市中心電網短暫降載，開啟潛行與駭客高報酬視窗。"
    },
    bull_market: {
      titleEn: "6-City Bull Market Surge",
      titleZh: "六城牛市多頭狂潮",
      descEn: "Market multipliers & business dividends climb across all 6 exchanges.",
      descZh: "六大城市交易所多頭齊漲，商業地產股息與行情全面躍升。"
    },
    mayor_rally: {
      titleEn: "Civic Mayor Rally",
      titleZh: "市長公民造勢大會",
      descEn: "Election fever sweeps Neon plazas with boosted civic XP & voter turnout.",
      descZh: "全城廣場掀起民主選戰熱潮，公民互動與選舉熱度大幅上升。"
    },
    meteor_cash_rain: {
      titleEn: "Orbital Meteor Cash Rain",
      titleZh: "軌道流星財富雨",
      descEn: "Supply pods drop bonus Neon Credits & rare shards across the skyline.",
      descZh: "空投補給艙降臨六城天際線，提供雙倍霓虹幣與數據碎片。"
    },
    syndicate_heist_alert: {
      titleEn: "Syndicate Heist Alert",
      titleZh: "幫派大劫案紅色警報",
      descEn: "High-risk vault hits and turf clashes intensify across rival districts.",
      descZh: "高風險金庫突襲與跨城幫派地盤爭奪戰全面升溫。"
    },
    neon_festival: {
      titleEn: "Megalopolis Neon Festival",
      titleZh: "六城霓虹全息狂歡節",
      descEn: "Festival lights illuminate every skyline with boosted racing & social yields.",
      descZh: "慶典極光照亮六座城市，競速與社交收益全面加碼。"
    },
    harbor_storm_surge: {
      titleEn: "Harbor Electric Storm Surge",
      titleZh: "港灣雷暴湧浪警報",
      descEn: "Storm waves wash rare contraband crates ashore near Harbor Docks Pier 9.",
      descZh: "雷暴巨浪將稀有黑市貨箱沖上九號碼頭，港灣走私收益暴增。"
    },
    tech_expo: {
      titleEn: "Orbital & Sakura Tech Expo",
      titleZh: "軌道與櫻花尖端科技博覽會",
      descEn: "Cyber-implant crafting & AI neural telemetry bonuses active citywide.",
      descZh: "賽博植體工坊與 AI 神經競速遙測加成全面開啟。"
    },
    midnight_street_prix: {
      titleEn: "Midnight Street Prix",
      titleZh: "午夜六城飆車大賽",
      descEn: "Double drift & highway sprint payouts across Neon Downtown and Oasis Casino.",
      descZh: "霓虹市中心與綠洲賭城大道街頭競速與甩尾獎金雙倍加碼。"
    },
    neoncorp_market_surge: {
      titleEn: "NeonCorp Market Surge",
      titleZh: "霓虹集團股市狂潮",
      descEn: "Corporate dividend bonuses active across Downtown stock towers and P2P auctions.",
      descZh: "市中心證券摩天塔與拍賣行流動性大漲，商業地產收益提升。"
    },
    harbor_smuggler_convoy: {
      titleEn: "Harbor Smuggler Convoy",
      titleZh: "港灣走私艦隊現身",
      descEn: "Rare data shards & quantum parts arriving at Smuggler's Pier 9.",
      descZh: "九號走私碼頭出現稀有數據碎片與量子零件補給貨櫃。"
    },
    foundry_overclock_shift: {
      titleEn: "Foundry Overclock Shift",
      titleZh: "鑄造廠超頻量產潮",
      descEn: "Heavy alloy crafting and mech blueprint yields boosted in Skybridge Foundry.",
      descZh: "天橋鑄造工業區合金鍛造與重裝機甲藍圖產出加成生效。"
    },
    sakura_blossom_festival: {
      titleEn: "Sakura Blossom Festival",
      titleZh: "櫻花全息夜市祭典",
      descEn: "Street-race amnesty & Lantern Night Market tribute boost across Sakura Oldtown.",
      descZh: "櫻花古城全息夜市祭典啟動，賽車特赦與夜市聲望雙重加成。"
    },
    oasis_high_roller_night: {
      titleEn: "Oasis High-Roller Night",
      titleZh: "綠洲賭城豪客之夜",
      descEn: "VIP casino vaults & syndicate heists pay +25% bonus Neon Credits.",
      descZh: "綠洲賭城貴賓金庫與幫派聯合劫案提供 +25% 霓虹幣加成。"
    },
    orbital_solar_flare: {
      titleEn: "Orbital Solar Flare",
      titleZh: "軌道太陽閃焰警報",
      descEn: "Stratospheric quantum anomalies supercharge Orbital Wasteland beacons.",
      descZh: "平流層量子閃焰增強軌道荒原信標與神話零件掉落機率。"
    }
  };

  // Exact 30 Controllable Sectors (6 Cities × 5 Sectors) matching src/syndicates_v5.py
  const SECTORS_CATALOG = [
    { sector_id: "dt_prism_plaza", city_id: "neon_downtown", name_en: "Prism Hologram Plaza", name_zh: "稜鏡全息廣場", tribute: 900, def: 2 },
    { sector_id: "dt_nexus_stock_tower", city_id: "neon_downtown", name_en: "Nexus Stock Tower", name_zh: "紐克斯證券摩天塔", tribute: 1200, def: 3 },
    { sector_id: "dt_central_reserve_vault", city_id: "neon_downtown", name_en: "Central Reserve Vaults", name_zh: "中央金庫堡壘", tribute: 1500, def: 4 },
    { sector_id: "dt_aegis_corp_hq", city_id: "neon_downtown", name_en: "Aegis Corporate Spire", name_zh: "宙斯盾企業總部", tribute: 1350, def: 4 },
    { sector_id: "dt_skyline_helideck", city_id: "neon_downtown", name_en: "Skyline Executive Helideck", name_zh: "天際線高空停機坪", tribute: 1100, def: 3 },

    { sector_id: "hd_gantry_crane_yard", city_id: "harbor_docks", name_en: "Titan Cargo Crane Yard", name_zh: "泰坦巨型貨櫃吊車區", tribute: 850, def: 2 },
    { sector_id: "hd_smuggler_pier_9", city_id: "harbor_docks", name_en: "Smuggler's Pier 9", name_zh: "九號走私暗碼頭", tribute: 1050, def: 2 },
    { sector_id: "hd_seafront_speedway", city_id: "harbor_docks", name_en: "Seafront Turbo Speedway", name_zh: "濱海渦輪極速大道", tribute: 750, def: 1 },
    { sector_id: "hd_cold_storage_warehouse", city_id: "harbor_docks", name_en: "Cryo-Freight Container Depot", name_zh: "低溫貨櫃物流倉", tribute: 950, def: 3 },
    { sector_id: "hd_lighthouse_beacon", city_id: "harbor_docks", name_en: "Cyber Harbor Lighthouse", name_zh: "賽博港灣燈塔", tribute: 800, def: 2 },

    { sector_id: "sf_crucible_steel_mill", city_id: "skybridge_foundry", name_en: "Crucible Arc-Furnace Mill", name_zh: "熔爐電弧煉鋼廠", tribute: 1150, def: 3 },
    { sector_id: "sf_double_deck_interchange", city_id: "skybridge_foundry", name_en: "Twin-Tier Skyway Interchange", name_zh: "雙層高架立交樞紐", tribute: 950, def: 2 },
    { sector_id: "sf_ironclad_rail_yard", city_id: "skybridge_foundry", name_en: "Ironclad Freight Rail Yard", name_zh: "鐵甲重載調車場", tribute: 1100, def: 3 },
    { sector_id: "sf_slag_refinery_towers", city_id: "skybridge_foundry", name_en: "Molten Slag Refinery", name_zh: "熔渣精煉高塔群", tribute: 1250, def: 4 },
    { sector_id: "sf_gantry_catwalk_arena", city_id: "skybridge_foundry", name_en: "Foundry Gantry Arena", name_zh: "工業龍門架競技場", tribute: 1000, def: 2 },

    { sector_id: "so_lantern_night_market", city_id: "sakura_oldtown", name_en: "Lantern Cyber-Night Market", name_zh: "燈籠賽博夜市街", tribute: 1000, def: 2 },
    { sector_id: "so_crimson_fight_dojo", city_id: "sakura_oldtown", name_en: "Underground Crimson Dojo", name_zh: "地下赤紅武道格鬥館", tribute: 1150, def: 3 },
    { sector_id: "so_sakura_rooftop_run", city_id: "sakura_oldtown", name_en: "Sakura Rooftop Parkour District", name_zh: "櫻花屋頂跑酷街區", tribute: 900, def: 2 },
    { sector_id: "so_pagoda_data_shrine", city_id: "sakura_oldtown", name_en: "Neon Pagoda Data-Shrine", name_zh: "霓虹五重塔數據神社", tribute: 1400, def: 4 },
    { sector_id: "so_koi_canal_alley", city_id: "sakura_oldtown", name_en: "Hologram Koi Canal Alley", name_zh: "全息錦鯉運河巷", tribute: 850, def: 2 },

    { sector_id: "oc_mirage_grand_casino", city_id: "oasis_casino", name_en: "Grand Mirage Mega-Casino", name_zh: "大幻影超級賭場", tribute: 1650, def: 4 },
    { sector_id: "oc_aurelia_luxury_marina", city_id: "oasis_casino", name_en: "Aurelia Superyacht Marina", name_zh: "奧蕾莉亞豪華遊艇碼頭", tribute: 1300, def: 3 },
    { sector_id: "oc_eclipse_penthouse_pads", city_id: "oasis_casino", name_en: "Eclipse Penthouse Helipads", name_zh: "日蝕頂樓停機坪群", tribute: 1450, def: 4 },
    { sector_id: "oc_velvet_dome_resort", city_id: "oasis_casino", name_en: "Velvet Crown Resort Tower", name_zh: "絲絨皇冠度假塔", tribute: 1500, def: 3 },
    { sector_id: "oc_golden_boulevard_strip", city_id: "oasis_casino", name_en: "Golden Neon Casino Strip", name_zh: "黃金霓虹賭城大道", tribute: 1200, def: 2 },

    { sector_id: "ow_helios_research_domes", city_id: "orbital_wasteland", name_en: "Helios Geodesic Research Domes", name_zh: "赫利俄斯球頂研究院", tribute: 1600, def: 4 },
    { sector_id: "ow_mach_saltflat_speedway", city_id: "orbital_wasteland", name_en: "Mach-1 Salt-Flat Speedway", name_zh: "鹽湖極限音速賽道", tribute: 1150, def: 2 },
    { sector_id: "ow_valkyrie_drone_hangars", city_id: "orbital_wasteland", name_en: "Valkyrie Autonomous Drone Hangars", name_zh: "女武神無人機機庫", tribute: 1550, def: 4 },
    { sector_id: "ow_mass_driver_tether", city_id: "orbital_wasteland", name_en: "Orbital Mass-Driver Launch Pad", name_zh: "軌道質量投射發射台", tribute: 1850, def: 5 },
    { sector_id: "ow_redrock_radar_array", city_id: "orbital_wasteland", name_en: "Crimson Mesa Deep-Space Array", name_zh: "赤岩深空雷達陣列", tribute: 1400, def: 3 }
  ];

  // Exact Item Labels & 12 Crafting Recipes matching src/marketplace_v5.py
  const ITEM_META = {
    neural_reflex_chip: { nameEn: "Neural Reflex Chip", nameZh: "神經反射晶片", cat: "cyber_implant", rarity: "epic" },
    titanium_frame: { nameEn: "Titanium Frame", nameZh: "鈦合金骨架", cat: "cyber_implant", rarity: "epic" },
    stealth_shroud: { nameEn: "Stealth Shroud", nameZh: "光學匿蹤披風", cat: "cyber_implant", rarity: "legendary" },
    longevity_serum_mk1: { nameEn: "Longevity Serum MK-I", nameZh: "長壽血清 MK-I", cat: "cyber_implant", rarity: "rare" },
    longevity_serum_mk2: { nameEn: "Longevity Serum MK-II", nameZh: "長壽血清 MK-II", cat: "cyber_implant", rarity: "epic" },
    longevity_serum_mk3: { nameEn: "Longevity Serum MK-III", nameZh: "長壽血清 MK-III", cat: "cyber_implant", rarity: "mythic" },
    synaptic_overclock_core: { nameEn: "Synaptic Overclock Core", nameZh: "突觸超頻核心", cat: "cyber_implant", rarity: "legendary" },
    cyber_optic_hud: { nameEn: "Cyber-Optic Tactical HUD", nameZh: "賽博光學戰術目鏡", cat: "cyber_implant", rarity: "rare" },
    bp_hyper_v12: { nameEn: "Hyper-V12 Blueprint", nameZh: "超跑 V12 藍圖", cat: "vehicle_blueprint", rarity: "epic" },
    bp_cyber_prototype: { nameEn: "Cyber Prototype Blueprint", nameZh: "賽博原型車藍圖", cat: "vehicle_blueprint", rarity: "legendary" },
    bp_hover_bike: { nameEn: "Hover-Bike Blueprint", nameZh: "懸浮機車藍圖", cat: "vehicle_blueprint", rarity: "epic" },
    bp_stealth_chopper: { nameEn: "Stealth Chopper Blueprint", nameZh: "匿蹤直升機藍圖", cat: "vehicle_blueprint", rarity: "legendary" },
    bp_armored_mech: { nameEn: "Armored Mech Blueprint", nameZh: "重裝機甲藍圖", cat: "vehicle_blueprint", rarity: "mythic" },
    bp_hydro_speedboat: { nameEn: "Hydro-Viper Speedboat Blueprint", nameZh: "海港疾風快艇藍圖", cat: "vehicle_blueprint", rarity: "rare" },
    bp_maglev_interceptor: { nameEn: "Maglev Interceptor Blueprint", nameZh: "磁浮攔截車藍圖", cat: "vehicle_blueprint", rarity: "legendary" },
    shard_downtown: { nameEn: "Downtown Data Shard", nameZh: "霓虹市中心碎片", cat: "rare_collectible", rarity: "rare" },
    shard_harbor: { nameEn: "Harbor Data Shard", nameZh: "海港碼頭碎片", cat: "rare_collectible", rarity: "rare" },
    shard_foundry: { nameEn: "Foundry Data Shard", nameZh: "天橋鑄造碎片", cat: "rare_collectible", rarity: "rare" },
    shard_sakura: { nameEn: "Sakura Data Shard", nameZh: "櫻花古城碎片", cat: "rare_collectible", rarity: "epic" },
    shard_oasis: { nameEn: "Oasis Data Shard", nameZh: "綠洲賭城碎片", cat: "rare_collectible", rarity: "epic" },
    shard_orbital: { nameEn: "Orbital Data Shard", nameZh: "軌道荒原碎片", cat: "rare_collectible", rarity: "legendary" },
    holo_decal_cyber_dragon: { nameEn: "Cyber Dragon Holo-Decal", nameZh: "賽博巨龍全息貼膜", cat: "rare_collectible", rarity: "legendary" },
    holo_decal_sakura_pulse: { nameEn: "Sakura Pulse Holo-Decal", nameZh: "櫻花脈衝全息貼膜", cat: "rare_collectible", rarity: "epic" },
    holo_decal_void_prism: { nameEn: "Void Prism Holo-Decal", nameZh: "虛空稜鏡全息貼膜", cat: "rare_collectible", rarity: "mythic" },
    quantum_core: { nameEn: "Quantum Flux Core", nameZh: "量子通量核心", cat: "rare_collectible", rarity: "legendary" },
    quantum_capacitor: { nameEn: "Quantum Capacitor", nameZh: "量子電容器", cat: "rare_collectible", rarity: "rare" },
    quantum_gyro_array: { nameEn: "Quantum Gyro Array", nameZh: "量子陀螺陣列", cat: "rare_collectible", rarity: "epic" },
    cyber_alloy_plate: { nameEn: "Nano-Titanium Plate", nameZh: "奈米鈦裝甲板", cat: "rare_collectible", rarity: "uncommon" },
    bio_catalyst_vial: { nameEn: "Bio-Synthetic Catalyst", nameZh: "生化合成催化劑", cat: "rare_collectible", rarity: "epic" },
    neural_fiber_bundle: { nameEn: "Neural Fiber Bundle", nameZh: "神經光纖束", cat: "rare_collectible", rarity: "uncommon" }
  };

  const DEFAULT_RECIPES = [
    { recipe_id: "craft_neural_reflex_chip", output_item_id: "neural_reflex_chip", name_en: "Assemble Neural Reflex Chip", name_zh: "合成神經反射晶片", tier: 2, ingredients: { shard_downtown: 1, shard_sakura: 1, neural_fiber_bundle: 2, quantum_capacitor: 1 } },
    { recipe_id: "craft_titanium_frame", output_item_id: "titanium_frame", name_en: "Forge Titanium Frame", name_zh: "鍛造鈦合金骨架", tier: 2, ingredients: { shard_foundry: 2, cyber_alloy_plate: 3, quantum_capacitor: 1 } },
    { recipe_id: "craft_stealth_shroud", output_item_id: "stealth_shroud", name_en: "Weave Stealth Shroud", name_zh: "編織光學匿蹤披風", tier: 3, ingredients: { shard_sakura: 2, shard_harbor: 1, neural_fiber_bundle: 2, quantum_core: 1 } },
    { recipe_id: "craft_longevity_serum_mk1", output_item_id: "longevity_serum_mk1", name_en: "Synthesize Longevity Serum MK-I", name_zh: "合成長壽血清 MK-I", tier: 2, ingredients: { shard_downtown: 2, bio_catalyst_vial: 1, neural_fiber_bundle: 2 } },
    { recipe_id: "craft_longevity_serum_mk2", output_item_id: "longevity_serum_mk2", name_en: "Synthesize Longevity Serum MK-II", name_zh: "合成長壽血清 MK-II", tier: 3, ingredients: { shard_sakura: 2, shard_oasis: 1, bio_catalyst_vial: 2, quantum_capacitor: 2 } },
    { recipe_id: "craft_longevity_serum_mk3", output_item_id: "longevity_serum_mk3", name_en: "Synthesize Longevity Serum MK-III", name_zh: "合成長壽血清 MK-III", tier: 4, ingredients: { shard_orbital: 2, shard_sakura: 2, bio_catalyst_vial: 3, quantum_core: 2 } },
    { recipe_id: "craft_synaptic_overclock_core", output_item_id: "synaptic_overclock_core", name_en: "Calibrate Synaptic Overclock Core", name_zh: "校準突觸超頻核心", tier: 3, ingredients: { shard_orbital: 1, shard_downtown: 1, neural_fiber_bundle: 3, quantum_core: 1 } },
    { recipe_id: "craft_bp_hyper_v12", output_item_id: "bp_hyper_v12", name_en: "Draft Hyper-V12 Blueprint", name_zh: "繪製超跑 V12 藍圖", tier: 2, ingredients: { shard_oasis: 2, shard_downtown: 1, cyber_alloy_plate: 2, quantum_capacitor: 2 } },
    { recipe_id: "craft_bp_cyber_prototype", output_item_id: "bp_cyber_prototype", name_en: "Compile Cyber Prototype Blueprint", name_zh: "編譯賽博原型車藍圖", tier: 3, ingredients: { shard_downtown: 2, shard_sakura: 2, neural_fiber_bundle: 2, quantum_core: 1 } },
    { recipe_id: "craft_bp_hover_bike", output_item_id: "bp_hover_bike", name_en: "Engineer Hover-Bike Blueprint", name_zh: "研製懸浮機車藍圖", tier: 2, ingredients: { shard_sakura: 2, quantum_gyro_array: 1, quantum_capacitor: 2 } },
    { recipe_id: "craft_bp_stealth_chopper", output_item_id: "bp_stealth_chopper", name_en: "Design Stealth Chopper Blueprint", name_zh: "設計匿蹤直升機藍圖", tier: 3, ingredients: { shard_harbor: 2, shard_orbital: 1, quantum_gyro_array: 2, cyber_alloy_plate: 2 } },
    { recipe_id: "craft_bp_armored_mech", output_item_id: "bp_armored_mech", name_en: "Blueprint Heavy Armored Mech", name_zh: "建構重裝機甲藍圖", tier: 4, ingredients: { shard_foundry: 3, shard_orbital: 2, cyber_alloy_plate: 4, quantum_gyro_array: 2, quantum_core: 2 } }
  ];

  // 12 Autonomous Persistent NPC Citizens with 24-Hour Schedules (2 per city)
  const DEFAULT_NPCS = [
    {
      npc_id: "npc_01", name: "Kenji \"Kuro\" Sato", initials: "KS", age: 47, city_id: "neon_downtown",
      roleEn: "Midnight Ramen Master", roleZh: "深夜拉麵匠人",
      schedule: [
        { start: 0, end: 6, en: "Resting above Neon Broth Kitchen", zh: "霓虹拉麵樓上歇息" },
        { start: 6, end: 12, en: "Sourcing fresh kelp & broth spices", zh: "採購高湯與夜市食材" },
        { start: 12, end: 18, en: "Lunch service at Prism Plaza", zh: "稜鏡廣場午間出餐" },
        { start: 18, end: 24, en: "Midnight Broth Counter (Double Stamina)", zh: "深夜拉麵吧台營業（雙倍體力）" }
      ]
    },
    {
      npc_id: "npc_02", name: "Dr. Evelyn Vance", initials: "EV", age: 142, city_id: "neon_downtown",
      roleEn: "Chief Longevity Bio-Surgeon", roleZh: "長壽診所主治醫",
      schedule: [
        { start: 0, end: 6, en: "Cryo-lab telomere sequencing", zh: "低溫實驗室端粒定序" },
        { start: 6, end: 12, en: "Morning Longevity Clinic Consults", zh: "晨間長壽診所門診" },
        { start: 12, end: 18, en: "Nano-Vascular Implant Surgeries", zh: "奈米血管義體手術" },
        { start: 18, end: 24, en: "Night Bio-Clinic Emergency Desk", zh: "夜間生化診所值班" }
      ]
    },
    {
      npc_id: "npc_03", name: "Capt. Marco Reyes", initials: "MR", age: 58, city_id: "harbor_docks",
      roleEn: "Harbor Crane Dispatcher", roleZh: "貨櫃港調度長",
      schedule: [
        { start: 0, end: 6, en: "Night radar watch at Lighthouse", zh: "燈塔夜間海灣雷達值守" },
        { start: 6, end: 12, en: "Automated Titan Crane Logistics", zh: "泰坦貨櫃吊車調度" },
        { start: 12, end: 18, en: "Manifest Audits at Cryo Depot", zh: "低溫貨櫃倉清關稽核" },
        { start: 18, end: 24, en: "Dockside Tavern Freight Rumors", zh: "碼頭酒館交流貨運情報" }
      ]
    },
    {
      npc_id: "npc_04", name: "Sora \"Tide\" Lin", initials: "SL", age: 29, city_id: "harbor_docks",
      roleEn: "Smuggler Transponder Broker", roleZh: "走私暗碼頭線人",
      schedule: [
        { start: 0, end: 6, en: "Stealth Speedboat Drop at Pier 9", zh: "九號碼頭隱匿快艇交貨" },
        { start: 6, end: 12, en: "Off-grid Safehouse Recovery", zh: "離線安全屋休整" },
        { start: 12, end: 18, en: "Scouting NCPD Harbor Patrols", zh: "偵察港灣警力巡邏路線" },
        { start: 18, end: 24, en: "Brokering Data Shards at Pier 9", zh: "九號碼頭仲介稀有數據碎片" }
      ]
    },
    {
      npc_id: "npc_05", name: "Viktor \"Anvil\" Koval", initials: "VK", age: 84, city_id: "skybridge_foundry",
      roleEn: "Arc-Furnace Foreman", roleZh: "高爐鑄造總工",
      schedule: [
        { start: 0, end: 6, en: "Cooling Slag Refinery Pressure", zh: "熔渣精煉塔夜間洩壓" },
        { start: 6, end: 12, en: "Crucible Steel Mill Ignition", zh: "電弧煉鋼廠早班開爐" },
        { start: 12, end: 18, en: "Nano-Titanium Armor Forging", zh: "鍛造奈米鈦賽博裝甲板" },
        { start: 18, end: 24, en: "Foundry Gantry Mech-Brawl Host", zh: "工業龍門架機甲賽主持" }
      ]
    },
    {
      npc_id: "npc_06", name: "Tessa \"Spark\" Osei", initials: "TO", age: 33, city_id: "skybridge_foundry",
      roleEn: "Heavy Mech Fabricator", roleZh: "重裝機甲改裝技師",
      schedule: [
        { start: 0, end: 6, en: "Underground Pit Tuning & Nitro", zh: "地下車庫調校渦輪氮氣" },
        { start: 6, end: 12, en: "Salvage Sweep at Rail Yard", zh: "鐵甲調車場搜刮零件" },
        { start: 12, end: 18, en: "Calibrating Armored Mech Servos", zh: "校準重裝機甲液壓關節" },
        { start: 18, end: 24, en: "Testing Jump-Jets on Skybridge", zh: "高架橋實測機甲推進器" }
      ]
    },
    {
      npc_id: "npc_07", name: "Hana Takahashi", initials: "HT", age: 26, city_id: "sakura_oldtown",
      roleEn: "Lantern Night Market Host", roleZh: "燈籠夜市攤主",
      schedule: [
        { start: 0, end: 6, en: "Closing Lantern Stalls & Counting NC", zh: "夜市收攤與帳目結算" },
        { start: 6, end: 12, en: "Rest along Koi Canal Alley", zh: "錦鯉運河巷靜養休息" },
        { start: 12, end: 18, en: "Preparing Holo-Lantern Bazaar", zh: "籌備全息燈籠夜市攤位" },
        { start: 18, end: 24, en: "Hosting Sakura Cyber-Night Market", zh: "主持櫻花賽博夜市盛會" }
      ]
    },
    {
      npc_id: "npc_08", name: "Master Renji Kuroda", initials: "RK", age: 215, city_id: "sakura_oldtown",
      roleEn: "Crimson Dojo Cyber-Sensei", roleZh: "赤紅武道館宗師",
      schedule: [
        { start: 0, end: 6, en: "Meditation at Neon Pagoda Shrine", zh: "五重塔數據神社靜心冥想" },
        { start: 6, end: 12, en: "Dawn Rooftop Parkour Kata", zh: "破曉屋頂跑酷武道修煉" },
        { start: 12, end: 18, en: "Sparring Trials at Crimson Dojo", zh: "赤紅武道館門徒對練" },
        { start: 18, end: 24, en: "Evening Reflex Implant Mastery", zh: "晚間神經反射實戰指導" }
      ]
    },
    {
      npc_id: "npc_09", name: "Camille \"Velvet\" Laurent", initials: "CL", age: 92, city_id: "oasis_casino",
      roleEn: "Grand Mirage Pit Director", roleZh: "大幻影賭場總監",
      schedule: [
        { start: 0, end: 6, en: "High-Roller Vault Closing Audit", zh: "豪客金庫凌晨結算審計" },
        { start: 6, end: 12, en: "Aurelia Marina Yacht Retreat", zh: "奧蕾莉亞遊艇碼頭休假" },
        { start: 12, end: 18, en: "VIP Penthouse Syndicate Briefing", zh: "頂樓停機坪貴賓簡報" },
        { start: 18, end: 24, en: "Directing Grand Mirage Casino Floor", zh: "坐鎮大幻影賭場黃金主廳" }
      ]
    },
    {
      npc_id: "npc_10", name: "Dante \"Goldline\" Cruz", initials: "DC", age: 39, city_id: "oasis_casino",
      roleEn: "Street Prix Odds Bookie", roleZh: "飆車大賽莊家",
      schedule: [
        { start: 0, end: 6, en: "Paying Out Midnight Prix Winners", zh: "發放午夜飆車大賽獎金" },
        { start: 6, end: 12, en: "Rest at Velvet Crown Resort", zh: "絲絨皇冠度假塔休憩" },
        { start: 12, end: 18, en: "Hyper-V12 Track Telemetry Check", zh: "檢核超跑賽道遙測數據" },
        { start: 18, end: 24, en: "Running Golden Boulevard Betting", zh: "黃金賭城大道飆車開盤" }
      ]
    },
    {
      npc_id: "npc_11", name: "Dr. Aria Chen", initials: "AC", age: 368, city_id: "orbital_wasteland",
      roleEn: "Orbital AI Principal Scientist", roleZh: "軌道 AI 首席科學家",
      schedule: [
        { start: 0, end: 6, en: "Deep-Space Array Signal Decoding", zh: "赤岩深空陣列訊號解碼" },
        { start: 6, end: 12, en: "Helios Research Dome Simulations", zh: "赫利俄斯球頂量子模擬" },
        { start: 12, end: 18, en: "APEX Neural Checkpoint Review", zh: "審查 APEX 神經權重模型" },
        { start: 18, end: 24, en: "Mass-Driver Orbital Launch Window", zh: "軌道質量投射發射視窗" }
      ]
    },
    {
      npc_id: "npc_12", name: "Cmdr. Zane Brooks", initials: "ZB", age: 64, city_id: "orbital_wasteland",
      roleEn: "Wasteland Recon Commander", roleZh: "荒原空域偵察長",
      schedule: [
        { start: 0, end: 6, en: "Night Perimeter Radar Sweep", zh: "夜間荒原雷達警戒巡掃" },
        { start: 6, end: 12, en: "Mach-1 Salt-Flat Hover Patrol", zh: "鹽湖音速賽道高空巡邏" },
        { start: 12, end: 18, en: "Valkyrie Drone Hangar Maintenance", zh: "女武神無人機機庫整備" },
        { start: 18, end: 24, en: "Solar Flare Convoy Escort", zh: "太陽閃焰區商隊空域護航" }
      ]
    }
  ];

  // ==========================================================================
  // 2. COMPLETE SYMMETRIC BILINGUAL DICTIONARY (EN & 繁體中文)
  // ==========================================================================
  const I18N = {
    en: {
      pageTitle: "GTA NEON CITY V5 — Living World Citizen Portal (/world/)",
      skipLink: "Skip to Living World Portal",
      brandSub: "LIVING WORLD PORTAL",
      navStore: "Store",
      navPlay: "6-City Game",
      navWorld: "Living World",
      navHub: "Citizen Hub",
      navMmo: "MMO Hub",
      navWiki: "Wiki",
      navLegal: "Legal",
      navAdmin: "Admin",
      offlineBannerMsg: "OFFLINE DEMO PREVIEW — API unreachable; running full local 6-city simulation. All 5 society tabs remain interactive.",
      retryApiBtn: "Reconnect Live API",
      clockScaleExplainer: "12× Persistent Clock · 1 real hr = 12 game hrs",
      onlineCitizensLbl: "ONLINE CITIZENS",
      activeNpcsLbl: "ACTIVE NPCS",
      registeredIdsLbl: "CITIZENS REG",
      enterGameCta: "▶ ENTER 6-CITY GAME (/play/)",
      worldEventTag: "WORLD EVENT",
      longevityClinicBtn: "⚕ Longevity Clinic",
      registerBtn: "Free Register",
      loginBtn: "Login",
      logoutBtn: "Logout",
      tabPolitics: "6-City Politics & Elections",
      tabSyndicates: "Syndicate Turf Map",
      tabMarket: "P2P Auction House & Crafting",
      tabChronicle: "The Neon Chronicle",
      tabPulse: "Live World Feed & NPC Pulse",
      politicsEyebrow: "DEMOCRATIC 6-CITY GOVERNANCE · 7-DAY CYCLE",
      politicsTitle: "6-City Politics, District Laws & Mayoral Elections",
      politicsSub: "Inspect sitting Mayors, bounded tax rates (5%–25%), +15% city infrastructure buffs, register as a candidate (Age ≥ 21), and cast 1-click ballots.",
      runMayorTitle: "Register as Mayoral Candidate (Age ≥ 21 · 5,000 NC Deposit)",
      cityLbl: "City",
      sloganLbl: "Campaign Slogan",
      infraFocusLbl: "Proposed Infra Buff",
      registerCandidateBtn: "Register Candidate",
      syndicatesEyebrow: "6 CITIES × 5 SECTORS = 30 CONTROLLABLE TURF ZONES",
      syndicatesTitle: "Syndicate Turf Map & Clan Operations",
      syndicatesSub: "Form a Syndicate (2–5 char tag), recruit up to 20 members, and contest any of the 30 city sectors for hourly treasury tribute.",
      createSyndicateTitle: "Create New Syndicate",
      synTagLbl: "Tag (2–5 chars)",
      synNameLbl: "Syndicate Name",
      synColorLbl: "Banner Color",
      synMottoLbl: "Syndicate Motto",
      createSyndicateBtn: "Create Syndicate",
      activeSyndicatesTitle: "Active Syndicates (1-Click Join)",
      marketEyebrow: "ESCROW-SAFE VIRTUAL ECONOMY · 5% CITY TAX SINK",
      marketTitle: "P2P Auction House & Cyber-Gear Crafting",
      marketSub: "100% Virtual Neon Credits (NC) only — zero fiat or RMT. Filter escrow listings for 1-click buyout or craft mythic gear from scavenged data shards.",
      escrowVerifiedBadge: "Escrow Protected · Virtual NC Only",
      searchItemsLbl: "Search Listings",
      categoryLbl: "Category",
      rarityLbl: "Rarity",
      sortLbl: "Sort By",
      activeListingsTitle: "Active Escrow Listings",
      craftingBenchTitle: "Cyber-Implant & Vehicle Blueprint Crafting Workbench",
      chronicleMasthead: "THE NEON CHRONICLE",
      chronicleTagline: "6-City Persistent World Record · Bilingual Daily Front Page & Historical Archive",
      chronicleSearchLbl: "Search Archive",
      chronicleEditionLbl: "World Edition",
      chronicleKindLbl: "News Desk",
      pulseEyebrow: "REAL-TIME SSE STREAM · 12 AUTONOMOUS NPC CITIZENS",
      pulseTitle: "Live World Feed & 12-NPC Citizen Schedule Pulse",
      pulseSub: "Streaming live events from /api/world/stream & /api/world/events alongside 12 persistent NPCs whose daily routines track the 12× world clock.",
      pauseStreamBtn: "Pause Feed",
      resumeStreamBtn: "Resume Feed",
      refreshBtn: "Refresh",
      liveFeedHeading: "Live 6-City Event Wire",
      npcSchedulesHeading: "12 Persistent NPC Citizen Schedules (Synced to 12× Clock)",
      footerNote: "GTA Neon City V5 Living World Citizen Portal (/world/) · 12× World Clock (1 real hr = 12 game hrs) · Age 1–500 · Zero-CDN Pure HTML5/CSS3/JS",
      authModalTitle: "Free V5 Citizen Account",
      usernameLbl: "Username (3–24)",
      passwordLbl: "Password (6+)",
      startCityLbl: "Starting City",
      heroLbl: "Hero Archetype",
      startAgeLbl: "Starting Age (1–18)",
      createCitizenBtn: "Create Free Citizen Passport",
      signInCitizenBtn: "Login to Living World",
      clinicModalTitle: "Cyber-Longevity Clinic (Age 1–500)",
      clinicModalDesc: "Extend peak biological vitality up to Age 500 across 5 Cyber-Longevity Tiers. Reach Age 500 to unlock Dynasty Rebirth (Gen +1, 70% heirloom transfer).",
      upgradeClinicBtn: "Upgrade Next Clinic Tier",
      dynastyRebirthBtn: "Dynasty Rebirth (Age 500)",
      statusSseLive: "SSE LIVE",
      statusPolling: "LIVE POLL",
      statusOffline: "OFFLINE DEMO",
      guestCitizen: "Guest Citizen",
      allCities: "All 6 Cities",
      mayorLbl: "Mayor",
      taxRateLbl: "Tax Rate",
      policeBudgetLbl: "Police Budget",
      treasuryLbl: "Treasury",
      infraBuffLbl: "Active Buff",
      amnestyOn: "Race Amnesty: ON",
      amnestyOff: "Race Amnesty: OFF",
      vacantSeat: "Interim Council",
      voteBtn: "Vote",
      votedBtn: "Voted ✓",
      votesUnit: "votes",
      ageEligibleOk: "Eligible (Age ≥ 21)",
      ageEligibleNo: "Age < 21 (Cannot Run Yet)",
      independentCitizen: "Independent Citizen",
      joinBtn: "Join",
      joinedBtn: "Member ✓",
      contestSectorBtn: "Contest Sector",
      neutralTurf: "NEUTRAL",
      shieldedLbl: "Shielded",
      defenseLbl: "Def",
      tributeUnit: "NC/hr",
      buyEscrowBtn: "Buy (Escrow)",
      bidBtn: "Bid +5%",
      craftBtn: "Craft Gear",
      missingPartsBtn: "Need Parts",
      sellerLbl: "Seller",
      currentBidLbl: "Current Bid",
      buyoutLbl: "Buyout",
      escrowTag: "Escrow 5% Tax",
      backpackLbl: "Your Crafting Satchel:",
      noListingsFound: "No active listings match your current filters.",
      noArticlesFound: "No Neon Chronicle articles match your search.",
      leadStoryTag: "FRONT PAGE LEAD",
      nowDoingLbl: "NOW",
      allEditions: "All Editions",
      allCategories: "All Categories",
      catImplant: "Cyber-Implants",
      catBlueprint: "Vehicle Blueprints",
      catCollectible: "Rare Collectibles & Shards",
      allRarities: "All Rarities",
      sortLowHigh: "Buyout: Low → High",
      sortHighLow: "Buyout: High → Low",
      sortEnding: "Ending Soon",
      allDesks: "All 8 Desks",
      deskPolitics: "Politics & Elections",
      deskHeist: "Grand Heists",
      deskTurf: "Syndicate Turf Wars",
      deskAge: "Age 1–500 Milestones",
      deskAi: "Neural AI Records",
      deskStock: "Stock Market",
      deskConvoy: "Highway Convoys",
      deskProperty: "Tycoon Real Estate",
      yearWord: "Year",
      dayWord: "Day",
      ageWord: "Age",
      capWord: "Lifespan Cap",
      clinicMaxed: "MAX TIER 5/5 (AGE 500)",
      membersUnit: "members",
      sectorsUnit: "sectors"
    },
    zh: {
      pageTitle: "GTA 霓虹都市 V5 — 永續生活世界公民入口 (/world/)",
      skipLink: "跳至永續生活世界入口主內容",
      brandSub: "永續生活世界入口",
      navStore: "官方商城",
      navPlay: "進入六城遊戲",
      navWorld: "永續世界",
      navHub: "市民中樞",
      navMmo: "多人總控",
      navWiki: "世界百科",
      navLegal: "法律合規",
      navAdmin: "管理後台",
      offlineBannerMsg: "離線互動預覽模式 — 目前無法連線後端 API，已自動切換為完整六城本地模擬，五大社會系統皆可操作。",
      retryApiBtn: "重新連線即時 API",
      clockScaleExplainer: "12× 永續時鐘 · 現實 1 小時 = 遊戲 12 小時",
      onlineCitizensLbl: "線上公民",
      activeNpcsLbl: "活躍 NPC",
      registeredIdsLbl: "註冊公民數",
      enterGameCta: "▶ 進入六城賽博遊戲 (/play/)",
      worldEventTag: "世界事件",
      longevityClinicBtn: "⚕ 賽博長壽診所",
      registerBtn: "免費註冊",
      loginBtn: "登入帳號",
      logoutBtn: "登出",
      tabPolitics: "六城政治與選舉",
      tabSyndicates: "幫派地盤爭奪圖",
      tabMarket: "拍賣行與藍圖工坊",
      tabChronicle: "霓虹紀事報",
      tabPulse: "世界動態與 NPC 脈動",
      politicsEyebrow: "六城民主自治 · 7 遊戲日選舉週期",
      politicsTitle: "六城政治、區域法案與市長選舉",
      politicsSub: "檢視各城現任市長、限定區間稅率（5%–25%）與 +15% 城市基建加成，年滿 21 歲即可登記參選並一鍵投票。",
      runMayorTitle: "登記參選市長（須年滿 21 歲 · 5,000 NC 保證金）",
      cityLbl: "目標城市",
      sloganLbl: "競選口號",
      infraFocusLbl: "主打基建加成",
      registerCandidateBtn: "登記成為候選人",
      syndicatesEyebrow: "6 大城市 × 5 大板塊 = 30 塊可爭奪領地",
      syndicatesTitle: "幫派地盤爭奪圖與組織行動",
      syndicatesSub: "建立專屬幫派（2–5 碼徽章）、招募最多 20 位成員，並攻佔 30 個城市板塊賺取每小時金庫進貢。",
      createSyndicateTitle: "創立全新幫派",
      synTagLbl: "幫派代號 (2–5 碼)",
      synNameLbl: "幫派名稱",
      synColorLbl: "勢力代表色",
      synMottoLbl: "幫派宣言",
      createSyndicateBtn: "建立幫派",
      activeSyndicatesTitle: "活躍幫派名錄（一鍵加入）",
      marketEyebrow: "託管防詐虛擬經濟 · 5% 城市通縮稅",
      marketTitle: "玩家拍賣行與賽博裝備工坊",
      marketSub: "100% 虛擬霓虹幣 (NC) 交易（零法幣／零現金交易）。篩選託管掛單一鍵直購，或用六城碎片合成神話裝備。",
      escrowVerifiedBadge: "託管保障 · 純虛擬 NC 經濟",
      searchItemsLbl: "搜尋拍賣物品",
      categoryLbl: "物品分類",
      rarityLbl: "稀有度",
      sortLbl: "排序方式",
      activeListingsTitle: "進行中託管拍賣掛單",
      craftingBenchTitle: "賽博植體與載具藍圖合成工坊",
      chronicleMasthead: "霓虹紀事報",
      chronicleTagline: "六城永續世界歷史公報 · 每日雙語頭版與編年典藏",
      chronicleSearchLbl: "檢索歷史報導",
      chronicleEditionLbl: "世界曆號期",
      chronicleKindLbl: "新聞專版",
      pulseEyebrow: "即時 SSE 串流 · 12 位自主作息 NPC 公民",
      pulseTitle: "即時世界動態與 12 位 NPC 公民作息脈動",
      pulseSub: "即時串流 /api/world/stream 與 /api/world/events 動態，並追蹤 12 位隨 12× 世界時鐘運作的常駐 NPC 行程。",
      pauseStreamBtn: "暫停串流",
      resumeStreamBtn: "恢復串流",
      refreshBtn: "立即刷新",
      liveFeedHeading: "六城即時動態快訊",
      npcSchedulesHeading: "12 位常駐 NPC 公民作息表（同步 12× 時鐘）",
      footerNote: "GTA 霓虹都市 V5 永續生活世界入口 (/world/) · 12× 世界時鐘（現實 1 小時 = 遊戲 12 小時）· 1–500 歲 · 零外部 CDN",
      authModalTitle: "免費 V5 公民護照帳號",
      usernameLbl: "公民代號 (3–24 字元)",
      passwordLbl: "密碼 (至少 6 碼)",
      startCityLbl: "起始城市",
      heroLbl: "英雄原型",
      startAgeLbl: "起始年齡 (1–18 歲)",
      createCitizenBtn: "建立免費公民護照",
      signInCitizenBtn: "登入永續生活世界",
      clinicModalTitle: "賽博長壽診所（1–500 歲）",
      clinicModalDesc: "升級 5 階生化長壽科技維持至 500 歲巔峰狀態；達成 500 歲即可啟動王朝轉生（世代 +1、繼承 70% 財富）。",
      upgradeClinicBtn: "升級下一階長壽療程",
      dynastyRebirthBtn: "啟動王朝轉生（滿 500 歲）",
      statusSseLive: "SSE 即時串流",
      statusPolling: "即時輪詢",
      statusOffline: "離線預覽",
      guestCitizen: "訪客公民",
      allCities: "全部六城",
      mayorLbl: "現任市長",
      taxRateLbl: "城市稅率",
      policeBudgetLbl: "警政預算",
      treasuryLbl: "城市金庫",
      infraBuffLbl: "基建加成",
      amnestyOn: "飆車特赦：開啟",
      amnestyOff: "飆車特赦：關閉",
      vacantSeat: "臨時市政議會",
      voteBtn: "一鍵投票",
      votedBtn: "已投票 ✓",
      votesUnit: "票",
      ageEligibleOk: "符合參選資格（滿 21 歲）",
      ageEligibleNo: "未滿 21 歲（暫無法參選）",
      independentCitizen: "無所屬獨立公民",
      joinBtn: "一鍵加入",
      joinedBtn: "所屬幫派 ✓",
      contestSectorBtn: "爭奪此板塊",
      neutralTurf: "中立無主",
      shieldedLbl: "護盾保護",
      defenseLbl: "防禦",
      tributeUnit: "NC/時",
      buyEscrowBtn: "託管直購",
      bidBtn: "加價 +5%",
      craftBtn: "立即合成",
      missingPartsBtn: "材料不足",
      sellerLbl: "賣家",
      currentBidLbl: "目前出價",
      buyoutLbl: "一口價",
      escrowTag: "託管 · 5% 稅",
      backpackLbl: "公民工坊背包：",
      noListingsFound: "沒有符合篩選條件的進行中拍賣掛單。",
      noArticlesFound: "沒有符合搜尋關鍵字的霓虹紀事報導。",
      leadStoryTag: "頭版頭條",
      nowDoingLbl: "此刻動向",
      allEditions: "全部歷史號期",
      allCategories: "全部分類",
      catImplant: "賽博植體",
      catBlueprint: "載具藍圖",
      catCollectible: "稀有碎片與零件",
      allRarities: "全部稀有度",
      sortLowHigh: "直購價：低 → 高",
      sortHighLow: "直購價：高 → 低",
      sortEnding: "即將結標",
      allDesks: "全部 8 大專版",
      deskPolitics: "政治與選舉",
      deskHeist: "大型劫案",
      deskTurf: "幫派地盤戰",
      deskAge: "1–500 歲里程碑",
      deskAi: "神經 AI 紀錄",
      deskStock: "霓虹股市",
      deskConvoy: "跨城商隊突襲",
      deskProperty: "商業地產收購",
      yearWord: "第",
      dayWord: "日",
      ageWord: "年齡",
      capWord: "壽命上限",
      clinicMaxed: "已達頂階 5/5（500 歲）",
      membersUnit: "名成員",
      sectorsUnit: "塊領地"
    }
  };

  // ==========================================================================
  // 3. SAFE DOM BUILDERS (100% TEXT-SAFE, ZERO RAW HTML INJECTION)
  // ==========================================================================
  function g(id) {
    return document.getElementById(id);
  }

  function clearEl(node) {
    if (!node) return;
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function el(tag, opts, children) {
    const node = document.createElement(tag);
    if (opts) {
      if (opts.className) node.className = opts.className;
      if (opts.id) node.id = opts.id;
      if (opts.text !== undefined && opts.text !== null) node.textContent = String(opts.text);
      if (opts.type) node.type = opts.type;
      if (opts.value !== undefined) node.value = String(opts.value);
      if (opts.disabled) node.disabled = true;
      if (opts.title) node.title = opts.title;
      if (opts.attrs) {
        const attrKeys = Object.keys(opts.attrs);
        for (let i = 0; i < attrKeys.length; i++) {
          node.setAttribute(attrKeys[i], String(opts.attrs[attrKeys[i]]));
        }
      }
      if (opts.style) {
        const styleKeys = Object.keys(opts.style);
        for (let i = 0; i < styleKeys.length; i++) {
          node.style.setProperty(styleKeys[i], String(opts.style[styleKeys[i]]));
        }
      }
      if (opts.on) {
        const evKeys = Object.keys(opts.on);
        for (let i = 0; i < evKeys.length; i++) {
          node.addEventListener(evKeys[i], opts.on[evKeys[i]]);
        }
      }
    }
    if (children !== undefined && children !== null) {
      const list = Array.isArray(children) ? children : [children];
      for (let i = 0; i < list.length; i++) {
        const child = list[i];
        if (child === null || child === undefined || child === false) continue;
        if (typeof child === "string" || typeof child === "number") {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      }
    }
    return node;
  }

  // ==========================================================================
  // 4. PORTAL STATE & OFFLINE DEMO SEED BUILDERS
  // ==========================================================================
  function buildDemoPolitics() {
    return [
      {
        city_id: "neon_downtown", mayor_id: "cit_vance", mayor_name: "Mayor Elena Vance", term_number: 4,
        treasury: 142800, laws: { tax_rate: 0.11, police_budget_mult: 1.2, street_race_amnesty: false, infra_bonus: "business" },
        election: {
          cycle_number: 5,
          candidates: [
            { citizen_id: "cit_vance", name: "Elena Vance", age: 48, slogan: "High-speed enterprise & safe neon plazas", platform: "business", votes: 34 },
            { citizen_id: "cit_kael", name: "Kaelen Ryze", age: 29, slogan: "Cut city taxes to 6% and open midnight sprints!", platform: "racing", votes: 27 }
          ],
          my_vote: null
        }
      },
      {
        city_id: "harbor_docks", mayor_id: "cit_reyes", mayor_name: "Mayor Marco Reyes", term_number: 3,
        treasury: 96400, laws: { tax_rate: 0.08, police_budget_mult: 0.9, street_race_amnesty: true, infra_bonus: "business" },
        election: {
          cycle_number: 5,
          candidates: [
            { citizen_id: "cit_reyes", name: "Marco Reyes", age: 58, slogan: "Free-port trade lanes & drone freight boom", platform: "business", votes: 22 },
            { citizen_id: "cit_tide", name: "Sora Lin", age: 29, slogan: "Decriminalize seafront turbo racing", platform: "racing", votes: 19 }
          ],
          my_vote: null
        }
      },
      {
        city_id: "skybridge_foundry", mayor_id: "cit_koval", mayor_name: "Mayor Viktor Koval", term_number: 6,
        treasury: 118500, laws: { tax_rate: 0.13, police_budget_mult: 1.1, street_race_amnesty: false, infra_bonus: "longevity" },
        election: {
          cycle_number: 5,
          candidates: [
            { citizen_id: "cit_koval", name: "Viktor Koval", age: 84, slogan: "Subsidized Cyber-Longevity for Foundry crews", platform: "longevity", votes: 25 },
            { citizen_id: "cit_spark", name: "Tessa Osei", age: 33, slogan: "Upgrade Skybridge ramps & mech arenas", platform: "racing", votes: 21 }
          ],
          my_vote: null
        }
      },
      {
        city_id: "sakura_oldtown", mayor_id: "cit_kuroda", mayor_name: "Mayor Renji Kuroda", term_number: 8,
        treasury: 131200, laws: { tax_rate: 0.09, police_budget_mult: 0.95, street_race_amnesty: true, infra_bonus: "longevity" },
        election: {
          cycle_number: 5,
          candidates: [
            { citizen_id: "cit_kuroda", name: "Renji Kuroda", age: 215, slogan: "Preserve Sakura shrines & longevity clinics", platform: "longevity", votes: 31 },
            { citizen_id: "cit_hana", name: "Hana Takahashi", age: 26, slogan: "Expand Lantern Night Market revenue", platform: "business", votes: 28 }
          ],
          my_vote: null
        }
      },
      {
        city_id: "oasis_casino", mayor_id: "cit_laurent", mayor_name: "Mayor Camille Laurent", term_number: 5,
        treasury: 224900, laws: { tax_rate: 0.07, police_budget_mult: 1.05, street_race_amnesty: true, infra_bonus: "racing" },
        election: {
          cycle_number: 5,
          candidates: [
            { citizen_id: "cit_laurent", name: "Camille Laurent", age: 92, slogan: "High-roller tax breaks & Midnight Prix amnesty", platform: "racing", votes: 41 },
            { citizen_id: "cit_cruz", name: "Dante Cruz", age: 39, slogan: "Turbocharge Grand Mirage hospitality", platform: "business", votes: 18 }
          ],
          my_vote: null
        }
      },
      {
        city_id: "orbital_wasteland", mayor_id: "cit_aria", mayor_name: "Mayor Dr. Aria Chen", term_number: 9,
        treasury: 289000, laws: { tax_rate: 0.14, police_budget_mult: 1.35, street_race_amnesty: false, infra_bonus: "longevity" },
        election: {
          cycle_number: 5,
          candidates: [
            { citizen_id: "cit_aria", name: "Dr. Aria Chen", age: 368, slogan: "Mythic Chrono-Core access for every ancient", platform: "longevity", votes: 37 },
            { citizen_id: "cit_zane", name: "Cmdr. Zane Brooks", age: 64, slogan: "Mach-1 Salt-Flat freedom & recon patrols", platform: "racing", votes: 24 }
          ],
          my_vote: null
        }
      }
    ];
  }

  function buildDemoSyndicates() {
    const syndicates = [
      { syndicate_id: "syn_viper", tag: "VIPR", name: "Chrome Vipers", color: "#5eead4", boss: "Rook_Tanaka", members: 14, max_members: 20, treasury: 84200, motto: "Fastest wheels from Downtown to Harbor." },
      { syndicate_id: "syn_ronin", tag: "ZERO", name: "Zero-Day Ronin", color: "#ff4fb8", boss: "Mira_Vale", members: 16, max_members: 20, treasury: 112500, motto: "Silent breaches across Sakura & Orbital." },
      { syndicate_id: "syn_mirage", tag: "GOLD", name: "Mirage Cartel", color: "#f5c46b", boss: "Nova_Reyes", members: 12, max_members: 20, treasury: 156000, motto: "The Oasis always collects its cut." },
      { syndicate_id: "syn_iron", tag: "IRON", name: "Ironclad Syndicate", color: "#a78bfa", boss: "Brick_Duarte", members: 11, max_members: 20, treasury: 69800, motto: "Forged in Foundry fire, armored for war." }
    ];
    const ownerSeeds = {
      dt_prism_plaza: "syn_viper", dt_nexus_stock_tower: "syn_viper", dt_central_reserve_vault: "syn_mirage",
      dt_aegis_corp_hq: "syn_ronin", hd_smuggler_pier_9: "syn_viper", hd_seafront_speedway: "syn_viper",
      hd_cold_storage_warehouse: "syn_iron", sf_crucible_steel_mill: "syn_iron", sf_ironclad_rail_yard: "syn_iron",
      sf_slag_refinery_towers: "syn_iron", so_lantern_night_market: "syn_ronin", so_crimson_fight_dojo: "syn_ronin",
      so_pagoda_data_shrine: "syn_ronin", oc_mirage_grand_casino: "syn_mirage", oc_eclipse_penthouse_pads: "syn_mirage",
      oc_velvet_dome_resort: "syn_mirage", oc_golden_boulevard_strip: "syn_mirage", ow_helios_research_domes: "syn_ronin",
      ow_mass_driver_tether: "syn_mirage", ow_valkyrie_drone_hangars: "syn_viper"
    };
    const sectors = SECTORS_CATALOG.map(function (spec, idx) {
      const ownerId = ownerSeeds[spec.sector_id] || null;
      return {
        sector_id: spec.sector_id,
        city_id: spec.city_id,
        name_en: spec.name_en,
        name_zh: spec.name_zh,
        owner_syndicate_id: ownerId,
        influence: ownerId ? (62 + ((idx * 7) % 35)) : 0,
        defense_level: spec.def,
        hourly_tribute: spec.tribute,
        shield_remaining_s: (idx % 9 === 0 && ownerId) ? 180 : 0
      };
    });
    return { syndicates: syndicates, sectors: sectors };
  }

  function buildDemoListings() {
    return [
      { listing_id: "AUC-1001", item_id: "neural_reflex_chip", qty: 1, seller: "Kuro_Netrunner", current_bid: 5800, buyout: 6900, expires_in_m: 42, status: "active" },
      { listing_id: "AUC-1002", item_id: "bp_hover_bike", qty: 1, seller: "Sakura_Drifter", current_bid: 14200, buyout: 16800, expires_in_m: 95, status: "active" },
      { listing_id: "AUC-1003", item_id: "longevity_serum_mk1", qty: 1, seller: "Vance_BioLab", current_bid: 7100, buyout: 8400, expires_in_m: 28, status: "active" },
      { listing_id: "AUC-1004", item_id: "shard_sakura", qty: 2, seller: "Pagoda_Ghost", current_bid: 2900, buyout: 3400, expires_in_m: 15, status: "active" },
      { listing_id: "AUC-1005", item_id: "quantum_core", qty: 1, seller: "Orbital_Scav", current_bid: 3600, buyout: 4300, expires_in_m: 64, status: "active" },
      { listing_id: "AUC-1006", item_id: "bp_armored_mech", qty: 1, seller: "Foundry_Forge", current_bid: 46000, buyout: 52500, expires_in_m: 185, status: "active" },
      { listing_id: "AUC-1007", item_id: "holo_decal_void_prism", qty: 1, seller: "Ancient_Zero", current_bid: 8100, buyout: 9500, expires_in_m: 52, status: "active" },
      { listing_id: "AUC-1008", item_id: "stealth_shroud", qty: 1, seller: "Ronin_SpecOps", current_bid: 9800, buyout: 11800, expires_in_m: 77, status: "active" },
      { listing_id: "AUC-1009", item_id: "bio_catalyst_vial", qty: 2, seller: "Downtown_Med", current_bid: 4100, buyout: 4800, expires_in_m: 31, status: "active" }
    ];
  }

  function buildDemoChronicle() {
    return [
      {
        article_id: "NC-Y2077-D142-0001", kind: "ai_record", world_year: 2077, world_day: 142, edition_id: "Y2077-D142",
        city_id: "neon_downtown", importance: 5,
        kicker_en: "APEX TELEMETRY", kicker_zh: "巔峰競速快報",
        headline_en: "0-Exploit APEX Flow-Chain x10 Shatters 6-City Skybridge Record",
        headline_zh: "零漏洞 APEX Flow-Chain 十連段刷新六城跨海高架極速紀錄",
        body_en: "Racing telemetry verified a clean x10 Flow-Chain sprint linking Neon Downtown to Orbital Wasteland in 2m 14.32s with zero wall-clipping exploits. Crowds lined Prism Hologram Plaza as street-prix payouts doubled.",
        body_zh: "官方遙測證實車手以零漏洞十連段 APEX Flow-Chain，僅花 2 分 14.32 秒貫穿霓虹市中心至軌道荒原，刷新六城跨區紀錄並點燃稜鏡廣場午夜飆車熱潮。",
        byline_en: "By Neon Chronicle Speed Desk", byline_zh: "霓虹紀事報・競速專版",
        tags: ["apex", "racing", "downtown"]
      },
      {
        article_id: "NC-Y2077-D142-0002", kind: "mayor_elected", world_year: 2077, world_day: 142, edition_id: "Y2077-D142",
        city_id: "oasis_casino", importance: 4,
        kicker_en: "CIVIC MANDATE", kicker_zh: "市政大選",
        headline_en: "Mayor Camille Laurent Extends Street-Race Amnesty Across Oasis Strip",
        headline_zh: "綠洲市長卡蜜兒宣布延長賭城大道午夜飆車特赦法案",
        body_en: "Following a decisive Cycle #4 victory, Oasis Casino enacted a 7% tax cap and +15% Racing Infrastructure boost, drawing street crews from Harbor Docks and Sakura Oldtown.",
        body_zh: "在第 4 輪大選勝出後，綠洲賭城正式實施 7% 稅率上限與 +15% 競速基建加成，吸引港灣與櫻花區車手湧入黃金大道。",
        byline_en: "By Civic Governance Desk", byline_zh: "霓虹紀事報・市政專版",
        tags: ["politics", "oasis", "amnesty"]
      },
      {
        article_id: "NC-Y2077-D142-0003", kind: "turf_captured", world_year: 2077, world_day: 142, edition_id: "Y2077-D142",
        city_id: "sakura_oldtown", importance: 4,
        kicker_en: "SYNDICATE WIRE", kicker_zh: "幫派戰報",
        headline_en: "[ZERO] Zero-Day Ronin Fortify Neon Pagoda Data-Shrine to Defense Lv.4",
        headline_zh: "[ZERO] 零日浪人鞏固櫻花五重塔數據神社至四級防禦",
        body_en: "After repelling a twilight raid, Zero-Day Ronin locked down darknet routing tributes in Sakura Oldtown, pushing their hourly syndicate payout above 4,850 NC.",
        body_zh: "在擊退黃昏突襲後，零日浪人進一步強化五重塔防禦等級，使組織在櫻花古城區的每小時領地進貢突破 4,850 NC。",
        byline_en: "By Underworld Watch", byline_zh: "霓虹紀事報・暗影專線",
        tags: ["syndicates", "sakura", "turf"]
      },
      {
        article_id: "NC-Y2077-D141-0004", kind: "age_milestone", world_year: 2077, world_day: 141, edition_id: "Y2077-D141",
        city_id: "orbital_wasteland", importance: 5,
        kicker_en: "DYNASTY REBIRTH", kicker_zh: "五百歲傳奇",
        headline_en: "Mythic Ancient Reaches Age 500 & Ascends to Generation 3 Dynasty",
        headline_zh: "傳說古神達成 500 歲里程碑並於軌道天塔完成第三代王朝轉生",
        body_en: "Equipped with a Tier-5 Mythic Chrono-Core, veteran citizen Astra_V5 completed Age 500 Dynasty Rebirth, bequeathing 70% heirloom capital and a monument beacon across all 6 cities.",
        body_zh: "裝備五階神話永生核心的資深公民 Astra_V5 圓滿達成 500 歲並開啟第三代王朝傳承，將 70% 家族資產與六城傳說紀念碑留予後代。",
        byline_en: "By Lifespan & Bio-Tech Desk", byline_zh: "霓虹紀事報・生命科技版",
        tags: ["age_500", "dynasty", "orbital"]
      },
      {
        article_id: "NC-Y2077-D141-0005", kind: "grand_heist", world_year: 2077, world_day: 141, edition_id: "Y2077-D141",
        city_id: "neon_downtown", importance: 4,
        kicker_en: "CRIME BULLETIN", kicker_zh: "重大劫案",
        headline_en: "Cyber-EMP Blackout Crew Breaches Central Reserve Vaults for 185,000 NC",
        headline_zh: "電磁脈衝潛行小隊突入市中心中央金庫奪走 185,000 NC",
        body_en: "Four masked hackers triggered a 14-second grid flicker in Neon Downtown before vanishing toward Harbor Docks on hover-bikes. NCPD tactical SWAT elevated alert levels.",
        body_zh: "四名駭客以賽博電磁脈衝干擾電網 14 秒後自中央金庫得手並騎乘懸浮機車遁入海港，NCPD 特警隨即提升巡邏警戒。",
        byline_en: "By Metro Security Desk", byline_zh: "霓虹紀事報・治安速報",
        tags: ["heist", "downtown", "emp"]
      },
      {
        article_id: "NC-Y2077-D141-0006", kind: "convoy_raided", world_year: 2077, world_day: 141, edition_id: "Y2077-D141",
        city_id: "harbor_docks", importance: 3,
        kicker_en: "HIGHWAY DISPATCH", kicker_zh: "商隊快訊",
        headline_en: "Harbor Smuggler Convoy Intercepted Near Pier 9; Quantum Parts Flood Market",
        headline_zh: "港灣走私商隊於九號碼頭遭攔截，大量量子零件湧入拍賣行",
        body_en: "Independent runners liberated six crates of Quantum Gyro Arrays and Harbor Data Shards, triggering an immediate crafting surge at the P2P Auction House.",
        body_zh: "獨立跑手於九號碼頭截獲六箱量子陀螺陣列與港灣數據碎片，帶動玩家拍賣行與藍圖工坊合成熱潮。",
        byline_en: "By Harbor Logistics Desk", byline_zh: "霓虹紀事報・海港物流版",
        tags: ["convoy", "harbor", "market"]
      },
      {
        article_id: "NC-Y2077-D140-0007", kind: "stock_crash", world_year: 2077, world_day: 140, edition_id: "Y2077-D140",
        city_id: "skybridge_foundry", importance: 4,
        kicker_en: "MARKET FLASH", kicker_zh: "股市震盪",
        headline_en: "FOUNDRY_IND Dips 9.4% After Slag Refinery Overclock Shutdown",
        headline_zh: "熔渣精煉塔超頻停機檢修，FOUNDRY_IND 股價單日回調 9.4%",
        body_en: "Short-term traders rotated into ORBITAL_AI and SAKURA_TECH while Skybridge Foundry engineers completed emergency arc-furnace cooling.",
        body_zh: "在鑄造工業區完成緊急電弧爐冷卻之際，短線資金迅速轉進 ORBITAL_AI 與 SAKURA_TECH 類股。",
        byline_en: "By Neon Exchange Desk", byline_zh: "霓虹紀事報・財經交易所",
        tags: ["stocks", "foundry", "economy"]
      },
      {
        article_id: "NC-Y2077-D140-0008", kind: "mega_property_bought", world_year: 2077, world_day: 140, edition_id: "Y2077-D140",
        city_id: "orbital_wasteland", importance: 3,
        kicker_en: "TYCOON LEDGER", kicker_zh: "地產大亨",
        headline_en: "Zenith Orbital Skyline Penthouse Sold for 42,000 NC in Record Closing",
        headline_zh: "天頂軌道空中別墅以 42,000 NC 成交創下六城地產新高",
        body_en: "The flagship Stratosphere estate now generates 960 NC/min baseline passive yield while anchoring inter-city syndicate diplomacy.",
        body_zh: "這座平流層旗艦空中別墅將帶來每分鐘 960 NC 基礎被動收益，並成為跨城商業聯盟會談地標。",
        byline_en: "By Real Estate Bureau", byline_zh: "霓虹紀事報・商業地產版",
        tags: ["tycoon", "orbital", "property"]
      }
    ];
  }

  function buildDemoEvents() {
    const now = Date.now();
    return [
      { id: "ev_1", kind: "world_event", city_id: "neon_downtown", ts: now - 45000, textEn: "Midnight Street Prix beacons ignited along Neon Downtown & Oasis Casino.", textZh: "午夜六城飆車大賽信標已於霓虹市中心與綠洲賭城點亮。" },
      { id: "ev_2", kind: "market", city_id: "sakura_oldtown", ts: now - 120000, textEn: "Escrow listing AUC-1002 (Hover-Bike Blueprint) opened at 16,800 NC buyout.", textZh: "託管拍賣 AUC-1002（懸浮機車藍圖）以 16,800 NC 一口價上架。" },
      { id: "ev_3", kind: "turf", city_id: "harbor_docks", ts: now - 230000, textEn: "[VIPR] Chrome Vipers reinforced Smuggler's Pier 9 defense grid.", textZh: "[VIPR] 鉻蛇幫強化九號走私暗碼頭防禦網格。" },
      { id: "ev_4", kind: "politics", city_id: "orbital_wasteland", ts: now - 360000, textEn: "Cycle #5 ballots open across all 6 Megalopolis districts (Age ≥ 21 to run).", textZh: "第 5 輪市長選舉投票於六大城市正式開放（年滿 21 歲可參選）。" },
      { id: "ev_5", kind: "npc_pulse", city_id: "skybridge_foundry", ts: now - 510000, textEn: "Viktor \"Anvil\" Koval opened the Crucible Arc-Furnace shift for alloy forging.", textZh: "高爐總工維克多啟動電弧煉鋼廠輪班，開放奈米鈦裝甲板鍛造。" }
    ];
  }

  const demoSyn = buildDemoSyndicates();

  const STATE = {
    lang: "en",
    apiBase: "",
    connectionMode: "connecting", // sse | polling | offline
    activeTab: "politics",
    sse: null,
    pollTimer: null,
    clockTimer: null,
    pulsePaused: false,

    // Live 12x world clock
    worldEpochUnix: Math.floor(Date.now() / 1000) - 86400 * 11.8, // puts demo clock around Year 2077 Day 142
    timeScale: WORLD_TIME_SCALE,
    serverClock: null,
    activeEventId: "midnight_street_prix",
    onlineCitizens: 18,
    totalAccounts: 246,
    cityWeather: {
      neon_downtown: "neon_clear",
      harbor_docks: "cyber_rain",
      skybridge_foundry: "acid_drizzle",
      sakura_oldtown: "neon_fog",
      oasis_casino: "solar_haze",
      orbital_wasteland: "data_storm"
    },

    // Citizen Passport & Auth
    authToken: null,
    citizen: {
      authenticated: false,
      user_id: "guest_demo",
      username: "Guest Citizen",
      city_id: "neon_downtown",
      age: 24,
      generation: 1,
      longevity_tier: 0,
      cash: 12500,
      hero_id: "street_runner",
      syndicate_id: null,
      inventory: {
        shard_downtown: 2,
        shard_harbor: 1,
        shard_foundry: 2,
        shard_sakura: 2,
        shard_oasis: 1,
        shard_orbital: 1,
        neural_fiber_bundle: 3,
        quantum_capacitor: 2,
        cyber_alloy_plate: 3,
        bio_catalyst_vial: 2,
        quantum_gyro_array: 1,
        quantum_core: 1
      }
    },

    // 5 Society Tabs Datasets
    politicsCities: buildDemoPolitics(),
    syndicates: demoSyn.syndicates,
    sectors: demoSyn.sectors,
    turfCityFilter: "all",

    listings: buildDemoListings(),
    recipes: DEFAULT_RECIPES.slice(),
    marketFilters: { search: "", category: "all", rarity: "all", sort: "buyout_asc" },

    chronicleArticles: buildDemoChronicle(),
    chronicleFilters: { search: "", edition: "all", kind: "all" },

    worldEvents: buildDemoEvents(),
    npcs: DEFAULT_NPCS.slice(),
    npcCityFilter: "all"
  };

  // ==========================================================================
  // 5. LOCALIZATION & FORMATTING HELPERS
  // ==========================================================================
  function t(key) {
    const dict = I18N[STATE.lang] || I18N.en;
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    return I18N.en[key] || key;
  }

  function pick(enVal, zhVal) {
    return STATE.lang === "zh" ? (zhVal || enVal || "") : (enVal || zhVal || "");
  }

  function cityName(cityId) {
    const c = CITY_BY_ID[normalizeCityId(cityId)];
    if (!c) return String(cityId || "");
    return pick(c.nameEn, c.nameZh);
  }

  function formatNC(amount) {
    const n = Number(amount);
    if (!Number.isFinite(n)) return "0 NC";
    return Math.round(n).toLocaleString("en-US") + " NC";
  }

  function computeAgeEra(age) {
    const a = Math.max(MIN_AGE, Math.min(MAX_AGE, Number(age) || 18));
    for (let i = 0; i < LIFE_ERAS.length; i++) {
      if (a >= LIFE_ERAS[i].minAge && a <= LIFE_ERAS[i].maxAge) {
        return LIFE_ERAS[i];
      }
    }
    return LIFE_ERAS[LIFE_ERAS.length - 1];
  }

  function getLongevityTier(tierIdx) {
    const idx = Math.max(0, Math.min(LONGEVITY_TIERS.length - 1, Number(tierIdx) || 0));
    return LONGEVITY_TIERS[idx];
  }

  function mapPhaseKey(rawPhase, hourFloat) {
    const p = String(rawPhase || "").toLowerCase();
    if (p === "dawn") return "dawn";
    if (p === "morning" || p === "afternoon" || p === "day") return "day";
    if (p === "dusk" || p === "sunset") return "dusk";
    if (p === "midnight" || p === "neon_night" || p === "night") return "midnight";
    const h = ((Number(hourFloat) || 0) % 24 + 24) % 24;
    if (h >= 5 && h < 8) return "dawn";
    if (h >= 8 && h < 17.5) return "day";
    if (h >= 17.5 && h < 20.5) return "dusk";
    return "midnight";
  }

  function computeClockNow() {
    if (STATE.serverClock && STATE.serverClock.syncedAtMs) {
      const elapsedRealS = Math.max(0, (Date.now() - STATE.serverClock.syncedAtMs) / 1000);
      const scale = Number(STATE.serverClock.time_scale) || STATE.timeScale;
      const totalGameDays = (Number(STATE.serverClock.world_total_days) || 0) + (elapsedRealS * scale) / 86400;
      const worldYear = WORLD_START_YEAR + Math.floor(totalGameDays / DAYS_PER_YEAR);
      const dayOfYear = (Math.floor(totalGameDays) % DAYS_PER_YEAR) + 1;
      const totalGameHours = totalGameDays * 24;
      const hourFloat = ((totalGameHours % 24) + 24) % 24;
      const hourInt = Math.floor(hourFloat);
      const minute = Math.floor((hourFloat - hourInt) * 60);
      const seasonIdx = Math.floor(((dayOfYear - 1) / DAYS_PER_YEAR) * 4) % 4;
      const seasonObj = SEASONS[seasonIdx];
      return {
        year: STATE.serverClock.world_year && elapsedRealS < 30 ? Number(STATE.serverClock.world_year) : worldYear,
        day: dayOfYear,
        seasonId: STATE.serverClock.season || seasonObj.id,
        hourFloat: hourFloat,
        hourInt: hourInt,
        minute: minute,
        hhmm: String(hourInt).padStart(2, "0") + ":" + String(minute).padStart(2, "0"),
        phaseKey: mapPhaseKey(null, hourFloat)
      };
    }

    const nowUnix = Date.now() / 1000;
    const elapsedRealS = Math.max(0, nowUnix - STATE.worldEpochUnix);
    const totalGameS = elapsedRealS * STATE.timeScale;
    const totalGameDays = totalGameS / 86400;
    const worldYear = WORLD_START_YEAR + Math.floor(totalGameDays / DAYS_PER_YEAR);
    const dayOfYear = (Math.floor(totalGameDays) % DAYS_PER_YEAR) + 1;
    const hourFloat = ((totalGameS / 3600) % 24 + 24) % 24;
    const hourInt = Math.floor(hourFloat);
    const minute = Math.floor((hourFloat - hourInt) * 60);
    const seasonIdx = Math.floor(((dayOfYear - 1) / DAYS_PER_YEAR) * 4) % 4;
    return {
      year: worldYear,
      day: dayOfYear,
      seasonId: SEASONS[seasonIdx].id,
      hourFloat: hourFloat,
      hourInt: hourInt,
      minute: minute,
      hhmm: String(hourInt).padStart(2, "0") + ":" + String(minute).padStart(2, "0"),
      phaseKey: mapPhaseKey(null, hourFloat)
    };
  }

  function showToast(message, variant) {
    const stack = g("toast-stack");
    if (!stack) return;
    const cls = "toast-item" + (variant ? " toast-" + variant : "");
    const item = el("div", { className: cls, text: message });
    stack.appendChild(item);
    window.setTimeout(function () {
      if (item.parentNode) item.parentNode.removeChild(item);
    }, 3800);
  }

  function pushLocalEvent(kind, cityId, textEn, textZh) {
    const ev = {
      id: "ev_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      kind: kind || "world_event",
      city_id: normalizeCityId(cityId),
      ts: Date.now(),
      textEn: textEn,
      textZh: textZh || textEn
    };
    STATE.worldEvents.unshift(ev);
    if (STATE.worldEvents.length > 60) {
      STATE.worldEvents.length = 60;
    }
    if (!STATE.pulsePaused) {
      renderPulseEvents();
    }
  }

  // ==========================================================================
  // 6. NETWORK CLIENT, SSE STREAM & GRACEFUL POLLING FALLBACK
  // ==========================================================================
  function detectApiBase() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const custom = params.get("api");
      if (custom && /^https?:\/\//i.test(custom.trim())) {
        return custom.trim().replace(/\/+$/, "");
      }
    } catch (_err) {
      // Ignore malformed query string
    }
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      return "";
    }
    return null; // file:// -> direct offline demo preview
  }

  async function apiRequest(path, options) {
    if (STATE.apiBase === null) {
      return { ok: false, offline: true, status: 0, data: null };
    }
    const opts = options || {};
    const headers = { Accept: "application/json" };
    if (opts.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    if (STATE.authToken) {
      headers.Authorization = "Bearer " + STATE.authToken;
    }

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? window.setTimeout(function () { controller.abort(); }, 4500) : null;

    try {
      const resp = await fetch(STATE.apiBase + path, {
        method: opts.method || "GET",
        headers: headers,
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
        signal: controller ? controller.signal : undefined
      });
      if (timeoutId) window.clearTimeout(timeoutId);
      let data = null;
      try {
        data = await resp.json();
      } catch (_jsonErr) {
        data = null;
      }
      return { ok: resp.ok && (!data || data.ok !== false), offline: false, status: resp.status, data: data };
    } catch (_netErr) {
      if (timeoutId) window.clearTimeout(timeoutId);
      return { ok: false, offline: true, status: 0, data: null };
    }
  }

  function updateConnectionStatus(mode) {
    STATE.connectionMode = mode;
    const pill = g("stream-status-pill");
    const txt = g("stream-status-text");
    const offlineBanner = g("offline-banner");
    if (!pill || !txt) return;

    pill.classList.remove("is-live", "is-polling", "is-offline");
    if (mode === "sse") {
      pill.classList.add("is-live");
      txt.textContent = t("statusSseLive");
      if (offlineBanner) offlineBanner.hidden = true;
    } else if (mode === "polling") {
      pill.classList.add("is-polling");
      txt.textContent = t("statusPolling");
      if (offlineBanner) offlineBanner.hidden = true;
    } else {
      pill.classList.add("is-offline");
      txt.textContent = t("statusOffline");
      if (offlineBanner) offlineBanner.hidden = false;
    }
  }

  function ingestClockPayload(payload) {
    if (!payload || typeof payload !== "object") return;
    const clk = (payload.clock && typeof payload.clock === "object")
      ? payload.clock
      : ((payload.world_clock && typeof payload.world_clock === "object") ? payload.world_clock : payload);

    if (clk.world_epoch_unix || clk.world_epoch_utc) {
      STATE.worldEpochUnix = Number(clk.world_epoch_unix || clk.world_epoch_utc) || STATE.worldEpochUnix;
    }
    if (clk.time_scale) {
      STATE.timeScale = Number(clk.time_scale) || WORLD_TIME_SCALE;
    }
    if (
      clk.world_total_days !== undefined ||
      clk.total_game_days !== undefined ||
      clk.world_day !== undefined
    ) {
      const hourVal = clk.hour_of_day !== undefined
        ? Number(clk.hour_of_day)
        : (clk.hour !== undefined ? Number(clk.hour) : (Number(clk.hour_24) || 0));
      const rawTotalDays = clk.world_total_days !== undefined
        ? Number(clk.world_total_days)
        : (clk.total_game_days !== undefined
          ? Number(clk.total_game_days)
          : (Math.max(0, (Number(clk.world_day) || 1) - 1) + hourVal / 24));
      STATE.serverClock = {
        world_year: clk.in_game_year || clk.world_year || WORLD_START_YEAR,
        world_total_days: rawTotalDays,
        season: clk.season || payload.season || null,
        time_scale: Number(clk.time_scale) || STATE.timeScale,
        syncedAtMs: Date.now()
      };
    }

    if (Array.isArray(payload.active_events) && payload.active_events.length > 0) {
      const topEv = payload.active_events[0];
      if (topEv && (topEv.event_id || topEv.id)) {
        STATE.activeEventId = String(topEv.event_id || topEv.id);
      }
    } else if (payload.active_event && typeof payload.active_event === "string") {
      STATE.activeEventId = payload.active_event;
    } else if (payload.active_event && typeof payload.active_event === "object" && (payload.active_event.event_id || payload.active_event.id)) {
      STATE.activeEventId = String(payload.active_event.event_id || payload.active_event.id);
    }

    if (typeof payload.online_players === "number") {
      STATE.onlineCitizens = payload.online_players;
    } else if (typeof payload.online_citizens === "number") {
      STATE.onlineCitizens = payload.online_citizens;
    }
    if (typeof payload.total_accounts === "number") {
      STATE.totalAccounts = payload.total_accounts;
    }

    const weatherMap = (payload.city_weather && typeof payload.city_weather === "object")
      ? payload.city_weather
      : ((payload.weather && typeof payload.weather === "object") ? payload.weather : null);
    if (weatherMap) {
      const keys = Object.keys(weatherMap);
      for (let i = 0; i < keys.length; i++) {
        const cid = normalizeCityId(keys[i]);
        const val = weatherMap[keys[i]];
        if (typeof val === "string") {
          STATE.cityWeather[cid] = val;
        } else if (val && typeof val === "object") {
          STATE.cityWeather[cid] = String(val.current || val.weather_id || val.weather || "clear");
        }
      }
    } else if (typeof payload.weather === "string" && WEATHER_CATALOG[payload.weather]) {
      STATE.cityWeather.neon_downtown = payload.weather;
    }

    if (Array.isArray(payload.npcs) && payload.npcs.length > 0) {
      ingestNpcList(payload.npcs);
    } else if (Array.isArray(payload.npc_schedules) && payload.npc_schedules.length > 0) {
      ingestNpcList(payload.npc_schedules);
    }
  }

  function ingestNpcList(rawList) {
    const mapped = [];
    for (let i = 0; i < rawList.length; i++) {
      const n = rawList[i];
      if (!n || typeof n !== "object") continue;
      const fallback = DEFAULT_NPCS[i % DEFAULT_NPCS.length];
      const nameEn = String(n.name_en || n.name || n.display_name || fallback.name);
      const nameZh = String(n.name_zh || nameEn);
      const parts = nameEn.replace(/"[^"]*"/g, "").trim().split(/\s+/);
      const initials = (parts[0] ? parts[0][0] : "N") + (parts[1] ? parts[1][0] : "C");
      const stKey = String(n.schedule_state || "").toLowerCase();
      const stLbl = NPC_STATE_LABELS[stKey] || null;
      mapped.push({
        npc_id: String(n.npc_id || n.id || ("npc_" + (i + 1))),
        name: nameEn,
        nameEn: nameEn,
        nameZh: nameZh,
        initials: initials.toUpperCase(),
        age: Number(n.age) || fallback.age,
        city_id: normalizeCityId(n.city_id || n.home_city_id || n.city || fallback.city_id),
        roleEn: String(n.job_en || n.role_en || n.role || fallback.roleEn),
        roleZh: String(n.job_zh || n.role_zh || n.role || fallback.roleZh),
        currentActivityEn: n.current_activity_en || n.activity || (stLbl ? stLbl.en : null),
        currentActivityZh: n.current_activity_zh || n.activity || (stLbl ? stLbl.zh : null),
        schedule: Array.isArray(n.schedule) && n.schedule.length ? n.schedule : fallback.schedule
      });
    }
    if (mapped.length > 0) {
      STATE.npcs = mapped;
    }
  }

  function ingestPoliticsPayload(data) {
    if (!data || typeof data !== "object") return;
    const rawCities = data.cities || data.elections || data.states;
    const list = Array.isArray(rawCities)
      ? rawCities
      : (rawCities && typeof rawCities === "object" ? Object.values(rawCities) : null);
    if (!list || !list.length) return;

    const normalized = [];
    for (let i = 0; i < list.length; i++) {
      const row = list[i];
      if (!row || typeof row !== "object") continue;
      const cid = normalizeCityId(row.city_id || row.id);
      const laws = row.laws && typeof row.laws === "object" ? row.laws : {};
      const elec = row.election && typeof row.election === "object" ? row.election : {};
      const rawCands = elec.candidates || row.candidates || [];
      const candArray = Array.isArray(rawCands) ? rawCands : Object.values(rawCands);
      const tally = elec.vote_tally || row.vote_tally || {};
      const votesMap = elec.votes || {};
      const cands = candArray.map(function (c) {
        const candId = String(c.citizen_id || c.id || c.name || "cand");
        let vCount = Number(c.votes);
        if (!Number.isFinite(vCount)) {
          vCount = Number(tally[candId]) || 0;
        }
        return {
          citizen_id: candId,
          name: String(c.name || candId),
          age: Number(c.age) || 25,
          slogan: String(c.slogan || ""),
          platform: String(c.platform || laws.infra_bonus || "business"),
          votes: vCount
        };
      });
      const mayorObj = (row.mayor && typeof row.mayor === "object") ? row.mayor : null;
      const mayorId = mayorObj ? (mayorObj.mayor_id || mayorObj.citizen_id || null) : (row.mayor_id || null);
      const mayorName = mayorObj
        ? (mayorObj.mayor_name || mayorObj.name || mayorId)
        : (typeof row.mayor_name === "string" ? row.mayor_name : (typeof row.mayor === "string" ? row.mayor : null));
      const termNum = mayorObj
        ? (Number(mayorObj.term_number) || Number(row.term_number) || 1)
        : (Number(row.term_number) || 1);
      normalized.push({
        city_id: cid,
        mayor_id: mayorId,
        mayor_name: mayorName,
        term_number: termNum,
        treasury: Number(row.treasury) || 0,
        laws: {
          tax_rate: Number(laws.tax_rate !== undefined ? laws.tax_rate : 0.1),
          police_budget_mult: Number(laws.police_budget_mult !== undefined ? laws.police_budget_mult : 1.0),
          street_race_amnesty: Boolean(laws.street_race_amnesty),
          infra_bonus: String(laws.infra_bonus || "business")
        },
        election: {
          cycle_number: Number(elec.cycle_number) || 1,
          candidates: cands,
          my_vote: votesMap[STATE.citizen.username] || votesMap[STATE.citizen.user_id] || null
        }
      });
    }
    if (normalized.length > 0) {
      STATE.politicsCities = normalized;
    }
  }

  function ingestSyndicatesPayload(data) {
    if (!data || typeof data !== "object") return;
    const rawSyns = data.syndicates;
    if (rawSyns) {
      const synArr = Array.isArray(rawSyns) ? rawSyns : Object.values(rawSyns);
      if (synArr.length > 0) {
        STATE.syndicates = synArr.map(function (s) {
          return {
            syndicate_id: String(s.syndicate_id || s.id || s.tag),
            tag: String(s.tag || "SYN").toUpperCase(),
            name: String(s.name || "Syndicate"),
            color: String(s.emblem_color || s.color || s.accent_hex || "#5eead4"),
            boss: String(s.boss || s.boss_id || "Leader"),
            members: typeof s.member_count === "number" ? s.member_count : (Array.isArray(s.members) ? s.members.length : (s.members && typeof s.members === "object" ? Object.keys(s.members).length : (Number(s.members) || 1))),
            max_members: Number(s.max_members) || 20,
            treasury: Number(s.treasury_balance !== undefined ? s.treasury_balance : s.treasury) || 0,
            motto: String(s.motto || "")
          };
        });
      }
    }
    const rawSectors = data.sectors || data.turf;
    if (rawSectors) {
      const secArr = Array.isArray(rawSectors) ? rawSectors : Object.values(rawSectors);
      if (secArr.length > 0) {
        const byId = {};
        for (let i = 0; i < secArr.length; i++) {
          const r = secArr[i];
          if (r && r.sector_id) byId[r.sector_id] = r;
        }
        STATE.sectors = SECTORS_CATALOG.map(function (spec) {
          const live = byId[spec.sector_id];
          if (!live) {
            return {
              sector_id: spec.sector_id, city_id: spec.city_id,
              name_en: spec.name_en, name_zh: spec.name_zh,
              owner_syndicate_id: null, influence: 0, defense_level: spec.def,
              hourly_tribute: spec.tribute, shield_remaining_s: 0
            };
          }
          return {
            sector_id: spec.sector_id,
            city_id: normalizeCityId(live.city_id || spec.city_id),
            name_en: live.name_en || spec.name_en,
            name_zh: live.name_zh || spec.name_zh,
            owner_syndicate_id: live.owner_syndicate_id || live.owner_id || null,
            influence: Number(live.influence) || 0,
            defense_level: Number(live.defense_level) || spec.def,
            hourly_tribute: Number(live.effective_hourly_tribute || live.hourly_tribute || live.base_hourly_tribute) || spec.tribute,
            shield_remaining_s: Number(live.shield_remaining_s || live.cooldown_remaining_s || 0) || (live.cooldown_until && Number(live.cooldown_until) > (Date.now() / 1000) ? Math.ceil(Number(live.cooldown_until) - Date.now() / 1000) : 0)
          };
        });
      }
    }
  }

  function ingestMarketPayload(listingsData, recipesData) {
    if (listingsData && typeof listingsData === "object") {
      const raw = listingsData.listings || listingsData.items;
      if (Array.isArray(raw)) {
        STATE.listings = raw.map(function (l) {
          return {
            listing_id: String(l.listing_id || l.id),
            item_id: String(l.item_id),
            qty: Number(l.qty || l.quantity) || 1,
            seller: String(l.seller || l.seller_id || "Citizen"),
            current_bid: Number(l.current_bid !== undefined ? l.current_bid : (l.start_bid || 0)),
            buyout: Number(l.buyout || l.buyout_price || 0),
            expires_in_m: Number(l.expires_in_m) || 60,
            status: String(l.status || "active")
          };
        });
      }
    }
    if (recipesData && typeof recipesData === "object") {
      const rawR = recipesData.recipes;
      if (Array.isArray(rawR) && rawR.length > 0) {
        STATE.recipes = rawR;
      }
    }
  }

  function ingestChroniclePayload(latestData, archiveData) {
    const collected = [];
    const seen = {};
    function addArticle(art) {
      if (!art || typeof art !== "object") return;
      const aid = String(art.article_id || art.id || ("art_" + collected.length));
      if (seen[aid]) return;
      seen[aid] = true;
      collected.push({
        article_id: aid,
        kind: String(art.kind || "mayor_elected"),
        world_year: Number(art.world_year) || WORLD_START_YEAR,
        world_day: Number(art.world_day) || 1,
        edition_id: String(art.edition_id || ("Y" + (art.world_year || WORLD_START_YEAR) + "-D" + String(art.world_day || 1).padStart(3, "0"))),
        city_id: normalizeCityId(art.city_id),
        importance: Number(art.importance) || 3,
        kicker_en: String(art.kicker_en || art.kicker || "BULLETIN"),
        kicker_zh: String(art.kicker_zh || art.kicker || "快訊"),
        headline_en: String(art.headline_en || art.headline || "Neon City Update"),
        headline_zh: String(art.headline_zh || art.headline || "霓虹都市快報"),
        body_en: String(art.body_en || art.body || ""),
        body_zh: String(art.body_zh || art.body || ""),
        byline_en: String(art.byline_en || art.byline || "The Neon Chronicle Desk"),
        byline_zh: String(art.byline_zh || art.byline || "霓虹紀事報編輯部"),
        tags: Array.isArray(art.tags) ? art.tags : []
      });
    }
    if (latestData && typeof latestData === "object") {
      if (latestData.lead_story) addArticle(latestData.lead_story);
      if (Array.isArray(latestData.articles)) latestData.articles.forEach(addArticle);
      if (latestData.edition && Array.isArray(latestData.edition.articles)) latestData.edition.articles.forEach(addArticle);
    }
    if (archiveData && typeof archiveData === "object") {
      if (Array.isArray(archiveData.articles)) archiveData.articles.forEach(addArticle);
      if (Array.isArray(archiveData.editions)) {
        archiveData.editions.forEach(function (ed) {
          if (ed && Array.isArray(ed.articles)) ed.articles.forEach(addArticle);
        });
      }
    }
    if (collected.length > 0) {
      STATE.chronicleArticles = collected;
    }
  }

  function formatSocietyEventCopy(evType, data) {
    const d = (data && typeof data === "object") ? data : {};
    const cid = normalizeCityId(d.city_id || d.city || "neon_downtown");
    if (evType === "mayor_elected") {
      const winner = String(d.winner_name || d.winner_id || "Citizen");
      return {
        city_id: cid,
        en: winner + " elected Mayor of " + cityName(cid) + " (" + (d.winner_votes || 0) + " votes).",
        zh: winner + " 當選 " + cityName(cid) + " 市長（" + (d.winner_votes || 0) + " 票）。"
      };
    }
    if (evType === "candidate_registered") {
      const cname = String(d.name || d.citizen_id || "Citizen");
      return {
        city_id: cid,
        en: cname + " registered for Mayor in " + cityName(cid) + " (Age " + (d.age || 21) + ").",
        zh: cname + " 登記參選 " + cityName(cid) + " 市長（" + (d.age || 21) + " 歲）。"
      };
    }
    if (evType === "vote_cast") {
      return {
        city_id: cid,
        en: "Civic ballot cast in " + cityName(cid) + " (total votes: " + (d.total_votes || 1) + ").",
        zh: cityName(cid) + " 收到一張新選票（累計 " + (d.total_votes || 1) + " 票）。"
      };
    }
    if (evType === "sector_captured") {
      const tag = String(d.syndicate_tag || "SYN");
      const secName = String(d.sector_name || d.sector_id || "Sector");
      return {
        city_id: cid,
        en: "[" + tag + "] captured " + secName + " in " + cityName(cid) + "!",
        zh: "[" + tag + "] 攻下 " + cityName(cid) + " 板塊：" + secName + "！"
      };
    }
    if (evType === "market_sale") {
      const item = String(d.item_name || d.item_id || "Item");
      return {
        city_id: cid,
        en: "Auction sold: " + (d.qty || 1) + "× " + item + " for " + formatNC(d.gross_price || 0) + ".",
        zh: "拍賣成交：" + (d.qty || 1) + "× " + item + "（" + formatNC(d.gross_price || 0) + "）。"
      };
    }
    if (evType === "item_crafted") {
      const outId = String(d.output_item_id || d.recipe_id || "Gear");
      return {
        city_id: cid,
        en: String(d.player_id || "Citizen") + " crafted " + outId + " at the Cyber Workbench.",
        zh: String(d.player_id || "公民") + " 於工坊成功合成 " + outId + "。"
      };
    }
    return {
      city_id: cid,
      en: String(d.text_en || d.message_en || d.message || d.summary || ("Living world update: " + evType)),
      zh: String(d.text_zh || d.message_zh || d.message || d.summary || ("永續世界更新：" + evType))
    };
  }

  function ingestEventsPayload(data) {
    if (!data || typeof data !== "object") return;
    const raw = data.events || data.recent_events || data.feed;
    if (!Array.isArray(raw) || raw.length === 0) return;
    STATE.worldEvents = raw.slice(0, 60).map(function (ev, idx) {
      const evType = String(ev.event_type || ev.event || ev.kind || ev.type || "world_event");
      const payload = (ev.payload && typeof ev.payload === "object")
        ? ev.payload
        : ((ev.data && typeof ev.data === "object") ? ev.data : ev);
      const copy = formatSocietyEventCopy(evType, payload);
      return {
        id: String(ev.id || ev.event_id || ("srv_ev_" + idx)),
        kind: evType,
        city_id: copy.city_id,
        ts: ev.ts ? Number(ev.ts) : (ev.timestamp ? Number(ev.timestamp) * 1000 : Date.now()),
        textEn: copy.en,
        textZh: copy.zh
      };
    });
  }

  async function refreshAllLiveData() {
    if (STATE.apiBase === null) {
      updateConnectionStatus("offline");
      renderAll();
      return false;
    }

    const [simRes, stateRes, overviewRes, eventsRes] = await Promise.all([
      apiRequest(API.WORLD_SIM),
      apiRequest(API.WORLD_STATE),
      apiRequest(API.SOCIETY_OVERVIEW),
      apiRequest(API.WORLD_EVENTS)
    ]);

    let anyLive = false;
    if (simRes.ok && simRes.data) {
      anyLive = true;
      ingestClockPayload(simRes.data);
    }
    if (stateRes.ok && stateRes.data) {
      anyLive = true;
      ingestClockPayload(stateRes.data);
    } else {
      // Seamless fallback to server/world_server_v5.py /api/world/status
      const statusRes = await apiRequest(API.WORLD_STATUS);
      if (statusRes.ok && statusRes.data) {
        anyLive = true;
        ingestClockPayload(statusRes.data);
      }
    }
    if (overviewRes.ok && overviewRes.data) {
      anyLive = true;
      ingestClockPayload(overviewRes.data);
      if (overviewRes.data.politics) ingestPoliticsPayload(overviewRes.data.politics);
      if (overviewRes.data.syndicates) ingestSyndicatesPayload(overviewRes.data.syndicates);
      if (overviewRes.data.market) ingestMarketPayload(overviewRes.data.market, overviewRes.data.market);
      if (overviewRes.data.chronicle) ingestChroniclePayload(overviewRes.data.chronicle, overviewRes.data.chronicle);
      if (overviewRes.data.recent_events) ingestEventsPayload(overviewRes.data);
    }
    if (eventsRes.ok && eventsRes.data) {
      anyLive = true;
      ingestEventsPayload(eventsRes.data);
    }

    if (anyLive) {
      const [polRes, synListRes, synSecRes, mktListRes, mktCatRes, chrLatRes, chrArcRes] = await Promise.all([
        apiRequest(API.POLITICS_CITIES),
        apiRequest(API.SYNDICATES_LIST),
        apiRequest(API.SYNDICATES_SECTORS),
        apiRequest(API.MARKET_LISTINGS),
        apiRequest(API.MARKET_CATALOG),
        apiRequest(API.CHRONICLE_LATEST + "?lang=both"),
        apiRequest(API.CHRONICLE_ARCHIVE + "?lang=both")
      ]);
      if (polRes.ok && polRes.data) ingestPoliticsPayload(polRes.data);
      if (synListRes.ok && synListRes.data) ingestSyndicatesPayload(synListRes.data);
      if (synSecRes.ok && synSecRes.data) ingestSyndicatesPayload(synSecRes.data);
      if ((mktListRes.ok && mktListRes.data) || (mktCatRes.ok && mktCatRes.data)) {
        ingestMarketPayload(mktListRes.data, mktCatRes.data);
      }
      if ((chrLatRes.ok && chrLatRes.data) || (chrArcRes.ok && chrArcRes.data)) {
        ingestChroniclePayload(chrLatRes.data, chrArcRes.data);
      }
      if (STATE.authToken) {
        await refreshCitizenMe();
      }
      if (STATE.connectionMode !== "sse") {
        updateConnectionStatus("polling");
      }
    } else {
      updateConnectionStatus("offline");
    }

    renderAll();
    return anyLive;
  }

  function handleSsePayload(eventType, rawData) {
    let parsed = null;
    try {
      parsed = JSON.parse(rawData);
    } catch (_err) {
      parsed = { message: String(rawData || "") };
    }
    if (!parsed || typeof parsed !== "object") return;

    if (eventType === "world_tick" || parsed.clock || parsed.world_year || parsed.in_game_year) {
      ingestClockPayload(parsed);
      renderClockHero();
      renderWeatherStrip();
      renderNpcsGrid();
    }
    if (eventType !== "world_tick") {
      if (!STATE.pulsePaused) {
        const copy = formatSocietyEventCopy(eventType, parsed);
        pushLocalEvent(eventType, copy.city_id, copy.en, copy.zh);
      }
    }
  }

  function connectEventStream(streamPath) {
    if (STATE.sse) {
      try { STATE.sse.close(); } catch (_err) { /* ignore */ }
      STATE.sse = null;
    }
    if (STATE.apiBase === null || typeof window.EventSource !== "function") {
      startPollingFallback();
      return;
    }

    const targetPath = streamPath || API.WORLD_STREAM;
    let openedOnce = false;
    try {
      const es = new EventSource(STATE.apiBase + targetPath);
      STATE.sse = es;

      es.onopen = function () {
        openedOnce = true;
        updateConnectionStatus("sse");
        stopPollingFallback();
      };
      es.onmessage = function (ev) {
        handleSsePayload("message", ev.data);
      };
      const streamTypes = [
        "world_tick", "world_event", "politics", "syndicate", "market", "chronicle", "npc_pulse",
        "mayor_elected", "candidate_registered", "vote_cast", "policy_updated",
        "syndicate_created", "syndicate_member_joined", "sector_captured", "sector_contested",
        "market_listed", "market_bid", "market_sale", "item_crafted", "chronicle_published"
      ];
      for (let i = 0; i < streamTypes.length; i++) {
        const evType = streamTypes[i];
        es.addEventListener(evType, function (ev) {
          handleSsePayload(evType, ev.data);
        });
      }
      es.onerror = function () {
        try { es.close(); } catch (_err) { /* ignore */ }
        STATE.sse = null;
        if (!openedOnce && targetPath === API.WORLD_STREAM) {
          connectEventStream(API.WORLD_EVENTS_STREAM);
          return;
        }
        if (STATE.connectionMode === "sse") {
          updateConnectionStatus("polling");
        }
        startPollingFallback();
      };
    } catch (_err) {
      startPollingFallback();
    }
  }

  function startPollingFallback() {
    if (STATE.pollTimer) return;
    STATE.pollTimer = window.setInterval(function () {
      if (STATE.apiBase !== null) {
        refreshAllLiveData();
      }
    }, POLL_INTERVAL_MS);
  }

  function stopPollingFallback() {
    if (STATE.pollTimer) {
      window.clearInterval(STATE.pollTimer);
      STATE.pollTimer = null;
    }
  }

  // ==========================================================================
  // 7. CITIZEN PASSPORT, AUTH MODAL & CYBER-LONGEVITY CLINIC
  // ==========================================================================
  function saveSession() {
    try {
      const payload = {
        authToken: STATE.authToken,
        citizen: STATE.citizen
      };
      window.localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(payload));
      window.localStorage.setItem(STORAGE_KEYS.GAME_HANDOFF, JSON.stringify({
        token: STATE.authToken,
        username: STATE.citizen.username,
        city_id: cityShortId(STATE.citizen.city_id),
        age: STATE.citizen.age,
        cash: STATE.citizen.cash,
        generation: STATE.citizen.generation,
        ts: Date.now()
      }));
    } catch (_err) {
      // Storage blocked in private/sandbox mode
    }
  }

  function restoreSession() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.SESSION);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.citizen && typeof parsed.citizen === "object") {
        STATE.authToken = parsed.authToken || null;
        STATE.citizen = Object.assign({}, STATE.citizen, parsed.citizen);
      }
    } catch (_err) {
      // Ignore corrupted local storage
    }
  }

  async function refreshCitizenMe() {
    if (!STATE.authToken) return;
    const res = await apiRequest(API.PLAYER_ME);
    if (res.ok && res.data) {
      const p = res.data.player || res.data.user || res.data;
      STATE.citizen.authenticated = true;
      if (p.user_id !== undefined) STATE.citizen.user_id = p.user_id;
      if (p.username) STATE.citizen.username = String(p.username);
      if (p.city_id) STATE.citizen.city_id = normalizeCityId(p.city_id);
      if (typeof p.age === "number") STATE.citizen.age = p.age;
      if (typeof p.generation === "number") STATE.citizen.generation = p.generation;
      if (typeof p.longevity_tier === "number") STATE.citizen.longevity_tier = p.longevity_tier;
      if (typeof p.cash === "number") STATE.citizen.cash = p.cash;
      if (p.hero_id) STATE.citizen.hero_id = String(p.hero_id);
      saveSession();
    }
  }

  function openAuthModal(tabMode) {
    const modal = g("auth-modal");
    const fb = g("auth-modal-feedback");
    if (fb) fb.hidden = true;
    setAuthModalTab(tabMode === "login" ? "login" : "register");
    if (modal) modal.hidden = false;
  }

  function closeAuthModal() {
    const modal = g("auth-modal");
    if (modal) modal.hidden = true;
  }

  function setAuthModalTab(tab) {
    const regTab = g("auth-tab-register");
    const logTab = g("auth-tab-login");
    const regForm = g("register-form");
    const logForm = g("login-form");
    const isReg = tab === "register";
    if (regTab) {
      regTab.classList.toggle("active", isReg);
      regTab.setAttribute("aria-selected", isReg ? "true" : "false");
    }
    if (logTab) {
      logTab.classList.toggle("active", !isReg);
      logTab.setAttribute("aria-selected", !isReg ? "true" : "false");
    }
    if (regForm) regForm.hidden = !isReg;
    if (logForm) logForm.hidden = isReg;
  }

  function showAuthFeedback(msg, isError) {
    const fb = g("auth-modal-feedback");
    if (!fb) return;
    fb.textContent = msg;
    fb.className = "form-feedback " + (isError ? "error" : "ok");
    fb.hidden = false;
  }

  async function handleRegisterSubmit(ev) {
    ev.preventDefault();
    const username = (g("reg-username") ? g("reg-username").value : "").trim();
    const password = g("reg-password") ? g("reg-password").value : "";
    const cityCanonical = g("reg-city") ? g("reg-city").value : "neon_downtown";
    const heroId = g("reg-hero") ? g("reg-hero").value : "street_runner";
    const startAge = Number(g("reg-age") ? g("reg-age").value : 18) || 18;

    if (!/^[A-Za-z0-9_-]{3,24}$/.test(username)) {
      showAuthFeedback(pick("Username must be 3–24 letters, digits, '_' or '-'.", "公民代號須為 3–24 碼英數字、底線或連字號。"), true);
      return;
    }
    if (password.length < 6) {
      showAuthFeedback(pick("Password must be at least 6 characters.", "密碼長度至少需要 6 碼。"), true);
      return;
    }

    const res = await apiRequest(API.AUTH_REGISTER, {
      method: "POST",
      body: {
        username: username,
        password: password,
        starting_age: startAge,
        city_id: cityShortId(cityCanonical),
        hero_id: heroId
      }
    });

    if (res.ok && res.data) {
      const p = res.data.player || res.data.user || {};
      STATE.authToken = res.data.token || res.data.session_token || null;
      STATE.citizen.authenticated = true;
      STATE.citizen.user_id = p.user_id || username;
      STATE.citizen.username = p.username || username;
      STATE.citizen.city_id = normalizeCityId(p.city_id || cityCanonical);
      STATE.citizen.age = typeof p.age === "number" ? p.age : startAge;
      STATE.citizen.generation = Number(p.generation) || 1;
      STATE.citizen.longevity_tier = Number(p.longevity_tier) || 0;
      STATE.citizen.cash = typeof p.cash === "number" ? p.cash : 5000;
      STATE.citizen.hero_id = p.hero_id || heroId;
      saveSession();
      renderPassport();
      renderPoliticsTab();
      closeAuthModal();
      showToast(pick("Welcome to V5 Living World, " + STATE.citizen.username + "!", "歡迎加入 V5 永續世界，" + STATE.citizen.username + "！"), "green");
      return;
    }

    if (!res.offline && res.data && res.data.error) {
      showAuthFeedback(String(res.data.error), true);
      return;
    }

    // Offline demo fallback passport creation
    STATE.authToken = "demo_" + Date.now();
    STATE.citizen.authenticated = true;
    STATE.citizen.user_id = "demo_" + username.toLowerCase();
    STATE.citizen.username = username;
    STATE.citizen.city_id = normalizeCityId(cityCanonical);
    STATE.citizen.age = startAge;
    STATE.citizen.generation = 1;
    STATE.citizen.longevity_tier = 0;
    STATE.citizen.cash = 15000;
    STATE.citizen.hero_id = heroId;
    saveSession();
    renderPassport();
    renderPoliticsTab();
    closeAuthModal();
    showToast(pick("Demo Citizen Passport activated for " + username + ".", "已為 " + username + " 啟用離線預覽公民護照。"), "amber");
  }

  async function handleLoginSubmit(ev) {
    ev.preventDefault();
    const username = (g("login-username") ? g("login-username").value : "").trim();
    const password = g("login-password") ? g("login-password").value : "";

    if (!username || !password) {
      showAuthFeedback(pick("Enter both username and password.", "請輸入公民代號與密碼。"), true);
      return;
    }

    const res = await apiRequest(API.AUTH_LOGIN, {
      method: "POST",
      body: { username: username, password: password }
    });

    if (res.ok && res.data) {
      const p = res.data.player || res.data.user || {};
      STATE.authToken = res.data.token || res.data.session_token || null;
      STATE.citizen.authenticated = true;
      STATE.citizen.user_id = p.user_id || username;
      STATE.citizen.username = p.username || username;
      STATE.citizen.city_id = normalizeCityId(p.city_id || "neon_downtown");
      STATE.citizen.age = typeof p.age === "number" ? p.age : 24;
      STATE.citizen.generation = Number(p.generation) || 1;
      STATE.citizen.longevity_tier = Number(p.longevity_tier) || 0;
      STATE.citizen.cash = typeof p.cash === "number" ? p.cash : 5000;
      saveSession();
      renderPassport();
      renderPoliticsTab();
      closeAuthModal();
      showToast(pick("Logged in as " + STATE.citizen.username + ".", "已登入公民帳號：" + STATE.citizen.username + "。"), "green");
      return;
    }

    if (!res.offline && res.data && res.data.error) {
      showAuthFeedback(String(res.data.error), true);
      return;
    }

    // Offline demo login
    STATE.authToken = "demo_" + Date.now();
    STATE.citizen.authenticated = true;
    STATE.citizen.user_id = "demo_" + username.toLowerCase();
    STATE.citizen.username = username;
    STATE.citizen.age = Math.max(24, STATE.citizen.age);
    saveSession();
    renderPassport();
    renderPoliticsTab();
    closeAuthModal();
    showToast(pick("Demo session signed in for " + username + ".", "已於離線預覽模式登入：" + username + "。"), "amber");
  }

  function handleLogout() {
    STATE.authToken = null;
    STATE.citizen.authenticated = false;
    STATE.citizen.username = t("guestCitizen");
    STATE.citizen.user_id = "guest_demo";
    try {
      window.localStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch (_err) {
      // Ignore storage restrictions
    }
    renderPassport();
    renderPoliticsTab();
    showToast(pick("Signed out of Citizen Passport.", "已登出公民護照。"), "cyan");
  }

  function openClinicModal() {
    renderClinicModal();
    const modal = g("clinic-modal");
    if (modal) modal.hidden = false;
  }

  function closeClinicModal() {
    const modal = g("clinic-modal");
    if (modal) modal.hidden = true;
  }

  function renderClinicModal() {
    const host = g("clinic-tiers-list");
    const upBtn = g("btn-clinic-upgrade");
    const rbBtn = g("btn-clinic-rebirth");
    if (!host) return;
    clearEl(host);

    const curTier = Math.max(0, Math.min(5, Number(STATE.citizen.longevity_tier) || 0));
    for (let i = 0; i < LONGEVITY_TIERS.length; i++) {
      const spec = LONGEVITY_TIERS[i];
      const cls = "clinic-tier-row" + (i === curTier ? " is-current" : (i === curTier + 1 ? " is-next" : ""));
      const left = el("div", null, [
        el("strong", { text: "T" + spec.tier + " · " + pick(spec.nameEn, spec.nameZh) }),
        el("div", {
          className: "card-sub mono",
          text: t("capWord") + ": " + spec.capAge + " · -" + spec.mitigation
        })
      ]);
      const rightText = spec.cost === 0 ? pick("FREE", "免費") : formatNC(spec.cost);
      const badgeCls = i <= curTier ? "badge badge-green" : "badge badge-amber";
      host.appendChild(el("div", { className: cls }, [
        left,
        el("span", { className: badgeCls, text: i <= curTier ? (pick("ACTIVE", "已啟用")) : rightText })
      ]));
    }

    if (upBtn) {
      if (curTier >= 5) {
        upBtn.disabled = true;
        upBtn.textContent = t("clinicMaxed");
      } else {
        const nextSpec = LONGEVITY_TIERS[curTier + 1];
        upBtn.disabled = false;
        upBtn.textContent = pick(
          "Upgrade T" + nextSpec.tier + " (" + formatNC(nextSpec.cost) + ")",
          "升級第 " + nextSpec.tier + " 階（" + formatNC(nextSpec.cost) + "）"
        );
      }
    }
    if (rbBtn) {
      rbBtn.disabled = STATE.citizen.age < MAX_AGE;
    }
  }

  async function handleClinicUpgrade() {
    const curTier = Math.max(0, Math.min(5, Number(STATE.citizen.longevity_tier) || 0));
    if (curTier >= 5) return;
    const nextSpec = LONGEVITY_TIERS[curTier + 1];

    const res = await apiRequest(API.PLAYER_LONGEVITY, {
      method: "POST",
      body: { target_tier: nextSpec.tier }
    });

    if (res.ok && res.data) {
      STATE.citizen.longevity_tier = Number(res.data.longevity_tier) || nextSpec.tier;
      if (typeof res.data.cash === "number") STATE.citizen.cash = res.data.cash;
      saveSession();
      renderPassport();
      renderClinicModal();
      showToast(pick("Longevity Clinic upgraded to " + nextSpec.nameEn + "!", "長壽診所已升級至：" + nextSpec.nameZh + "！"), "green");
      return;
    }
    if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    }

    if (STATE.citizen.cash < nextSpec.cost) {
      showToast(pick("Insufficient Neon Credits (" + formatNC(nextSpec.cost) + " needed).", "霓虹幣餘額不足（需要 " + formatNC(nextSpec.cost) + "）。"), "danger");
      return;
    }

    STATE.citizen.cash -= nextSpec.cost;
    STATE.citizen.longevity_tier = nextSpec.tier;
    saveSession();
    renderPassport();
    renderClinicModal();
    pushLocalEvent(
      "age_milestone",
      STATE.citizen.city_id,
      STATE.citizen.username + " upgraded Cyber-Longevity Clinic to Tier " + nextSpec.tier + " (Cap Age " + nextSpec.capAge + ").",
      STATE.citizen.username + " 已升級賽博長壽診所至第 " + nextSpec.tier + " 階（壽命上限 " + nextSpec.capAge + " 歲）。"
    );
    showToast(pick("Upgraded to " + nextSpec.nameEn + "!", "已成功升級：" + nextSpec.nameZh + "！"), "green");
  }

  async function handleDynastyRebirth() {
    if (STATE.citizen.age < MAX_AGE) {
      showToast(pick("Reach Age 500 to unlock Dynasty Rebirth.", "須滿 500 歲才可啟動王朝轉生。"), "amber");
      return;
    }
    const res = await apiRequest(API.PLAYER_REBIRTH, { method: "POST", body: { starting_age: 18 } });
    if (res.ok && res.data) {
      STATE.citizen.generation = Number(res.data.generation) || (STATE.citizen.generation + 1);
      STATE.citizen.age = Number(res.data.age) || 18;
      if (typeof res.data.cash === "number") STATE.citizen.cash = res.data.cash;
    } else if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    } else {
      STATE.citizen.generation += 1;
      STATE.citizen.age = 18;
      STATE.citizen.cash = Math.round(STATE.citizen.cash * 0.7);
    }
    saveSession();
    renderPassport();
    renderClinicModal();
    showToast(pick("Dynasty Rebirth complete! Welcome Generation " + STATE.citizen.generation + ".", "王朝轉生完成！開啟第 " + STATE.citizen.generation + " 代傳承。"), "magenta");
  }

  // ==========================================================================
  // 8. SOCIETY ACTIONS (POLITICS, SYNDICATES, MARKET/CRAFTING)
  // ==========================================================================
  async function handleRegisterCandidate(ev) {
    ev.preventDefault();
    const cityId = g("pol-city-select") ? g("pol-city-select").value : "neon_downtown";
    const slogan = (g("pol-slogan-input") ? g("pol-slogan-input").value : "").trim();
    const platform = g("pol-platform-select") ? g("pol-platform-select").value : "business";

    if (STATE.citizen.age < MIN_CANDIDATE_AGE) {
      showToast(pick("Candidates must be at least Age 21 to run for Mayor.", "參選市長須年滿 21 歲（反洗票防禦機制）。"), "danger");
      return;
    }
    if (!slogan) {
      showToast(pick("Enter a short campaign slogan first.", "請先輸入簡短競選口號。"), "amber");
      return;
    }

    const res = await apiRequest(API.POLITICS_REGISTER, {
      method: "POST",
      body: {
        city_id: cityId,
        citizen_id: String(STATE.citizen.user_id),
        name: STATE.citizen.username,
        age: Math.floor(STATE.citizen.age),
        slogan: slogan,
        platform: platform,
        deposit: CAMPAIGN_DEPOSIT
      }
    });

    if (res.ok && res.data) {
      if (res.data.politics) ingestPoliticsPayload(res.data.politics);
      else await refreshAllLiveData();
      showToast(pick("Registered as Mayoral Candidate in " + cityName(cityId) + "!", "已成功登記參選 " + cityName(cityId) + " 市長！"), "green");
      return;
    }
    if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    }

    if (STATE.citizen.cash < CAMPAIGN_DEPOSIT) {
      showToast(pick("Need 5,000 NC campaign deposit to register.", "登記參選需繳納 5,000 NC 競選保證金。"), "danger");
      return;
    }

    const cityObj = STATE.politicsCities.find(function (c) { return c.city_id === cityId; });
    if (!cityObj) return;
    const already = cityObj.election.candidates.some(function (c) { return c.citizen_id === String(STATE.citizen.user_id); });
    if (already) {
      showToast(pick("You are already on the ballot in " + cityName(cityId) + ".", "您已經是 " + cityName(cityId) + " 本屆候選人。"), "amber");
      return;
    }

    STATE.citizen.cash -= CAMPAIGN_DEPOSIT;
    cityObj.treasury += CAMPAIGN_DEPOSIT;
    cityObj.election.candidates.push({
      citizen_id: String(STATE.citizen.user_id),
      name: STATE.citizen.username,
      age: Math.floor(STATE.citizen.age),
      slogan: slogan,
      platform: platform,
      votes: 1
    });
    if (g("pol-slogan-input")) g("pol-slogan-input").value = "";
    saveSession();
    renderPassport();
    renderPoliticsTab();
    pushLocalEvent(
      "politics",
      cityId,
      STATE.citizen.username + " entered the Mayoral Election in " + cityName(cityId) + "!",
      STATE.citizen.username + " 正式登記參選 " + cityName(cityId) + " 市長！"
    );
    showToast(pick("Candidacy registered in " + cityName(cityId) + " (-5,000 NC).", "已於 " + cityName(cityId) + " 登記參選（保證金 5,000 NC）。"), "green");
  }

  async function handleCastVote(cityId, candidateId) {
    const res = await apiRequest(API.POLITICS_VOTE, {
      method: "POST",
      body: {
        city_id: cityId,
        voter_id: String(STATE.citizen.user_id),
        candidate_id: candidateId,
        voter_age: Math.floor(STATE.citizen.age)
      }
    });

    if (res.ok && res.data) {
      if (res.data.politics) ingestPoliticsPayload(res.data.politics);
      else await refreshAllLiveData();
      showToast(pick("Ballot recorded in " + cityName(cityId) + "!", "已於 " + cityName(cityId) + " 完成投票！"), "green");
      return;
    }
    if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    }

    const cityObj = STATE.politicsCities.find(function (c) { return c.city_id === cityId; });
    if (!cityObj) return;
    if (cityObj.election.my_vote) {
      showToast(pick("You already cast your ballot in " + cityName(cityId) + " this cycle.", "您本屆已在 " + cityName(cityId) + " 完成投票。"), "amber");
      return;
    }
    const cand = cityObj.election.candidates.find(function (c) { return c.citizen_id === candidateId; });
    if (!cand) return;
    cand.votes += 1;
    cityObj.election.my_vote = candidateId;
    renderPoliticsTab();
    pushLocalEvent(
      "politics",
      cityId,
      STATE.citizen.username + " cast a civic ballot for " + cand.name + " in " + cityName(cityId) + ".",
      STATE.citizen.username + " 在 " + cityName(cityId) + " 投票支持候選人 " + cand.name + "。"
    );
    showToast(pick("1-Click Vote cast for " + cand.name + "!", "已一鍵投票支持 " + cand.name + "！"), "green");
  }

  async function handleCreateSyndicate(ev) {
    ev.preventDefault();
    const rawTag = (g("syn-tag-input") ? g("syn-tag-input").value : "").trim().toUpperCase();
    const name = (g("syn-name-input") ? g("syn-name-input").value : "").trim();
    const color = g("syn-color-select") ? g("syn-color-select").value : "#5eead4";
    const motto = (g("syn-motto-input") ? g("syn-motto-input").value : "").trim();

    if (!/^[A-Z0-9]{2,5}$/.test(rawTag)) {
      showToast(pick("Tag must be 2–5 alphanumeric characters (e.g. APEX).", "幫派代號須為 2–5 碼英數字（例如 APEX）。"), "danger");
      return;
    }
    if (name.length < 3) {
      showToast(pick("Syndicate name must be at least 3 characters.", "幫派名稱至少需要 3 個字元。"), "danger");
      return;
    }

    const res = await apiRequest(API.SYNDICATES_CREATE, {
      method: "POST",
      body: {
        tag: rawTag,
        name: name,
        emblem_color: color,
        motto: motto || "Rule the neon skyline.",
        founder_name: STATE.citizen.username
      }
    });

    if (res.ok && res.data) {
      const createdId = res.data.syndicate_id || (res.data.syndicate && res.data.syndicate.syndicate_id);
      if (createdId) STATE.citizen.syndicate_id = String(createdId);
      await refreshAllLiveData();
      showToast(pick("Syndicate [" + rawTag + "] " + name + " founded!", "幫派 [" + rawTag + "] " + name + " 正式成立！"), "green");
      return;
    }
    if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    }

    const dup = STATE.syndicates.some(function (s) { return s.tag === rawTag; });
    if (dup) {
      showToast(pick("Tag [" + rawTag + "] is already taken.", "幫派代號 [" + rawTag + "] 已被使用。"), "danger");
      return;
    }

    const synId = "syn_" + rawTag.toLowerCase() + "_" + Date.now();
    STATE.syndicates.unshift({
      syndicate_id: synId,
      tag: rawTag,
      name: name,
      color: color,
      boss: STATE.citizen.username,
      members: 1,
      max_members: 20,
      treasury: 5000,
      motto: motto || "Own the 6-city skyline."
    });
    STATE.citizen.syndicate_id = synId;
    if (g("syn-tag-input")) g("syn-tag-input").value = "";
    if (g("syn-name-input")) g("syn-name-input").value = "";
    if (g("syn-motto-input")) g("syn-motto-input").value = "";
    saveSession();
    renderSyndicatesTab();
    pushLocalEvent(
      "turf",
      STATE.citizen.city_id,
      "New Syndicate [" + rawTag + "] " + name + " formed by " + STATE.citizen.username + "!",
      STATE.citizen.username + " 創立全新幫派 [" + rawTag + "] " + name + "！"
    );
    showToast(pick("Syndicate [" + rawTag + "] created! You can now contest sectors.", "幫派 [" + rawTag + "] 已建立，現在即可爭奪 30 塊領地！"), "green");
  }

  async function handleJoinSyndicate(syndicateId) {
    const res = await apiRequest(API.SYNDICATES_JOIN, {
      method: "POST",
      body: { syndicate_id: syndicateId, display_name: STATE.citizen.username }
    });
    if (res.ok && res.data) {
      STATE.citizen.syndicate_id = syndicateId;
      saveSession();
      await refreshAllLiveData();
      showToast(pick("Joined Syndicate successfully!", "成功加入幫派！"), "green");
      return;
    }
    if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    }

    const syn = STATE.syndicates.find(function (s) { return s.syndicate_id === syndicateId; });
    if (!syn) return;
    if (STATE.citizen.syndicate_id === syndicateId) return;
    if (syn.members >= syn.max_members) {
      showToast(pick("Syndicate roster is full (20/20).", "幫派人數已達上限（20/20）。"), "danger");
      return;
    }
    STATE.citizen.syndicate_id = syndicateId;
    syn.members += 1;
    saveSession();
    renderSyndicatesTab();
    showToast(pick("Joined [" + syn.tag + "] " + syn.name + "!", "已加入幫派 [" + syn.tag + "] " + syn.name + "！"), "green");
  }

  async function handleContestSector(sectorId) {
    if (!STATE.citizen.syndicate_id) {
      showToast(pick("Create or join a Syndicate first to contest territory!", "請先建立或加入一個幫派再發起領地爭奪！"), "amber");
      return;
    }
    const syn = STATE.syndicates.find(function (s) { return s.syndicate_id === STATE.citizen.syndicate_id; });
    const powerScore = 180 + Math.floor(STATE.citizen.age * 1.2);

    const res = await apiRequest(API.SYNDICATES_CONTEST, {
      method: "POST",
      body: {
        sector_id: sectorId,
        syndicate_id: STATE.citizen.syndicate_id,
        attacker_syn_id: STATE.citizen.syndicate_id,
        player_id: String(STATE.citizen.user_id),
        power_score: powerScore
      }
    });

    if (res.ok && res.data) {
      await refreshAllLiveData();
      showToast(pick("Sector assault resolved!", "領地爭奪戰已結算！"), "magenta");
      return;
    }
    if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    }

    const sec = STATE.sectors.find(function (s) { return s.sector_id === sectorId; });
    if (!sec || !syn) return;
    if (sec.shield_remaining_s > 0) {
      showToast(pick("Sector is under post-capture cooldown shield.", "該板塊正處於佔領冷卻護盾保護中。"), "amber");
      return;
    }
    if (sec.owner_syndicate_id === syn.syndicate_id) {
      sec.influence = Math.min(100, sec.influence + 15);
      showToast(pick("Reinforced [" + syn.tag + "] influence in " + pick(sec.name_en, sec.name_zh) + "!", "已為 [" + syn.tag + "] 增援 " + pick(sec.name_en, sec.name_zh) + " 影響力！"), "cyan");
    } else if (!sec.owner_syndicate_id || sec.influence <= 45) {
      sec.owner_syndicate_id = syn.syndicate_id;
      sec.influence = 75;
      sec.shield_remaining_s = 300;
      pushLocalEvent(
        "turf",
        sec.city_id,
        "[" + syn.tag + "] " + syn.name + " captured " + sec.name_en + " (+" + sec.hourly_tribute + " NC/hr)!",
        "[" + syn.tag + "] " + syn.name + " 成功攻佔 " + sec.name_zh + "（+" + sec.hourly_tribute + " NC/時）！"
      );
      showToast(pick("Captured " + pick(sec.name_en, sec.name_zh) + " for [" + syn.tag + "]!", "已為 [" + syn.tag + "] 攻下 " + pick(sec.name_en, sec.name_zh) + "！"), "magenta");
    } else {
      sec.influence = Math.max(10, sec.influence - 35);
      showToast(pick("Weakened rival defenses in " + pick(sec.name_en, sec.name_zh) + " (-35% influence). Strike again to capture!", "成功削弱敵對防線（-35% 影響力），再攻一次即可奪取！"), "amber");
    }
    renderSyndicatesTab();
  }

  async function handleBuyoutListing(listingId) {
    const listing = STATE.listings.find(function (l) { return l.listing_id === listingId; });
    if (!listing || listing.status !== "active") return;

    const res = await apiRequest(API.MARKET_BUY, {
      method: "POST",
      body: { listing_id: listingId, action: "buyout" }
    });

    if (res.ok && res.data) {
      if (typeof res.data.buyer_cash === "number") STATE.citizen.cash = res.data.buyer_cash;
      await refreshAllLiveData();
      showToast(pick("Escrow buyout complete!", "託管直購完成，物品已送達背包！"), "green");
      return;
    }
    if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    }

    if (STATE.citizen.cash < listing.buyout) {
      showToast(pick("Insufficient Neon Credits (" + formatNC(listing.buyout) + " needed).", "霓虹幣不足（需要 " + formatNC(listing.buyout) + "）。"), "danger");
      return;
    }
    STATE.citizen.cash -= listing.buyout;
    listing.status = "sold_buyout";
    STATE.citizen.inventory[listing.item_id] = (STATE.citizen.inventory[listing.item_id] || 0) + listing.qty;
    const taxBurned = Math.round(listing.buyout * MARKET_CITY_TAX);
    const meta = ITEM_META[listing.item_id] || { nameEn: listing.item_id, nameZh: listing.item_id };
    saveSession();
    renderPassport();
    renderMarketTab();
    pushLocalEvent(
      "market",
      STATE.citizen.city_id,
      STATE.citizen.username + " bought " + meta.nameEn + " via escrow for " + formatNC(listing.buyout) + " (" + taxBurned + " NC city tax).",
      STATE.citizen.username + " 透過託管直購 " + meta.nameZh + "（" + formatNC(listing.buyout) + "，含 " + taxBurned + " NC 城市稅）。"
    );
    showToast(pick("Purchased " + pick(meta.nameEn, meta.nameZh) + " via Escrow!", "已透過託管買入 " + pick(meta.nameEn, meta.nameZh) + "！"), "green");
  }

  async function handleBidListing(listingId) {
    const listing = STATE.listings.find(function (l) { return l.listing_id === listingId; });
    if (!listing || listing.status !== "active") return;
    const nextBid = Math.min(listing.buyout, Math.round(listing.current_bid * 1.05 + 10));

    const res = await apiRequest(API.MARKET_BUY, {
      method: "POST",
      body: { listing_id: listingId, action: "bid", amount: nextBid }
    });
    if (res.ok && res.data) {
      await refreshAllLiveData();
      showToast(pick("Bid placed: " + formatNC(nextBid), "出價成功：" + formatNC(nextBid)), "cyan");
      return;
    }
    if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    }
    if (STATE.citizen.cash < nextBid) {
      showToast(pick("Insufficient Neon Credits to place bid.", "霓虹幣不足，無法出價。"), "danger");
      return;
    }
    listing.current_bid = nextBid;
    renderMarketTab();
    showToast(pick("Highest bid updated to " + formatNC(nextBid) + " (Escrow locked).", "已成為最高出價者：" + formatNC(nextBid) + "（資金已託管）。"), "cyan");
  }

  async function handleCraftRecipe(recipeId) {
    const recipe = STATE.recipes.find(function (r) { return r.recipe_id === recipeId; });
    if (!recipe) return;

    const res = await apiRequest(API.MARKET_CRAFT, {
      method: "POST",
      body: { recipe_id: recipeId, quantity: 1 }
    });

    if (res.ok && res.data) {
      await refreshAllLiveData();
      showToast(pick("Crafted " + pick(recipe.name_en, recipe.name_zh) + "!", "合成完成：" + pick(recipe.name_en, recipe.name_zh) + "！"), "green");
      return;
    }
    if (!res.offline && res.data && res.data.error) {
      showToast(String(res.data.error), "danger");
      return;
    }

    const ingKeys = Object.keys(recipe.ingredients || {});
    for (let i = 0; i < ingKeys.length; i++) {
      const k = ingKeys[i];
      if ((STATE.citizen.inventory[k] || 0) < recipe.ingredients[k]) {
        showToast(pick("Missing required shards/parts for this blueprint.", "缺少合成此藍圖所需的碎片或零件。"), "amber");
        return;
      }
    }
    for (let i = 0; i < ingKeys.length; i++) {
      const k = ingKeys[i];
      STATE.citizen.inventory[k] -= recipe.ingredients[k];
    }
    STATE.citizen.inventory[recipe.output_item_id] = (STATE.citizen.inventory[recipe.output_item_id] || 0) + 1;
    const outMeta = ITEM_META[recipe.output_item_id] || { nameEn: recipe.name_en, nameZh: recipe.name_zh };
    saveSession();
    renderMarketTab();
    pushLocalEvent(
      "market",
      STATE.citizen.city_id,
      STATE.citizen.username + " crafted " + outMeta.nameEn + " at the Cyber Workbench!",
      STATE.citizen.username + " 於賽博工坊成功合成 " + outMeta.nameZh + "！"
    );
    showToast(pick("Crafted " + pick(outMeta.nameEn, outMeta.nameZh) + "!", "成功合成 " + pick(outMeta.nameEn, outMeta.nameZh) + "！"), "green");
  }

  // ==========================================================================
  // 9. RENDERERS (ALL 100% XSS-SAFE DOM BUILDERS)
  // ==========================================================================
  function renderStaticI18n() {
    document.title = t("pageTitle");
    document.documentElement.lang = STATE.lang === "zh" ? "zh-TW" : "en";
    document.documentElement.setAttribute("data-lang", STATE.lang);

    const nodes = document.querySelectorAll("[data-i18n]");
    for (let i = 0; i < nodes.length; i++) {
      const key = nodes[i].getAttribute("data-i18n");
      if (key) nodes[i].textContent = t(key);
    }

    const pillEn = g("lang-pill-en");
    const pillZh = g("lang-pill-zh");
    const langBtn = g("btn-lang-toggle");
    if (pillEn) pillEn.classList.toggle("active", STATE.lang === "en");
    if (pillZh) pillZh.classList.toggle("active", STATE.lang === "zh");
    if (langBtn) langBtn.setAttribute("aria-pressed", STATE.lang === "zh" ? "true" : "false");

    // Localize static dropdowns cleanly
    const catSel = g("market-category-select");
    if (catSel && catSel.options.length >= 4) {
      catSel.options[0].textContent = t("allCategories");
      catSel.options[1].textContent = t("catImplant");
      catSel.options[2].textContent = t("catBlueprint");
      catSel.options[3].textContent = t("catCollectible");
    }
    const rarSel = g("market-rarity-select");
    if (rarSel && rarSel.options.length >= 1) {
      rarSel.options[0].textContent = t("allRarities");
    }
    const sortSel = g("market-sort-select");
    if (sortSel && sortSel.options.length >= 3) {
      sortSel.options[0].textContent = t("sortLowHigh");
      sortSel.options[1].textContent = t("sortHighLow");
      sortSel.options[2].textContent = t("sortEnding");
    }
    const kindSel = g("chronicle-kind-select");
    if (kindSel && kindSel.options.length >= 9) {
      kindSel.options[0].textContent = t("allDesks");
      kindSel.options[1].textContent = t("deskPolitics");
      kindSel.options[2].textContent = t("deskHeist");
      kindSel.options[3].textContent = t("deskTurf");
      kindSel.options[4].textContent = t("deskAge");
      kindSel.options[5].textContent = t("deskAi");
      kindSel.options[6].textContent = t("deskStock");
      kindSel.options[7].textContent = t("deskConvoy");
      kindSel.options[8].textContent = t("deskProperty");
    }
    const platSel = g("pol-platform-select");
    if (platSel && platSel.options.length >= 3) {
      platSel.options[0].textContent = pick(INFRA_LABELS.business.en, INFRA_LABELS.business.zh);
      platSel.options[1].textContent = pick(INFRA_LABELS.racing.en, INFRA_LABELS.racing.zh);
      platSel.options[2].textContent = pick(INFRA_LABELS.longevity.en, INFRA_LABELS.longevity.zh);
    }

    populateCitySelects();
    updateConnectionStatus(STATE.connectionMode);
  }

  function populateCitySelects() {
    const ids = ["pol-city-select", "reg-city"];
    for (let s = 0; s < ids.length; s++) {
      const sel = g(ids[s]);
      if (!sel) continue;
      const prev = sel.value || "neon_downtown";
      clearEl(sel);
      for (let i = 0; i < CITIES.length; i++) {
        const c = CITIES[i];
        const opt = el("option", { value: c.id, text: pick(c.nameEn, c.nameZh) });
        if (c.id === prev) opt.selected = true;
        sel.appendChild(opt);
      }
    }
  }

  function renderClockHero() {
    const clk = computeClockNow();
    const hero = g("world-hero");
    if (hero) {
      hero.classList.remove("phase-dawn", "phase-day", "phase-dusk", "phase-midnight");
      hero.classList.add("phase-" + clk.phaseKey);
    }

    const phaseObj = PHASES[clk.phaseKey] || PHASES.midnight;
    const seasonObj = SEASONS.find(function (s) { return s.id === clk.seasonId; }) || SEASONS[0];

    const timeNode = g("clock-time");
    if (timeNode) timeNode.textContent = clk.hhmm;

    const phaseBadge = g("clock-phase-badge");
    if (phaseBadge) phaseBadge.textContent = pick(phaseObj.en, phaseObj.zh).toUpperCase();

    const seasonBadge = g("clock-season-badge");
    if (seasonBadge) seasonBadge.textContent = pick(seasonObj.en, seasonObj.zh).toUpperCase();

    const calNode = g("clock-calendar");
    if (calNode) {
      calNode.textContent = STATE.lang === "zh"
        ? ("世界曆 " + clk.year + " 年 · " + seasonObj.zh + " · 第 " + clk.day + " 日")
        : ("Year " + clk.year + " · " + seasonObj.en + " · Day " + clk.day);
    }

    const marker = g("hero-day-marker");
    if (marker) {
      const pct = Math.max(0, Math.min(100, (clk.hourFloat / 24) * 100));
      marker.style.left = pct.toFixed(1) + "%";
    }

    const onlineNode = g("hero-online-count");
    if (onlineNode) onlineNode.textContent = String(STATE.onlineCitizens);
    const npcNode = g("hero-npc-count");
    if (npcNode) npcNode.textContent = String(STATE.npcs.length);
    const accNode = g("hero-accounts-count");
    if (accNode) accNode.textContent = String(STATE.totalAccounts);

    const evInfo = WORLD_EVENTS_MAP[STATE.activeEventId] || WORLD_EVENTS_MAP.none;
    const evTitle = g("world-event-title");
    const evDesc = g("world-event-desc");
    const evCity = g("world-event-city");
    if (evTitle) evTitle.textContent = pick(evInfo.titleEn, evInfo.titleZh);
    if (evDesc) evDesc.textContent = pick(evInfo.descEn, evInfo.descZh);
    if (evCity) evCity.textContent = pick("6-City Megalopolis", "六城賽博大都會");

    const chrDateline = g("chronicle-dateline");
    if (chrDateline) {
      chrDateline.textContent = STATE.lang === "zh"
        ? ("世界曆 " + clk.year + " 年 · 第 " + clk.day + " 日 · 12× 永續世界時鐘")
        : ("YEAR " + clk.year + " · DAY " + clk.day + " · 12× GLOBAL CLOCK");
    }
  }

  function renderWeatherStrip() {
    const strip = g("weather-strip");
    if (!strip) return;
    clearEl(strip);

    for (let i = 0; i < CITIES.length; i++) {
      const c = CITIES[i];
      const wKey = STATE.cityWeather[c.id] || "neon_clear";
      const w = WEATHER_CATALOG[wKey] || WEATHER_CATALOG.neon_clear;
      const dot = el("span", { className: "city-dot", style: { background: c.color } });
      const card = el("div", { className: "weather-card" }, [
        el("div", { className: "weather-city-row" }, [
          el("span", null, [dot, pick(c.nameEn, c.nameZh)]),
          el("span", { text: w.icon })
        ]),
        el("div", { className: "weather-cond", text: pick(w.en, w.zh) }),
        el("div", { className: "weather-meta", text: w.tempC + "°C · " + c.ticker })
      ]);
      strip.appendChild(card);
    }
  }

  function renderPassport() {
    const c = STATE.citizen;
    const era = computeAgeEra(c.age);
    const tier = getLongevityTier(c.longevity_tier);

    const avatar = g("passport-avatar");
    if (avatar) {
      const clean = String(c.username || "NC").replace(/[^A-Za-z0-9]/g, "");
      avatar.textContent = (clean.slice(0, 2) || "NC").toUpperCase();
    }
    const uname = g("passport-username");
    if (uname) uname.textContent = c.authenticated ? c.username : t("guestCitizen");

    const eraNode = g("passport-era-badge");
    if (eraNode) eraNode.textContent = pick(era.nameEn, era.nameZh);

    const genNode = g("passport-gen-badge");
    if (genNode) genNode.textContent = "GEN " + c.generation;

    const cityNode = g("passport-city-badge");
    if (cityNode) cityNode.textContent = cityName(c.city_id);

    const cashNode = g("passport-cash-badge");
    if (cashNode) cashNode.textContent = formatNC(c.cash);

    const clinicNode = g("passport-clinic-badge");
    if (clinicNode) {
      clinicNode.textContent = STATE.lang === "zh"
        ? ("診所 T" + tier.tier + "/5")
        : ("Clinic T" + tier.tier + "/5");
    }

    const ageLbl = g("passport-age-label");
    if (ageLbl) {
      ageLbl.textContent = STATE.lang === "zh"
        ? ("年齡 " + Math.floor(c.age) + " / 500 歲")
        : ("Age " + Math.floor(c.age) + " / 500");
    }

    const capLbl = g("passport-cap-label");
    if (capLbl) capLbl.textContent = t("capWord") + ": " + tier.capAge;

    const fill = g("passport-age-fill");
    if (fill) fill.style.width = Math.max(1.5, Math.min(100, (c.age / MAX_AGE) * 100)).toFixed(1) + "%";

    const capTick = g("passport-cap-tick");
    if (capTick) capTick.style.left = Math.min(99, (tier.capAge / MAX_AGE) * 100).toFixed(1) + "%";

    const regBtn = g("btn-open-register");
    const logBtn = g("btn-open-login");
    const outBtn = g("btn-logout");
    if (regBtn) regBtn.hidden = c.authenticated;
    if (logBtn) logBtn.hidden = c.authenticated;
    if (outBtn) outBtn.hidden = !c.authenticated;
  }

  function renderPoliticsTab() {
    const grid = g("politics-cities-grid");
    const eligBadge = g("politics-age-eligibility");
    const cycleBadge = g("politics-cycle-badge");
    const regBtn = g("btn-pol-register");

    const eligible = STATE.citizen.age >= MIN_CANDIDATE_AGE;
    if (eligBadge) {
      eligBadge.textContent = eligible ? t("ageEligibleOk") : t("ageEligibleNo");
      eligBadge.className = eligible ? "badge badge-green" : "badge badge-amber";
    }
    if (regBtn) {
      regBtn.disabled = !eligible;
    }

    if (cycleBadge && STATE.politicsCities.length > 0) {
      const cyc = STATE.politicsCities[0].election.cycle_number || 1;
      cycleBadge.textContent = STATE.lang === "zh"
        ? ("第 " + cyc + " 屆選舉 · 7 遊戲日 (現實 14 小時)")
        : ("Cycle #" + cyc + " · 7 Game Days (14 Real Hrs)");
    }

    if (!grid) return;
    clearEl(grid);

    for (let i = 0; i < STATE.politicsCities.length; i++) {
      const row = STATE.politicsCities[i];
      const cityMeta = CITY_BY_ID[row.city_id] || CITIES[0];
      const infra = INFRA_LABELS[row.laws.infra_bonus] || INFRA_LABELS.business;
      const totalVotes = row.election.candidates.reduce(function (acc, c) { return acc + (Number(c.votes) || 0); }, 0);

      const candNodes = [];
      for (let j = 0; j < row.election.candidates.length; j++) {
        const cand = row.election.candidates[j];
        const sharePct = totalVotes > 0 ? Math.round((cand.votes / totalVotes) * 100) : 0;
        const isMyVote = row.election.my_vote === cand.citizen_id;

        const voteBtn = el("button", {
          type: "button",
          className: isMyVote ? "btn btn-cyan" : "btn btn-magenta",
          text: isMyVote ? t("votedBtn") : t("voteBtn"),
          disabled: Boolean(row.election.my_vote),
          on: {
            click: (function (cid, candId) {
              return function () { handleCastVote(cid, candId); };
            })(row.city_id, cand.citizen_id)
          }
        });

        candNodes.push(el("div", { className: "candidate-row" }, [
          el("div", { className: "candidate-head" }, [
            el("div", null, [
              el("strong", { text: cand.name + " (" + t("ageWord") + " " + cand.age + ")" }),
              el("div", { className: "card-sub", text: cand.slogan || pick(infra.en, infra.zh) })
            ]),
            voteBtn
          ]),
          el("div", { className: "vote-bar-track" }, [
            el("div", { className: "vote-bar-fill", style: { width: sharePct + "%" } })
          ]),
          el("div", { className: "card-sub mono", text: cand.votes + " " + t("votesUnit") + " (" + sharePct + "%)" })
        ]));
      }

      const card = el("article", {
        className: "item-card",
        style: { "--card-accent": cityMeta.color }
      }, [
        el("div", { className: "card-accent-bar" }),
        el("div", { className: "card-top" }, [
          el("div", null, [
            el("h3", { className: "card-title", text: pick(cityMeta.nameEn, cityMeta.nameZh) }),
            el("div", { className: "card-sub", text: t("mayorLbl") + ": " + (row.mayor_name || t("vacantSeat")) })
          ]),
          el("span", { className: "badge badge-cyan", text: "T" + row.term_number })
        ]),
        el("div", { className: "kv-grid" }, [
          el("div", { className: "kv-tile" }, [
            el("span", { className: "kv-label", text: t("taxRateLbl") }),
            el("span", { className: "kv-val accent-amber", text: Math.round(row.laws.tax_rate * 100) + "%" })
          ]),
          el("div", { className: "kv-tile" }, [
            el("span", { className: "kv-label", text: t("policeBudgetLbl") }),
            el("span", { className: "kv-val accent-cyan", text: row.laws.police_budget_mult.toFixed(2) + "×" })
          ]),
          el("div", { className: "kv-tile" }, [
            el("span", { className: "kv-label", text: t("treasuryLbl") }),
            el("span", { className: "kv-val accent-green", text: formatNC(row.treasury) })
          ]),
          el("div", { className: "kv-tile" }, [
            el("span", { className: "kv-label", text: t("infraBuffLbl") }),
            el("span", { className: "kv-val", text: pick(infra.en, infra.zh) })
          ])
        ]),
        el("span", {
          className: row.laws.street_race_amnesty ? "badge badge-green" : "badge badge-muted",
          text: row.laws.street_race_amnesty ? t("amnestyOn") : t("amnestyOff")
        }),
        el("div", { className: "candidate-list" }, candNodes)
      ]);
      grid.appendChild(card);
    }
  }

  function renderSyndicatesTab() {
    const synById = {};
    const sectorCountBySyn = {};
    for (let i = 0; i < STATE.syndicates.length; i++) {
      const s = STATE.syndicates[i];
      synById[s.syndicate_id] = s;
      sectorCountBySyn[s.syndicate_id] = 0;
    }
    for (let i = 0; i < STATE.sectors.length; i++) {
      const oid = STATE.sectors[i].owner_syndicate_id;
      if (oid && sectorCountBySyn[oid] !== undefined) {
        sectorCountBySyn[oid] += 1;
      }
    }

    const memBadge = g("syndicate-membership-badge");
    const mySyn = STATE.citizen.syndicate_id ? synById[STATE.citizen.syndicate_id] : null;
    if (memBadge) {
      memBadge.textContent = mySyn
        ? ("[" + mySyn.tag + "] " + mySyn.name + " · " + (sectorCountBySyn[mySyn.syndicate_id] || 0) + " " + t("sectorsUnit"))
        : t("independentCitizen");
    }

    const countBadge = g("syndicates-count-badge");
    if (countBadge) {
      countBadge.textContent = STATE.syndicates.length + " " + pick("Syndicates", "個幫派");
    }

    // Active Syndicates Join Roster
    const roster = g("syndicates-roster-grid");
    if (roster) {
      clearEl(roster);
      for (let i = 0; i < STATE.syndicates.length; i++) {
        const s = STATE.syndicates[i];
        const isMine = STATE.citizen.syndicate_id === s.syndicate_id;
        const ownedCount = sectorCountBySyn[s.syndicate_id] || 0;
        const joinBtn = el("button", {
          type: "button",
          className: isMine ? "btn btn-cyan" : "btn btn-ghost",
          text: isMine ? t("joinedBtn") : t("joinBtn"),
          disabled: isMine,
          on: {
            click: (function (sid) {
              return function () { handleJoinSyndicate(sid); };
            })(s.syndicate_id)
          }
        });
        roster.appendChild(el("div", {
          className: "item-card",
          style: { "--card-accent": s.color, padding: "12px" }
        }, [
          el("div", { className: "card-accent-bar" }),
          el("div", { className: "card-top" }, [
            el("div", null, [
              el("strong", { text: "[" + s.tag + "] " + s.name }),
              el("div", { className: "card-sub mono", text: s.members + "/" + s.max_members + " " + t("membersUnit") + " · " + ownedCount + " " + t("sectorsUnit") })
            ]),
            joinBtn
          ]),
          el("div", { className: "card-sub", text: s.motto || "" })
        ]));
      }
    }

    // City Filters for 30-sector grid
    const filterHost = g("turf-city-filters");
    if (filterHost) {
      clearEl(filterHost);
      const allBtn = el("button", {
        type: "button",
        className: "chip-btn" + (STATE.turfCityFilter === "all" ? " active" : ""),
        text: t("allCities") + " (30)",
        on: { click: function () { STATE.turfCityFilter = "all"; renderSyndicatesTab(); } }
      });
      filterHost.appendChild(allBtn);

      for (let i = 0; i < CITIES.length; i++) {
        const c = CITIES[i];
        filterHost.appendChild(el("button", {
          type: "button",
          className: "chip-btn" + (STATE.turfCityFilter === c.id ? " active" : ""),
          text: pick(c.nameEn, c.nameZh) + " (5)",
          on: {
            click: (function (cid) {
              return function () { STATE.turfCityFilter = cid; renderSyndicatesTab(); };
            })(c.id)
          }
        }));
      }
    }

    // 6-City × 5-Sector = 30-Sector Visual Territory Grid
    const mapHost = g("turf-map-grid");
    if (!mapHost) return;
    clearEl(mapHost);
    const stack = el("div", { className: "field-group", style: { gap: "14px" } });

    for (let cIdx = 0; cIdx < CITIES.length; cIdx++) {
      const city = CITIES[cIdx];
      if (STATE.turfCityFilter !== "all" && STATE.turfCityFilter !== city.id) continue;
      const citySectors = STATE.sectors.filter(function (sec) { return sec.city_id === city.id; });

      const tiles = [];
      for (let sIdx = 0; sIdx < citySectors.length; sIdx++) {
        const sec = citySectors[sIdx];
        const owner = sec.owner_syndicate_id ? synById[sec.owner_syndicate_id] : null;
        const borderColor = owner ? owner.color : "rgba(148, 173, 214, 0.24)";
        const ownerTag = owner ? ("[" + owner.tag + "]") : t("neutralTurf");

        const contestBtn = el("button", {
          type: "button",
          className: "btn btn-magenta btn-block",
          text: sec.shield_remaining_s > 0 ? t("shieldedLbl") : t("contestSectorBtn"),
          disabled: sec.shield_remaining_s > 0,
          on: {
            click: (function (secId) {
              return function () { handleContestSector(secId); };
            })(sec.sector_id)
          }
        });

        tiles.push(el("div", {
          className: "sector-tile",
          style: { "border-color": borderColor }
        }, [
          el("div", { className: "card-top" }, [
            el("strong", { style: { "font-size": "0.86rem", "line-height": "1.25" }, text: pick(sec.name_en, sec.name_zh) }),
            el("span", {
              className: owner ? "badge badge-cyan" : "badge badge-muted",
              style: owner ? { "border-color": owner.color, color: owner.color } : null,
              text: ownerTag
            })
          ]),
          el("div", { className: "sector-meter-track" }, [
            el("div", {
              className: "sector-meter-fill",
              style: { width: Math.min(100, Math.max(0, sec.influence)) + "%", background: owner ? owner.color : "#7c91b5" }
            })
          ]),
          el("div", {
            className: "card-sub mono",
            text: t("defenseLbl") + " Lv." + sec.defense_level + " · +" + sec.hourly_tribute + " " + t("tributeUnit")
          }),
          contestBtn
        ]));
      }

      stack.appendChild(el("div", { className: "turf-city-block" }, [
        el("div", { className: "turf-city-head" }, [
          el("strong", { style: { color: city.color }, text: pick(city.nameEn, city.nameZh) }),
          el("span", { className: "badge badge-muted", text: citySectors.length + " " + t("sectorsUnit") })
        ]),
        el("div", { className: "turf-5-grid" }, tiles)
      ]));
    }
    mapHost.appendChild(stack);
  }

  function rarityColor(rarity) {
    const r = String(rarity || "rare").toLowerCase();
    if (r === "mythic") return "#ff4fb8";
    if (r === "legendary") return "#f5c46b";
    if (r === "epic") return "#a78bfa";
    if (r === "rare") return "#5eead4";
    if (r === "uncommon") return "#34d399";
    return "#94a3b8";
  }

  function renderMarketTab() {
    // Render citizen backpack inventory strip
    const invHost = g("market-inventory-strip");
    if (invHost) {
      clearEl(invHost);
      invHost.appendChild(el("strong", { className: "accent-cyan", text: t("backpackLbl") }));
      const invKeys = Object.keys(STATE.citizen.inventory || {});
      let shown = 0;
      for (let i = 0; i < invKeys.length; i++) {
        const k = invKeys[i];
        const qty = Number(STATE.citizen.inventory[k]) || 0;
        if (qty <= 0) continue;
        const meta = ITEM_META[k] || { nameEn: k, nameZh: k };
        invHost.appendChild(el("span", {
          className: "badge badge-muted",
          text: pick(meta.nameEn, meta.nameZh) + " ×" + qty
        }));
        shown += 1;
      }
      if (shown === 0) {
        invHost.appendChild(el("span", { className: "card-sub", text: pick("Empty satchel — buy shards or scavenge in /play/.", "背包尚無材料，可先於拍賣行購買或進入 /play/ 收集。") }));
      }
    }

    // Filter active auction listings
    const f = STATE.marketFilters;
    const q = f.search.trim().toLowerCase();
    const active = STATE.listings.filter(function (l) {
      if (l.status !== "active") return false;
      const meta = ITEM_META[l.item_id] || { nameEn: l.item_id, nameZh: l.item_id, cat: "rare_collectible", rarity: "rare" };
      if (f.category !== "all" && meta.cat !== f.category) return false;
      if (f.rarity !== "all" && meta.rarity !== f.rarity) return false;
      if (q) {
        const hay = (meta.nameEn + " " + meta.nameZh + " " + l.item_id + " " + l.seller).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    active.sort(function (a, b) {
      if (f.sort === "buyout_desc") return b.buyout - a.buyout;
      if (f.sort === "ending_soon") return a.expires_in_m - b.expires_in_m;
      return a.buyout - b.buyout;
    });

    const countBadge = g("market-listings-count");
    if (countBadge) countBadge.textContent = active.length + " " + pick("Active", "筆進行中");

    const grid = g("market-listings-grid");
    if (grid) {
      clearEl(grid);
      if (active.length === 0) {
        grid.appendChild(el("div", { className: "item-card", text: t("noListingsFound") }));
      } else {
        for (let i = 0; i < active.length; i++) {
          const l = active[i];
          const meta = ITEM_META[l.item_id] || { nameEn: l.item_id, nameZh: l.item_id, cat: "rare_collectible", rarity: "rare" };
          const rCol = rarityColor(meta.rarity);

          const buyBtn = el("button", {
            type: "button",
            className: "btn btn-primary",
            text: t("buyEscrowBtn") + " · " + formatNC(l.buyout),
            on: {
              click: (function (lid) {
                return function () { handleBuyoutListing(lid); };
              })(l.listing_id)
            }
          });
          const bidBtn = el("button", {
            type: "button",
            className: "btn btn-ghost",
            text: t("bidBtn"),
            on: {
              click: (function (lid) {
                return function () { handleBidListing(lid); };
              })(l.listing_id)
            }
          });

          grid.appendChild(el("article", {
            className: "item-card",
            style: { "--card-accent": rCol }
          }, [
            el("div", { className: "card-accent-bar" }),
            el("div", { className: "card-top" }, [
              el("div", null, [
                el("h4", { className: "card-title", text: pick(meta.nameEn, meta.nameZh) + (l.qty > 1 ? " ×" + l.qty : "") }),
                el("div", { className: "card-sub", text: t("sellerLbl") + ": " + l.seller + " · " + l.expires_in_m + "m" })
              ]),
              el("span", { className: "badge badge-muted", style: { "border-color": rCol, color: rCol }, text: meta.rarity.toUpperCase() })
            ]),
            el("div", { className: "kv-grid" }, [
              el("div", { className: "kv-tile" }, [
                el("span", { className: "kv-label", text: t("currentBidLbl") }),
                el("span", { className: "kv-val accent-cyan", text: formatNC(l.current_bid) })
              ]),
              el("div", { className: "kv-tile" }, [
                el("span", { className: "kv-label", text: t("buyoutLbl") }),
                el("span", { className: "kv-val accent-amber", text: formatNC(l.buyout) })
              ])
            ]),
            el("span", { className: "badge badge-green", text: t("escrowTag") }),
            el("div", { className: "cards-grid-2" }, [buyBtn, bidBtn])
          ]));
        }
      }
    }

    // Crafting Recipes Workbench
    const recCount = g("market-recipes-count");
    if (recCount) recCount.textContent = STATE.recipes.length + " " + pick("Recipes", "項藍圖配方");

    const recGrid = g("market-recipes-grid");
    if (!recGrid) return;
    clearEl(recGrid);

    for (let i = 0; i < STATE.recipes.length; i++) {
      const rec = STATE.recipes[i];
      const outMeta = ITEM_META[rec.output_item_id] || { nameEn: rec.name_en, nameZh: rec.name_zh, rarity: "epic" };
      const rCol = rarityColor(outMeta.rarity);
      const ingKeys = Object.keys(rec.ingredients || {});
      let canCraftAll = true;
      const ingPills = [];

      for (let j = 0; j < ingKeys.length; j++) {
        const k = ingKeys[j];
        const need = Number(rec.ingredients[k]) || 1;
        const have = Number(STATE.citizen.inventory[k]) || 0;
        if (have < need) canCraftAll = false;
        const im = ITEM_META[k] || { nameEn: k, nameZh: k };
        ingPills.push(el("span", {
          className: "ingredient-pill " + (have >= need ? "has-enough" : "missing"),
          text: pick(im.nameEn, im.nameZh) + " " + have + "/" + need
        }));
      }

      const craftBtn = el("button", {
        type: "button",
        className: canCraftAll ? "btn btn-amber btn-block" : "btn btn-ghost btn-block",
        text: canCraftAll ? t("craftBtn") : t("missingPartsBtn"),
        disabled: !canCraftAll,
        on: {
          click: (function (rid) {
            return function () { handleCraftRecipe(rid); };
          })(rec.recipe_id)
        }
      });

      recGrid.appendChild(el("article", {
        className: "item-card",
        style: { "--card-accent": rCol }
      }, [
        el("div", { className: "card-accent-bar" }),
        el("div", { className: "card-top" }, [
          el("h4", { className: "card-title", text: pick(rec.name_en, rec.name_zh) }),
          el("span", { className: "badge badge-amber", text: "T" + (rec.tier || 2) })
        ]),
        el("div", { className: "ingredient-list" }, ingPills),
        craftBtn
      ]));
    }
  }

  function renderChronicleTab() {
    // Populate edition selector
    const edSel = g("chronicle-edition-select");
    if (edSel) {
      const currentVal = STATE.chronicleFilters.edition || "all";
      const editions = [];
      const seenEd = {};
      for (let i = 0; i < STATE.chronicleArticles.length; i++) {
        const edId = STATE.chronicleArticles[i].edition_id;
        if (edId && !seenEd[edId]) {
          seenEd[edId] = true;
          editions.push(edId);
        }
      }
      clearEl(edSel);
      edSel.appendChild(el("option", { value: "all", text: t("allEditions") }));
      for (let i = 0; i < editions.length; i++) {
        const opt = el("option", { value: editions[i], text: editions[i] });
        if (editions[i] === currentVal) opt.selected = true;
        edSel.appendChild(opt);
      }
      edSel.value = currentVal;
    }

    const q = STATE.chronicleFilters.search.trim().toLowerCase();
    const filtered = STATE.chronicleArticles.filter(function (art) {
      if (STATE.chronicleFilters.edition !== "all" && art.edition_id !== STATE.chronicleFilters.edition) return false;
      if (STATE.chronicleFilters.kind !== "all" && art.kind !== STATE.chronicleFilters.kind) return false;
      if (q) {
        const hay = (art.headline_en + " " + art.headline_zh + " " + art.body_en + " " + art.body_zh + " " + art.edition_id + " " + art.tags.join(" ")).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    const leadHost = g("chronicle-lead-container");
    const grid = g("chronicle-articles-grid");
    if (leadHost) clearEl(leadHost);
    if (grid) clearEl(grid);

    if (filtered.length === 0) {
      if (grid) grid.appendChild(el("div", { className: "item-card", text: t("noArticlesFound") }));
      return;
    }

    // Lead front-page story (highest importance)
    let leadIdx = 0;
    for (let i = 1; i < filtered.length; i++) {
      if (filtered[i].importance > filtered[leadIdx].importance) leadIdx = i;
    }
    const lead = filtered[leadIdx];

    if (leadHost) {
      const stars = "★".repeat(Math.max(1, Math.min(5, lead.importance || 4)));
      leadHost.appendChild(el("article", { className: "chronicle-lead-card" }, [
        el("div", { className: "card-top" }, [
          el("div", { className: "filter-strip" }, [
            el("span", { className: "badge badge-magenta", text: t("leadStoryTag") }),
            el("span", { className: "badge badge-cyan", text: pick(lead.kicker_en, lead.kicker_zh) }),
            el("span", { className: "badge badge-amber", text: lead.edition_id + " · " + cityName(lead.city_id) })
          ]),
          el("span", { className: "accent-amber mono", text: stars })
        ]),
        el("h3", { className: "chronicle-lead-headline", text: pick(lead.headline_en, lead.headline_zh) }),
        el("p", { className: "chronicle-body", text: pick(lead.body_en, lead.body_zh) }),
        el("div", { className: "card-sub mono", text: pick(lead.byline_en, lead.byline_zh) })
      ]));
    }

    if (!grid) return;
    for (let i = 0; i < filtered.length; i++) {
      if (i === leadIdx) continue;
      const art = filtered[i];
      const cityMeta = CITY_BY_ID[art.city_id] || CITIES[0];
      grid.appendChild(el("article", {
        className: "item-card",
        style: { "--card-accent": cityMeta.color }
      }, [
        el("div", { className: "card-accent-bar" }),
        el("div", { className: "card-top" }, [
          el("span", { className: "badge badge-cyan", text: pick(art.kicker_en, art.kicker_zh) }),
          el("span", { className: "badge badge-muted", text: art.edition_id })
        ]),
        el("h4", { className: "card-title", text: pick(art.headline_en, art.headline_zh) }),
        el("p", { className: "chronicle-body", style: { "font-size": "0.86rem" }, text: pick(art.body_en, art.body_zh) }),
        el("div", { className: "card-sub mono", text: cityName(art.city_id) + " · " + pick(art.byline_en, art.byline_zh) })
      ]));
    }
  }

  function renderPulseEvents() {
    const host = g("pulse-events-feed");
    const countNode = g("pulse-events-count");
    if (countNode) countNode.textContent = STATE.worldEvents.length + " " + pick("Events", "則即時動態");
    if (!host) return;
    clearEl(host);

    for (let i = 0; i < STATE.worldEvents.length; i++) {
      const ev = STATE.worldEvents[i];
      const cityMeta = CITY_BY_ID[ev.city_id] || CITIES[0];
      const timeLabel = new Date(ev.ts || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      host.appendChild(el("div", {
        className: "event-feed-item",
        style: { "border-left-color": cityMeta.color }
      }, [
        el("div", { className: "card-top" }, [
          el("span", { className: "badge badge-cyan", text: cityName(ev.city_id) + " · " + String(ev.kind).toUpperCase() }),
          el("span", { className: "card-sub mono", text: timeLabel })
        ]),
        el("div", { text: pick(ev.textEn, ev.textZh) })
      ]));
    }
  }

  function renderNpcsGrid() {
    const filterHost = g("npc-city-filters");
    if (filterHost) {
      clearEl(filterHost);
      filterHost.appendChild(el("button", {
        type: "button",
        className: "chip-btn" + (STATE.npcCityFilter === "all" ? " active" : ""),
        text: t("allCities") + " (" + STATE.npcs.length + ")",
        on: { click: function () { STATE.npcCityFilter = "all"; renderNpcsGrid(); } }
      }));
      for (let i = 0; i < CITIES.length; i++) {
        const c = CITIES[i];
        filterHost.appendChild(el("button", {
          type: "button",
          className: "chip-btn" + (STATE.npcCityFilter === c.id ? " active" : ""),
          text: pick(c.nameEn, c.nameZh),
          on: {
            click: (function (cid) {
              return function () { STATE.npcCityFilter = cid; renderNpcsGrid(); };
            })(c.id)
          }
        }));
      }
    }

    const badge = g("pulse-npcs-badge");
    if (badge) badge.textContent = STATE.npcs.length + " / 12 " + pick("Active", "活躍中");

    const grid = g("pulse-npcs-grid");
    if (!grid) return;
    clearEl(grid);

    const clk = computeClockNow();
    const curHour = clk.hourFloat;

    for (let i = 0; i < STATE.npcs.length; i++) {
      const npc = STATE.npcs[i];
      if (STATE.npcCityFilter !== "all" && npc.city_id !== STATE.npcCityFilter) continue;
      const cityMeta = CITY_BY_ID[npc.city_id] || CITIES[0];
      const era = computeAgeEra(npc.age);

      let activeSlot = npc.schedule[0];
      const slotNodes = [];
      for (let s = 0; s < npc.schedule.length; s++) {
        const slot = npc.schedule[s];
        const isNow = curHour >= slot.start && curHour < slot.end;
        if (isNow) activeSlot = slot;
        slotNodes.push(el("div", {
          className: "npc-slot" + (isNow ? " is-now" : ""),
          text: String(slot.start).padStart(2, "0") + "–" + String(slot.end).padStart(2, "0") + "h"
        }));
      }

      const currentActivity = STATE.lang === "zh"
        ? (npc.currentActivityZh || (activeSlot && activeSlot.zh) || "")
        : (npc.currentActivityEn || (activeSlot && activeSlot.en) || "");

      grid.appendChild(el("article", {
        className: "item-card",
        style: { "--card-accent": cityMeta.color }
      }, [
        el("div", { className: "card-accent-bar" }),
        el("div", { className: "card-top" }, [
          el("div", null, [
            el("h4", { className: "card-title", text: pick(npc.nameEn || npc.name, npc.nameZh || npc.name) }),
            el("div", { className: "card-sub", text: pick(npc.roleEn, npc.roleZh) + " · " + t("ageWord") + " " + npc.age + " (" + pick(era.nameEn, era.nameZh) + ")" })
          ]),
          el("span", { className: "badge badge-cyan", text: cityName(npc.city_id) })
        ]),
        el("div", { className: "kv-tile" }, [
          el("span", { className: "kv-label", text: t("nowDoingLbl") + " (" + clk.hhmm + ")" }),
          el("span", { className: "kv-val accent-amber", text: currentActivity })
        ]),
        el("div", { className: "npc-schedule-bar" }, slotNodes)
      ]));
    }
  }

  function renderAll() {
    renderStaticI18n();
    renderClockHero();
    renderWeatherStrip();
    renderPassport();
    renderPoliticsTab();
    renderSyndicatesTab();
    renderMarketTab();
    renderChronicleTab();
    renderPulseEvents();
    renderNpcsGrid();
  }

  // ==========================================================================
  // 10. TAB NAVIGATION, EVENT WIRING & BOOTSTRAP
  // ==========================================================================
  function switchSocietyTab(tabName) {
    const validTabs = ["politics", "syndicates", "market", "chronicle", "pulse"];
    const target = validTabs.indexOf(tabName) !== -1 ? tabName : "politics";
    STATE.activeTab = target;

    for (let i = 0; i < validTabs.length; i++) {
      const name = validTabs[i];
      const btn = g("tab-btn-" + name);
      const panel = g("panel-" + name);
      const isActive = name === target;
      if (btn) {
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", isActive ? "true" : "false");
      }
      if (panel) {
        panel.hidden = !isActive;
      }
    }

    try {
      window.localStorage.setItem(STORAGE_KEYS.ACTIVE_TAB, target);
    } catch (_err) {
      // Ignore storage error
    }
  }

  function toggleLanguage() {
    STATE.lang = STATE.lang === "en" ? "zh" : "en";
    try {
      window.localStorage.setItem(STORAGE_KEYS.LANG, STATE.lang === "zh" ? "zh-TW" : "en");
    } catch (_err) {
      // Ignore storage error
    }
    renderAll();
  }

  function bindEvents() {
    const langBtn = g("btn-lang-toggle");
    if (langBtn) langBtn.addEventListener("click", toggleLanguage);

    const mobileBtn = g("btn-mobile-menu");
    const mobilePanel = g("mobile-nav-panel");
    if (mobileBtn && mobilePanel) {
      mobileBtn.addEventListener("click", function () {
        const nextHidden = !mobilePanel.hidden;
        mobilePanel.hidden = nextHidden;
        mobileBtn.setAttribute("aria-expanded", nextHidden ? "false" : "true");
      });
    }

    const retryBtn = g("btn-retry-api");
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        STATE.apiBase = detectApiBase() || "";
        refreshAllLiveData();
        connectEventStream();
      });
    }

    // Society Tabs
    const tabBtns = document.querySelectorAll("[data-tab]");
    for (let i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener("click", function (ev) {
        const tName = ev.currentTarget.getAttribute("data-tab");
        switchSocietyTab(tName);
      });
    }

    // Passport & Auth Modal
    const openReg = g("btn-open-register");
    const openLog = g("btn-open-login");
    const logoutBtn = g("btn-logout");
    const closeAuth = g("btn-auth-close");
    const authModal = g("auth-modal");
    if (openReg) openReg.addEventListener("click", function () { openAuthModal("register"); });
    if (openLog) openLog.addEventListener("click", function () { openAuthModal("login"); });
    if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);
    if (closeAuth) closeAuth.addEventListener("click", closeAuthModal);
    if (authModal) {
      authModal.addEventListener("click", function (ev) {
        if (ev.target === authModal) closeAuthModal();
      });
    }

    const tabReg = g("auth-tab-register");
    const tabLog = g("auth-tab-login");
    if (tabReg) tabReg.addEventListener("click", function () { setAuthModalTab("register"); });
    if (tabLog) tabLog.addEventListener("click", function () { setAuthModalTab("login"); });

    const regAge = g("reg-age");
    const regAgeOut = g("reg-age-readout");
    if (regAge && regAgeOut) {
      regAge.addEventListener("input", function () {
        regAgeOut.textContent = t("ageWord") + " " + regAge.value;
      });
    }

    const regForm = g("register-form");
    const logForm = g("login-form");
    if (regForm) regForm.addEventListener("submit", handleRegisterSubmit);
    if (logForm) logForm.addEventListener("submit", handleLoginSubmit);

    // Longevity Clinic Modal
    const clinicQuick = g("btn-longevity-quick");
    const clinicClose = g("btn-clinic-close");
    const clinicModal = g("clinic-modal");
    const clinicUp = g("btn-clinic-upgrade");
    const clinicRb = g("btn-clinic-rebirth");
    if (clinicQuick) clinicQuick.addEventListener("click", openClinicModal);
    if (clinicClose) clinicClose.addEventListener("click", closeClinicModal);
    if (clinicUp) clinicUp.addEventListener("click", handleClinicUpgrade);
    if (clinicRb) clinicRb.addEventListener("click", handleDynastyRebirth);
    if (clinicModal) {
      clinicModal.addEventListener("click", function (ev) {
        if (ev.target === clinicModal) closeClinicModal();
      });
    }

    // Politics & Syndicate Forms
    const polForm = g("politics-register-form");
    if (polForm) polForm.addEventListener("submit", handleRegisterCandidate);

    const synForm = g("syndicate-create-form");
    if (synForm) synForm.addEventListener("submit", handleCreateSyndicate);

    // Market Filters
    const mSearch = g("market-search-input");
    const mCat = g("market-category-select");
    const mRar = g("market-rarity-select");
    const mSort = g("market-sort-select");
    if (mSearch) mSearch.addEventListener("input", function () { STATE.marketFilters.search = mSearch.value; renderMarketTab(); });
    if (mCat) mCat.addEventListener("change", function () { STATE.marketFilters.category = mCat.value; renderMarketTab(); });
    if (mRar) mRar.addEventListener("change", function () { STATE.marketFilters.rarity = mRar.value; renderMarketTab(); });
    if (mSort) mSort.addEventListener("change", function () { STATE.marketFilters.sort = mSort.value; renderMarketTab(); });

    // Chronicle Filters
    const cSearch = g("chronicle-search-input");
    const cEd = g("chronicle-edition-select");
    const cKind = g("chronicle-kind-select");
    if (cSearch) cSearch.addEventListener("input", function () { STATE.chronicleFilters.search = cSearch.value; renderChronicleTab(); });
    if (cEd) cEd.addEventListener("change", function () { STATE.chronicleFilters.edition = cEd.value; renderChronicleTab(); });
    if (cKind) cKind.addEventListener("change", function () { STATE.chronicleFilters.kind = cKind.value; renderChronicleTab(); });

    // Pulse Controls
    const pauseBtn = g("btn-pulse-pause");
    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        STATE.pulsePaused = !STATE.pulsePaused;
        pauseBtn.textContent = STATE.pulsePaused ? t("resumeStreamBtn") : t("pauseStreamBtn");
        if (!STATE.pulsePaused) renderPulseEvents();
      });
    }
    const refreshBtn = g("btn-pulse-refresh");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        refreshAllLiveData();
        showToast(pick("World telemetry refreshed.", "已同步最新永續世界狀態。"), "cyan");
      });
    }

    // Enter Game CTA handoff
    const enterBtn = g("btn-enter-game");
    if (enterBtn) {
      enterBtn.addEventListener("click", saveSession);
    }

    // ESC closes open modals
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        closeAuthModal();
        closeClinicModal();
      }
    });
  }

  function init() {
    try {
      const savedLang = window.localStorage.getItem(STORAGE_KEYS.LANG);
      if (savedLang && savedLang.toLowerCase().indexOf("zh") === 0) {
        STATE.lang = "zh";
      }
      const savedTab = window.localStorage.getItem(STORAGE_KEYS.ACTIVE_TAB);
      if (savedTab) {
        STATE.activeTab = savedTab;
      }
    } catch (_err) {
      // Ignore storage error
    }

    STATE.apiBase = detectApiBase();
    restoreSession();
    bindEvents();
    switchSocietyTab(STATE.activeTab);
    renderAll();

    // Start 1-second local smooth clock ticker + NPC active-slot sync
    STATE.clockTimer = window.setInterval(function () {
      renderClockHero();
      if (STATE.activeTab === "pulse") {
        renderNpcsGrid();
      }
    }, 1000);

    // Connect live REST + SSE (auto-falls back cleanly to polling or offline demo)
    refreshAllLiveData();
    connectEventStream();
  }

  window.V5WorldPortal = {
    API: API,
    I18N: I18N,
    CITIES: CITIES,
    SECTORS_CATALOG: SECTORS_CATALOG,
    DEFAULT_NPCS: DEFAULT_NPCS,
    STATE: STATE
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
