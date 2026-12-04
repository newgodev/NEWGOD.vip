/* ==========================================================================
   GTA NEON CITY V5: MEGAWORLD — Interactive Bilingual Player Wiki Engine
   Zero External CDN Dependencies · Pure Vanilla JS · Instant Search & Filter
   Bilingual EN / 繁體中文 · Live 1h=12h World Clock · Age 1->500 · 9 Neural AIs
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Language State & UI Strings (English & Traditional Chinese)
     ------------------------------------------------------------------------ */
  var STORAGE_LANG_KEY = 'neon_v5_lang';
  var LEGACY_LANG_KEY = 'neon_v5_store_lang';

  var UI_TEXT = {
    en: {
      pageTitle: 'Player Wiki & World Encyclopedia — GTA NEON CITY V5: MEGAWORLD',
      searchPlaceholder: 'Search cities, Age 500, 1h=12h, Heists, Cop, Parkour, Syndicates, Auction House, APEX, SWAT, Stripe...',
      showingPrefix: 'Showing',
      showingOf: 'of',
      showingSuffix: 'entries',
      expandMore: 'Deep-Dive Specs',
      collapseMore: 'Hide Details',
      copyCmd: 'Copy Command',
      copiedToast: 'Copied to clipboard!',
      ageLabel: 'Age',
      clockPhase: 'Phase',
      clockDaylight: 'Daylight',
      clockScaleNote: '2 Real Hours = 1 In-Game Day',
      eraMetricSkill: 'Skill / Empire Mult',
      eraMetricClinic: 'Recommended Clinic',
      eraMetricRebirth: 'Dynasty Rebirth',
      rebirthLocked: 'Unlocks at Age 500',
      rebirthReady: 'READY! Gen N+1 (+10%/Gen)',
      protectedNote: 'Police Bust Protected',
      normalHeatNote: 'Standard NCPD Heat',
      flowSteps: [
        { num: 'STEP 01', title: 'High-Speed Entry', desc: 'Exceed 125 speed and trigger Drift (Space/Shift) with lateral slip > 38 to ignite charge.' },
        { num: 'STEP 02', title: 'Clean Charge (>=0.30)', desc: 'Hold smooth angle without wall-slamming; slip builds driftCharge up to 1.60 safely.' },
        { num: 'STEP 03', title: 'Clean Release Slingshot', desc: 'Straighten out cleanly to advance Flow x1→x10 (+115+15×Flow boost, +Nitro, +7% EMP).' },
        { num: 'STEP 04', title: '0-Exploit Clamps', desc: 'Stationary spinning gives 0 Flow; hard velocity & finite_or() NaN guards lock fairness.' }
      ]
    },
    'zh-TW': {
      pageTitle: '玩家維基與世界百科全書 — GTA NEON CITY V5: MEGAWORLD',
      searchPlaceholder: '搜尋六大城市、500 歲、1h=12h、劫案、警界、跑酷、幫派、拍賣行、APEX、SWAT、Stripe...',
      showingPrefix: '目前顯示',
      showingOf: '/',
      showingSuffix: '筆百科條目',
      expandMore: '展開進階數據',
      collapseMore: '收合詳細內容',
      copyCmd: '複製指令',
      copiedToast: '已複製到剪貼簿！',
      ageLabel: '年齡',
      clockPhase: '時段',
      clockDaylight: '日照強度',
      clockScaleNote: '現實 2 小時 = 遊戲 1 整天',
      eraMetricSkill: '技能 / 帝國倍率',
      eraMetricClinic: '建議長壽診所階級',
      eraMetricRebirth: '500 歲王朝轉生',
      rebirthLocked: '滿 500 歲解鎖轉生',
      rebirthReady: '可執行！世代 N+1（+10%/代）',
      protectedNote: '受免於警方逮捕保護',
      normalHeatNote: '承受完整 NCPD 警力熱度',
      flowSteps: [
        { num: '步驟 01', title: '高速切入甩尾', desc: '車速超過 125 時啟動甩尾（Space/Shift），側滑速度 > 38 才開始累積充能。' },
        { num: '步驟 02', title: '潔淨充能 (>=0.30)', desc: '保持流暢過彎且不撞牆磨邊，側滑率將安全累積 driftCharge 至 1.60。' },
        { num: '步驟 03', title: '回正彈射升階', desc: '潔淨回正即推進 Flow x1→x10（彈射加速 +115+15×層數、補氮氣與 +7% EMP）。' },
        { num: '步驟 04', title: '零漏洞硬體鎖護', desc: '原地畫圓或連點零收益；硬極速鎖定與 finite_or() 防 NaN 確保全球公平。' }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     2. Interactive Simulator Datasets (1h=12h Clock, 6 Life Eras, 4 AUTO Tiers)
     ------------------------------------------------------------------------ */
  var DEFAULT_EPOCH_UNIX = 1704067200; // 2024-01-01T00:00:00Z
  var TIME_SCALE = 12.0; // Exact 1 real hour = 12 in-game hours
  var IN_GAME_DAYS_PER_YEAR = 12; // Neon Calendar default: 12 days/year = +1 Age per 24 real hours

  var PHASE_NAMES = {
    dawn: { en: 'Dawn (05:00-07:00)', zh: '破曉黎明 (05:00-07:00)' },
    morning: { en: 'Morning (07:00-12:00)', zh: '賽博清晨 (07:00-12:00)' },
    afternoon: { en: 'Afternoon (12:00-17:00)', zh: '炙陽午後 (12:00-17:00)' },
    sunset: { en: 'Sunset (17:00-20:00)', zh: '霓虹黃昏 (17:00-20:00)' },
    neon_night: { en: 'Neon Night (20:00-05:00)', zh: '霓虹永夜 (20:00-05:00)' }
  };

  var LIFE_ERAS = [
    {
      index: 1,
      id: 'neon_kid',
      minAge: 1,
      maxAge: 12,
      nameEn: 'Neon Kid',
      nameZh: '霓虹幼童',
      badgeClass: 'badge-free',
      summaryEn: 'Arcade, drone toys, standalone quests, pocket allowance, and full protection from NCPD police busts (stamina 0.90x).',
      summaryZh: '電玩街機、無人機玩具、校園任務、零用錢津貼，並受免於 NCPD 警方逮捕保護（體力倍率 0.90x）。',
      skillMult: '1.0x',
      prestigeMult: '1.0x',
      clinicEn: 'Tier 0 · Baseline Organic ($0)',
      clinicZh: '0 階 · 原生有機體 ($0)',
      protected: true
    },
    {
      index: 2,
      id: 'street_youth',
      minAge: 13,
      maxAge: 17,
      nameEn: 'Street Youth',
      nameZh: '街頭少年',
      badgeClass: 'badge-core',
      summaryEn: 'Part-time jobs, rooftop parkour chains, hover-board riding, learner driving permit, and underground hack clubs.',
      summaryZh: '解鎖打工兼職、屋頂跑酷連段、懸浮滑板、實習駕照與地下駭客社團。',
      skillMult: '1.0x',
      prestigeMult: '1.0x',
      clinicEn: 'Tier 0 · Baseline Organic ($0)',
      clinicZh: '0 階 · 原生有機體 ($0)',
      protected: false
    },
    {
      index: 3,
      id: 'prime_adult',
      minAge: 18,
      maxAge: 60,
      nameEn: 'Prime Adult',
      nameZh: '黃金壯年',
      badgeClass: 'badge-core',
      summaryEn: 'Full driving license, buy cars/businesses/real estate, 3-phase Grand Heists, Cop Career, and Neon Stock Exchange trading.',
      summaryZh: '取得正式駕照，全面解鎖購車、置產經營、三階段大型劫案、警界生涯與霓虹股市操盤。',
      skillMult: '1.0x',
      prestigeMult: '1.0x',
      clinicEn: 'Tier 0-1 · Telomere Prep ($25k)',
      clinicZh: '0-1 階 · 端粒穩定準備 ($25k)',
      protected: false
    },
    {
      index: 4,
      id: 'cyber_veteran',
      minAge: 61,
      maxAge: 150,
      nameEn: 'Cyber Veteran',
      nameZh: '賽博老將',
      badgeClass: 'badge-pro',
      summaryEn: 'Cyber-Longevity Clinic upgrades maintain peak vitality; unlocks Syndicate Leadership and Corporate CEO Perks.',
      summaryZh: '透過賽博長壽診所維持巔峰體能，解鎖黑幫領袖權限與企業總裁特權。',
      skillMult: '1.0x',
      prestigeMult: '1.0x',
      clinicEn: 'Tier 2 · Nano-Vascular Mesh ($75k)',
      clinicZh: '2 階 · 奈米血管網格 ($75k)',
      protected: false
    },
    {
      index: 5,
      id: 'bio_synthetic_immortal',
      minAge: 151,
      maxAge: 350,
      nameEn: 'Bio-Synthetic Immortal',
      nameZh: '生化永生者',
      badgeClass: 'badge-hybrid',
      summaryEn: 'Neural Overclock grants +20% skill payouts, Full Cyborg Stamina (1.50x), and Multi-City Political & Economic Influence.',
      summaryZh: '神經超頻帶來 +20% 技能收益、完整義體耐力 (1.50x) 與跨六大城市政治經濟影響力。',
      skillMult: '1.20x (+20%)',
      prestigeMult: '1.0x',
      clinicEn: 'Tier 4 · Bio-Neural Chassis ($500k)',
      clinicZh: '4 階 · 生化神經骨架 ($500k)',
      protected: false
    },
    {
      index: 6,
      id: 'mythic_neon_ancient',
      minAge: 351,
      maxAge: 500,
      nameEn: 'Mythic Neon Ancient',
      nameZh: '霓虹傳說古神',
      badgeClass: 'badge-pro',
      summaryEn: 'Living Legend Monument erected across all 6 cities, 2.0x Passive Empire Prestige, and Age 500 Dynasty Rebirth eligibility.',
      summaryZh: '六大城市豎立活體傳說紀念碑、2.0x 雙倍被動帝國聲望，滿 500 歲可啟動王朝轉生。',
      skillMult: '1.20x (+20%)',
      prestigeMult: '2.0x (Double)',
      clinicEn: 'Tier 5 · Mythic Chrono-Core ($1.25M)',
      clinicZh: '5 階 · 神話級永生核心 ($1.25M)',
      protected: false
    }
  ];

  var AUTO_TIERS = {
    normal: {
      level: 'LV.1',
      tierBadgeEn: 'FREE CORE BASE',
      tierBadgeZh: '核心基礎版免費內建',
      badgeClass: 'badge-free',
      titleEn: 'Normal AUTO AI (Smooth PPO Street Pilot)',
      titleZh: 'Normal 普通 AUTO AI（平穩 PPO 街道自動駕駛）',
      descEn: 'Clean lane-keeping, conservative braking before intersections, reliable waypoint tracking, and zero-collision cruising across Downtown & Harbor. Ideal for learning city topology and hands-free sightseeing.',
      descZh: '主打平順車道維持、路口提前煞車、穩定路徑點導航與零碰撞巡航，最適合新手熟悉霓虹市中心與海港碼頭路網，或啟動免手控城市巡覽。',
      statsEn: [
        ['Target Flow Tier', 'x1 - x3 Steady'],
        ['Cornering Style', 'Grip-First / Low Slip'],
        ['Unlock SKU', 'core_base ($0 FREE)'],
        ['0-Exploit Guard', 'Strict Speed & Slip Clamps']
      ],
      statsZh: [
        ['目標連段層級', 'x1 - x3 穩定連段'],
        ['過彎策略', '抓地優先 / 低側滑'],
        ['解鎖版本', 'core_base ($0 永久免費)'],
        ['零漏洞保護', '嚴格極速與側滑上限']
      ]
    },
    crazy: {
      level: 'LV.2',
      tierBadgeEn: 'AI APEX PACK',
      tierBadgeZh: 'AI APEX 神經擴充包',
      badgeClass: 'badge-pro',
      titleEn: 'Crazy AUTO AI (High-Entropy Stunt & Freestyle Brain)',
      titleZh: 'Crazy 狂野 AUTO AI（高熵特技與自由混戰神經大腦）',
      descEn: 'Maximizes spectacle: late-braking hairpins, aggressive ramp air-stunt launches, daring traffic threading, and spontaneous drift chains designed for stunt runs and chaotic sandbox mayhem.',
      descZh: '將街頭張力拉滿：延遲煞車切入髮夾彎、主動衝上飛車跳台賺取騰空加成、貼身鑽車縫與高頻率甩尾，專為特技與沙盒混戰打造。',
      statsEn: [
        ['Target Flow Tier', 'x4 - x7 Aggressive'],
        ['Cornering Style', 'High-Angle Drift & Jumps'],
        ['Unlock SKU', 'ai_apex_pack / Founder'],
        ['0-Exploit Guard', 'No Wall-Grind Bonus']
      ],
      statsZh: [
        ['目標連段層級', 'x4 - x7 激進連段'],
        ['過彎策略', '大角度甩尾與飛躍跳台'],
        ['解鎖版本', 'ai_apex_pack / 創始全通證'],
        ['零漏洞保護', '撞牆磨邊立即斷充能']
      ]
    },
    god: {
      level: 'LV.3',
      tierBadgeEn: 'AI APEX PACK',
      tierBadgeZh: 'AI APEX 神經擴充包',
      badgeClass: 'badge-pro',
      titleEn: 'GOD AUTO AI (Master Racing & Arena Showdown Brain)',
      titleZh: 'GOD 戰神 AUTO AI（大師級競速與頭目競技場大腦）',
      descEn: 'Deterministic apex-hugging trajectory planner with proactive Nitro/EMP budgeting, slipstream timing, and multi-phase boss showdown combat spacing without any unfair rubber-banding.',
      descZh: '確定性切彎最佳化路徑規劃，精算氮氣與 EMP 能量分配、尾流超車與多階段頭目壓迫站位，全程零作弊橡皮筋機制、純粹憑實力對決。',
      statsEn: [
        ['Target Flow Tier', 'x7 - x9 Master'],
        ['Cornering Style', 'Optimal Apex / Zero Waste'],
        ['Unlock SKU', 'ai_apex_pack / Founder'],
        ['0-Exploit Guard', 'Zero Rubber-Banding']
      ],
      statsZh: [
        ['目標連段層級', 'x7 - x9 大師連段'],
        ['過彎策略', '極致切彎 / 零浪費'],
        ['解鎖版本', 'ai_apex_pack / 創始全通證'],
        ['零漏洞保護', '絕無作弊橡皮筋加速']
      ]
    },
    apex: {
      level: 'LV.4',
      tierBadgeEn: '20H COLAB GPU NEURAL BRAIN',
      tierBadgeZh: '20 小時 GPU 強化學習巔峰大腦',
      badgeClass: 'badge-hybrid',
      titleEn: 'APEX AUTO AI (20h GPU Trained Flow-Chain & Nemesis Brain)',
      titleZh: 'APEX 巔峰 AUTO AI（20 小時 GPU 訓練連段與宿敵適應大腦）',
      descEn: 'Trained across 20-hour Google Colab GPU PPO runs: chains clean x1→x10 APEX Flow-Chain slingshots (+45% top speed), links air stunts to refresh flowTimer, and adapts counter-tactics to your favorite routes and loadouts.',
      descZh: '歷經 Google Colab 20 小時 GPU PPO 強化學習訓練：能無縫串聯潔淨 x1→x10 APEX Flow-Chain 彈射（最高 +45% 極速）、結合飛車跳台續時，並記憶玩家慣用路線進行宿敵反制。',
      statsEn: [
        ['Target Flow Tier', 'x10 Sustained (+45% Speed)'],
        ['Cornering Style', 'Clean Release Slingshot Loop'],
        ['Unlock SKU', 'ai_apex_pack / Founder'],
        ['0-Exploit Guard', '100% Rule-Identical Physics']
      ],
      statsZh: [
        ['目標連段層級', '常駐 x10（+45% 極速）'],
        ['過彎策略', '潔淨回正彈射循環'],
        ['解鎖版本', 'ai_apex_pack / 創始全通證'],
        ['零漏洞保護', '與玩家共用相同物理規則']
      ]
    }
  };

  /* ------------------------------------------------------------------------
     3. Section Metadata & Comprehensive Bilingual Encyclopedia Database
     ------------------------------------------------------------------------ */
  var SECTIONS = [
    {
      id: 'cities',
      code: 'CHAPTER 01',
      titleEn: '6 Cities Guide — Megalopolis Sectors, Landmarks & Vehicles',
      titleZh: '第一章：六大城市指南 — 區域地標、核心特色與專屬載具'
    },
    {
      id: 'lifespan',
      code: 'CHAPTER 02',
      titleEn: 'Age 1 → Age 500 & 1h=12h Persistent World Clock Guide',
      titleZh: '第二章：1 → 500 歲壽命系統與 1h=12h 持久化世界時鐘'
    },
    {
      id: 'pillars',
      code: 'CHAPTER 03',
      titleEn: '11 Pillars / 200+ Play Ways — Beyond Driving Starter Guide',
      titleZh: '第三章：11 大支柱與 200+ 玩法 — 超越開車的完整新手進階指南'
    },
    {
      id: 'neural_ai',
      code: 'CHAPTER 04',
      titleEn: '9 Neural AI Models & 0-Exploit APEX Flow-Chain Manual',
      titleZh: '第四章：9 大神經網路 AI 模型與零漏洞 APEX Flow-Chain 連段手冊'
    },
    {
      id: 'store_faq',
      code: 'CHAPTER 05',
      titleEn: 'Free vs Pro Store FAQ, Open-Source GitHub Guide & Troubleshooting',
      titleZh: '第五章：免費 vs Pro 商城常見問答、GitHub 開源指南與疑難排解'
    }
  ];

  var ENTRIES = [
    /* ======================== 1. SIX CITIES GUIDE ======================== */
    {
      id: 'city-downtown',
      category: 'cities',
      code: 'SECTOR 01 · (0, 0)',
      accent: '#00f0ff',
      badgeEn: 'FREE CORE',
      badgeZh: '免費核心城',
      badgeClass: 'badge-free',
      titleEn: 'Neon Downtown (Glass Skyscraper Core)',
      titleZh: '霓虹市中心 Neon Downtown（摩天玻璃核心區）',
      summaryEn: 'The glowing vertical heart of the 3,600m × 2,400m Megalopolis. Rain-slick drift avenues, corporate megatowers, Cyber Police HQ, and the live Neon Stock Exchange.',
      summaryZh: '座落於 3,600m × 2,400m 六城大都會的正中央，集結雨夜甩尾大道、巨企摩天大樓、賽博警政總部與霓虹證券交易所。',
      kvEn: [
        ['Grid & Access', 'Center (1,0) · 12×12 Blocks · FREE'],
        ['Police Heat / Traffic', '1.45× High Heat (★★★★★) · 95% Dense'],
        ['Stock Ticker / Weather', 'NEONCORP · Neon Rain (45%)'],
        ['District Play Ways', '42 Curated Activities · 75 m/s Cap']
      ],
      kvZh: [
        ['座標與開放等級', '中央 (1,0) · 12×12 街區 · 永久免費'],
        ['警力熱度 / 車流', '1.45× 高警戒 (★★★★★) · 95% 密集車流'],
        ['掛牌股號 / 天氣', 'NEONCORP · 霓虹雨夜 (45%)'],
        ['區域專屬玩法', '42 項核心活動 · 75 m/s 街道速限']
      ],
      bulletsEn: [
        'Landmarks: Nexus Stock Tower (215m), Central Reserve Vaults, Aegis Corporate Spire, Prism Hologram Plaza, Skyline Executive Helideck, Neon Central Metro Terminal & Cyber Police HQ.',
        'Specialties: Midnight drift chains, 5-star cop chases, Central Bank & Reserve Vault heists, rooftop grapple ambushes, traffic-light grid hijacks, and live #neon-city NPC chat hubs.',
        'Signature Vehicles: Apex Cyber Interceptor, Executive Armored Limo, Neon Hover-Bike, Kurogane GT-R Drift, NCPD Interceptor.'
      ],
      bulletsZh: [
        '核心地標：紐克斯證券摩天塔 (215m)、中央金庫堡壘、宙斯盾企業總部、稜鏡全息廣場、天際線高空停機坪、霓虹中央磁浮總站與賽博警政總部。',
        '區域特色：雨夜高速連段甩尾、五星警匪追逐、中央金庫劫案、屋頂鉤索奇襲、路口紅綠燈電網駭控與 #neon-city 市民即時互動核心。',
        '代表載具：APEX 賽博攔截者、高階防彈禮車、霓虹懸浮摩托、黑鋼 GT-R 甩尾跑車、NCPD 警用攔截車。'
      ],
      deepEn: 'Starter Tip: Neon Downtown is anchored at world origin (0, 0) with direct 200m Highway Bridges west to Harbor Docks, east to Oasis Casino, and north to Sakura Oldtown. Start your Tycoon portfolio here with a Nightclub or Ramen Chain while shorting NEONCORP right before executing a Vault Heist!',
      deepZh: '新手秘訣：霓虹市中心位於世界原點 (0, 0)，透過 200 公尺跨海／高架橋直連海港碼頭（西）、綠洲賭城（東）與櫻花舊城（北）。建議初期在此購入夜總會或拉麵連鎖建立現金流，並於執行金庫劫案前佈局 NEONCORP 股票波段！',
      tags: ['Downtown', 'Neon Downtown', 'NEONCORP', 'Landmarks', 'Free', 'Police HQ']
    },
    {
      id: 'city-harbor',
      category: 'cities',
      code: 'SECTOR 02 · (-1200, 0)',
      accent: '#38bdf8',
      badgeEn: 'FREE CORE',
      badgeZh: '免費核心城',
      badgeClass: 'badge-free',
      titleEn: 'Harbor Docks / Container Port (Marine & Smuggling Hub)',
      titleZh: '海港碼頭 Harbor Docks（深水貨櫃與海運走私港）',
      summaryEn: 'Floodlit automated container crane yards, misty smuggling piers, retractable drawbridges, and deepwater Neon Bay hydrofoil channels.',
      summaryZh: '探照燈自動貨櫃吊臂、濃霧走私暗碼頭、液壓開合大橋與深水霓虹灣水翼快艇航道構成的港灣經濟重鎮。',
      kvEn: [
        ['Grid & Access', 'South-West (0,0) · 10×10 Blocks · FREE'],
        ['Police Heat / Traffic', '0.85× Lower Heat (★★★☆☆) · 65% Flow'],
        ['Stock Ticker / Weather', 'HARBORX · Cyber Fog (40%)'],
        ['District Play Ways', '34 Curated Activities · 95 m/s Speedway']
      ],
      kvZh: [
        ['座標與開放等級', '西南區 (0,0) · 10×10 街區 · 永久免費'],
        ['警力熱度 / 車流', '0.85× 中低警戒 (★★★☆☆) · 65% 車流'],
        ['掛牌股號 / 天氣', 'HARBORX · 賽博海霧 (40%)'],
        ['區域專屬玩法', '34 項港灣活動 · 95 m/s 濱海大道']
      ],
      bulletsEn: [
        "Landmarks: Titan Cargo Crane Yard (Container Terminal 9), Smuggler's Pier 9, Seafront Turbo Speedway (420m straight), Cryo-Freight Container Depot, Cyber Harbor Lighthouse, Harbor Quay Metro Station.",
        'Specialties: Speedboat hydroplane carving, submarine contraband salvage dives, remote harbor crane hijacks, drawbridge stunt jumps, customs contraband busts, and port logistics arbitrage.',
        'Signature Vehicles: Heavy Container Hauler, Smuggler Hydro-Skiff / Neon Hydrofoil Speedboat, Port Forklift Mech, Harbor Mini-Sub.'
      ],
      bulletsZh: [
        '核心地標：泰坦巨型貨櫃吊車區（九號碼頭）、九號走私暗碼頭、濱海渦輪極速大道（420m 大直線）、低溫貨櫃物流倉、賽博港灣燈塔與貨櫃港磁浮站。',
        '區域特色：水翼快艇貼浪操駕、迷你潛艇深海打撈、遠端駭控貨櫃吊臂封鎖警車、開合大橋飛車跳躍、海關查緝與港口低買高賣貿易。',
        '代表載具：重型貨櫃聯結車、走私水翼快艇、港口重裝堆高機甲、港灣迷你潛艇。'
      ],
      deepEn: 'Pro Tip: Harbor Docks has forgiving 0.85× police response and the 420m Seafront Turbo Speedway — making it the best free training ground for mastering x1→x10 APEX Flow-Chain releases and SpeedboatPhysics water-zone carving.',
      deepZh: '進階技巧：海港碼頭警力反應倍率僅 0.85×，且擁有長達 420 公尺的濱海渦輪極速大道，是免費版玩家練習 x1→x10 APEX 連段回正與快艇水上浮力物理的最佳練兵場。',
      tags: ['Harbor', 'Harbor Docks', 'HARBORX', 'Speedboat', 'Smuggling', 'Free']
    },
    {
      id: 'city-foundry',
      category: 'cities',
      code: 'SECTOR 03 · (-1200, +1200)',
      accent: '#ff9f1c',
      badgeEn: 'FREE ROAM / PRO ENDGAME',
      badgeZh: '免費探索 / 擴充終局',
      badgeClass: 'badge-hybrid',
      titleEn: 'Skybridge Foundry (Industrial Steel & Mech District)',
      titleZh: '天橋鑄造廠 Skybridge Foundry（鋼鐵高架與機甲工業城）',
      summaryEn: 'Multi-tier steel skybridges, roaring arc-furnace smelters, automated mech assembly lines, maglev freight viaducts, and 3D drone swarm corridors.',
      summaryZh: '多層鋼構空中天橋、轟鳴電弧煉鋼爐、自動化機甲組裝線、磁浮貨運高架與立體無人機蜂群空域交織的重工業要塞。',
      kvEn: [
        ['Grid & Access', 'North-West (0,1) · 10×10 Blocks · Hybrid'],
        ['Police Heat / Traffic', '0.95× Heat (★★★★☆) · 70% Heavy Rig'],
        ['Stock Ticker / Weather', 'FOUNDRY_IND · Smog Ash (40%)'],
        ['District Play Ways', '32 Curated Activities · 85 m/s Viaducts']
      ],
      kvZh: [
        ['座標與開放等級', '西北區 (0,1) · 10×10 街區 · 探索免費/終局擴充'],
        ['警力熱度 / 車流', '0.95× 工業戒備 (★★★★☆) · 70% 重卡車流'],
        ['掛牌股號 / 天氣', 'FOUNDRY_IND · 熔爐煙塵 (40%)'],
        ['區域專屬玩法', '32 項工業活動 · 85 m/s 立交高架']
      ],
      bulletsEn: [
        'Landmarks: Crucible Arc-Furnace Mill (Plasma Smelter Core), Twin-Tier Skyway Interchange, Ironclad Freight Rail Yard, Molten Slag Refinery, Foundry Gantry Arena, Foundry Transit Depot.',
        'Specialties: Moving Maglev Vault Train robberies, Heavy Mech demolition brawls (18m jump-jets & 12m shockwave stomp), Cyber Garage Dyno Tuning, wingsuit skybridge threading, and Drone Swarm EMP hacking.',
        'Signature Vehicles: Armored Slag Dozer, Rail Flatbed Runner, Turbo Scrap Buggy, Heavy Mech Loader, Swarm Recon Drone.'
      ],
      bulletsZh: [
        '核心地標：熔爐電弧煉鋼廠（電漿熔爐核心）、雙層高架立交樞紐、鐵甲重載調車場、熔渣精煉高塔群、工業龍門架競技場與工業區磁浮樞紐。',
        '區域特色：高速磁浮運鈔列車劫案、重裝機甲格鬥競技場（18m 噴射跳躍與 12m 震波重踏）、賽博車庫馬力機調校、飛鼠裝穿天橋與蜂群無人機駭控。',
        '代表載具：裝甲熔渣推土車、軌道平臺飛車、渦輪廢土越野車、重型裝載機甲、蜂群偵察無人機。'
      ],
      deepEn: 'Engineering Highlight: Skybridge Foundry showcases ArmoredMechPhysics (1,200 Armor, 75% armor mitigation, 12m stomp shockwave) and vertical double-deck steel ramps linking south to Harbor Docks and east to Sakura Oldtown.',
      deepZh: '系統亮點：天橋鑄造廠是體驗 ArmoredMechPhysics 重裝機甲（1,200 護甲、75% 減傷與 12 公尺範圍震波踐踏）與雙層高架立體飆速的最佳舞台，向南連接海港、向東直通櫻花舊城。',
      tags: ['Foundry', 'Skybridge Foundry', 'FOUNDRY_IND', 'Mech', 'Drones', 'Maglev']
    },
    {
      id: 'city-sakura',
      category: 'cities',
      code: 'SECTOR 04 · (0, +1200)',
      accent: '#ff2a85',
      badgeEn: 'FREE ROAM / PRO ENDGAME',
      badgeZh: '免費探索 / 擴充終局',
      badgeClass: 'badge-hybrid',
      titleEn: 'Sakura Oldtown (Cyber Lantern Market & Touge Alleys)',
      titleZh: '櫻花舊城 Sakura Oldtown（賽博燈籠夜市與山道古城）',
      summaryEn: 'Dense 14×14 cybernetic lantern alleys, holographic cherry-blossom pagodas, tight mountain touge hairpins, rooftop parkour grids, and Kitsune Tea Syndicate turf.',
      summaryZh: '高密度 14×14 賽博燈籠古巷、全像櫻花五重塔、狹窄山道髮夾彎、屋頂跑酷街區與狐面茶屋幫派總堂交織的新舊融合古城。',
      kvEn: [
        ['Grid & Access', 'North-Center (1,1) · 14×14 Compact · Hybrid'],
        ['Police Heat / Traffic', '1.10× Heat (★★★☆☆) · 55% Narrow Flow'],
        ['Stock Ticker / Weather', 'SAKURA_TECH · Petal Mist (40%)'],
        ['District Play Ways', '38 Curated Activities · 60 m/s Touge']
      ],
      kvZh: [
        ['座標與開放等級', '中北區 (1,1) · 14×14 緊湊古巷 · 探索免費/終局擴充'],
        ['警力熱度 / 車流', '1.10× 古城巡邏 (★★★☆☆) · 55% 窄巷車流'],
        ['掛牌股號 / 天氣', 'SAKURA_TECH · 櫻花霧雨 (40%)'],
        ['區域專屬玩法', '38 項古城活動 · 60 m/s 山道技術彎']
      ],
      bulletsEn: [
        'Landmarks: Lantern Cyber-Night Market, Underground Crimson Dojo, Sakura Rooftop Parkour District, Neon Pagoda Data-Shrine (62m), Hologram Koi Canal Alley, Torii Gate Metro Station.',
        'Specialties: Midnight Touge drift duels, 3D rooftop parkour momentum chains, Underground Boxing & Neon Katana duels, Cyber Mahjong & Rhythm arcades, and Syndicate turf diplomacy.',
        'Signature Vehicles: Drift Touge Coupe, Lantern Cyber Scooter, Neon Rickshaw GT, Slim Hover-Bike (0.72m hull radius built for alleys).'
      ],
      bulletsZh: [
        '核心地標：燈籠賽博夜市街、地下赤紅武道格鬥館、櫻花屋頂跑酷街區、霓虹五重塔數據神社 (62m)、全息錦鯉運河巷與鳥居古城磁浮站。',
        '區域特色：午夜山道髮夾甩尾單挑、三維屋頂跑酷連鎖動能、地下拳擊與武士刀決鬥、賽博麻將與節奏電玩，以及幫派地盤外交。',
        '代表載具：山道甩尾雙門跑車、燈籠賽博速克達、霓虹人力車 GT、超窄車身懸浮摩托（0.72m 半徑專為鑽巷設計）。'
      ],
      deepEn: 'Mobility Mastery: Sakura Oldtown is engineered for ParkourEngine (wall-run → vault → grapple-zip across pagoda eaves) and HoverBikePhysics (0.8-4.5m hover glide with 110 m/s boost-dash through neon lantern alleys).',
      deepZh: '機動攻略：櫻花舊城專為 ParkourEngine 跑酷（飛檐走壁→翻越→鉤索滑行）與 HoverBikePhysics 懸浮摩托（0.8-4.5m 低空滑行與 110 m/s 衝刺）量身打造。',
      tags: ['Sakura Oldtown', 'SAKURA_TECH', 'Parkour', 'Touge', 'Hover-Bike', 'Dojo']
    },
    {
      id: 'city-oasis',
      category: 'cities',
      code: 'SECTOR 05 · (+1200, 0)',
      accent: '#ffb800',
      badgeEn: '6-CITY MEGAWORLD PACK',
      badgeZh: '6 城大世界擴充包',
      badgeClass: 'badge-pro',
      titleEn: 'Oasis Casino Strip (High-Roller Resorts & Mirage Vault)',
      titleZh: '綠洲賭城 Oasis Casino（豪客度假大道與幻影金庫）',
      summaryEn: 'Gilded hologram fountains, luxury skyline penthouse helipads, superyacht marinas, wide 110 m/s hypercar boulevards, and the 5-stage Grand Mirage Mega-Vault.',
      summaryZh: '鎏金全像噴泉、奢華頂樓停機坪群、超級遊艇碼頭、寬闊 110 m/s 超跑大道，以及五階段終極「幻影超級金庫」劫案所在地。',
      kvEn: [
        ['Grid & Access', 'South-East (2,0) · 8×8 Grand Blocks · PRO'],
        ['Police Heat / Traffic', '1.35× VIP Security (★★★★★) · 85% Luxury'],
        ['Stock Ticker / Weather', 'OASIS_ENT · Clear / Heat Shimmer'],
        ['District Play Ways', '36 Curated Activities · 110 m/s Strip']
      ],
      kvZh: [
        ['座標與開放等級', '東南區 (2,0) · 8×8 宏偉街區 · 擴充解鎖'],
        ['警力熱度 / 車流', '1.35× 貴賓重兵 (★★★★★) · 85% 豪車車流'],
        ['掛牌股號 / 天氣', 'OASIS_ENT · 晴空與熱浪幻影'],
        ['區域專屬玩法', '36 項豪客活動 · 110 m/s 黃金大道']
      ],
      bulletsEn: [
        'Landmarks: Grand Mirage Mega-Casino (148m), Aurelia Superyacht Marina, Eclipse Penthouse Helipads (156m), Velvet Crown Resort Tower, Golden Neon Casino Strip, Oasis VIP Metro Concourse.',
        'Specialties: 5-Stage Grand Mirage Vault Heist (silent ghost clear grants 2× loot!), Virtual-Cash Neon Blackjack & Poker tables (zero real-money value), Penthouse Nightclub CEO empire, and VIP chopper extractions.',
        'Signature Vehicles: Gold Hypercar V12 (Aurelia), VIP Penthouse Chopper (0-85m altitude), Marina Jet-Yacht, Armored Executive Limo.'
      ],
      bulletsZh: [
        '核心地標：大幻影超級賭場 (148m)、奧蕾莉亞豪華遊艇碼頭、日蝕頂樓停機坪群 (156m)、絲絨皇冠度假塔、黃金霓虹賭城大道與賭城貴賓磁浮站。',
        '區域特色：五階段幻影超級金庫劫案（零開火幽靈通關享 2× 分紅！）、純虛擬幣二十一點與撲克（零現實金錢價值）、頂樓夜總會經營與直升機空中撤離。',
        '代表載具：黃金 V12 超級跑車、VIP 頂樓直升機（0-85m 全三維飛控）、碼頭噴射遊艇、防彈加長禮車。'
      ],
      deepEn: 'Compliance Note: All Oasis Casino tables (NeonBlackjack, Roulette, High-Roller Pit) operate strictly with virtual in-game credits that have zero real-world monetary value and cannot be exchanged for real money (see /legal).',
      deepZh: '合規提醒：綠洲賭城所有賭桌與街機（二十一點、輪盤、地下拳賽）皆僅使用純虛擬遊戲點數，無任何現實金錢價值且無法兌現（詳見 /legal）。',
      tags: ['Oasis Casino', 'OASIS_ENT', 'Mirage Vault', 'Hypercar', 'Helicopter', 'Casino']
    },
    {
      id: 'city-orbital',
      category: 'cities',
      code: 'SECTOR 06 · (+1200, +1200)',
      accent: '#c084fc',
      badgeEn: '6-CITY MEGAWORLD PACK',
      badgeZh: '6 城大世界擴充包',
      badgeClass: 'badge-pro',
      titleEn: 'Orbital Wasteland (Tech-Campus, Launchpad & Mach Salt-Flats)',
      titleZh: '軌道荒原 Orbital Wasteland（未來科技城、發射台與音速鹽湖）',
      summaryEn: 'Sun-scorched cyber mesas, geodesic bio-fusion domes, the unobstructed 235 m/s Mach-1 Salt-Flat Speedway, Valkyrie VTOL hangars, and Orbital Mass-Driver Launchpad Alpha.',
      summaryZh: '炙熱賽博赤岩荒原、球頂生物核融合研究院、無遮蔽 235 m/s 鹽湖極限音速賽道、女武神無人機機庫與軌道質量投射發射台。',
      kvEn: [
        ['Grid & Access', 'North-East (2,1) · 8×8 Frontier · PRO'],
        ['Police Heat / Traffic', '0.70× Frontier Heat (★★★★★ Bosses) · 30%'],
        ['Stock Ticker / Weather', 'ORBITAL_AI · Dust Haze & Ion Storms'],
        ['District Play Ways', '34 Endgame Activities · 235 m/s Salt-Flat']
      ],
      kvZh: [
        ['座標與開放等級', '東北區 (2,1) · 8×8 邊境園區 · 擴充解鎖'],
        ['警力熱度 / 車流', '0.70× 荒原警力 (★★★★★ 終局頭目) · 30%'],
        ['掛牌股號 / 天氣', 'ORBITAL_AI · 塵霧與電離沙暴'],
        ['區域專屬玩法', '34 項終局活動 · 235 m/s 鹽湖極速']
      ],
      bulletsEn: [
        'Landmarks: Helios Geodesic Research Domes, Mach-1 Salt-Flat Speedway (280m × 880m), Valkyrie Autonomous Drone Hangars, Orbital Mass-Driver Launch Pad (118m), Crimson Mesa Deep-Space Array, Orbital Hyperloop Terminus.',
        'Specialties: Supersonic salt-flat thruster trials, VTOL hoverjet canyon dogfights, Orbital Satellite Payload Hijack raid, Ion Sandstorm survival convoys, APEX Nemesis boss arena, and GOD Director firewall duels.',
        'Signature Vehicles: Mach Salt-Flat Thruster, Orbital Recon Rover, Valkyrie VTOL Hoverjet Drone, Scrap Battle-Rig.'
      ],
      bulletsZh: [
        '核心地標：赫利俄斯球頂研究院、鹽湖極限音速賽道 (280m×880m)、女武神無人機機庫、軌道質量投射發射台 (118m)、赤岩深空雷達陣列與軌道超迴路終點站。',
        '區域特色：鹽湖超音速推進器實測、VTOL 懸浮戰機峽谷纏鬥、火箭升空前衛星酬載劫持、電離沙暴護航求生、APEX 宿敵頭目戰與 GOD 防火牆對決。',
        '代表載具：音速鹽湖噴射車、軌道偵察越野車、女武神 VTOL 懸浮戰機、荒原重裝戰車。'
      ],
      deepEn: 'Inter-City Transit Network: All 6 cities sit on a 3×2 grid separated by 200m Highway Bridges with automatic 60 FPS District Streaming (max 2 cities hot simultaneously) plus Dijkstra-routed Cyber-Metro maglev trains you can ride inside OR rooftop-surf!',
      deepZh: '跨城交通網：六大城市採 3×2 網格配置，以 200 公尺跨區高速公路橋連接並支援 60 FPS 動態串流載入（同時最多常駐 2 城），亦可搭乘或「車頂衝浪」Dijkstra 最短路徑磁浮地鐵環線！',
      tags: ['Orbital Wasteland', 'ORBITAL_AI', 'Launchpad', 'VTOL', 'Salt-Flat', 'Endgame']
    },

    /* ==================== 2. AGE 1->500 & 1H=12H CLOCK ==================== */
    {
      id: 'lifespan-clock',
      category: 'lifespan',
      code: 'SYSTEM 2.1 · WORLDCLOCK',
      accent: '#00f0ff',
      badgeEn: '1H = 12H EXACT',
      badgeZh: '1h = 12h 精準同步',
      badgeClass: 'badge-core',
      titleEn: '1h = 12h Persistent World Clock & 5 Solar Phases',
      titleZh: '1h = 12h 持久化世界時鐘與五大日夜光影時段',
      summaryEn: 'Deterministic epoch-anchored global clock (TIME_SCALE = 12.0) running identically across local desktop saves and the 24/7 MMO World Server — time never drifts or resets on restart.',
      summaryZh: '以 Unix Epoch 紀元錨定的確定性全球時鐘（TIME_SCALE = 12.0），單機與 24/7 線上伺服器完全一致，重啟永不回溯或漂移。',
      kvEn: [
        ['Exact Time Ratio', '1 Real Hour = 12 In-Game Hours'],
        ['Full Day Cycle', '2 Real Hours (7,200s) = 24h In-Game Day'],
        ['Neon Calendar (Default)', '12 In-Game Days = 1 Year (+1 Age / 24h Real)'],
        ['Realistic Calendar Mode', '365 In-Game Days = 1 Year (MMO Option)']
      ],
      kvZh: [
        ['精準時間比例', '現實 1 小時 = 遊戲 12 小時 (1 real min = 12 ig min)'],
        ['完整晝夜循環', '現實 2 小時 (7,200 秒) = 遊戲 1 整天 (24h)'],
        ['預設霓虹曆 (Neon)', '12 遊戲日 = 1 年（現實 24 小時長 1 歲）'],
        ['寫實年曆模式', '365 遊戲日 = 1 年（MMO 持久世界可選）']
      ],
      tableHeadersEn: ['Phase', 'In-Game Hours', 'Daylight Factor', 'World Effect'],
      tableHeadersZh: ['時段名稱', '遊戲時間', '日照係數', '城市世界影響'],
      tableRowsEn: [
        ['Dawn', '05:00 – 07:00', '0.00 → 0.41', 'Neon fog lifts; Harbor morning freight spawns'],
        ['Morning', '07:00 – 12:00', '0.41 → 0.99', 'Stock Exchange opening bell; commuter traffic rises'],
        ['Afternoon', '12:00 – 17:00', '1.00 (12:30) → 0.59', 'Peak solar power output; clear Orbital salt-flat runs'],
        ['Sunset', '17:00 – 20:00', '0.59 → 0.00', 'Golden-magenta twilight; night markets ignite'],
        ['Neon Night', '20:00 – 05:00', '0.00 (Neon 100%)', 'Full cyber glow, midnight touge races & stealth heists']
      ],
      tableRowsZh: [
        ['破曉 (Dawn)', '05:00 – 07:00', '0.00 → 0.41', '海霧散去；海港早班貨運與街頭事件刷新'],
        ['清晨 (Morning)', '07:00 – 12:00', '0.41 → 0.99', '霓虹股市開盤；市中心通勤車流逐步攀升'],
        ['午後 (Afternoon)', '12:00 – 17:00', '1.00 (12:30) → 0.59', '荒原太陽能發電高峰；軌道鹽湖視野最清晰'],
        ['黃昏 (Sunset)', '17:00 – 20:00', '0.59 → 0.00', '金紫暮色降臨；櫻花燈籠夜市與賭城點燈'],
        ['霓虹夜 (Neon Night)', '20:00 – 05:00', '0.00 (霓虹 100%)', '全城霓虹全開、午夜山道飆車與潛行劫案黃金期']
      ],
      tags: ['1h=12h', 'WorldClock', 'TIME_SCALE', 'Daylight', 'Neon Calendar', 'MMO']
    },
    {
      id: 'lifespan-six-eras',
      category: 'lifespan',
      code: 'SYSTEM 2.2 · AGE 1 → 500',
      accent: '#ffb800',
      badgeEn: '6 LIFE ERAS',
      badgeZh: '六大人生紀元',
      badgeClass: 'badge-pro',
      fullWidth: true,
      titleEn: 'Complete Age 1 → Age 500 Six Life Eras Progression Matrix',
      titleZh: '1 歲至 500 歲六大人生紀元完整權限與倍率對照表',
      summaryEn: 'Every character ages deterministically from Age 1 to Age 500 across six distinct eras — transforming from a police-protected Neon Kid into a Mythic Neon Ancient commanding multi-city empires.',
      summaryZh: '每位角色都會隨持久化世界時鐘從 1 歲成長至 500 歲，橫跨六大鮮明紀元——從受保護的霓虹幼童一路蛻變為坐擁六城紀念碑的霓虹傳說古神。',
      tableHeadersEn: ['Era', 'Age Span', 'Core Permissions & Unlocks', 'Multipliers & Clinic Rec.'],
      tableHeadersZh: ['人生紀元', '年齡區間', '核心權限與解鎖玩法', '數值倍率與診所建議'],
      tableRowsEn: [
        ['1. Neon Kid (霓虹幼童)', 'Age 1 – 12', 'Arcade, drone toys, standalone quests, pocket allowance, Police Bust Protection', 'Stamina 0.90x · Clinic Tier 0'],
        ['2. Street Youth (街頭少年)', 'Age 13 – 17', 'Part-time jobs, rooftop parkour, hover-board, learner\'s permit, underground hack clubs', 'Stamina 1.00x · Clinic Tier 0'],
        ['3. Prime Adult (黃金壯年)', 'Age 18 – 60', 'Full driving license, buy cars/businesses/real estate, Grand Heists, Cop Career, Stock Trading', 'Skill 1.0x · Clinic Tier 0–1'],
        ['4. Cyber Veteran (賽博老將)', 'Age 61 – 150', 'Cyber-Longevity Clinic peak maintenance, Syndicate Leadership, Corporate CEO Perks', 'Skill 1.0x · Clinic Tier 2+'],
        ['5. Bio-Synthetic Immortal (生化永生者)', 'Age 151 – 350', 'Neural Overclock (+20% skill payouts), Full Cyborg Stamina, Multi-City Influence', 'Skill 1.20x · Stamina 1.50x · Tier 4+'],
        ['6. Mythic Neon Ancient (霓虹傳說古神)', 'Age 351 – 500', 'Living Legend Monument across 6 cities, Double Passive Empire Prestige, Age 500 Dynasty Rebirth', 'Skill 1.20x · Prestige 2.0x · Tier 5']
      ],
      tableRowsZh: [
        ['1. 霓虹幼童 (Neon Kid)', '1 – 12 歲', '電玩街機、無人機玩具、校園任務、零用錢津貼、免於警方逮捕保護', '耐力 0.90x · 診所 0 階'],
        ['2. 街頭少年 (Street Youth)', '13 – 17 歲', '打工兼職、屋頂跑酷、懸浮滑板、實習駕照、地下駭客社團', '耐力 1.00x · 診所 0 階'],
        ['3. 黃金壯年 (Prime Adult)', '18 – 60 歲', '正式駕照、購車/事業/房產、大型劫案、警界生涯、霓虹股市交易', '技能 1.0x · 診所 0–1 階'],
        ['4. 賽博老將 (Cyber Veteran)', '61 – 150 歲', '賽博長壽診所維持巔峰體能、解鎖黑幫領袖與企業總裁特權', '技能 1.0x · 診所 2 階以上'],
        ['5. 生化永生者 (Bio-Synthetic Immortal)', '151 – 350 歲', '神經超頻 (+20% 技能收益)、完整義體耐力、跨六城影響力', '技能 1.20x · 耐力 1.50x · 4 階+'],
        ['6. 霓虹傳說古神 (Mythic Neon Ancient)', '351 – 500 歲', '六城活體傳說紀念碑、雙倍被動帝國聲望、500 歲王朝轉生資格', '技能 1.20x · 聲望 2.0x · 5 階']
      ],
      tags: ['Age 1', 'Age 500', '6 Life Eras', 'Neon Kid', 'Cyber Veteran', 'Mythic Neon Ancient']
    },
    {
      id: 'lifespan-clinic',
      category: 'lifespan',
      code: 'SYSTEM 2.3 · LONGEVITY CLINIC',
      accent: '#00ff9d',
      badgeEn: 'TIERS 0 → 5',
      badgeZh: '0 至 5 階義體延壽',
      badgeClass: 'badge-free',
      titleEn: 'Cyber-Longevity Clinic (Tiers 0–5 Upgrade Table)',
      titleZh: '賽博長壽診所 Longevity Clinic（0–5 階延壽升級全表）',
      summaryEn: 'Beyond Age 60, organic aging begins draining stamina and vitality unless you invest in Cyber-Longevity Clinic bio-engineering upgrades up to the Age 500 Mythic Chrono-Core.',
      summaryZh: '年滿 60 歲後原生肉體將面臨衰老衰退；透過賽博長壽診所分階段升級端粒、奈米血管至神話級永生核心，即可維持滿血巔峰直到 500 歲。',
      tableHeadersEn: ['Tier', 'Upgrade Name', 'Cost (Credits)', 'Peak Age', 'Decay Mitigation / Restore'],
      tableHeadersZh: ['階級', '療程名稱', '費用（虛擬幣）', '巔峰維持年齡', '衰退減免 / 體能回復'],
      tableRowsEn: [
        ['Tier 0', 'Baseline Organic', '$0', 'Age 60', '0% mitigation · +0 restore'],
        ['Tier 1', 'Telomere Stabilizer', '$25,000', 'Age 100', '25% mitigation · +15 vitals'],
        ['Tier 2', 'Nano-Vascular Mesh', '$75,000', 'Age 150', '50% mitigation · +20 vitals'],
        ['Tier 3', 'Synth-Organ Suite', '$200,000', 'Age 250', '75% mitigation · +25 vitals'],
        ['Tier 4', 'Bio-Neural Chassis', '$500,000', 'Age 350', '90% mitigation · +30 vitals'],
        ['Tier 5', 'Mythic Chrono-Core', '$1,250,000', 'Age 500', '100% mitigation · +40 vitals']
      ],
      tableRowsZh: [
        ['0 階', '原生有機體', '$0', '60 歲', '0% 減免 · +0 回復'],
        ['1 階', '端粒穩定療程', '$25,000', '100 歲', '25% 減免 · +15 體能'],
        ['2 階', '奈米血管網格', '$75,000', '150 歲', '50% 減免 · +20 體能'],
        ['3 階', '合成器官模組', '$200,000', '250 歲', '75% 減免 · +25 體能'],
        ['4 階', '生化神經骨架', '$500,000', '350 歲', '90% 減免 · +30 體能'],
        ['5 階', '神話級永生核心', '$1,250,000', '500 歲', '100% 減免 · +40 體能']
      ],
      tags: ['Longevity Clinic', 'Telomere', 'Mythic Chrono-Core', 'Age 500', 'Vitals']
    },
    {
      id: 'lifespan-dynasty',
      category: 'lifespan',
      code: 'SYSTEM 2.4 · DYNASTY REBIRTH',
      accent: '#ff2a85',
      badgeEn: 'AGE 500 PRESTIGE',
      badgeZh: '500 歲王朝傳承',
      badgeClass: 'badge-pro',
      titleEn: 'Age 500 Dynasty Rebirth & Multi-Generation Legacy',
      titleZh: '500 歲王朝轉生 Dynasty Rebirth 與多世代傳承系統',
      summaryEn: 'Reaching Age 500 isn\'t Game Over — execute Dynasty Rebirth to pass your corporate empire, assets, and permanent compounding legacy bonuses to Generation N+1.',
      summaryZh: '抵達 500 歲壽命上限絕非終點！啟動王朝轉生即可將商業帝國、資產與永久疊加的傳承倍率移交給下一代（Generation N+1）。',
      bulletsEn: [
        'Choose Starting Age for Heir: Begin Generation N+1 at Age 1 (full Neon Kid experience with police protection) OR Age 18 (immediate Prime Adult license, heists & business access).',
        'Permanent Cumulative Legacy Bonus: Every completed generation permanently adds +10% Dynasty Legacy Bonus (DYNASTY_LEGACY_BONUS_PER_GEN = 0.10) stacking infinitely across Gen 2, Gen 3, Gen 10+.',
        'Reputation & Wealth Inheritance: 50% of Reputation carries over immediately, alongside inherited dynasty properties/assets and an immortalized entry in your Ancestor Hall record.',
        'MMO Live World Synergy: On the 24/7 World Server (/mmo/), your dynasty lineage and 6-city Living Legend Monument stay persisted in SQLite WAL storage.'
      ],
      bulletsZh: [
        '自由選擇繼承人起始年齡：可從 1 歲重新體驗霓虹幼童保護期，或直接從 18 歲黃金壯年開啟全權限事業與劫案人生。',
        '永久疊加王朝傳承加成：每完成一個世代，永久疊加 +10% 王朝傳承收益加成（DYNASTY_LEGACY_BONUS_PER_GEN = 0.10），跨世代無限累加。',
        '聲望與資產繼承：立即繼承 50% 角色聲望、家族事業資產與財富，並將前代功績永久銘刻於家族祖先榮譽殿堂。',
        '線上大世界連動：於 24/7 線上伺服器 (/mmo/) 遊玩時，你的王朝世系與六城傳說紀念碑將完整寫入 SQLite WAL 持久化保存。'
      ],
      tags: ['Dynasty Rebirth', 'Age 500', 'Generation', 'Legacy Bonus', 'Inheritance']
    },

    /* ================ 3. 11 PILLARS / 200+ PLAY WAYS GUIDE ================ */
    {
      id: 'pillars-overview',
      category: 'pillars',
      code: 'MATRIX 3.1 · 11 PILLARS',
      accent: '#ff2a85',
      badgeEn: '200+ PLAY WAYS',
      badgeZh: '200+ 種玩法矩陣',
      badgeClass: 'badge-core',
      fullWidth: true,
      titleEn: 'All 11 Gameplay Pillars & Mastery Progression (Beyond Driving)',
      titleZh: '11 大核心玩法支柱與專精階級總覽（遠不只開車！）',
      summaryEn: 'GTA Neon City V5 expands far beyond street racing with 204–209+ structured activities across 11 pillars, 32 distinct engine loops, and Mastery Ranks (NONE → BRONZE → SILVER → GOLD → APEX).',
      summaryZh: 'V5 徹底突破單純開車框架，內建橫跨 11 大支柱、32 種核心玩法迴圈與 204–209+ 項結構化活動，並設有 NONE → BRONZE → SILVER → GOLD → APEX 專精階級。',
      tableHeadersEn: ['#', 'Gameplay Pillar', 'Activities', 'Core Non-Driving Loop Highlights'],
      tableHeadersZh: ['編號', '玩法支柱', '活動數', '核心玩法特色'],
      tableRowsEn: [
        ['01', 'Driving & Racing', '20 Ways', 'Drift chains, touge duels, cannonball cross-runs, dyno tuning'],
        ['02', 'On-Foot Combat & Parkour', '20 Ways', '3D rooftop parkour chains, katana duels, hero powers, mech brawls'],
        ['03', 'Heists & Stealth Ops', '20 Ways', '3-phase Grand Heist planner, crew hiring, vault drill, silent ghost 2× loot'],
        ['04', 'Business & Tycoon Empire', '20 Ways', '18 upgradable properties, 6-stock Neon Exchange, rival raid defense'],
        ['05', 'Cop Career & Vigilante', '18 Ways', 'Patrol radar, speeder lock, spike strips, AI pinch tactics, SWAT rescues'],
        ['06', 'Hacking & Drone Warfare', '18 Ways', 'Hex-matrix breach puzzles, recon drone relays, traffic-light & turret hijacks'],
        ['07', 'Aerial & Marine Mobility', '16 Ways', 'Helicopter 0-85m flight, VTOL dogfights, hydrofoil boats, mini-subs, wingsuit'],
        ['08', 'Nightlife & Arcade Minigames', '18 Ways', 'Neon Blackjack, Synth Rhythm beats, Underground Boxing, Cyber Mahjong'],
        ['09', 'Crew, Social & Sandbox', '18 Ways', '4-role AI Squad orders, Syndicates, Politics, Auction House, Mission Forge'],
        ['10', 'Survival & Chaos Modes', '18 Ways', 'Ion sandstorm survival, SWAT siege waves, GOD Director blackouts'],
        ['11', 'Exploration & Cyber Lore', '18 Ways', '36 landmark photo quests, data shard hunting, cyber-noir detective cases']
      ],
      tableRowsZh: [
        ['01', '街頭競速與駕駛', '20 種', '連段甩尾、櫻花山道對決、跨六城環島賽、馬力機微調'],
        ['02', '徒步戰鬥與跑酷', '20 種', '三維屋頂跑酷、武士刀彈反、英雄超能力、重裝機甲格鬥'],
        ['03', '精密劫案與潛行', '20 種', '三階段大劫案策劃、招募小隊、熱熔鑽孔、幽靈零開火雙倍分紅'],
        ['04', '商業帝國與經營', '20 種', '18 座可升 5 級地產、六大企業股市、敵對幫派突襲防禦'],
        ['05', '警界生涯與義警', '18 種', '巡邏測速雷達、雞爪釘部署、AI 警車包抄指揮、SWAT 人質攻堅'],
        ['06', '駭客入侵與無人機', '18 種', '十六進位矩陣破解、偵察無人機中繼、紅綠燈與機砲敵我反轉'],
        ['07', '空海載具與極限機動', '16 種', '0-85m 直升機飛控、VTOL 空戰、水翼快艇、迷你潛艇、飛鼠裝'],
        ['08', '夜生活與街機小遊戲', '18 種', '霓虹二十一點、合成波節奏音遊、地下拳擊賽、賽博麻將'],
        ['09', '幫派小隊與沙盒創作', '18 種', '4 職能 AI 小隊指令、幫派外交、城市政治、拍賣行、任務工坊'],
        ['10', '極限求生與混沌挑戰', '18 種', '電離沙暴求生、SWAT 圍城防禦波次、GOD 導演大停電生存'],
        ['11', '城市探索與偵探劇情', '18 種', '36 地標攝影打卡、數據碎片蒐集、賽博偵探刑案追查']
      ],
      tags: ['11 Pillars', '200+ Play Ways', 'Mastery Ranks', 'Starter Guide', 'Activities']
    },
    {
      id: 'pillar-heists-cop',
      category: 'pillars',
      code: 'GUIDE 3.2 · HEISTS & COP CAREER',
      accent: '#ffb800',
      badgeEn: 'DUAL LAW / CRIME PATHS',
      badgeZh: '警匪雙線深度生涯',
      badgeClass: 'badge-pro',
      titleEn: 'Grand Heists (3-Phase Planner) & NCPD Cop Career Guide',
      titleZh: '三階段大型劫案策劃與 NCPD 警界生涯新手指南',
      summaryEn: 'Play either side of the neon law: orchestrate multi-stage vault heists with hired crews OR wear the NCPD badge with radar speed locks, spike strips, and precinct promotions.',
      summaryZh: '自由切換黑道策劃師與賽博警探雙重路線：既能組建三人劫案小隊洗劫金庫，也能披上 NCPD 警徽展開測速攔截與特警圍捕。',
      bulletsEn: [
        'Heists (HeistPlannerEngine): Phase 1 Recon & Crew Hire (Driver / Hacker / Muscle with custom skill vs cut %) → Phase 2 Approach (Stealth / Loud / Cyber-EMP) → Phase 3 Vault Drill, Alarm Escalation (0=SILENT → 4=SWAT_SIEGE), Getaway Split & exact Cut Payout.',
        'Ghost Heist Tip: Bring a high-skill Hacker and choose Stealth or Cyber-EMP approach to keep Alarm at Level 0–1; zero-shot Stealth completion in Oasis Mirage Vault awards 2× loot.',
        'Cop Career (CopCareerEngine): Activate Patrol Radar Scanner to lock onto street speeders, trigger Pullover or Pursuit state machine, deploy Spike Strips ahead of suspects, issue AI Squadmate Pinch commands, log arrests/citations, and climb from Beat Officer to Commissioner.'
      ],
      bulletsZh: [
        '精密劫案 (HeistPlannerEngine)：階段一偵察與招募（車手 / 駭客 / 火力手，權衡技能與分紅比例）→ 階段二路線決策（潛行 / 強攻 / 電磁 EMP）→ 階段三金庫鑽孔、警報升級（0=靜默 → 4=SWAT 圍攻）、分路撤離與精準分紅結算。',
        '幽靈通關訣竅：配置高階駭客並採潛行或 Cyber-EMP 路線，將警報壓制在 0–1 級；於綠洲幻影金庫達成零開火幽靈通關可獲 2× 獎金。',
        '警界生涯 (CopCareerEngine)：啟動巡邏測速雷達鎖定超速違規車、進入攔停或追捕狀態機、預判路口佈設雞爪釘、下達 AI 警車夾擊指令，累積逮捕與罰單績效一路晉升至警政署長。'
      ],
      tags: ['Heists', 'Cop Career', 'Vault Drill', 'Spike Strips', 'NCPD', 'Stealth']
    },
    {
      id: 'pillar-hacking-parkour',
      category: 'pillars',
      code: 'GUIDE 3.3 · HACKING & PARKOUR',
      accent: '#00f0ff',
      badgeEn: 'CYBER MOBILITY',
      badgeZh: '駭客與立體跑酷',
      badgeClass: 'badge-free',
      titleEn: 'Hacking, Recon Drones & 3D Rooftop Parkour Guide',
      titleZh: '駭客矩陣入侵、無人機劫控與三維屋頂跑酷指南',
      summaryEn: 'Turn the entire city infrastructure into your weapon via CyberHackEngine hex-breach puzzles and chain weightless rooftop momentum across Sakura Oldtown & Downtown with ParkourEngine.',
      summaryZh: '透過 CyberHackEngine 將整座城市的紅綠燈、監視器與機砲化為武器，並以 ParkourEngine 在櫻花舊城與中環屋頂串聯無縫三維跑酷。',
      bulletsEn: [
        'Hex-Matrix Breach (CyberHackEngine): Pick alternating Row → Column hex tokens (1C / 55 / BD / E9 / 7A / FF) inside the SYNC_LOCK timing window before the trace bar fills; spend EMP charges to bypass ICE firewall cells cleanly.',
        'City Infrastructure Hijack Grid: Pilot your Recon Drone to chain drone_relay range extensions, then flip Traffic Lights (gridlock / all_green / blackout), blind Security Cams, surge Power Substations, or flip Security Turrets to friendly_fire.',
        '3D Rooftop Parkour (ParkourEngine): Link Sprint → Wall-Run → Vault → Grapple-Zip → Wingsuit Glide without losing momentum; clean transitions multiply combo scores and protect landing safety.'
      ],
      bulletsZh: [
        '十六進位矩陣破解 (CyberHackEngine)：依序交替選取橫列→直行代碼（1C / 55 / BD / E9 / 7A / FF），抓準 SYNC_LOCK 同步視窗並在追蹤條滿格前上傳守護程式；遇到 ICE 防火牆格可用 EMP 充能安全繞過。',
        '城市電網無人機劫控：操控偵察無人機串接中繼站擴大訊號半徑，遠端切換紅綠燈（堵車 / 全綠 / 熄燈）、遮蔽監視器、引爆變電所或改寫自動機砲敵我識別。',
        '三維屋頂跑酷 (ParkourEngine)：連續銜接「衝刺 → 飛檐走壁 → 翻越 → 鉤索滑行 → 飛鼠裝滑翔」，維持動能倍率並控管耐力以確保高空安全落地。'
      ],
      tags: ['Hacking', 'Drones', 'Parkour', 'Hex-Matrix', 'EMP', 'Wingsuit']
    },
    {
      id: 'pillar-tycoon-market',
      category: 'pillars',
      code: 'GUIDE 3.4 · TYCOON & STOCKS',
      accent: '#00ff9d',
      badgeEn: 'PASSIVE EMPIRE',
      badgeZh: '六城商業帝國',
      badgeClass: 'badge-free',
      titleEn: 'Business Tycoon Empire, 18 Properties & Neon Stock Exchange',
      titleZh: '商業大亨帝國、18 座升級地產與霓虹股市操盤指南',
      summaryEn: 'Transition from street hustler to multi-city billionaire: acquire 18 businesses across 9 categories, upgrade them to Level 5 (3.9× income), trade 6 city stocks, and defend against rival raids.',
      summaryZh: '從街頭新手躍升六城億萬富豪：收購橫跨 9 大業態的 18 座地產升至 Lv.5（3.9× 收益）、操作六大企業即時股價，並迎擊敵對幫派突襲。',
      bulletsEn: [
        '9 Business Categories (3 per city = 18 total): Nightclubs, Ramen Chains, Tuning Garages, Crypto Rigs, Smuggling Warehouses, Drone Delivery Hubs, Casino Suites, Tech Labs, and Skyline Penthouses.',
        'Upgrade Scaling: Levels 1 → 5 multiply passive revenue monotonically (1.00× → 1.45× → 2.05× → 2.85× → 3.90×) and add +14 Defense Rating per level so max-tier sites auto-repel weak raids.',
        'Neon Stock Exchange (6 City Tickers): Trade NEONCORP (Downtown), HARBORX (Harbor), FOUNDRY_IND (Foundry), SAKURA_TECH (Sakura), OASIS_ENT (Oasis), and ORBITAL_AI (Orbital). Your in-game actions move the market — e.g., a Downtown heist dips NEONCORP while clearing a Harbor convoy boosts HARBORX!',
        'Offline Income: On the 24/7 MMO server (/mmo/), owned businesses continue generating passive credits up to 30 in-game days per sync.'
      ],
      bulletsZh: [
        '9 大商業業態（每城 3 座共 18 座）：夜總會、拉麵連鎖、改裝車廠、算力礦場、走私倉庫、無人機物流中心、賭場套房、科技實驗室與天際豪宅。',
        '等級倍率與防禦：Lv.1 → Lv.5 被動收入單調倍增（1.00× → 1.45× → 2.05× → 2.85× → 3.90×），每升一級增加 +14 防禦值，高防禦地產可自動擊退小規模突襲。',
        '霓虹股市 6 檔掛牌龍頭：操作 NEONCORP、HARBORX、FOUNDRY_IND、SAKURA_TECH、OASIS_ENT 與 ORBITAL_AI；你的街頭行動會直接左右股價（例如中環劫案會壓低 NEONCORP、護航成功推升 HARBORX）。',
        '離線被動收益：於 24/7 線上大世界 (/mmo/) 持有地產時，離線期間仍持續依 1h=12h 時鐘累積被動收益（單次結算最高 30 遊戲日）。'
      ],
      tags: ['Tycoon', 'Stock Market', 'NEONCORP', 'Properties', 'Passive Income', 'Raids']
    },
    {
      id: 'pillar-syndicates-politics-auction',
      category: 'pillars',
      code: 'GUIDE 3.5 · SYNDICATES · POLITICS · AUCTION HOUSE',
      accent: '#c084fc',
      badgeEn: 'ENDGAME META',
      badgeZh: '終局社會與權力網',
      badgeClass: 'badge-hybrid',
      titleEn: 'Syndicates, City Politics & Auction House Mastery',
      titleZh: '幫派勢力、城市政治與賽博拍賣行進階攻略',
      summaryEn: 'At higher Reputation and Life Eras, command 4-role AI squads, govern district politics via the Megacorp Council, and trade rare tuned builds on the Auction House.',
      summaryZh: '當聲望與人生紀元邁向高階，即可率領四人 AI 幫派小隊、角逐六城巨企議會政治權力，並在拍賣行競標稀有客製超跑與藍圖。',
      bulletsEn: [
        'Syndicates & AI Squads (AiCrewManager): Recruit a 4-member AI Squad (Driver, Hacker, Enforcer, Medic) and issue real-time orders (FOLLOW, FLANK, HACK, COVER, EXTRACT). At Age 61+ (Cyber Veteran), unlock full Syndicate Leadership to negotiate truces or launch turf takeovers.',
        'City Politics & Megacorp Council: Accumulate Corporate CEO Perks (Age 61+), Multi-City Influence (Age 151+), or 51% Hostile Takeover shares in district corporations to sway police heat budgets, transit tolls, and district business tax ordinances.',
        'Auction House & Collector Market: List and bid on dyno-tuned VIP cars, rare Chrome/Void emissive liveries, salvage blueprints, property deeds, and verified 60Hz Ghost runs — strictly using virtual in-game Neon Credits (zero real-money value, zero cash-out).',
        'Multi-Vehicle Fleet Beyond Cars: Unlock Hover-Bike (110 m/s dash), Harbor Speedboat, Helicopter (0-85m vertical collective flight), Armored Mech (18m jump-jets), and Elevated Metro Maglev.'
      ],
      bulletsZh: [
        '幫派與 AI 小隊 (AiCrewManager)：招募四人 AI 戰術小隊（車手、駭客、火力手、醫療兵），即時下達 FOLLOW / FLANK / HACK / COVER / EXTRACT 指令；年滿 61 歲（賽博老將）解鎖幫派領袖權限，主導地盤談判與攻防。',
        '城市政治與巨企議會：憑藉 61 歲企業總裁特權、151 歲跨六城影響力或 51% 財團控股惡意收購，表決各區警力預算、地鐵費率與商業稅率政策。',
        '賽博拍賣行 (Auction House)：競標並拍賣馬力機特調超跑、限定鉻金／虛空塗裝、稀有改裝藍圖、房產地契與認證 60Hz 幽靈紀錄——全程僅使用純虛擬霓虹幣（絕無現實金錢交易或提現）。',
        '全領域載具艦隊：除跑車外更涵蓋懸浮摩托 (110 m/s 衝刺)、港灣水翼快艇、三維直升機 (0-85m)、重裝機甲 (18m 跳躍噴射) 與高架磁浮地鐵。'
      ],
      tags: ['Syndicates', 'Politics', 'Auction House', 'AI Crew', 'Megacorp Council', 'Vehicles']
    },

    /* ============ 4. 9 NEURAL AI MODELS & 0-EXPLOIT APEX MANUAL ============ */
    {
      id: 'ai-all-nine-models',
      category: 'neural_ai',
      code: 'NEURAL STACK 4.1 · AI-01 → AI-09',
      accent: '#c084fc',
      badgeEn: '9 NEURAL AI MODELS',
      badgeZh: '9 大神經網路模型',
      badgeClass: 'badge-hybrid',
      fullWidth: true,
      titleEn: 'Complete 9 Neural AI Models Roster (4 AUTO Tiers + 5 City & Tactical Systems)',
      titleZh: '9 大神經網路 AI 模型完整架構表（4 階 AUTO + 5 大城市戰術 AI）',
      summaryEn: 'Every street, pursuit, riot siege, and storm in V5 is governed by 9 specialized neural agents — combining the 4 AUTO Driver Tiers (Normal / Crazy / GOD / APEX) with Tactical Cops, Traffic, Crowd, SWAT, and World Director.',
      summaryZh: 'V5 的每條車道、警匪追捕、特警圍城與動態天災皆由 9 大專精神經代理驅動——整合 4 階 AUTO 駕駛大腦（Normal / Crazy / GOD / APEX）與戰術警政、交通、人群、SWAT 及世界導演 AI。',
      tableHeadersEn: ['ID', 'Model Name', 'Tier / Access', 'Neural Architecture & Live Behavior'],
      tableHeadersZh: ['編號', '神經 AI 模型名稱', '解鎖等級', '神經架構與遊戲內即時行為'],
      tableRowsEn: [
        ['AI-01', 'Normal AUTO AI (Lv.1)', 'FREE Core', 'Smooth PPO street cruising, lane discipline, safe braking & obstacle avoidance'],
        ['AI-02', 'Crazy AUTO AI (Lv.2)', 'AI APEX Pack', 'High-entropy stunt & freestyle chaos driver: bold ramps, wild drifts & daring overtakes'],
        ['AI-03', 'GOD AUTO AI (Lv.3)', 'AI APEX Pack', 'Master racing & showdown policy: apex precision, boost economy & multi-phase boss pressure'],
        ['AI-04', 'APEX AUTO AI (Lv.4)', 'AI APEX Pack (20h GPU)', '20h Colab GPU neural brain: chains x1→x10 Flow-Chain slingshots & adapts to player habits'],
        ['AI-05', 'Tactical Cops AI', 'FREE + Tactical Pack', 'Road-grid A* flanking, PIT maneuvers, rolling roadblocks, spike strips & 1–5 Star search cones'],
        ['AI-06', 'Traffic AI', 'FREE Core', 'Multi-lane autonomous civilian vehicle flow reacting to signals, sirens & hacker overrides'],
        ['AI-07', 'Crowd & Persona AI', 'FREE Core', 'Reactive pedestrians + hundreds of deterministic NPC personas with live #neon-city banter'],
        ['AI-08', 'SWAT AI', 'FREE / Endgame Siege', 'Alarm Level 4 (SWAT_SIEGE) armored breach squads, riot shields, stun drones & perimeter lock'],
        ['AI-09', 'World Director AI', 'FREE Core / GOD Pro', 'Macro pacing engine orchestrating weather shifts, ion storms, blackouts, raids & loot convoys']
      ],
      tableRowsZh: [
        ['AI-01', 'Normal 普通 AUTO AI (Lv.1)', '免費核心內建', '平穩 PPO 街道自動巡航、車道紀律、安全煞停與障礙物閃避'],
        ['AI-02', 'Crazy 狂野 AUTO AI (Lv.2)', 'AI APEX 擴充包', '高熵特技與混戰大腦：積極飛躍跳台、大角度甩尾與大膽超車'],
        ['AI-03', 'GOD 戰神 AUTO AI (Lv.3)', 'AI APEX 擴充包', '大師級競速與頭目策略：精準切彎、氮氣精算與多階段壓迫對決'],
        ['AI-04', 'APEX 巔峰 AUTO AI (Lv.4)', 'AI APEX 包 (20h GPU)', '20 小時 Colab GPU 訓練：無縫串聯 x1→x10 彈射連段並適應玩家逃跑習慣'],
        ['AI-05', 'Tactical Cops 戰術警政 AI', '免費 + 戰術包進階', '路網 A* 側翼包抄、PIT 撞停、移動路障、雞爪釘與 1–5 星警戒扇區'],
        ['AI-06', 'Traffic 城市交通 AI', '免費核心內建', '六城多車道自主車流，即時回應號誌、警笛避讓與駭客電網干擾'],
        ['AI-07', 'Crowd 市民與人格 AI', '免費核心內建', '具反應邏輯的街頭人群與數百位確定性 NPC 人格、即時 #neon-city 聊天'],
        ['AI-08', 'SWAT 特警圍城 AI', '免費 / 終局強攻', '警報 4 級 (SWAT_SIEGE) 重裝攻堅小隊、防暴盾牆、電擊無人機與封鎖線'],
        ['AI-09', 'World Director 世界導演 AI', '核心免費 / GOD 進階', '宏觀節奏調度：動態天氣、電離沙暴、全城停電、幫派突襲與運鈔車隊']
      ],
      tags: ['Normal', 'Crazy', 'GOD', 'APEX', 'Tactical Cops', 'Traffic', 'Crowd', 'SWAT', 'Director']
    },
    {
      id: 'ai-apex-flow-manual',
      category: 'neural_ai',
      code: 'MANUAL 4.2 · 0-EXPLOIT APEX FLOW-CHAIN',
      accent: '#00f0ff',
      badgeEn: '0-EXPLOIT PHYSICS',
      badgeZh: '零漏洞物理規範',
      badgeClass: 'badge-free',
      titleEn: '0-Exploit APEX Flow-Chain Manual (x1 → x10 Mastery)',
      titleZh: '零漏洞 APEX Flow-Chain 連段完全手冊（x1 → x10 精通指南）',
      summaryEn: 'Exact mathematical physics behind V5\'s signature drift-to-slingshot Flow-Chain engine — engineered to reward genuine driving mastery while blocking every possible cheese or speed exploit.',
      summaryZh: '完整揭露 V5 招牌甩尾彈射連段系統的精確物理參數——獎勵純粹操駕技術，同時從底層杜絕一切原地刷分、卡牆或速度溢出漏洞。',
      kvEn: [
        ['Speed Scaling', '+5% Top Speed / Tier (1.00× at x1 → 1.45× at x10)'],
        ['Drift Trigger Threshold', 'Grounded + Speed > 125 + Lateral Slip |vLat| > 38'],
        ['Clean Release Gate', 'driftCharge >= 0.30 → +1 Flow + Slingshot (115 + 15×Flow)'],
        ['Air Stunt Synergy', 'airTime > 0.32s → Refreshes flowTimer + 24 Nitro + 10% EMP']
      ],
      kvZh: [
        ['連段極速加成', '每階 +5% 極速（x1 為 1.00×，滿層 x10 達 1.45×）'],
        ['甩尾充能門檻', '著地狀態 + 車速 > 125 + 側滑 |vLat| > 38'],
        ['潔淨回正觸發', 'driftCharge >= 0.30 → 升階並彈射 (+115 + 15×層數)'],
        ['騰空特技續時', '滯空 > 0.32 秒 → 重置連段計時、+24 氮氣、+10% EMP']
      ],
      bulletsEn: [
        'Anti-Cheese Guard #1 (No Donut Farming): Stationary spinning fails both the Speed > 125 and Lateral Slip > 38 checks, awarding 0 driftCharge and 0 Flow.',
        'Anti-Cheese Guard #2 (Clean Release Only): Micro-tapping drift fails the driftCharge >= 0.30 threshold (rapidly decaying at -1.4/s when released early); wall collisions kill velocity and strip combo momentum.',
        'Anti-Cheese Guard #3 (Zero-NaN & Hard Velocity Caps): Every vehicle simulator enforces finite_or() sanitization, substep clamping (MAX_SUBSTEP_TRAVEL = 0.65m), and hard speed caps (e.g., Hover-Bike 110 m/s, Car V5 60 m/s).',
        'Anti-Cheat MMO Sync: world_server_v5.py independently clamps player coordinates (±1800m), vitals (0–100), and per-sync cash_delta (±$5,000) server-side.'
      ],
      bulletsZh: [
        '零漏洞防護 1（禁止原地刷分）：原地畫圓無法滿足「車速 > 125」與「側滑 > 38」雙重門檻，充能與連段一律為 0。',
        '零漏洞防護 2（強制潔淨回正）：短按連點無法達成 driftCharge >= 0.30（提早放開將以 -1.4/秒快速衰減）；擦牆碰撞亦會破壞速度與連段節奏。',
        '零漏洞防護 3（防 NaN 與硬極速鎖）：全載具物理引擎逐幀執行 finite_or() 數值淨化、子步位移鎖定 (MAX_SUBSTEP_TRAVEL = 0.65m) 與硬性極速封頂。',
        '線上伺服器防作弊：world_server_v5.py 於伺服器端強制夾緊座標 (±1800m)、生命耐力 (0–100) 與單次同步現金變動 (±$5,000)。'
      ],
      tags: ['APEX', 'Flow-Chain', '0-Exploit', 'Drift', 'Slingshot', 'Anti-Cheat']
    },
    {
      id: 'ai-colab-training',
      category: 'neural_ai',
      code: 'GUIDE 4.3 · COLAB GPU RL & NPZ WEIGHTS',
      accent: '#00ff9d',
      badgeEn: 'OPEN TRAINING PIPELINE',
      badgeZh: '開源 GPU 訓練管線',
      badgeClass: 'badge-free',
      titleEn: 'Training & Exporting Neural AI Weights on Google Colab GPU',
      titleZh: '使用 Google Colab GPU 訓練並匯出輕量級神經 AI 權重',
      summaryEn: 'Inspect or train your own PPO agents for the 9 AI Systems using free/Pro Colab T4 or A100 GPUs and export compact NumPy .npz inference weights (< 5 MB) with zero PyTorch runtime dependency.',
      summaryZh: '可利用免費或 Pro 版 Google Colab（T4 / A100 GPU）自行訓練 9 大系統的 PPO 策略，並匯出小於 5 MB 的純 NumPy .npz 推論權重檔，正式執行遊戲時完全不需安裝 PyTorch。',
      codeBlock: '# 1) Clone repo inside Google Colab (Runtime -> GPU T4 / A100)\n!git clone https://github.com/gta-neon-city/neon-district-v5.git\n%cd neon-district-v5\n\n# 2) Export compact deterministic NumPy inference weights (*.npz < 5 MB)\n# Note: heavy *.pt / *.ckpt checkpoints are automatically git-ignored!',
      tags: ['Colab', 'GPU', 'PPO', 'NPZ', 'Neural AI', 'Open Source']
    },

    /* ======== 5. FREE VS PRO STORE FAQ, GITHUB GUIDE & TROUBLESHOOTING ======== */
    {
      id: 'store-free-vs-pro',
      category: 'store_faq',
      code: 'FAQ 5.1 · FAIR FREEMIUM STORE',
      accent: '#ffb800',
      badgeEn: '75%+ FREE FOREVER',
      badgeZh: '75%+ 永久免費',
      badgeClass: 'badge-free',
      fullWidth: true,
      titleEn: 'Free Open-Source vs Pro Packs Store Comparison & Stripe Checkout FAQ',
      titleZh: '免費開源版 vs Pro 擴充包完整對照與 Stripe 結帳常見問答',
      summaryEn: 'Over 75% of V5 MEGAWORLD ships 100% free forever under the MIT License. Optional Pro Packs support development via PCI-DSS SAQ-A Stripe Hosted Checkout (plus offline Sandbox Test Mode).',
      summaryZh: '超過 75% 的 V5 超級大世界內容依 MIT 協議永久免費開源。選購型 Pro 擴充包透過符合 PCI-DSS SAQ-A 規範的 Stripe 安全託管結帳（並內建離線沙盒測試模式）支持開發。',
      tableHeadersEn: ['SKU / Pack', 'Tier', 'What It Unlocks', 'Entitlement Key Features'],
      tableHeadersZh: ['商品包 (SKU)', '方案分級', '解鎖內容總覽', '授權核心項目'],
      tableRowsEn: [
        ['Core Base Edition (core_base)', 'FREE ($0)', 'Neon Downtown + Harbor Docks, 110–150 Free Play Ways, Lv.1 Normal AI + Core City AIs, Instant Browser Game & MIT Source', 'No card required · Offline & Exam Ready'],
        ['Megaworld 6-Cities (megaworld_6cities)', 'Pro Expansion', 'Full Endgame Vaults & Quests across Skybridge Foundry, Sakura Oldtown, Oasis Casino & Orbital Wasteland + 50 Bonus Play Ways', 'All 6 Cities Full Endgame'],
        ['AI APEX Neural Pack (ai_apex_pack)', 'Pro AI Tier', 'Lv.2 Crazy, Lv.3 GOD & Lv.4 APEX 20h GPU Neural Brains + Tactical Cops Pack + GOD Director Telemetry HUD', 'All 4 AUTO Tiers + 9 Neural AIs'],
        ['Cyber Garage VIP (cyber_garage_vip)', 'Pro Vehicles', 'All 5 Car Classes, 36 VIP Hypercars, Hover-Bike, Cyber Mech, Chrome/Void Skins & Live Dyno Tuning Bay', '36 VIP Rides + Dyno Studio'],
        ['Creator Pro Kit (creator_pro_kit)', 'Pro Creator', 'Mission Forge Pro Editor, 60Hz Ghost Certifier, 4K Replay Camera Rig & Commercial Mod License', 'Mission Forge + Mod SDK'],
        ['Founder All-Access (founder_all_access)', 'All-In-One Bundle', 'Unlocks EVERY V5 SKU above + Exclusive Founder Gold Neon Badge + Lifetime V5.x Updates', 'Complete All-Access Pass']
      ],
      tableRowsZh: [
        ['核心基礎版 (core_base)', '永久免費 ($0)', '霓虹市中心＋海港碼頭、110–150 種免費玩法、Lv.1 Normal AI＋核心城市 AI、瀏覽器試玩與 MIT 原始碼', '免信用卡 · 離線與校園考試版就緒'],
        ['六城大世界擴充包 (megaworld_6cities)', 'Pro 世界擴充', '完整解鎖天橋鑄造廠、櫻花舊城、綠洲賭城與軌道荒原終局金庫任務＋50 種進階玩法', '全 6 大城市終局完整解鎖'],
        ['AI APEX 神經包 (ai_apex_pack)', 'Pro AI 進階', '解鎖 Lv.2 Crazy、Lv.3 GOD 與 Lv.4 APEX 20h GPU 訓練大腦＋戰術特警包與導演遙測', '全部 4 階 AUTO＋9 大神經 AI'],
        ['賽博車庫 VIP (cyber_garage_vip)', 'Pro 載具典藏', '全部 5 大車種、36 款 VIP 超跑、懸浮摩托、賽博機甲、限定鉻金／虛空塗裝與馬力機室', '36 款 VIP 載具＋調校工坊'],
        ['創作者專業套件 (creator_pro_kit)', 'Pro 創作套件', 'Mission Forge 任務工坊、60Hz 幽靈認證器、4K 電影重播攝影機與商業模组授權', '任務編輯器＋模組 SDK'],
        ['創始全通證合集 (founder_all_access)', '一站式超值合集', '一次解鎖上述全部 V5 擴充項目＋專屬創始鎏金霓虹徽章＋V5.x 終身免費更新', '全內容一次完整通行']
      ],
      deepEn: 'Payment Safety & Open-Source Unlock Flag: web_store/stripe_server.py NEVER accepts or stores raw credit card numbers/CVVs (PCI-DSS SAQ-A — any raw card JSON field is rejected with HTTP 400). License keys are HMAC-SHA256 signed tokens verified locally offline. Self-hosters and developers testing open-source builds can also run with --oss-unlock-all (or NEON_OSS_UNLOCK_ALL=1). See /legal for the No-Refund (All Digital Sales Final) policy.',
      deepZh: '金流安全與開源測試旗標：web_store/stripe_server.py 嚴格遵循 PCI-DSS SAQ-A 規範，絕不接收或儲存任何原始卡號或安全碼（任何含卡號欄位之請求皆直接回傳 HTTP 400 拒絕）。授權金鑰採用 HMAC-SHA256 數位簽章並支援離線驗證。開源自架開發者亦可使用 --oss-unlock-all（或 NEON_OSS_UNLOCK_ALL=1）進行完整功能測試。退款條款請參閱 /legal。',
      tags: ['Store', 'Free vs Pro', 'Stripe', 'PCI-DSS', 'License Key', 'Founder']
    },
    {
      id: 'github-oss-guide',
      category: 'store_faq',
      code: 'GUIDE 5.2 · OPEN-SOURCE GITHUB & RELEASES',
      accent: '#00ff9d',
      badgeEn: 'MIT LICENSE · ZERO LFS',
      badgeZh: 'MIT 開源 · 零付費 LFS',
      badgeClass: 'badge-free',
      titleEn: 'Open-Source GitHub Setup & Large 3D Asset Releases Guide',
      titleZh: 'GitHub 開源建置與超大 3D 資產零費用 Releases 分發指南',
      summaryEn: 'Run the Desktop 3D Engine, Browser Edition (/play/), Storefront (/), or 24/7 MMO Server (/mmo/) locally in minutes — with zero paid Git LFS bandwidth traps.',
      summaryZh: '幾分鐘內於本機啟動 3D 桌面端、網頁試玩版 (/play/)、商城伺服器 (/) 或 24/7 MMO 伺服器 (/mmo/)，並以 GitHub Releases 免費分卷取代付費 Git LFS。',
      bulletsEn: [
        'Why Zero Git LFS: GitHub rejects any file >= 100 MB in Git pushes and caps free Git LFS bandwidth tightly. V5 excludes assets/ via .gitignore and hosts < 1.8 GB SHA-256 verified zip parts on GitHub Releases (free up to 2 GB/file).',
        'Built-In Release Guard (tools/github_release_prep.py): Pure Python stdlib CLI with check (blocks secrets & >=95 MB files), split (creates deterministic parts + assets_manifest.json), fetch (downloads, verifies SHA-256 & safely extracts against Zip-Slip), and checklist (Render/Railway/Cloudflare deploy steps).',
        'Zero-Dependency Servers: Both web_store/stripe_server.py and server/world_server_v5.py run on pure Python 3.9–3.12+ standard library with zero mandatory pip installs!'
      ],
      bulletsZh: [
        '為何拒絕付費 Git LFS：GitHub 禁止推送 >= 100 MB 單檔且免費 LFS 流量極低。V5 透過 .gitignore 排除 assets/，並將 3D 資源切為 < 1.8 GB 且含 SHA-256 校驗的分卷上傳至免費 GitHub Releases（單檔免費上限 2 GB）。',
        '內建發布工具鏈 (tools/github_release_prep.py)：100% Python 標準庫指令工具，支援 check（攔截密鑰外洩與 >=95 MB 大檔）、split（切卷與產生清單）、fetch（下載驗簽與防 Zip-Slip 解壓）及 checklist（雲端上線核對表）。',
        '零外部依賴伺服器：商城伺服器 (web_store/stripe_server.py) 與持久大世界伺服器 (server/world_server_v5.py) 皆以純 Python 標準庫運行，免裝龐大第三方套件即可啟動。'
      ],
      codeBlock: '# 1) Clone & boot Desktop V5 MEGAWORLD (Python 3.9 - 3.12+)\ngit clone https://github.com/gta-neon-city/neon-district-v5.git\ncd neon-district-v5\npython -m venv .venv && python -m pip install -r requirements.txt\npython tools/github_release_prep.py fetch --manifest assets_manifest.json --dest assets\npython main.py\n\n# 2) Boot Local Storefront + Wiki + Stripe Sandbox Server (Port 8787)\npython web_store/stripe_server.py --host 127.0.0.1 --port 8787\n\n# 3) Boot 24/7 Persistent MMO World Server (Port 8765)\npython server/world_server_v5.py --host 127.0.0.1 --port 8765',
      tags: ['GitHub', 'Open Source', 'MIT', 'Git LFS', 'Releases', 'CLI']
    },
    {
      id: 'troubleshooting-faq',
      category: 'store_faq',
      code: 'FAQ 5.3 · TROUBLESHOOTING',
      accent: '#ff2a85',
      badgeEn: 'INSTANT FIXES',
      badgeZh: '常見問題即時排解',
      badgeClass: 'badge-core',
      titleEn: 'Troubleshooting Checklist — Browser, MMO, Stripe & Desktop',
      titleZh: '疑難排解手冊 — 網頁版、MMO 連線、Stripe 沙盒與桌面端排錯',
      summaryEn: 'Quick fixes for the 6 most common setup, browser audio/FPS, MMO server sync, Stripe Sandbox, and license verification questions.',
      summaryZh: '彙整玩家與自架營運者最常遇到的六大問題——從瀏覽器音效、MMO 連線、Stripe 沙盒到授權金鑰與校園電腦安裝一次解決。',
      bulletsEn: [
        'Q1: Browser Game (/play/) has no audio or feels under 60 FPS? → Click once inside the game canvas to unlock WebAudio synth (browser autoplay policy), enable Hardware Acceleration in Chrome/Edge/Safari, and close heavy background tabs.',
        'Q2: Live World MMO (/mmo/) shows Offline / Cannot reach server? → Ensure python server/world_server_v5.py --port 8765 is running locally (or confirm your Cloudflare Tunnel / Colab keepalive URL matches the server box).',
        'Q3: Storefront opens Sandbox Test Mode instead of Live Stripe? → Expected safety fallback when STRIPE_SECRET_KEY is unset or a placeholder. Copy web_store/.env.example to .env (git-ignored) and configure real sk_test_ / sk_live_ & whsec_ keys.',
        'Q4: License Key Verifier returns Invalid Signature? → Verify that NEON_LICENSE_SECRET is identical between the minting server and verifier, and paste the full NDV5.<payload>.<sig> or NEONV5-... key without trailing spaces.',
        'Q5: Installing on a standalone or non-admin Windows PC? → Use python -m venv .venv (no admin rights needed), verify OpenGL drivers, or play instantly with zero install at /play/.',
        'Q6: Can in-game cash or Oasis Casino chips be cashed out? → Strictly NO. All Neon Credits, stocks, properties, and casino chips are 100% virtual gameplay scores with zero real-world monetary value (see /legal).'
      ],
      bulletsZh: [
        'Q1：網頁試玩版 (/play/) 沒聲音或幀率不足 60 FPS？→ 因瀏覽器自動播放政策，請先點擊遊戲畫面解鎖 WebAudio 合成音效，並於瀏覽器設定啟用「硬體加速」。',
        'Q2：即時線上大世界 (/mmo/) 顯示離線或無法連線？→ 請確認本機已啟動 python server/world_server_v5.py --port 8765，或確認雲端 Cloudflare Tunnel／Colab 網址是否正確填入。',
        'Q3：商城結帳進入沙盒測試模式而非正式 Stripe？→ 當 STRIPE_SECRET_KEY 未設定或仍為範本佔位符時，系統會安全退回沙盒測試模式（不扣款）。請複製 web_store/.env.example 為 .env（勿提交 Git）並填入真實金鑰。',
        'Q4：授權金鑰驗證器顯示簽章無效？→ 請確認核發伺服器與驗證端設定了相同的 NEON_LICENSE_SECRET，且貼上的完整 NDV5.<payload>.<sig> 或 NEONV5-... 金鑰未被截斷。',
        'Q5：學校或無系統管理員權限的電腦如何遊玩？→ 可於個人目錄建立 python -m venv .venv 免管理員安裝，或直接開啟 /play/ 享受零安裝瀏覽器版。',
        'Q6：遊戲內的霓虹幣、股市獲利或賭城籌碼能否換取真錢？→ 絕對不行。所有遊戲內貨幣與資產皆屬純虛擬娛樂積分，無任何現實貨幣價值且不可提現（詳見 /legal）。'
      ],
      tags: ['Troubleshooting', 'FAQ', 'Audio', 'MMO', 'Stripe Sandbox', 'License', 'Legal']
    }
  ];

  /* ------------------------------------------------------------------------
     4. Application State & Helper Utilities
     ------------------------------------------------------------------------ */
  var state = {
    lang: 'en',
    category: 'all',
    search: '',
    autoTier: 'apex',
    age: 24,
    expandedIds: {}
  };

  function normalizeLang(raw) {
    if (!raw) return 'en';
    var lower = String(raw).toLowerCase();
    return lower.indexOf('zh') === 0 ? 'zh-TW' : 'en';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightText(rawText, query) {
    var safe = escapeHtml(rawText);
    var trimmed = (query || '').trim();
    if (!trimmed) return safe;
    var tokens = trimmed.split(/\s+/).filter(function (t) { return t.length >= 2; });
    if (!tokens.length) tokens = [trimmed];
    var pattern = new RegExp('(' + tokens.map(escapeRegex).join('|') + ')', 'gi');
    return safe.replace(pattern, '<mark class="wiki-mark">$1</mark>');
  }

  function buildSearchCorpus(entry) {
    var parts = [
      entry.id,
      entry.code,
      entry.category,
      entry.badgeEn,
      entry.badgeZh,
      entry.titleEn,
      entry.titleZh,
      entry.summaryEn,
      entry.summaryZh,
      entry.deepEn || '',
      entry.deepZh || '',
      entry.codeBlock || ''
    ];
    if (entry.tags) parts = parts.concat(entry.tags);
    if (entry.bulletsEn) parts = parts.concat(entry.bulletsEn);
    if (entry.bulletsZh) parts = parts.concat(entry.bulletsZh);
    if (entry.kvEn) {
      for (var i = 0; i < entry.kvEn.length; i++) {
        parts.push(entry.kvEn[i][0], entry.kvEn[i][1]);
      }
    }
    if (entry.kvZh) {
      for (var j = 0; j < entry.kvZh.length; j++) {
        parts.push(entry.kvZh[j][0], entry.kvZh[j][1]);
      }
    }
    if (entry.tableRowsEn) {
      for (var r = 0; r < entry.tableRowsEn.length; r++) {
        parts = parts.concat(entry.tableRowsEn[r]);
      }
    }
    if (entry.tableRowsZh) {
      for (var rz = 0; rz < entry.tableRowsZh.length; rz++) {
        parts = parts.concat(entry.tableRowsZh[rz]);
      }
    }
    return parts.join(' ').toLowerCase();
  }

  // Precompute bilingual search corpus once for instant 0ms keystroke filtering
  for (var eIdx = 0; eIdx < ENTRIES.length; eIdx++) {
    ENTRIES[eIdx]._corpus = buildSearchCorpus(ENTRIES[eIdx]);
  }

  function matchesEntry(entry, category, query) {
    if (category !== 'all' && entry.category !== category) {
      return false;
    }
    var trimmed = (query || '').trim().toLowerCase();
    if (!trimmed) return true;
    var terms = trimmed.split(/\s+/).filter(Boolean);
    for (var i = 0; i < terms.length; i++) {
      if (entry._corpus.indexOf(terms[i]) === -1) {
        return false;
      }
    }
    return true;
  }

  function showToast(message) {
    var host = document.getElementById('wiki-toast-container');
    if (!host) return;
    var el = document.createElement('div');
    el.className = 'toast is-success';
    el.textContent = message;
    host.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2400);
  }

  function copyToClipboard(text) {
    var ui = UI_TEXT[state.lang] || UI_TEXT.en;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(ui.copiedToast);
      }, function () {
        fallbackCopy(text, ui.copiedToast);
      });
    } else {
      fallbackCopy(text, ui.copiedToast);
    }
  }

  function fallbackCopy(text, toastMsg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(toastMsg);
    } catch (_err) {
      /* ignore */
    }
  }

  /* ------------------------------------------------------------------------
     5. Live 1h=12h World Clock & Age 1->500 Era Simulator
     ------------------------------------------------------------------------ */
  function classifyPhase(hourFloat) {
    var h = ((hourFloat % 24) + 24) % 24;
    if (h >= 5 && h < 7) return 'dawn';
    if (h >= 7 && h < 12) return 'morning';
    if (h >= 12 && h < 17) return 'afternoon';
    if (h >= 17 && h < 20) return 'sunset';
    return 'neon_night';
  }

  function computeDaylight(hourFloat) {
    var h = ((hourFloat % 24) + 24) % 24;
    if (h < 5 || h >= 20) return 0;
    var val = Math.sin(Math.PI * (h - 5) / 15);
    return Math.max(0, Math.min(1, val));
  }

  function updateLiveWorldClock() {
    var timeEl = document.getElementById('wiki-world-time-val');
    var phaseEl = document.getElementById('wiki-world-phase-val');
    var pillEl = document.getElementById('wiki-clock-live-readout');
    if (!timeEl || !phaseEl) return;

    var nowUnix = Date.now() / 1000;
    var elapsedReal = Math.max(0, nowUnix - DEFAULT_EPOCH_UNIX);
    var totalIgSec = elapsedReal * TIME_SCALE;
    var worldDay = Math.floor(totalIgSec / 86400);
    var worldYear = 1 + Math.floor(worldDay / IN_GAME_DAYS_PER_YEAR);
    var dayOfYear = (worldDay % IN_GAME_DAYS_PER_YEAR) + 1;
    var secIntoDay = Math.floor(totalIgSec - worldDay * 86400);
    var hour24 = Math.floor(secIntoDay / 3600) % 24;
    var minute = Math.floor((secIntoDay % 3600) / 60);
    var hourFloat = secIntoDay / 3600;

    var phaseKey = classifyPhase(hourFloat);
    var daylightPct = Math.round(computeDaylight(hourFloat) * 100);
    var isZh = state.lang === 'zh-TW';
    var ui = UI_TEXT[state.lang] || UI_TEXT.en;
    var phaseLabel = isZh ? PHASE_NAMES[phaseKey].zh : PHASE_NAMES[phaseKey].en;

    var hh = String(hour24).padStart(2, '0');
    var mm = String(minute).padStart(2, '0');
    timeEl.textContent = 'Y' + worldYear + ' D' + dayOfYear + ' · ' + hh + ':' + mm;
    phaseEl.textContent =
      ui.clockPhase + ': ' + phaseLabel + ' · ' +
      ui.clockDaylight + ' ' + daylightPct + '% · ' + ui.clockScaleNote;

    if (pillEl) {
      pillEl.textContent = isZh
        ? '1h = 12h 即時同步 · ' + hh + ':' + mm
        : '1h = 12h LIVE · ' + hh + ':' + mm;
    }
  }

  function getEraForAge(age) {
    var clamped = Math.max(1, Math.min(500, parseInt(age, 10) || 1));
    for (var i = 0; i < LIFE_ERAS.length; i++) {
      if (clamped >= LIFE_ERAS[i].minAge && clamped <= LIFE_ERAS[i].maxAge) {
        return LIFE_ERAS[i];
      }
    }
    return LIFE_ERAS[LIFE_ERAS.length - 1];
  }

  function renderAgeSimulator() {
    var isZh = state.lang === 'zh-TW';
    var ui = UI_TEXT[state.lang] || UI_TEXT.en;
    var age = Math.max(1, Math.min(500, state.age));
    var era = getEraForAge(age);

    var ageReadout = document.getElementById('wiki-age-readout');
    var eraBadge = document.getElementById('wiki-era-badge');
    var eraSummary = document.getElementById('wiki-era-summary');
    var k1 = document.getElementById('wiki-era-k1');
    var v1 = document.getElementById('wiki-era-v1');
    var k2 = document.getElementById('wiki-era-k2');
    var v2 = document.getElementById('wiki-era-v2');
    var k3 = document.getElementById('wiki-era-k3');
    var v3 = document.getElementById('wiki-era-v3');

    if (ageReadout) {
      ageReadout.textContent = isZh ? (age + ' 歲') : (ui.ageLabel + ' ' + age);
    }
    if (eraBadge) {
      eraBadge.className = 'wiki-badge ' + era.badgeClass;
      eraBadge.textContent = isZh
        ? ('第 ' + era.index + ' 紀元 · ' + era.nameZh + ' (' + era.minAge + '-' + era.maxAge + '歲)')
        : ('Era ' + era.index + ' · ' + era.nameEn + ' (Age ' + era.minAge + '-' + era.maxAge + ')');
    }
    if (eraSummary) {
      var protectTag = era.protected ? ui.protectedNote : ui.normalHeatNote;
      eraSummary.textContent = (isZh ? era.summaryZh : era.summaryEn) + ' [' + protectTag + ']';
    }
    if (k1) k1.textContent = ui.eraMetricSkill;
    if (v1) v1.textContent = era.skillMult + ' / ' + era.prestigeMult;
    if (k2) k2.textContent = ui.eraMetricClinic;
    if (v2) v2.textContent = isZh ? era.clinicZh : era.clinicEn;
    if (k3) k3.textContent = ui.eraMetricRebirth;
    if (v3) {
      v3.textContent = age >= 500 ? ui.rebirthReady : ui.rebirthLocked;
      v3.style.color = age >= 500 ? 'var(--green)' : 'var(--text-primary)';
    }

    var segs = document.querySelectorAll('#wiki-era-segments .era-seg');
    for (var s = 0; s < segs.length; s++) {
      var idx = parseInt(segs[s].getAttribute('data-era-idx'), 10);
      if (idx === era.index) {
        segs[s].classList.add('active');
      } else {
        segs[s].classList.remove('active');
      }
    }
  }

  /* ------------------------------------------------------------------------
     6. Interactive 4 AUTO Tiers & 0-Exploit APEX Flow-Chain Renderer
     ------------------------------------------------------------------------ */
  function renderAutoTierInspector() {
    var detailEl = document.getElementById('wiki-auto-detail');
    var flowEl = document.getElementById('wiki-flow-strip');
    var isZh = state.lang === 'zh-TW';
    var ui = UI_TEXT[state.lang] || UI_TEXT.en;
    var spec = AUTO_TIERS[state.autoTier] || AUTO_TIERS.apex;

    var tabBtns = document.querySelectorAll('#wiki-auto-tabs .auto-tier-btn');
    for (var i = 0; i < tabBtns.length; i++) {
      var key = tabBtns[i].getAttribute('data-auto-tier');
      var active = key === state.autoTier;
      tabBtns[i].classList.toggle('active', active);
      tabBtns[i].setAttribute('aria-selected', active ? 'true' : 'false');
    }

    if (detailEl) {
      var stats = isZh ? spec.statsZh : spec.statsEn;
      var statsHtml = '<div class="wiki-kv-grid" style="margin-top:12px;">';
      for (var k = 0; k < stats.length; k++) {
        statsHtml +=
          '<div class="wiki-kv">' +
          '<span class="wiki-kv-k">' + escapeHtml(stats[k][0]) + '</span>' +
          '<span class="wiki-kv-v">' + escapeHtml(stats[k][1]) + '</span>' +
          '</div>';
      }
      statsHtml += '</div>';

      detailEl.innerHTML =
        '<div class="wiki-card-head">' +
        '<div>' +
        '<span class="wiki-card-code">' + escapeHtml(spec.level) + ' · AUTO DRIVER POLICY</span>' +
        '<h3 class="wiki-card-title" style="margin-top:2px;">' + escapeHtml(isZh ? spec.titleZh : spec.titleEn) + '</h3>' +
        '</div>' +
        '<span class="wiki-badge ' + spec.badgeClass + '">' + escapeHtml(isZh ? spec.tierBadgeZh : spec.tierBadgeEn) + '</span>' +
        '</div>' +
        '<p class="wiki-card-summary" style="margin-top:10px;">' + escapeHtml(isZh ? spec.descZh : spec.descEn) + '</p>' +
        statsHtml;
    }

    if (flowEl) {
      var steps = ui.flowSteps;
      var out = '';
      for (var j = 0; j < steps.length; j++) {
        out +=
          '<div class="flow-step-card">' +
          '<div class="flow-step-num">' + escapeHtml(steps[j].num) + '</div>' +
          '<div class="flow-step-title">' + escapeHtml(steps[j].title) + '</div>' +
          '<p class="flow-step-desc">' + escapeHtml(steps[j].desc) + '</p>' +
          '</div>';
      }
      flowEl.innerHTML = out;
    }
  }

  /* ------------------------------------------------------------------------
     7. Dynamic Encyclopedia Stream Renderer + Filter & Search Sync
     ------------------------------------------------------------------------ */
  function updateCategoryCounts() {
    var counts = { all: 0, cities: 0, lifespan: 0, pillars: 0, neural_ai: 0, store_faq: 0 };
    for (var i = 0; i < ENTRIES.length; i++) {
      var entry = ENTRIES[i];
      if (matchesEntry(entry, 'all', state.search)) {
        counts.all += 1;
        if (Object.prototype.hasOwnProperty.call(counts, entry.category)) {
          counts[entry.category] += 1;
        }
      }
    }
    var badges = document.querySelectorAll('[data-count-for]');
    for (var b = 0; b < badges.length; b++) {
      var cat = badges[b].getAttribute('data-count-for');
      if (Object.prototype.hasOwnProperty.call(counts, cat)) {
        badges[b].textContent = String(counts[cat]);
      }
    }
  }

  function renderCardHtml(entry) {
    var isZh = state.lang === 'zh-TW';
    var ui = UI_TEXT[state.lang] || UI_TEXT.en;
    var q = state.search;
    var title = isZh ? entry.titleZh : entry.titleEn;
    var summary = isZh ? entry.summaryZh : entry.summaryEn;
    var badge = isZh ? entry.badgeZh : entry.badgeEn;
    var kv = isZh ? entry.kvZh : entry.kvEn;
    var bullets = isZh ? entry.bulletsZh : entry.bulletsEn;
    var deep = isZh ? entry.deepZh : entry.deepEn;
    var tHeaders = isZh ? entry.tableHeadersZh : entry.tableHeadersEn;
    var tRows = isZh ? entry.tableRowsZh : entry.tableRowsEn;
    var isExpanded = Boolean(state.expandedIds[entry.id]);

    var html =
      '<article class="wiki-card' + (entry.fullWidth ? ' wiki-card-full' : '') + '" id="entry-' + escapeHtml(entry.id) + '" style="--card-accent:' + escapeHtml(entry.accent || '#00f0ff') + ';">' +
      '<div class="wiki-card-head">' +
      '<div>' +
      '<span class="wiki-card-code">' + highlightText(entry.code, q) + '</span>' +
      '<h3 class="wiki-card-title">' + highlightText(title, q) + '</h3>' +
      '</div>' +
      '<span class="wiki-badge ' + escapeHtml(entry.badgeClass || 'badge-core') + '">' + escapeHtml(badge) + '</span>' +
      '</div>' +
      '<p class="wiki-card-summary">' + highlightText(summary, q) + '</p>';

    if (kv && kv.length) {
      html += '<div class="wiki-kv-grid">';
      for (var i = 0; i < kv.length; i++) {
        html +=
          '<div class="wiki-kv">' +
          '<span class="wiki-kv-k">' + highlightText(kv[i][0], q) + '</span>' +
          '<span class="wiki-kv-v">' + highlightText(kv[i][1], q) + '</span>' +
          '</div>';
      }
      html += '</div>';
    }

    if (tHeaders && tRows && tRows.length) {
      html += '<div class="wiki-table-wrap"><table class="wiki-table"><thead><tr>';
      for (var h = 0; h < tHeaders.length; h++) {
        html += '<th scope="col">' + escapeHtml(tHeaders[h]) + '</th>';
      }
      html += '</tr></thead><tbody>';
      for (var r = 0; r < tRows.length; r++) {
        html += '<tr>';
        for (var c = 0; c < tRows[r].length; c++) {
          html += '<td>' + highlightText(tRows[r][c], q) + '</td>';
        }
        html += '</tr>';
      }
      html += '</tbody></table></div>';
    }

    if (bullets && bullets.length) {
      html += '<ul class="wiki-bullets">';
      for (var b = 0; b < bullets.length; b++) {
        html += '<li>' + highlightText(bullets[b], q) + '</li>';
      }
      html += '</ul>';
    }

    if (entry.codeBlock) {
      html += '<pre class="wiki-code-block"><code>' + escapeHtml(entry.codeBlock) + '</code></pre>';
    }

    if (entry.tags && entry.tags.length) {
      html += '<div class="wiki-tags">';
      for (var t = 0; t < entry.tags.length; t++) {
        html += '<span class="wiki-tag">' + highlightText(entry.tags[t], q) + '</span>';
      }
      html += '</div>';
    }

    if (deep || entry.codeBlock) {
      html += '<div class="wiki-card-actions">';
      if (deep) {
        html +=
          '<button type="button" class="wiki-expand-btn" data-expand-id="' + escapeHtml(entry.id) + '" aria-expanded="' + (isExpanded ? 'true' : 'false') + '">' +
          escapeHtml(isExpanded ? ui.collapseMore : ui.expandMore) +
          '</button>';
      } else {
        html += '<span></span>';
      }
      if (entry.codeBlock) {
        html +=
          '<button type="button" class="wiki-expand-btn" data-copy-entry="' + escapeHtml(entry.id) + '">' +
          escapeHtml(ui.copyCmd) +
          '</button>';
      }
      html += '</div>';

      if (deep) {
        html +=
          '<div class="wiki-deep-panel" id="deep-' + escapeHtml(entry.id) + '"' + (isExpanded ? '' : ' hidden') + '>' +
          highlightText(deep, q) +
          '</div>';
      }
    }

    html += '</article>';
    return html;
  }

  function renderEncyclopedia() {
    var root = document.getElementById('wiki-entries-root');
    var emptyEl = document.getElementById('wiki-empty-state');
    var counterEl = document.getElementById('wiki-result-counter');
    var clearBtn = document.getElementById('wiki-search-clear');
    var isZh = state.lang === 'zh-TW';
    var ui = UI_TEXT[state.lang] || UI_TEXT.en;

    if (clearBtn) {
      clearBtn.hidden = !state.search.trim();
    }

    // Show/hide interactive labs contextually by active category (always visible in 'all' when not searching)
    var labs = document.querySelectorAll('[data-lab-category]');
    var hasQuery = state.search.trim().length > 0;
    for (var l = 0; l < labs.length; l++) {
      var labCat = labs[l].getAttribute('data-lab-category');
      var showLab = !hasQuery && (state.category === 'all' || state.category === labCat);
      labs[l].style.display = showLab ? '' : 'none';
    }

    // Sync active category buttons (top tabs + sidebar TOC)
    var catBtns = document.querySelectorAll('#wiki-category-tabs .wiki-cat-btn');
    for (var cb = 0; cb < catBtns.length; cb++) {
      var cVal = catBtns[cb].getAttribute('data-category');
      var isAct = cVal === state.category;
      catBtns[cb].classList.toggle('active', isAct);
      catBtns[cb].setAttribute('aria-selected', isAct ? 'true' : 'false');
    }

    var tocBtns = document.querySelectorAll('#wiki-toc-nav .toc-btn');
    for (var tb = 0; tb < tocBtns.length; tb++) {
      var tVal = tocBtns[tb].getAttribute('data-toc-cat');
      tocBtns[tb].classList.toggle('active', tVal === state.category);
    }

    updateCategoryCounts();

    var filtered = [];
    for (var i = 0; i < ENTRIES.length; i++) {
      if (matchesEntry(ENTRIES[i], state.category, state.search)) {
        filtered.push(ENTRIES[i]);
      }
    }

    if (counterEl) {
      counterEl.textContent =
        ui.showingPrefix + ' ' + filtered.length + ' ' + ui.showingOf + ' ' + ENTRIES.length + ' ' + ui.showingSuffix;
    }

    if (!root) return;

    if (!filtered.length) {
      root.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;

    var outHtml = '';
    for (var s = 0; s < SECTIONS.length; s++) {
      var sec = SECTIONS[s];
      var secEntries = filtered.filter(function (item) {
        return item.category === sec.id;
      });
      if (!secEntries.length) continue;

      var secTitle = isZh ? sec.titleZh : sec.titleEn;
      var countLabel = isZh ? (secEntries.length + ' 篇指南') : (secEntries.length + (secEntries.length === 1 ? ' guide' : ' guides'));

      outHtml +=
        '<section class="wiki-section-group" id="section-' + escapeHtml(sec.id) + '" aria-label="' + escapeHtml(secTitle) + '">' +
        '<div class="wiki-section-banner">' +
        '<div>' +
        '<span class="section-eyebrow">' + escapeHtml(sec.code) + '</span>' +
        '<h2>' + escapeHtml(secTitle) + '</h2>' +
        '</div>' +
        '<span class="wiki-section-count">' + escapeHtml(countLabel) + '</span>' +
        '</div>' +
        '<div class="wiki-cards-grid">' +
        secEntries.map(renderCardHtml).join('') +
        '</div>' +
        '</section>';
    }

    root.innerHTML = outHtml;
  }

  /* ------------------------------------------------------------------------
     8. Language Switching & Full UI Sync
     ------------------------------------------------------------------------ */
  function applyLang(langCode, persist) {
    var normalized = normalizeLang(langCode);
    state.lang = normalized;

    var htmlEl = document.documentElement;
    htmlEl.setAttribute('data-lang', normalized);
    htmlEl.setAttribute('lang', normalized === 'zh-TW' ? 'zh-Hant' : 'en');

    var ui = UI_TEXT[normalized] || UI_TEXT.en;
    document.title = ui.pageTitle;

    var searchEl = document.getElementById('wiki-search');
    if (searchEl) {
      searchEl.setAttribute('placeholder', ui.searchPlaceholder);
    }

    var toggleBtn = document.getElementById('lang-toggle');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', normalized === 'zh-TW' ? 'true' : 'false');
      var pills = toggleBtn.querySelectorAll('.lang-pill');
      for (var i = 0; i < pills.length; i++) {
        var code = pills[i].getAttribute('data-lang-code');
        pills[i].classList.toggle('active', code === normalized);
      }
    }

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_LANG_KEY, normalized);
        window.localStorage.setItem(LEGACY_LANG_KEY, normalized);
      } catch (_err) {
        /* ignore restricted storage */
      }
    }

    updateLiveWorldClock();
    renderAgeSimulator();
    renderAutoTierInspector();
    renderEncyclopedia();
  }

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      if (params.has('lang')) {
        return normalizeLang(params.get('lang'));
      }
      var saved = window.localStorage.getItem(STORAGE_LANG_KEY) || window.localStorage.getItem(LEGACY_LANG_KEY);
      if (saved) return normalizeLang(saved);
    } catch (_err) {
      /* ignore */
    }
    return 'en';
  }

  /* ------------------------------------------------------------------------
     9. Event Binding & Initialization
     ------------------------------------------------------------------------ */
  function initWiki() {
    var langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        applyLang(state.lang === 'zh-TW' ? 'en' : 'zh-TW', true);
      });
    }

    // Mobile drawer menu toggle
    var mobileBtn = document.getElementById('mobile-menu-btn');
    var mobilePanel = document.getElementById('mobile-nav-panel');
    if (mobileBtn && mobilePanel) {
      mobileBtn.addEventListener('click', function () {
        var isHidden = mobilePanel.hidden;
        mobilePanel.hidden = !isHidden;
        mobileBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      });
    }

    // Instant client-side search
    var searchInput = document.getElementById('wiki-search');
    if (searchInput) {
      searchInput.addEventListener('input', function (ev) {
        state.search = ev.target.value || '';
        renderEncyclopedia();
      });
    }

    var clearBtn = document.getElementById('wiki-search-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.search = '';
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        renderEncyclopedia();
      });
    }

    var resetBtn = document.getElementById('wiki-reset-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.search = '';
        state.category = 'all';
        if (searchInput) searchInput.value = '';
        renderEncyclopedia();
      });
    }

    // Keyboard shortcut '/' to jump straight to search
    document.addEventListener('keydown', function (ev) {
      if (ev.key === '/' && searchInput && document.activeElement !== searchInput) {
        var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
          ev.preventDefault();
          searchInput.focus();
        }
      } else if (ev.key === 'Escape' && searchInput && document.activeElement === searchInput && state.search) {
        state.search = '';
        searchInput.value = '';
        renderEncyclopedia();
      }
    });

    // Category tabs
    var catBar = document.getElementById('wiki-category-tabs');
    if (catBar) {
      catBar.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-category]');
        if (!btn) return;
        state.category = btn.getAttribute('data-category') || 'all';
        renderEncyclopedia();
      });
    }

    // Sidebar TOC navigation
    var tocNav = document.getElementById('wiki-toc-nav');
    if (tocNav) {
      tocNav.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-toc-cat]');
        if (!btn) return;
        state.category = btn.getAttribute('data-toc-cat') || 'all';
        renderEncyclopedia();
        var targetId = state.category === 'all' ? 'wiki-top' : ('section-' + state.category);
        var targetEl = document.getElementById(targetId);
        if (targetEl && targetEl.scrollIntoView) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Quick search tags
    var quickTags = document.getElementById('wiki-quick-tags');
    if (quickTags) {
      quickTags.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-query]');
        if (!btn) return;
        var q = btn.getAttribute('data-query') || '';
        state.category = 'all';
        state.search = q;
        if (searchInput) {
          searchInput.value = q;
        }
        renderEncyclopedia();
      });
    }

    // Age 1->500 slider
    var ageSlider = document.getElementById('wiki-age-slider');
    if (ageSlider) {
      ageSlider.addEventListener('input', function (ev) {
        state.age = parseInt(ev.target.value, 10) || 1;
        renderAgeSimulator();
      });
    }

    // 4 AUTO AI tier tabs
    var autoTabs = document.getElementById('wiki-auto-tabs');
    if (autoTabs) {
      autoTabs.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-auto-tier]');
        if (!btn) return;
        state.autoTier = btn.getAttribute('data-auto-tier') || 'apex';
        renderAutoTierInspector();
      });
    }

    // Event delegation for Expand Deep-Dive & Copy Command inside rendered cards
    var entriesRoot = document.getElementById('wiki-entries-root');
    if (entriesRoot) {
      entriesRoot.addEventListener('click', function (ev) {
        var expBtn = ev.target.closest('[data-expand-id]');
        if (expBtn) {
          var eid = expBtn.getAttribute('data-expand-id');
          state.expandedIds[eid] = !state.expandedIds[eid];
          renderEncyclopedia();
          return;
        }
        var copyBtn = ev.target.closest('[data-copy-entry]');
        if (copyBtn) {
          var cid = copyBtn.getAttribute('data-copy-entry');
          for (var i = 0; i < ENTRIES.length; i++) {
            if (ENTRIES[i].id === cid && ENTRIES[i].codeBlock) {
              copyToClipboard(ENTRIES[i].codeBlock);
              break;
            }
          }
        }
      });
    }

    // Initial boot & live 1h=12h clock tick (every 1s)
    applyLang(detectInitialLang(), false);
    window.setInterval(updateLiveWorldClock, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWiki);
  } else {
    initWiki();
  }
})();
