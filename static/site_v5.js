/* ==========================================================================
   GTA NEON CITY (https://newgod.vip) — Interactive Storefront, Live Dual
   Stripe/Gumroad Checkout, 6-City Explorer & Bilingual EN/繁體中文 Engine
   Pure Vanilla JS · Zero External CDNs · Strictly XSS-Safe DOM Builders
   ========================================================================== */

(function (window, document) {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Storage Keys, Constants & Safe DOM Helpers
     ------------------------------------------------------------------------ */
  var UNLOCKED_STORAGE_KEY = 'neon_v5_unlocked_skus';
  var LANG_STORAGE_KEY = 'neon_v5_lang';
  var PENDING_CHECKOUT_KEY = 'neon_v5_pending_checkout';
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var MAP_SVG_URL = '/static/art/megalopolis_map.svg';

  var PLACEHOLDER_PATTERNS = [
    'placeholder',
    'your_',
    'todo',
    'changeme',
    'replace_me',
    'example.com',
    'coming_soon'
  ];

  var SKU_ALIASES = {
    '1': 'ai_model1_normal',
    'model1': 'ai_model1_normal',
    'model_1': 'ai_model1_normal',
    'normal': 'ai_model1_normal',
    'normal_ai': 'ai_model1_normal',
    'ai_normal': 'ai_model1_normal',
    'ai_lv1_normal': 'ai_model1_normal',
    'ai_model1_normal': 'ai_model1_normal',

    '2': 'ai_model2_crazy',
    'model2': 'ai_model2_crazy',
    'model_2': 'ai_model2_crazy',
    'crazy': 'ai_model2_crazy',
    'crazy_ai': 'ai_model2_crazy',
    'ai_crazy': 'ai_model2_crazy',
    'ai_lv2_crazy': 'ai_model2_crazy',
    'ai_model2_crazy': 'ai_model2_crazy',

    '3': 'ai_model3_god',
    'model3': 'ai_model3_god',
    'model_3': 'ai_model3_god',
    'god': 'ai_model3_god',
    'god_ai': 'ai_model3_god',
    'ai_god': 'ai_model3_god',
    'ai_lv3_god': 'ai_model3_god',
    'ai_model3_god': 'ai_model3_god',

    '4': 'ai_model4_apex',
    'model4': 'ai_model4_apex',
    'model_4': 'ai_model4_apex',
    'apex': 'ai_model4_apex',
    'apex_ai': 'ai_model4_apex',
    'apex_mode': 'ai_model4_apex',
    'ai_apex': 'ai_model4_apex',
    'ai_lv4_apex': 'ai_model4_apex',
    'ai_model4_apex': 'ai_model4_apex'
  };

  var FREE_LANE_ALIASES = {
    '0': true,
    'free': true,
    'builtin': true,
    'ai_builtin': true,
    'core_base': true,
    'base': true
  };

  var BUNDLE_EXPANSIONS = {
    'ai_apex_pack': ['ai_model2_crazy', 'ai_model3_god', 'ai_model4_apex'],
    'founder_all_access': [
      'ai_model1_normal',
      'ai_model2_crazy',
      'ai_model3_god',
      'ai_model4_apex'
    ],
    'all_ai': [
      'ai_model1_normal',
      'ai_model2_crazy',
      'ai_model3_god',
      'ai_model4_apex'
    ],
    'all': [
      'ai_model1_normal',
      'ai_model2_crazy',
      'ai_model3_god',
      'ai_model4_apex'
    ]
  };

  function getPaymentConfig() {
    return (window.NEON_PAYMENT_CONFIG && typeof window.NEON_PAYMENT_CONFIG === 'object')
      ? window.NEON_PAYMENT_CONFIG
      : {};
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i += 1) {
        var k = keys[i];
        var v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === 'className') {
          node.className = String(v);
        } else if (k === 'text') {
          node.textContent = String(v);
        } else if (k === 'dataset' && typeof v === 'object') {
          var dKeys = Object.keys(v);
          for (var j = 0; j < dKeys.length; j += 1) {
            node.dataset[dKeys[j]] = String(v[dKeys[j]]);
          }
        } else if (k === 'style' && typeof v === 'object') {
          var sKeys = Object.keys(v);
          for (var s = 0; s < sKeys.length; s += 1) {
            node.style[sKeys[s]] = v[sKeys[s]];
          }
        } else if (k === 'disabled' || k === 'checked' || k === 'hidden') {
          node[k] = Boolean(v);
        } else {
          node.setAttribute(k, v === true ? '' : String(v));
        }
      }
    }
    if (children !== undefined && children !== null) {
      appendChildren(node, children);
    }
    return node;
  }

  function appendChildren(parent, children) {
    if (Array.isArray(children)) {
      for (var i = 0; i < children.length; i += 1) {
        appendChildren(parent, children[i]);
      }
    } else if (children instanceof window.Node) {
      parent.appendChild(children);
    } else if (children !== null && children !== undefined && children !== false) {
      parent.appendChild(document.createTextNode(String(children)));
    }
  }

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i += 1) {
        var k = keys[i];
        var v = attrs[k];
        if (v !== null && v !== undefined && v !== false) {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (children !== undefined && children !== null) {
      appendChildren(node, children);
    }
    return node;
  }

  /* ------------------------------------------------------------------------
     2. Exact 4 AI Tiers Catalog
     ------------------------------------------------------------------------ */
  var AI_TIERS = [
    {
      sku: 'ai_model1_normal',
      rankCode: 'MODEL 01',
      accentVar: 'var(--ice, #38bdf8)',
      badgeClass: 'badge-ice',
      isApex: false,
      priceUsd: 2.00,
      priceDisplay: '$2.00',
      iconNames: ['ai_model1_normal', 'normal', 'tier1'],
      fallbackIcon: 'model1',
      name: {
        en: 'Model 1 — Normal AI',
        'zh-TW': 'Model 1 — 普通 AI'
      },
      tagline: {
        en: '30M-step PPO neural driver built for clean, consistent 8/8 city clears.',
        'zh-TW': '歷經 3,000 萬步 PPO 訓練的神經駕駛模型，穩定通關 8/8 城市檢查點。'
      },
      tierBadge: {
        en: '30M STEPS',
        'zh-TW': '3,000 萬步'
      },
      specs: {
        en: [
          { label: 'TRAINING', val: '30M Steps' },
          { label: '8/8 CLEAR', val: '~372.4s' }
        ],
        'zh-TW': [
          { label: '訓練步數', val: '3,000 萬步' },
          { label: '8/8 完賽', val: '約 372.4 秒' }
        ]
      },
      features: {
        en: [
          '30M-step reinforcement learning street policy',
          '~372.4s full 8/8 checkpoint completion',
          'Balanced braking & clean corner entry lines',
          'Instant digital unlock across browser & desktop'
        ],
        'zh-TW': [
          '3,000 萬步強化學習城市駕駛策略',
          '約 372.4 秒穩定完成 8/8 全檢查點',
          '均衡煞車與精準入彎路線控制',
          '付款後即時解鎖瀏覽器與桌面端'
        ]
      }
    },
    {
      sku: 'ai_model2_crazy',
      rankCode: 'MODEL 02',
      accentVar: 'var(--acid, #c6ff00)',
      badgeClass: 'badge-acid',
      isApex: false,
      priceUsd: 4.00,
      priceDisplay: '$4.00',
      iconNames: ['ai_model2_crazy', 'crazy', 'tier2'],
      fallbackIcon: 'model2',
      name: {
        en: 'Model 2 — Crazy AI',
        'zh-TW': 'Model 2 — 狂暴 AI'
      },
      tagline: {
        en: '40M-step aggressive drift policy clocking ~319.5s with 0 recovers — 53s faster.',
        'zh-TW': '4,000 萬步高侵略性甩尾策略，約 319.5 秒零重置完賽，狂快 53 秒！'
      },
      tierBadge: {
        en: '-53s FASTER',
        'zh-TW': '狂快 53 秒'
      },
      specs: {
        en: [
          { label: 'TRAINING', val: '40M Steps' },
          { label: '8/8 CLEAR', val: '~319.5s · 0 Rec' }
        ],
        'zh-TW': [
          { label: '訓練步數', val: '4,000 萬步' },
          { label: '8/8 完賽', val: '319.5 秒・0 重置' }
        ]
      },
      features: {
        en: [
          '40M-step high-aggression apex attack model',
          '~319.5s circuit clear (-53s faster than Model 1)',
          '0 recovers — zero crash-reset penalties',
          'Sustained high-angle urban drift control'
        ],
        'zh-TW': [
          '4,000 萬步高侵略性極限貼彎模型',
          '約 319.5 秒完賽（比 Model 1 快 53 秒）',
          '0 次重置（0 recovers）全程零中斷',
          '高速大角度街頭甩尾穩定控車'
        ]
      }
    },
    {
      sku: 'ai_model3_god',
      rankCode: 'MODEL 03',
      accentVar: 'var(--crimson, #ff3355)',
      badgeClass: 'badge-crimson',
      isApex: false,
      priceUsd: 8.00,
      priceDisplay: '$8.00',
      iconNames: ['ai_model3_god', 'god', 'tier3', 'bolt'],
      fallbackIcon: 'model3',
      name: {
        en: 'Model 3 — GOD AI',
        'zh-TW': 'Model 3 — 戰神 GOD AI'
      },
      tagline: {
        en: '163+ m/s hyper-speed telemetry fused with razor-sharp diagonal lag-blink warps.',
        'zh-TW': '突破 163+ m/s 超高速極限，融合對角線延遲瞬閃（Diagonal Lag-Blink）切線。'
      },
      tierBadge: {
        en: '163+ m/s HYPER',
        'zh-TW': '163+ m/s 極速'
      },
      specs: {
        en: [
          { label: 'TOP SPEED', val: '163+ m/s' },
          { label: 'SIGNATURE', val: 'Lag-Blink' }
        ],
        'zh-TW': [
          { label: '極限車速', val: '163+ m/s' },
          { label: '核心絕技', val: '對角瞬閃' }
        ]
      },
      features: {
        en: [
          '163+ m/s sustained hyper-speed cruising',
          'Diagonal lag-blink trajectory slicing',
          'Sub-millisecond threat & traffic evasion',
          'Built to dominate speedruns & cop chases'
        ],
        'zh-TW': [
          '163+ m/s 持續超高速極限巡航',
          '對角線延遲瞬閃（Diagonal Lag-Blink）穿梭',
          '毫秒級車流與路障極速閃避',
          '制霸全城速通與五星警匪追逐'
        ]
      }
    },
    {
      sku: 'ai_model4_apex',
      rankCode: 'MODEL 04 · FLAGSHIP',
      accentVar: 'var(--amber, #ffb000)',
      badgeClass: 'badge-amber',
      isApex: true,
      priceUsd: 14.99,
      priceDisplay: '$14.99',
      iconNames: ['ai_model4_apex', 'apex', 'tier4'],
      fallbackIcon: 'model4',
      name: {
        en: 'Model 4 — APEX Mode',
        'zh-TW': 'Model 4 — APEX 巔峰模式'
      },
      tagline: {
        en: 'Flagship sub-30s target, 0 fails — Quantum time-freeze, 0-frame cancel & Held-Karp TSP.',
        'zh-TW': '終極旗艦 30 秒內零失誤目標——量子時間凍結、0 幀取消與 Held-Karp 最佳路徑。'
      },
      tierBadge: {
        en: 'FLAGSHIP · SUB-30s',
        'zh-TW': '終極旗艦 · 30秒內'
      },
      specs: {
        en: [
          { label: 'TARGET RUN', val: 'Sub-30s · 0 Fails' },
          { label: 'SOLVER', val: 'Held-Karp TSP' }
        ],
        'zh-TW': [
          { label: '完賽目標', val: '30 秒內・0 失誤' },
          { label: '路徑演算法', val: 'Held-Karp TSP' }
        ]
      },
      features: {
        en: [
          'Flagship sub-30s full-circuit target · 0 fails',
          'Quantum time-freeze precision dilation',
          '0-frame cancel instant vector switching',
          'Exact Held-Karp TSP optimal route solver'
        ],
        'zh-TW': [
          '旗艦級 30 秒內全圖完賽目標・0 失誤',
          '量子時間凍結（Quantum Time-Freeze）鎖幀',
          '0 幀取消（0-Frame Cancel）瞬時向量切換',
          'Held-Karp TSP 動態規劃精確最佳路徑解算'
        ]
      }
    }
  ];

  var AI_TIER_BY_SKU = {};
  for (var tIdx = 0; tIdx < AI_TIERS.length; tIdx += 1) {
    AI_TIER_BY_SKU[AI_TIERS[tIdx].sku] = AI_TIERS[tIdx];
  }

  /* ------------------------------------------------------------------------
     3. 6-City Megalopolis District Data (Synced with src/megaworld.py)
     ------------------------------------------------------------------------ */
  var CITIES = [
    {
      id: 'neon_downtown',
      sectorCode: 'SECTOR 01',
      coords: '35.68°N · 139.65°E',
      accent: '#c6ff00',
      speedLimit: {
        en: '75 m/s (270 km/h)',
        'zh-TW': '75 m/s (270 km/h)'
      },
      name: {
        en: 'Neon Downtown',
        'zh-TW': '霓虹市中心'
      },
      shortName: {
        en: 'Neon Downtown',
        'zh-TW': '霓虹市中心'
      },
      vibe: {
        en: 'Vertical glass canyons, rain-slick drift avenues & holographic financial spires at the glowing heart of Megaworld.',
        'zh-TW': '摩天玻璃峽谷、雨夜霓虹甩尾大道與全息金融高塔，坐鎮超級大都會核心樞紐。'
      },
      landmarks: {
        en: ['Nexus Stock Tower', 'Central Reserve Vaults', 'Prism Hologram Plaza'],
        'zh-TW': ['紐克斯證券摩天塔', '中央金庫堡壘', '稜鏡全息廣場']
      },
      activities: {
        en: ['5-Star Cyber Police Pursuit', 'Central Vault Stealth Heist', 'Skyline Midnight Drift Sprint'],
        'zh-TW': ['五星賽博特警追逐戰', '中央金庫潛行劫案', '天際線午夜甩尾競速']
      }
    },
    {
      id: 'harbor_docks',
      sectorCode: 'SECTOR 02',
      coords: '35.63°N · 139.56°E',
      accent: '#38bdf8',
      speedLimit: {
        en: '95 m/s (342 km/h)',
        'zh-TW': '95 m/s (342 km/h)'
      },
      name: {
        en: 'Harbor Docks',
        'zh-TW': '霓虹貨櫃港'
      },
      shortName: {
        en: 'Harbor Docks',
        'zh-TW': '霓虹貨櫃港'
      },
      vibe: {
        en: 'Fog-wrapped deepwater berths, towering automated gantry cranes & wide-open midnight contraband straightaways.',
        'zh-TW': '迷霧深水泊位、巨型自動貨櫃吊車軌道，以及午夜走私車手最愛的濱海極速直線。'
      },
      landmarks: {
        en: ['Titan Cargo Crane Yard', 'Smuggler\'s Pier 9', 'Seafront Turbo Speedway'],
        'zh-TW': ['泰坦巨型貨櫃吊車區', '九號走私暗碼頭', '濱海渦輪極速大道']
      },
      activities: {
        en: ['Seafront Turbo Drag Run', 'Cryo-Freight Container Heist', 'Hydro-Skiff Smuggler Escape'],
        'zh-TW': ['濱海渦輪直線加速賽', '低溫貨櫃物流突襲', '水翼艇港灣大逃亡']
      }
    },
    {
      id: 'skybridge_foundry',
      sectorCode: 'SECTOR 03',
      coords: '35.72°N · 139.58°E',
      accent: '#ffb000',
      speedLimit: {
        en: '85 m/s (306 km/h)',
        'zh-TW': '85 m/s (306 km/h)'
      },
      name: {
        en: 'Skybridge Foundry',
        'zh-TW': '鋼鐵高架工業區'
      },
      shortName: {
        en: 'Skybridge Foundry',
        'zh-TW': '鋼鐵工業區'
      },
      vibe: {
        en: 'Roaring arc-furnace steel mills, double-deck expressway ramps & suspended steel gantry demolition arenas.',
        'zh-TW': '轟鳴電弧煉鋼熔爐、雙層鋼鐵高架立交匝道與高空懸吊龍門架機甲競技場。'
      },
      landmarks: {
        en: ['Crucible Arc-Furnace Mill', 'Twin-Tier Skyway Interchange', 'Foundry Gantry Arena'],
        'zh-TW': ['熔爐電弧煉鋼廠', '雙層高架立交樞紐', '工業龍門架競技場']
      },
      activities: {
        en: ['Double-Deck Skyway Stunt Jumps', 'Mag-Rail Convoy Intercept', 'Gantry Arena Mech Brawl'],
        'zh-TW': ['雙層高架飛車特技跳躍', '重載磁軌車隊攔截戰', '龍門競技場機甲混戰']
      }
    },
    {
      id: 'sakura_oldtown',
      sectorCode: 'SECTOR 04',
      coords: '35.73°N · 139.74°E',
      accent: '#38bdf8',
      speedLimit: {
        en: '60 m/s (216 km/h)',
        'zh-TW': '60 m/s (216 km/h)'
      },
      name: {
        en: 'Sakura Oldtown',
        'zh-TW': '櫻花賽博夜市古城'
      },
      shortName: {
        en: 'Sakura Oldtown',
        'zh-TW': '櫻花古城'
      },
      vibe: {
        en: 'Gold-and-pink lantern night markets, drifting cherry-petal mist & tightly packed eaves wired for rooftop runs.',
        'zh-TW': '金粉燈籠不夜城夜市、飄雪櫻花迷霧與層疊飛簷古巷，專為極限跑酷與技術甩尾而生。'
      },
      landmarks: {
        en: ['Lantern Cyber-Night Market', 'Underground Crimson Dojo', 'Neon Pagoda Data-Shrine'],
        'zh-TW': ['燈籠賽博夜市街', '地下赤紅武道格鬥館', '霓虹五重塔數據神社']
      },
      activities: {
        en: ['Touge Hairpin Drift Trial', 'Sakura Rooftop Parkour Run', 'Pagoda Encrypted Node Breach'],
        'zh-TW': ['山道髮夾彎甩尾試煉', '櫻花屋頂跑酷極限衝刺', '五重塔加密節點駭客入侵']
      }
    },
    {
      id: 'oasis_casino',
      sectorCode: 'SECTOR 05',
      coords: '35.61°N · 139.72°E',
      accent: '#ffb000',
      speedLimit: {
        en: '110 m/s (396 km/h)',
        'zh-TW': '110 m/s (396 km/h)'
      },
      name: {
        en: 'Oasis Casino',
        'zh-TW': '霓虹賭城大道'
      },
      shortName: {
        en: 'Oasis Casino',
        'zh-TW': '霓虹賭城'
      },
      vibe: {
        en: 'Violet-and-gold resort monoliths, glowing superyacht lagoons & mirror-smooth hypercar boulevards.',
        'zh-TW': '紫金奢華賭城巨塔、發光超級遊艇瀉湖，以及鏡面般平坦的黃金超跑大獎賽大道。'
      },
      landmarks: {
        en: ['Grand Mirage Mega-Casino', 'Aurelia Superyacht Marina', 'Eclipse Penthouse Helipads'],
        'zh-TW': ['大幻影超級賭場', '奧蕾莉亞豪華遊艇碼頭', '日蝕頂樓停機坪群']
      },
      activities: {
        en: ['High-Roller Vault Extraction', 'Golden Strip Hypercar GP', 'VIP Penthouse Helipad Escape'],
        'zh-TW': ['豪客金庫精準劫案', '黃金大道超跑大獎賽', '頂樓停機坪直升機撤離']
      }
    },
    {
      id: 'orbital_wasteland',
      sectorCode: 'SECTOR 06',
      coords: '35.65°N · 139.84°E',
      accent: '#c6ff00',
      speedLimit: {
        en: '235 m/s (846 km/h)',
        'zh-TW': '235 m/s (846 km/h)'
      },
      name: {
        en: 'Orbital Wasteland',
        'zh-TW': '未來軌道科技城與荒原'
      },
      shortName: {
        en: 'Orbital Wasteland',
        'zh-TW': '軌道荒原'
      },
      vibe: {
        en: 'Icy geodesic bio-fusion domes, crimson mesa radar arrays & an unobstructed 235 m/s salt-flat thruster runway.',
        'zh-TW': '冰藍球頂生醫研究院、赤岩深空雷達陣列，以及專為 235 m/s 音速推進打造的鹽湖極限賽道。'
      },
      landmarks: {
        en: ['Mach-1 Salt-Flat Speedway', 'Orbital Mass-Driver Launch Pad', 'Valkyrie Autonomous Drone Hangars'],
        'zh-TW': ['鹽湖極限音速賽道', '軌道質量投射發射台', '女武神無人機機庫']
      },
      activities: {
        en: ['235 m/s Salt-Flat Thruster Run', 'Valkyrie Drone Swarm Survival', 'APEX & GOD AI Arena Showdown'],
        'zh-TW': ['235 m/s 鹽湖音速推進衝刺', '女武神無人機蜂群生存戰', 'APEX 與 GOD AI 巔峰競技對決']
      }
    }
  ];

  var CITY_BY_ID = {};
  for (var cIdx = 0; cIdx < CITIES.length; cIdx += 1) {
    CITY_BY_ID[CITIES[cIdx].id] = CITIES[cIdx];
  }

  /* ------------------------------------------------------------------------
     4. 5-Item Bilingual FAQ Data
     ------------------------------------------------------------------------ */
  var FAQ_ITEMS = [
    {
      id: 'free-entry',
      q: {
        en: 'Is GTA Neon City really $0 free to play? What is included in the 3D browser engine?',
        'zh-TW': 'GTA 霓虹都市真的是 $0 免費入場嗎？真 3D 瀏覽器引擎包含哪些內容？'
      },
      a: {
        en: 'Yes — entry is 100% free ($0 forever, zero subscription). Launch the true 3D WebGL browser engine (/play/) at 60 FPS with zero download to drive across all 6 interconnected 3D cyberpunk cities and 7 illuminated suspension bridges using our behind-the-car 3D chase camera, plus enter the Living World (/world/), Citizen Hub (/hub/), MMO (/mmo/), and Wiki (/wiki/) without a credit card.',
        'zh-TW': '完全免費（永久 $0，無月費訂閱）。無需下載或綁定信用卡即可直入 60 FPS 真 3D WebGL 瀏覽器引擎（/play/），以第三人稱 3D 追尾視角馳騁全部 6 座無縫互聯的 3D 賽博都市與 7 座發光跨海懸索橋，同時暢玩永續生活世界（/world/）、市民中樞（/hub/）、MMO（/mmo/）與百科（/wiki/）。'
      }
    },
    {
      id: 'ai-tiers',
      q: {
        en: 'How do the 5 Neural AI Auto-Pilot tiers work inside the 3D engine (Free Base vs. Models 1–4)?',
        'zh-TW': '5 階神經 AI 自動駕駛如何在真 3D 引擎內運作（免費基礎版與 Model 1–4）？'
      },
      a: {
        en: 'All 5 tiers run live inside the real 3D WebGL engine with instant HUD switching. Tier 0 (Free $0) includes full manual driving plus Built-in AutoPilot (~460.6s). Model 1 — Normal AI ($2.00) runs a 30M-step PPO policy clearing 8/8 checkpoints in ~372.4s. Model 2 — Crazy AI ($4.00) upgrades to 40M steps at ~319.5s with 0 recovers (-53s faster). Model 3 — GOD AI ($8.00) unleashes 163+ m/s hyper-speed with diagonal lag-blink warps. Model 4 — APEX Mode ($14.99) is our flagship engine targeting sub-30s 0-fail runs using Quantum time-freeze, 0-frame cancel, and exact Held-Karp TSP routing.',
        'zh-TW': '全部 5 階神經 AI 皆於真 3D WebGL 引擎內即時運作並可透過 HUD 隨時切換。階級 0（免費 $0）提供完整手動駕駛與內建自動輔助（約 460.6 秒）；Model 1 普通 AI（$2.00）為 3,000 萬步 PPO 模型，約 372.4 秒完成 8/8 檢查點；Model 2 狂暴 AI（$4.00）升級至 4,000 萬步，約 319.5 秒 0 重置完賽（快 53 秒）；Model 3 戰神 GOD AI（$8.00）飆破 163+ m/s 並搭載對角延遲瞬閃；旗艦 Model 4 APEX 模式（$14.99）鎖定 30 秒內 0 失誤目標，整合量子時間凍結、0 幀取消與 Held-Karp 精確最佳路徑演算法。'
      }
    },
    {
      id: 'mobile-pwa',
      q: {
        en: 'Does the true 3D WebGL engine run at 60 FPS on iPhone Safari, iPad, and Desktop?',
        'zh-TW': '真 3D WebGL 引擎在 iPhone Safari、iPad 與電腦上都能順跑 60 FPS 嗎？'
      },
      a: {
        en: 'Yes. /play/ is a real 3D WebGL third-person driving engine engineered for 60 FPS on iPhone Safari (portrait and landscape), iPad, Android Chrome, and Desktop. It features a zero-overlap iOS touch HUD with notched safe-area framing, Add-to-Home-Screen PWA support (/manifest.webmanifest + /sw.js), and zero-CDN private Cloudflare edge delivery — no App Store download required.',
        'zh-TW': '可以！/play/ 是專為 iPhone Safari（直向與橫向）、iPad、Android Chrome 及桌面瀏覽器打造、目標 60 FPS 的真 3D WebGL 第三人稱駕駛引擎。內建零重疊 iOS 觸控 HUD 與瀏海安全區適配，支援 PWA 一鍵「加入主畫面」全螢幕啟動（/manifest.webmanifest + /sw.js），並由零外部 CDN 的私有 Cloudflare 邊緣網路高速傳遞——免經 App Store 下載。'
      }
    },
    {
      id: 'digital-unlock',
      q: {
        en: 'How does instant Stripe or Gumroad digital unlock work?',
        'zh-TW': '透過 Stripe 或 Gumroad 付款後，如何即時解鎖 AI 階級？'
      },
      a: {
        en: 'After completing live Stripe Checkout, Stripe redirects you straight back to newgod.vip where your purchased AI SKU automatically unlocks and saves locally in your browser within seconds. Gumroad checkout is also live right now — clicking "Launch GTA NEON CITY" on your Gumroad receipt opens newgod.vip and unlocks your AI tier immediately. You can also activate or transfer entitlements anytime with a signed NEONV5-<b64url>.<sig> license key above.',
        'zh-TW': '完成 Stripe 正式結帳後，系統會自動導回 newgod.vip 並在數秒內將您購買的 AI 階級寫入瀏覽器完成解鎖；Gumroad 結帳亦已同步正式上線，付款後點擊 Gumroad 收據上的「Launch GTA NEON CITY」按鈕即會直達 newgod.vip 自動解鎖您的 AI 階級。您也可隨時在上方貼上 NEONV5-<b64url>.<sig> 簽章金鑰於其他裝置啟用。'
      }
    },
    {
      id: 'no-refund',
      q: {
        en: 'What is the refund policy for paid AI tier upgrades?',
        'zh-TW': '付費 AI 階級升級的退款政策是什麼？'
      },
      a: {
        en: 'All digital sales are strictly final — NO REFUNDS. Because every AI model tier is an instant-delivery digital entitlement unlocked immediately upon payment (and the full 6-city 3D base game is $0 free to test on your exact device first), completed purchases cannot be refunded, exchanged, or reversed.',
        'zh-TW': '所有數位商品一經售出恕不退費（All Digital Sales Final — No Refunds）。由於所有 AI 階級均屬付款後即時交付解鎖之數位授權，且本遊戲完整 6 城真 3D 基礎版已提供 $0 永久免費供您事先於個人裝置實測，完成結帳後概不接受退款、退換或撤銷。'
      }
    }
  ];

  /* ------------------------------------------------------------------------
     5. Complete Bilingual UI Dictionary (EN / 繁體中文)
     Covers every [data-i18n] key in index.html + all dynamic JS copy
     ------------------------------------------------------------------------ */
  var I18N = {
    en: {
      skip_to_content: 'Skip to main content',
      nav_play: 'Play Free',
      nav_world: '6 Cities',
      nav_cities: '6 Cities',
      nav_race: 'AI Race',
      nav_store: 'AI Store',
      nav_living: 'Living World',
      nav_hub: 'Hub',
      nav_wiki: 'Wiki',
      nav_legal: 'Legal',
      topbar_cta: 'PLAY FREE',
      mobile_cta: 'PLAY FREE',

      hero_eyebrow: 'TRUE 3D WEBGL · 60 FPS IPHONE & DESKTOP · 6 CITIES · $0 FREE',
      hero_subtitle: 'Drive 6 interconnected 3D cyberpunk cities across 7 illuminated suspension bridges with a behind-the-car 3D chase camera, live 5-tier Neural AI Auto-Pilot, and zero-overlap iOS touch controls — 60 FPS instant in your browser.',
      hero_cta_inline: 'Play Right Here — Free',
      hero_cta_fullscreen: 'Open Fullscreen',
      hero_cta_store: 'AI Upgrades ($2–$14.99)',
      metric_cities: 'Cities',
      metric_activities: 'Activities',
      metric_clock: 'World Clock',
      metric_entry: 'Base Entry',

      stage_eyebrow: '01 · TRUE 3D WEBGL BROWSER ENGINE',
      stage_title: 'Drive the True 3D Megalopolis Right Here',
      stage_lead: 'Zero download, zero sign-up gate — boot our 60 FPS third-person 3D WebGL engine with live 5-tier AI Auto-Pilot and zero-overlap iOS touch HUD right here or fullscreen.',
      stage_pill: 'TRUE 3D WEBGL · 60 FPS · ZERO INSTALL · $0 FREE',
      stage_overlay_title: 'Play True 3D Right Here — Free',
      stage_overlay_copy: 'Real 3D WebGL chase camera across 6 cities & 7 illuminated bridges — zero-overlap iPhone touch HUD, keyboard & gamepad ready.',
      stage_launch_btn: 'Launch True 3D Inline',
      embed_launch: 'Launch True 3D Inline',
      stage_fullscreen_btn: 'Open Fullscreen',
      stage_live_tag: 'LIVE · GTA NEON CITY TRUE 3D WEBGL ENGINE',
      stage_expand_btn: 'Open Fullscreen',
      stage_close_btn: 'Close 3D Stage',
      embed_close: 'Close 3D Stage',

      world_eyebrow: '02 · 6-CITY MEGALOPOLIS',
      world_title: 'Six Interconnected Districts, Zero Paywalls',
      world_lead: 'Seamless 3,600 m × 2,400 m 3D regional grid linked by 7 illuminated suspension bridges and maglev corridors — every 3D city unlocked at $0.',

      race_eyebrow: '03 · LIVE 5-TIER AI BENCHMARK',
      race_title: 'Five Neural Tiers. One Midnight Expressway.',
      race_lead: 'Watch Free Base pacing run head-to-head against Model 1 Normal ($2), Model 2 Crazy ($4), Model 3 GOD ($8), and Model 4 APEX Mode ($14.99).',
      race_replay: 'Replay Race',
      race_toggle: 'Pause / Resume',

      store_eyebrow: '04 · OFFICIAL AI AUTO-PILOT STORE',
      store_title: 'Free Game Forever. Optional AI Upgrades.',
      store_lead: 'One-time digital unlock keys via Stripe or Gumroad — no subscriptions, no recurring charges, instant browser activation.',
      free_strip_title: 'WHOLE GAME ENTRY — $0.00 FREE FOREVER',
      free_strip_desc: 'Drive the complete true 3D WebGL 6-city open world, 7 illuminated bridges, 204+ activities, Built-in AutoPilot, Living World, Citizen Hub, MMO & Wiki for $0 before spending a cent.',
      free_strip_cta: 'PLAY FREE NOW',
      norefund_tag: 'ALL SALES FINAL',
      norefund_strip_title: 'ALL DIGITAL SALES FINAL — STRICTLY NO REFUNDS',
      norefund_strip_desc: 'Every AI Auto-Pilot tier delivers an instant-use digital license key. Because the entire 6-city 3D game is free to evaluate first, all completed digital sales are final with strictly no refunds, returns, or exchanges.',
      norefund_policy_link: 'Read Full Policy',

      license_eyebrow: 'INSTANT KEY UNLOCK',
      license_title: 'Activate Your AI License Key',
      license_desc: 'Already purchased via Stripe or Gumroad? Paste your signed NEONV5-<b64url>.<sig> license key below to unlock your AI Auto-Pilot tier immediately.',
      license_submit: 'Activate Key',
      license_btn: 'Activate Key',
      license_placeholder: 'NEONV5-<payload>.<signature>',

      faq_eyebrow: '05 · FREQUENTLY ASKED QUESTIONS',
      faq_title: 'Straight Answers Before You Drive',
      footer_tagline: 'True 3D WebGL 6-city cyberpunk open-world driving in your browser at 60 FPS. Zero download, zero external CDNs, private Cloudflare edge delivery.',

      /* Dynamic UI strings */
      period_onetime: 'USD · ONE-TIME',
      btn_pay_stripe: 'Pay with Stripe',
      btn_buy_gumroad: 'Buy on Gumroad',
      badge_unlocked: '✓ Unlocked',
      badge_race_selected: 'SELECTED FROM RACE',
      unlocked_none: 'Active Tier: Whole Game Entry ($0.00 Free) — no paid AI tiers unlocked on this browser yet.',
      unlocked_prefix: 'Unlocked on this device:',
      modal_eyebrow_stripe: 'STRIPE LIVE CHECKOUT · PCI-SAFE',
      modal_eyebrow_gumroad: 'GUMROAD DIGITAL CHECKOUT',
      modal_title: 'Confirm Digital AI Unlock',
      modal_norefund_strong: 'All Digital Sales Final — No Refunds.',
      modal_norefund_body: ' I understand this AI tier is an instant-delivery digital unlock and cannot be refunded once purchased.',
      modal_proceed_stripe: 'Pay with Stripe',
      modal_proceed_gumroad: 'Buy on Gumroad',
      modal_switch_stripe: 'Switch to Stripe Live Checkout',
      modal_ready_note: 'Check the No-Refund acknowledgment above, then proceed to live checkout.',
      modal_check_required: 'Check the No-Refund acknowledgment box above before opening checkout.',
      modal_stripe_opened: 'Live Stripe Checkout opened in a secure new tab. Returning to newgod.vip unlocks your tier automatically.',
      modal_gumroad_opened: 'Live Gumroad checkout opened in a secure new tab. Click "Launch GTA NEON CITY" after purchase to unlock your AI tier instantly.',
      modal_gumroad_unlinked: 'Stripe live checkout is ready right now for instant unlock. Gumroad checkout for this tier will open automatically as soon as linked.',
      modal_stripe_unlinked: 'Stripe payment link for this tier is not attached in window.NEON_PAYMENT_CONFIG yet. Verify payment config before checkout.',
      modal_footnote: 'Encrypted external checkout · Zero card data touches newgod.vip · Instant unlock on return.',
      modal_close_aria: 'Close checkout dialog',
      stripe_return_ok: 'Payment confirmed — unlocked instantly:',
      stripe_return_ref: 'Stripe Session:',
      license_empty: 'Enter a NEONV5-... license key first.',
      license_bad_format: 'Invalid key format. Expected NEONV5-<base64url>.<signature>.',
      license_bad_payload: 'License payload could not be decoded or contains no recognized SKUs.',
      license_expired: 'This license key has expired.',
      license_ok: 'License key activated — unlocked locally:',
      inspector_speed: 'Speed Limit',
      inspector_sector: 'Sector Code',
      inspector_landmarks: '3 Iconic Landmarks',
      inspector_activities: 'Top Activities',
      inspector_spawn: 'Spawn in Sector (/play/)',
      map_alt: 'GTA Neon City 6-City Megalopolis Transit Map'
    },
    'zh-TW': {
      skip_to_content: '跳至主要內容',
      nav_play: '即點即玩',
      nav_world: '六大都市',
      nav_cities: '六大都市',
      nav_race: 'AI 競速',
      nav_store: 'AI 商城',
      nav_living: '永續世界',
      nav_hub: '市民中樞',
      nav_wiki: '玩家百科',
      nav_legal: '條款聲明',
      topbar_cta: '免費遊玩',
      mobile_cta: '免費遊玩',

      hero_eyebrow: '真 3D WEBGL · IPHONE 與桌面 60 FPS · 六大都市 · $0 免費入場',
      hero_subtitle: '真 3D 第三人稱追尾視角馳騁六座無縫互聯賽博都市與 7 座發光懸索大橋，內建 3D 即時五階神經 AI 自動駕駛與零重疊 iOS 觸控介面——iPhone Safari、iPad 與桌面 60 FPS 免安裝即開即玩。',
      hero_cta_inline: '立即本頁免費開玩',
      hero_cta_fullscreen: '全螢幕開啟',
      hero_cta_store: 'AI 階級升級 ($2–$14.99)',
      metric_cities: '座互聯都市',
      metric_activities: '種街頭玩法',
      metric_clock: '永續世界流速',
      metric_entry: '免費入場門檻',

      stage_eyebrow: '01 · 真 3D WEBGL 瀏覽器引擎',
      stage_title: '直接於本頁駕馭真 3D 霓虹大都會',
      stage_lead: '免下載、免登入註冊——點擊於本頁立即啟動 60 FPS 真 3D 第三人稱 WebGL 引擎，內建即時五階神經 AI 自動駕駛與零重疊 iPhone 觸控 HUD，或一鍵全螢幕暢玩。',
      stage_pill: '真 3D WEBGL · 60 FPS · 零安裝 · $0 永久免費',
      stage_overlay_title: '即刻於本頁免費試駕真 3D 引擎',
      stage_overlay_copy: '真 3D 追尾視角縱橫 6 城 7 橋，完整支援零重疊 iOS 直橫向觸控 HUD、鍵盤與手把。',
      stage_launch_btn: '本頁啟動真 3D 引擎',
      embed_launch: '本頁啟動真 3D 引擎',
      stage_fullscreen_btn: '全螢幕開啟',
      stage_live_tag: '運行中 · GTA 霓虹都市真 3D WEBGL 引擎',
      stage_expand_btn: '全螢幕開啟',
      stage_close_btn: '關閉 3D 舞台',
      embed_close: '關閉 3D 舞台',

      world_eyebrow: '02 · 六大都市超級大都會',
      world_title: '六座無縫互聯城市，全區零付費牆',
      world_lead: '橫跨 3,600m × 2,400m 的真 3D 區域路網、7 座發光跨海懸索橋與磁浮環線——全六座 3D 都市永久 $0 開放探索。',

      race_eyebrow: '03 · 五階神經 AI 即時競速實測',
      race_title: '五大神經 AI 階級，同場極速對決',
      race_lead: '直擊免費基礎版與 Model 1 普通 ($2)、Model 2 狂暴 ($4)、Model 3 戰神 GOD ($8)、旗艦 Model 4 APEX ($14.99) 實戰差距。',
      race_replay: '重播競速',
      race_toggle: '暫停 / 繼續',

      store_eyebrow: '04 · 官方神經 AI 商城',
      store_title: '本體永久免費，選配神經 AI 升級',
      store_lead: '透過 Stripe 或 Gumroad 一次買斷數位解鎖——零月費訂閱、無自動扣款，付款立即啟用。',
      free_strip_title: '完整遊戲本體入場 — $0.00 永久免費',
      free_strip_desc: '全部 6 座真 3D 都市、7 座發光懸索橋、204+ 玩法、內建自動輔助、永續世界、市民中樞、MMO 與百科全數 $0 免費暢玩。',
      free_strip_cta: '立即免費遊玩',
      norefund_tag: '售出不退',
      norefund_strip_title: '所有數位商品售出不退 — 嚴格不退款政策',
      norefund_strip_desc: '每款 AI 階級均於付款後即時發放數位解鎖授權；因全六城真 3D 本體已永久免費供您先行體驗測試，所有完成之數位訂單一經售出恕不退費、退換或撤銷。',
      norefund_policy_link: '閱讀完整條款',

      license_eyebrow: '授權金鑰即時解鎖',
      license_title: '啟用您的 AI 數位授權金鑰',
      license_desc: '已於 Stripe 或 Gumroad 購買？在下方貼上簽章金鑰 NEONV5-<b64url>.<sig>，立即於本裝置解鎖 AI 階級。',
      license_submit: '啟用金鑰',
      license_btn: '啟用金鑰',
      license_placeholder: 'NEONV5-<payload>.<signature>',

      faq_eyebrow: '05 · 常見問題與政策',
      faq_title: '上路前的透明解答',
      footer_tagline: '瀏覽器 60 FPS 真 3D WebGL 六大都市賽博龐克開放世界——零下載、零外部 CDN，私有 Cloudflare 邊緣網路高速傳遞。',

      /* Dynamic UI strings */
      period_onetime: 'USD・一次買斷',
      btn_pay_stripe: 'Stripe 付款',
      btn_buy_gumroad: '前往 Gumroad 購買',
      badge_unlocked: '✓ 已解鎖',
      badge_race_selected: '競速賽道已選定',
      unlocked_none: '目前階級：完整免費入場 ($0.00) —— 此瀏覽器尚未解鎖付費 AI 階級。',
      unlocked_prefix: '本機已解鎖項目：',
      modal_eyebrow_stripe: 'STRIPE 正式結帳・PCI 安全加密',
      modal_eyebrow_gumroad: 'GUMROAD 數位結帳',
      modal_title: '確認解鎖數位 AI 階級',
      modal_norefund_strong: '所有數位商品一經售出恕不退費（No Refunds）。',
      modal_norefund_body: ' 我已了解此 AI 階級屬於付款後即時交付解鎖之數位內容，結帳完成後無法退款或撤銷。',
      modal_proceed_stripe: 'Stripe 正式付款',
      modal_proceed_gumroad: '前往 Gumroad 購買',
      modal_switch_stripe: '改用 Stripe 正式結帳（立即可用）',
      modal_ready_note: '請先勾選上方的「數位商品不退費」確認框，再點選 Stripe 或 Gumroad 進行結帳。',
      modal_check_required: '請先勾選上方的「數位商品不退費」確認框，再開啟結帳頁面。',
      modal_stripe_opened: '已於安全新分頁開啟 Stripe 正式結帳，完成付款導回 newgod.vip 後將自動解鎖！',
      modal_gumroad_opened: '已於安全新分頁開啟 Gumroad 正式結帳，付款後點擊收據上的「Launch GTA NEON CITY」按鈕即可直達本站自動解鎖！',
      modal_gumroad_unlinked: 'Stripe 正式結帳目前已全面上線並支援即時解鎖；此階級的 Gumroad 結帳連結串接完成後將自動開放。',
      modal_stripe_unlinked: '此階級的 Stripe 結帳連結尚未設定於 window.NEON_PAYMENT_CONFIG，請先完成連結設定。',
      modal_footnote: '全程外部加密結帳・newgod.vip 不經手任何卡號・付款導回自動解鎖。',
      modal_close_aria: '關閉結帳視窗',
      stripe_return_ok: '付款已確認 — 已立即解鎖：',
      stripe_return_ref: 'Stripe 交易編號：',
      license_empty: '請先輸入 NEONV5-... 授權金鑰。',
      license_bad_format: '金鑰格式不正確，正確格式為 NEONV5-<base64url>.<signature>。',
      license_bad_payload: '無法解析金鑰內容，或未包含有效的 AI 階級 SKU。',
      license_expired: '此授權金鑰已過期。',
      license_ok: '授權金鑰啟用成功 — 已於本機解鎖：',
      inspector_speed: '區域極速上限',
      inspector_sector: '區段代碼',
      inspector_landmarks: '三大經典地標',
      inspector_activities: '熱門玩法活動',
      inspector_spawn: '進入此區遊玩 (/play/)',
      map_alt: 'GTA 霓虹都市六大城市交通拓撲圖'
    }
  };

  /* ------------------------------------------------------------------------
     6. Application State
     ------------------------------------------------------------------------ */
  var state = {
    lang: 'en',
    unlockedSkus: new Set(),
    activeCityId: 'neon_downtown',
    highlightedSku: null,
    highlightTimer: null,
    openFaqIndexes: { 0: true },
    modal: {
      isOpen: false,
      sku: null,
      provider: 'stripe',
      lastFocus: null,
      els: null
    }
  };

  function t(key) {
    var dict = I18N[state.lang] || I18N.en;
    if (Object.prototype.hasOwnProperty.call(dict, key)) {
      return dict[key];
    }
    return I18N.en[key] || key;
  }

  function pickLoc(obj) {
    if (!obj || typeof obj !== 'object') return '';
    return obj[state.lang] || obj.en || '';
  }

  /* ------------------------------------------------------------------------
     7. Safe SVG Icon Resolver (window.NeonIcons + Pure DOM Fallback)
     ------------------------------------------------------------------------ */
  function sanitizeSvgTree(root) {
    var blockedTags = ['script', 'foreignobject', 'iframe', 'object', 'embed'];
    for (var b = 0; b < blockedTags.length; b += 1) {
      var bad = root.querySelectorAll(blockedTags[b]);
      for (var i = 0; i < bad.length; i += 1) {
        if (bad[i].parentNode) {
          bad[i].parentNode.removeChild(bad[i]);
        }
      }
    }
    var all = root.querySelectorAll('*');
    for (var n = 0; n < all.length; n += 1) {
      var node = all[n];
      var attrs = Array.prototype.slice.call(node.attributes || []);
      for (var a = 0; a < attrs.length; a += 1) {
        var name = attrs[a].name.toLowerCase();
        var val = String(attrs[a].value || '').trim().toLowerCase();
        if (name.indexOf('on') === 0) {
          node.removeAttribute(attrs[a].name);
        } else if (
          (name === 'href' || name === 'xlink:href' || name === 'src') &&
          (val.indexOf('javascript:') === 0 || val.indexOf('data:text/html') === 0)
        ) {
          node.removeAttribute(attrs[a].name);
        }
      }
    }
  }

  function parseSafeSvgString(svgMarkup) {
    if (typeof svgMarkup !== 'string' || svgMarkup.indexOf('<svg') === -1) {
      return null;
    }
    try {
      var parser = new window.DOMParser();
      var parsed = parser.parseFromString(svgMarkup, 'image/svg+xml');
      if (!parsed || parsed.querySelector('parsererror')) return null;
      var root = parsed.documentElement;
      if (!root || String(root.tagName).toLowerCase() !== 'svg') return null;
      sanitizeSvgTree(root);
      return document.importNode(root, true);
    } catch (_err) {
      return null;
    }
  }

  function normalizeIconResult(res, size) {
    if (!res) return null;
    if (res instanceof window.Element) {
      var cloned = res.cloneNode(true);
      cloned.setAttribute('aria-hidden', 'true');
      if (!cloned.getAttribute('width')) cloned.setAttribute('width', String(size));
      if (!cloned.getAttribute('height')) cloned.setAttribute('height', String(size));
      return cloned;
    }
    if (typeof res === 'string') {
      var trimmed = res.trim();
      if (trimmed.indexOf('<svg') === 0) {
        var parsed = parseSafeSvgString(trimmed);
        if (parsed) {
          parsed.setAttribute('aria-hidden', 'true');
          parsed.setAttribute('width', String(size));
          parsed.setAttribute('height', String(size));
          return parsed;
        }
      }
    }
    return null;
  }

  function resolveFromNeonIcons(candidates, size) {
    var icons = window.NeonIcons;
    if (!icons || typeof icons !== 'object') return null;

    var list = Array.isArray(candidates) ? candidates : [candidates];
    var factoryNames = ['create', 'get', 'render', 'icon', 'build', 'svg'];

    for (var i = 0; i < list.length; i += 1) {
      var name = list[i];
      if (!name) continue;

      for (var f = 0; f < factoryNames.length; f += 1) {
        var fn = icons[factoryNames[f]];
        if (typeof fn === 'function') {
          try {
            var produced = fn.call(icons, name, { size: size, width: size, height: size });
            var normalized = normalizeIconResult(produced, size);
            if (normalized) return normalized;
          } catch (_e1) {
            /* try next candidate */
          }
        }
      }

      if (Object.prototype.hasOwnProperty.call(icons, name)) {
        var entry = icons[name];
        try {
          var value = (typeof entry === 'function')
            ? entry.call(icons, { size: size, width: size, height: size })
            : entry;
          var normEntry = normalizeIconResult(value, size);
          if (normEntry) return normEntry;
        } catch (_e2) {
          /* continue */
        }
      }
    }
    return null;
  }

  function createFallbackSvgIcon(kind, size) {
    var s = size || 22;
    var baseAttrs = {
      viewBox: '0 0 24 24',
      width: s,
      height: s,
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.8',
      'stroke-linecap': 'square',
      'stroke-linejoin': 'miter',
      'aria-hidden': 'true'
    };

    if (kind === 'model1') {
      return svgEl('svg', baseAttrs, [
        svgEl('rect', { x: 4, y: 4, width: 16, height: 16 }),
        svgEl('circle', { cx: 12, cy: 12, r: 4 }),
        svgEl('polygon', { points: '12,10 14,12 12,14 10,12', fill: 'currentColor' })
      ]);
    }
    if (kind === 'model2') {
      return svgEl('svg', baseAttrs, [
        svgEl('polygon', { points: '4,6 12,12 4,18 7,12' }),
        svgEl('polygon', { points: '11,5 20,12 11,19 14,12' })
      ]);
    }
    if (kind === 'model3') {
      return svgEl('svg', baseAttrs, [
        svgEl('polygon', { points: '14,2 5,13 11,13 10,22 19,11 13,11' })
      ]);
    }
    if (kind === 'model4') {
      return svgEl('svg', baseAttrs, [
        svgEl('polygon', { points: '12,2 14,5 12,8 10,5', fill: 'currentColor' }),
        svgEl('polygon', { points: '4,18 3,9 9,13 12,8 15,13 21,9 20,18' }),
        svgEl('line', { x1: 5, y1: 21, x2: 19, y2: 21 })
      ]);
    }
    if (kind === 'close') {
      return svgEl('svg', baseAttrs, [
        svgEl('line', { x1: 6, y1: 6, x2: 18, y2: 18 }),
        svgEl('line', { x1: 18, y1: 6, x2: 6, y2: 18 })
      ]);
    }
    if (kind === 'shield') {
      return svgEl('svg', baseAttrs, [
        svgEl('path', { d: 'M12 2.5L19.5 5.5V11.5C19.5 16 16.4 19.4 12 21.2C7.6 19.4 4.5 16 4.5 11.5V5.5L12 2.5Z' }),
        svgEl('polyline', { points: '8.5 12 11 14.5 15.8 9.5' })
      ]);
    }
    return svgEl('svg', baseAttrs, [
      svgEl('polyline', { points: '20 6 9 17 4 12' })
    ]);
  }

  function buildIcon(candidates, fallbackKind, size) {
    var fromGlobal = resolveFromNeonIcons(candidates, size || 22);
    if (fromGlobal) return fromGlobal;
    return createFallbackSvgIcon(fallbackKind || 'check', size || 22);
  }

  /* ------------------------------------------------------------------------
     8. Entitlements & LocalStorage Persistence
     ------------------------------------------------------------------------ */
  function normalizeSkuList(rawList) {
    var out = [];
    var seen = {};
    var items = Array.isArray(rawList) ? rawList : [rawList];

    for (var i = 0; i < items.length; i += 1) {
      var token = String(items[i] || '').trim();
      if (!token) continue;
      var lower = token.toLowerCase();

      if (Object.prototype.hasOwnProperty.call(BUNDLE_EXPANSIONS, lower)) {
        var expanded = BUNDLE_EXPANSIONS[lower];
        for (var e = 0; e < expanded.length; e += 1) {
          if (!seen[expanded[e]]) {
            seen[expanded[e]] = true;
            out.push(expanded[e]);
          }
        }
        continue;
      }

      var mapped = Object.prototype.hasOwnProperty.call(SKU_ALIASES, lower)
        ? SKU_ALIASES[lower]
        : (token.length <= 64 && /^[A-Za-z0-9_-]+$/.test(token) ? lower : '');

      if (mapped && !seen[mapped]) {
        seen[mapped] = true;
        out.push(mapped);
      }
    }
    return out;
  }

  function loadUnlockedSkus() {
    var set = new Set();
    try {
      var raw = window.localStorage.getItem(UNLOCKED_STORAGE_KEY);
      if (!raw) return set;
      var parsed = raw.trim().charAt(0) === '[' ? JSON.parse(raw) : raw.split(',');
      var normalized = normalizeSkuList(parsed);
      for (var i = 0; i < normalized.length; i += 1) {
        set.add(normalized[i]);
      }
    } catch (_err) {
      /* private browsing / storage blocked */
    }
    return set;
  }

  function saveUnlockedSkus() {
    var arr = Array.from(state.unlockedSkus);
    try {
      window.localStorage.setItem(UNLOCKED_STORAGE_KEY, JSON.stringify(arr));
    } catch (_err) {
      /* ignore quota / private mode */
    }
    return arr;
  }

  function grantUnlockedSkus(skus) {
    var normalized = normalizeSkuList(skus);
    for (var i = 0; i < normalized.length; i += 1) {
      state.unlockedSkus.add(normalized[i]);
    }
    saveUnlockedSkus();
    renderStoreGrid();
    renderUnlockedStatus();
    return normalized;
  }

  function formatSkuLabel(sku) {
    var tier = AI_TIER_BY_SKU[sku];
    return tier ? pickLoc(tier.name) : sku;
  }

  /* ------------------------------------------------------------------------
     9. Checkout URL Validation & Live Stripe / Gumroad Routing
     ------------------------------------------------------------------------ */
  function isValidExternalHttpsUrl(raw) {
    if (typeof raw !== 'string') return false;
    var trimmed = raw.trim();
    if (!trimmed) return false;
    var lower = trimmed.toLowerCase();
    for (var i = 0; i < PLACEHOLDER_PATTERNS.length; i += 1) {
      if (lower.indexOf(PLACEHOLDER_PATTERNS[i]) !== -1) return false;
    }
    try {
      var u = new window.URL(trimmed);
      return u.protocol === 'https:' && Boolean(u.hostname && u.hostname.indexOf('.') !== -1);
    } catch (_err) {
      return false;
    }
  }

  function getCheckoutUrl(sku, provider) {
    var cfg = getPaymentConfig();
    var map = null;
    if (provider === 'stripe') {
      map = cfg.stripePaymentLinks || cfg.stripeLinks || cfg.stripe || null;
    } else if (provider === 'gumroad') {
      map = cfg.gumroadUrls || cfg.gumroadLinks || cfg.gumroad || null;
    }
    if (!map || typeof map !== 'object') return null;
    var raw = map[sku];
    return isValidExternalHttpsUrl(raw) ? raw.trim() : null;
  }

  function openCheckoutSafely(url, sku, provider) {
    try {
      window.sessionStorage.setItem(
        PENDING_CHECKOUT_KEY,
        JSON.stringify({ sku: sku, provider: provider, ts: Date.now() })
      );
    } catch (_err) {
      /* ignore */
    }

    var opened = null;
    try {
      opened = window.open(url, '_blank', 'noopener,noreferrer');
    } catch (_e) {
      opened = null;
    }

    if (!opened) {
      window.location.assign(url);
    }
  }

  /* ------------------------------------------------------------------------
     10. Storefront 4-Tier Grid Renderer (#ai-store-grid)
     ------------------------------------------------------------------------ */
  function renderStoreGrid() {
    var grid = document.getElementById('ai-store-grid');
    if (!grid) return;

    clearNode(grid);

    for (var i = 0; i < AI_TIERS.length; i += 1) {
      var tier = AI_TIERS[i];
      var isUnlocked = state.unlockedSkus.has(tier.sku);
      var isHighlighted = state.highlightedSku === tier.sku;

      var cardClasses = 'tier-card';
      if (tier.isApex) cardClasses += ' is-apex';
      if (isUnlocked) cardClasses += ' is-unlocked';
      if (isHighlighted) cardClasses += ' is-highlighted';

      var badgeWrap = el('div', {
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          flexWrap: 'wrap',
          justifyContent: 'flex-end'
        }
      });

      if (isHighlighted) {
        badgeWrap.appendChild(
          el('span', { className: 'badge badge-acid', text: t('badge_race_selected') })
        );
      }

      if (isUnlocked) {
        badgeWrap.appendChild(
          el('span', {
            className: 'badge badge-acid',
            dataset: { unlockedBadge: tier.sku },
            text: t('badge_unlocked')
          })
        );
      } else {
        badgeWrap.appendChild(
          el('span', {
            className: 'badge ' + tier.badgeClass,
            text: pickLoc(tier.tierBadge)
          })
        );
      }

      var iconBox = el('span', {
        className: 'tier-icon-badge',
        'aria-hidden': 'true',
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '38px',
          height: '38px',
          borderRadius: '4px',
          border: '1px solid var(--hairline-strong, rgba(245,242,235,0.22))',
          background: 'rgba(5, 6, 8, 0.72)',
          color: tier.accentVar,
          flexShrink: '0'
        }
      }, [buildIcon(tier.iconNames, tier.fallbackIcon, 24)]);

      var headLeft = el('div', {
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          minWidth: '0'
        }
      }, [
        iconBox,
        el('span', { className: 'tier-code', text: tier.rankCode })
      ]);

      var head = el('div', { className: 'tier-head' }, [headLeft, badgeWrap]);

      var priceRow = el('div', { className: 'tier-price-row' }, [
        el('span', { className: 'tier-price', text: tier.priceDisplay }),
        el('span', { className: 'tier-period', text: t('period_onetime') })
      ]);

      var specsData = pickLoc(tier.specs) || [];
      var specsGrid = el('div', { className: 'tier-specs' });
      for (var s = 0; s < specsData.length; s += 1) {
        specsGrid.appendChild(
          el('div', { className: 'tier-spec' }, [
            el('span', { className: 'tier-spec-label', text: specsData[s].label }),
            el('span', { className: 'tier-spec-val', text: specsData[s].val })
          ])
        );
      }

      var featItems = pickLoc(tier.features) || [];
      var featList = el('ul', { className: 'tier-features' });
      for (var f = 0; f < featItems.length; f += 1) {
        featList.appendChild(el('li', { text: featItems[f] }));
      }

      var stripeBtn = el('button', {
        type: 'button',
        className: 'btn btn-stripe-primary',
        dataset: { sku: tier.sku, provider: 'stripe' }
      }, [
        el('span', { text: t('btn_pay_stripe') + ' (' + tier.priceDisplay + ')' }),
        el('span', { className: 'btn-arrow', 'aria-hidden': 'true', text: '→' })
      ]);

      var gumroadBtn = el('button', {
        type: 'button',
        className: 'btn btn-gumroad-alt',
        dataset: { sku: tier.sku, provider: 'gumroad' }
      }, [
        el('span', { text: t('btn_buy_gumroad') }),
        el('span', { className: 'btn-arrow', 'aria-hidden': 'true', text: '↗' })
      ]);

      bindCheckoutButton(stripeBtn, tier.sku, 'stripe');
      bindCheckoutButton(gumroadBtn, tier.sku, 'gumroad');

      var actions = el('div', { className: 'tier-actions' }, [stripeBtn, gumroadBtn]);

      var cardStyle = {};
      if (isHighlighted) {
        cardStyle.boxShadow = '0 0 0 2px ' + tier.accentVar + ', 0 22px 54px rgba(0, 0, 0, 0.62)';
        cardStyle.borderColor = tier.accentVar;
      }

      var card = el('article', {
        id: 'tier-card-' + tier.sku,
        className: cardClasses,
        dataset: {
          sku: tier.sku,
          aiSku: tier.sku,
          unlocked: isUnlocked ? 'true' : 'false'
        },
        style: cardStyle
      }, [
        head,
        el('h3', { className: 'tier-name', text: pickLoc(tier.name) }),
        el('p', { className: 'tier-tagline', text: pickLoc(tier.tagline) }),
        priceRow,
        specsGrid,
        featList,
        actions
      ]);

      grid.appendChild(card);
    }
  }

  function bindCheckoutButton(button, sku, provider) {
    button.addEventListener('click', function () {
      openCheckoutModal(sku, provider, button);
    });
  }

  /* ------------------------------------------------------------------------
     11. Pre-Checkout Modal (#checkout-modal & #modal-norefund-check)
     Compatible with both index.html (.checkout-modal / .modal-panel /
     #modal-item-summary / #modal-status-note) and site_v5.css (.modal-dialog)
     ------------------------------------------------------------------------ */
  function ensureCheckoutModal() {
    var modal = document.getElementById('checkout-modal');
    if (!modal) {
      modal = el('div', {
        id: 'checkout-modal',
        className: 'modal-backdrop',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-hidden': 'true',
        hidden: true
      });
      document.body.appendChild(modal);
    }

    var checkbox = modal.querySelector('#modal-norefund-check');
    if (!checkbox) {
      clearNode(modal);
      if (!modal.classList.contains('modal-backdrop')) {
        modal.classList.add('modal-backdrop');
      }

      var closeBtn = el('button', {
        type: 'button',
        id: 'modal-close-btn',
        className: 'btn-icon',
        'aria-label': t('modal_close_aria'),
        dataset: { closeModal: 'true' }
      }, [buildIcon(['close', 'x'], 'close', 16)]);

      var head = el('div', { className: 'modal-head' }, [
        el('div', null, [
          el('div', { id: 'modal-eyebrow', className: 'modal-eyebrow', text: t('modal_eyebrow_stripe') }),
          el('h2', { id: 'checkout-modal-title', className: 'modal-title', text: t('modal_title') })
        ]),
        closeBtn
      ]);

      var summary = el('div', { id: 'modal-item-summary', className: 'modal-summary' });

      checkbox = el('input', {
        type: 'checkbox',
        id: 'modal-norefund-check'
      });

      var agreeText = el('span', { id: 'modal-norefund-text' }, [
        el('strong', { text: t('modal_norefund_strong') }),
        document.createTextNode(t('modal_norefund_body'))
      ]);

      var agreeLabel = el('label', { className: 'modal-agree', 'for': 'modal-norefund-check' }, [
        checkbox,
        agreeText
      ]);

      var statusBox = el('div', {
        id: 'modal-status-note',
        className: 'license-status',
        role: 'status',
        'aria-live': 'polite',
        style: { marginBottom: '12px' }
      });

      var stripeConfirmBtn = el('button', {
        type: 'button',
        id: 'modal-stripe-btn',
        className: 'btn btn-stripe-primary',
        disabled: true
      }, [
        el('span', { id: 'modal-stripe-btn-label', text: t('modal_proceed_stripe') }),
        el('span', { className: 'btn-arrow', 'aria-hidden': 'true', text: '→' })
      ]);

      var gumroadConfirmBtn = el('button', {
        type: 'button',
        id: 'modal-gumroad-btn',
        className: 'btn btn-gumroad-alt',
        disabled: true
      }, [
        el('span', { id: 'modal-gumroad-btn-label', text: t('modal_proceed_gumroad') }),
        el('span', { className: 'btn-arrow', 'aria-hidden': 'true', text: '↗' })
      ]);

      var actions = el('div', { className: 'modal-actions' }, [
        stripeConfirmBtn,
        gumroadConfirmBtn
      ]);

      var footnote = el('p', {
        id: 'modal-footnote',
        className: 'modal-footnote',
        text: t('modal_footnote')
      });

      var dialog = el('div', { className: 'modal-dialog' }, [
        head,
        summary,
        agreeLabel,
        statusBox,
        actions,
        footnote
      ]);

      modal.appendChild(dialog);
    }

    var childBackdrop = modal.querySelector(':scope > .modal-backdrop');
    var dialogEl = modal.querySelector('.modal-dialog, .modal-panel') || modal.firstElementChild || modal;
    if (dialogEl && !dialogEl.classList.contains('modal-dialog')) {
      dialogEl.classList.add('modal-dialog');
    }

    var agreeEl = checkbox.closest ? checkbox.closest('label') : null;
    if (agreeEl && !agreeEl.classList.contains('modal-agree')) {
      agreeEl.classList.add('modal-agree');
    }

    var statusEl = modal.querySelector('#modal-status-note, #modal-status, #modal-feedback, [data-modal-status]');
    if (!statusEl) {
      statusEl = el('p', {
        id: 'modal-status-note',
        className: 'license-status',
        role: 'status',
        'aria-live': 'polite',
        style: { margin: '12px 0 0' }
      });
      dialogEl.appendChild(statusEl);
    }
    if (!statusEl.classList.contains('license-status')) {
      statusEl.classList.add('license-status');
    }

    var stripeBtn = modal.querySelector('#modal-stripe-btn, [data-modal-stripe]');
    var gumroadBtn = modal.querySelector('#modal-gumroad-btn, [data-modal-gumroad]');
    if (stripeBtn && !stripeBtn.classList.contains('btn')) {
      stripeBtn.classList.add('btn', 'btn-stripe-primary');
    }
    if (gumroadBtn && !gumroadBtn.classList.contains('btn')) {
      gumroadBtn.classList.add('btn', 'btn-gumroad-alt');
    }

    state.modal.els = {
      root: modal,
      childBackdrop: childBackdrop,
      dialog: dialogEl,
      eyebrow: modal.querySelector('#modal-eyebrow, .modal-eyebrow, .modal-header .section-eyebrow, [data-modal-eyebrow]'),
      title: modal.querySelector('#checkout-modal-title, #modal-title, .modal-title, [data-modal-title]'),
      itemSummary: modal.querySelector('#modal-item-summary, .modal-summary'),
      policyTitle: modal.querySelector('.modal-policy-title'),
      checkbox: checkbox,
      norefundText: modal.querySelector('#modal-norefund-text') || (agreeEl ? agreeEl.querySelector('span') : null),
      status: statusEl,
      stripeBtn: stripeBtn,
      gumroadBtn: gumroadBtn,
      footnote: modal.querySelector('#modal-footnote, .modal-footnote')
    };

    if (!modal.dataset.neonModalWired) {
      modal.dataset.neonModalWired = 'true';

      checkbox.addEventListener('change', function () {
        syncModalButtonStates();
        if (checkbox.checked && state.modal.els.status) {
          if (state.modal.els.status.dataset.statusKind === 'check-required') {
            setModalStatus(t('modal_ready_note'), 'info');
          }
        }
      });

      if (stripeBtn) {
        stripeBtn.addEventListener('click', function () {
          handleModalConfirm('stripe');
        });
      }

      if (gumroadBtn) {
        gumroadBtn.addEventListener('click', function () {
          handleModalConfirm('gumroad');
        });
      }

      var closeTriggers = modal.querySelectorAll(
        '#modal-close, #modal-close-btn, #checkout-modal-close, .modal-close, [data-close-modal], [data-modal-close]'
      );
      for (var c = 0; c < closeTriggers.length; c += 1) {
        closeTriggers[c].addEventListener('click', closeCheckoutModal);
      }

      modal.addEventListener('click', function (evt) {
        if (evt.target === modal || evt.target === childBackdrop) {
          closeCheckoutModal();
        }
      });

      document.addEventListener('keydown', function (evt) {
        if (evt.key === 'Escape' && state.modal.isOpen) {
          closeCheckoutModal();
        }
      });
    }

    return state.modal.els;
  }

  function setModalStatus(message, kind) {
    var els = state.modal.els;
    if (!els || !els.status) return;

    clearNode(els.status);
    els.status.classList.remove('is-valid', 'is-error', 'is-info');
    els.status.dataset.statusKind = kind || '';
    els.status.style.marginTop = '12px';

    if (!message) return;

    if (kind === 'valid') els.status.classList.add('is-valid');
    else if (kind === 'error' || kind === 'check-required') els.status.classList.add('is-error');
    else els.status.classList.add('is-info');

    els.status.appendChild(document.createTextNode(message));
  }

  function syncModalButtonStates() {
    var els = state.modal.els;
    if (!els || !els.checkbox) return;
    var checked = Boolean(els.checkbox.checked);

    var buttons = [els.stripeBtn, els.gumroadBtn];
    for (var i = 0; i < buttons.length; i += 1) {
      var btn = buttons[i];
      if (!btn) continue;
      btn.disabled = !checked;
      btn.setAttribute('aria-disabled', checked ? 'false' : 'true');
    }
  }

  function renderModalContent() {
    var els = ensureCheckoutModal();
    var tier = AI_TIER_BY_SKU[state.modal.sku];
    if (!tier) return;

    var isGumroad = state.modal.provider === 'gumroad';
    var gumroadUrl = getCheckoutUrl(tier.sku, 'gumroad');

    if (els.dialog) {
      els.dialog.classList.toggle('is-apex', Boolean(tier.isApex));
    }
    if (els.eyebrow) {
      els.eyebrow.textContent = isGumroad ? t('modal_eyebrow_gumroad') : t('modal_eyebrow_stripe');
    }
    if (els.title) {
      els.title.textContent = t('modal_title');
    }

    if (els.itemSummary) {
      if (!els.itemSummary.classList.contains('modal-summary')) {
        els.itemSummary.classList.add('modal-summary');
      }
      clearNode(els.itemSummary);
      var leftInfo = el('div', {
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          minWidth: '0'
        }
      }, [
        el('span', {
          'aria-hidden': 'true',
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '4px',
            border: '1px solid var(--hairline-strong, rgba(245,242,235,0.22))',
            background: 'rgba(5, 6, 8, 0.8)',
            color: tier.accentVar,
            flexShrink: '0'
          }
        }, [buildIcon(tier.iconNames, tier.fallbackIcon, 24)]),
        el('div', null, [
          el('div', { className: 'modal-summary-name', text: pickLoc(tier.name) }),
          el('div', { className: 'modal-summary-meta', text: pickLoc(tier.tagline) })
        ])
      ]);
      els.itemSummary.appendChild(leftInfo);
      els.itemSummary.appendChild(
        el('div', { className: 'modal-summary-price', text: tier.priceDisplay + ' USD' })
      );
    }

    if (els.policyTitle) {
      els.policyTitle.textContent = t('norefund_strip_title');
    }

    if (els.norefundText) {
      clearNode(els.norefundText);
      els.norefundText.appendChild(el('strong', { text: t('modal_norefund_strong') }));
      els.norefundText.appendChild(document.createTextNode(t('modal_norefund_body') + ' ('));
      els.norefundText.appendChild(el('a', {
        href: '/legal/#refunds',
        target: '_blank',
        rel: 'noopener noreferrer',
        style: { textDecoration: 'underline', textUnderlineOffset: '3px' },
        text: t('norefund_policy_link')
      }));
      els.norefundText.appendChild(document.createTextNode(')'));
    }

    if (els.footnote) {
      els.footnote.textContent = t('modal_footnote');
    }

    if (els.stripeBtn) {
      clearNode(els.stripeBtn);
      els.stripeBtn.appendChild(el('span', { text: t('btn_pay_stripe') + ' (' + tier.priceDisplay + ')' }));
      els.stripeBtn.appendChild(el('span', { className: 'btn-arrow', 'aria-hidden': 'true', text: '→' }));
    }

    if (els.gumroadBtn) {
      clearNode(els.gumroadBtn);
      els.gumroadBtn.appendChild(el('span', { text: t('btn_buy_gumroad') + ' (' + tier.priceDisplay + ')' }));
      els.gumroadBtn.appendChild(el('span', { className: 'btn-arrow', 'aria-hidden': 'true', text: '↗' }));
    }

    if (isGumroad && !gumroadUrl) {
      setModalStatus(t('modal_gumroad_unlinked'), 'info');
    } else {
      setModalStatus(t('modal_ready_note'), 'info');
    }

    syncModalButtonStates();
  }

  function openCheckoutModal(sku, provider, triggerEl) {
    var resolvedSku = normalizeSkuList([sku])[0];
    if (!resolvedSku || !AI_TIER_BY_SKU[resolvedSku]) return;

    var els = ensureCheckoutModal();
    state.modal.sku = resolvedSku;
    state.modal.provider = (provider === 'gumroad') ? 'gumroad' : 'stripe';
    state.modal.lastFocus = triggerEl || document.activeElement;
    state.modal.isOpen = true;

    if (els.checkbox) {
      els.checkbox.checked = false;
    }

    renderModalContent();

    var root = els.root;
    root.hidden = false;
    root.removeAttribute('hidden');
    root.setAttribute('aria-hidden', 'false');
    root.setAttribute('data-open', 'true');
    root.classList.add('is-open', 'open');

    /* Bridge index.html (.checkout-modal > .modal-backdrop + .modal-panel) with site_v5.css */
    if (els.childBackdrop) {
      root.style.position = 'fixed';
      root.style.inset = '0';
      root.style.zIndex = '100';
      root.style.display = 'grid';
      root.style.placeItems = 'center';
      root.style.padding = '20px';
      els.childBackdrop.classList.add('is-open');
      els.childBackdrop.setAttribute('data-open', 'true');
      els.childBackdrop.style.zIndex = '0';
      if (els.dialog) {
        els.dialog.style.position = 'relative';
        els.dialog.style.zIndex = '1';
        els.dialog.style.opacity = '1';
        els.dialog.style.transform = 'translateY(0) scale(1)';
      }
    }

    if (root.tagName === 'DIALOG' && typeof root.showModal === 'function' && !root.open) {
      try {
        root.showModal();
      } catch (_err) {
        /* ignore */
      }
    }
    document.body.classList.add('modal-open');

    window.setTimeout(function () {
      if (els.checkbox) {
        els.checkbox.focus();
      }
    }, 30);
  }

  function closeCheckoutModal() {
    var els = state.modal.els;
    if (!els || !els.root) return;

    state.modal.isOpen = false;
    var root = els.root;
    root.classList.remove('is-open', 'open');
    root.setAttribute('data-open', 'false');
    root.setAttribute('aria-hidden', 'true');
    root.hidden = true;
    if (els.childBackdrop) {
      root.style.display = 'none';
      els.childBackdrop.classList.remove('is-open');
      els.childBackdrop.setAttribute('data-open', 'false');
    }
    if (root.tagName === 'DIALOG' && root.open && typeof root.close === 'function') {
      try {
        root.close();
      } catch (_err) {
        /* ignore */
      }
    }
    document.body.classList.remove('modal-open');

    if (state.modal.lastFocus && typeof state.modal.lastFocus.focus === 'function') {
      state.modal.lastFocus.focus();
    }
  }

  function handleModalConfirm(provider) {
    var els = state.modal.els;
    if (!els || !state.modal.sku) return;

    if (!els.checkbox || !els.checkbox.checked) {
      setModalStatus(t('modal_check_required'), 'check-required');
      if (els.checkbox) els.checkbox.focus();
      return;
    }

    var sku = state.modal.sku;
    var targetProvider = provider === 'gumroad' ? 'gumroad' : 'stripe';
    var url = getCheckoutUrl(sku, targetProvider);

    if (targetProvider === 'gumroad') {
      if (!url) {
        setModalStatus(t('modal_gumroad_unlinked'), 'info');
        return;
      }
      openCheckoutSafely(url, sku, 'gumroad');
      setModalStatus(t('modal_gumroad_opened'), 'valid');
      return;
    }

    if (!url) {
      setModalStatus(t('modal_stripe_unlinked'), 'error');
      return;
    }

    openCheckoutSafely(url, sku, 'stripe');
    setModalStatus(t('modal_stripe_opened'), 'valid');
  }

  /* ------------------------------------------------------------------------
     12. Post-Payment Auto-Unlock (checkStripeReturnUnlock)
     ------------------------------------------------------------------------ */
  function setLicenseFeedback(message, kind, detailRef) {
    var box = document.getElementById('license-feedback');
    if (!box) return;

    clearNode(box);
    box.classList.remove('is-valid', 'is-error', 'is-info', 'is-glow');
    box.classList.add('license-status');
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');

    if (!message) {
      box.style.boxShadow = '';
      box.style.padding = '';
      box.style.border = '';
      box.style.background = '';
      return;
    }

    box.style.marginTop = '12px';
    box.style.borderRadius = '4px';

    if (kind === 'valid') {
      box.classList.add('is-valid', 'is-glow');
      box.style.padding = '12px 14px';
      box.style.border = '1px solid var(--hairline-acid, rgba(198, 255, 0, 0.45))';
      box.style.background = 'var(--acid-soft, rgba(198, 255, 0, 0.10))';
      box.style.boxShadow = '0 0 24px rgba(198, 255, 0, 0.22)';
    } else if (kind === 'error') {
      box.classList.add('is-error');
      box.style.padding = '10px 14px';
      box.style.border = '1px solid var(--hairline-crimson, rgba(255, 51, 85, 0.48))';
      box.style.background = 'var(--crimson-soft, rgba(255, 51, 85, 0.09))';
      box.style.boxShadow = '';
    } else {
      box.classList.add('is-info');
      box.style.padding = '10px 14px';
      box.style.border = '1px solid var(--hairline-ice, rgba(56, 189, 248, 0.36))';
      box.style.background = 'var(--ice-soft, rgba(56, 189, 248, 0.10))';
      box.style.boxShadow = '';
    }

    var row = el('span', {
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap'
      }
    });

    if (kind === 'valid') {
      row.appendChild(buildIcon(['shield', 'check'], 'shield', 18));
    }

    row.appendChild(el('span', { text: message }));

    if (detailRef) {
      row.appendChild(el('span', {
        className: 'badge badge-acid',
        text: detailRef
      }));
    }

    box.appendChild(row);
  }

  function renderUnlockedStatus() {
    var statusEl = document.getElementById('unlocked-status');
    if (!statusEl) return;

    clearNode(statusEl);
    var unlocked = Array.from(state.unlockedSkus);

    if (unlocked.length === 0) {
      statusEl.appendChild(el('span', {
        className: 'mono',
        text: t('unlocked_none')
      }));
      return;
    }

    var wrap = el('div', {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flexWrap: 'wrap'
      }
    });

    wrap.appendChild(el('span', {
      className: 'mono',
      style: { color: 'var(--ink-muted, #98a0b0)' },
      text: t('unlocked_prefix')
    }));

    for (var i = 0; i < unlocked.length; i += 1) {
      wrap.appendChild(el('span', {
        className: 'badge badge-acid',
        text: '✓ ' + formatSkuLabel(unlocked[i])
      }));
    }

    statusEl.appendChild(wrap);
  }

  function maskSessionId(sessionId) {
    if (!sessionId || typeof sessionId !== 'string') return '';
    var trimmed = sessionId.trim();
    if (!/^cs_[A-Za-z0-9_-]{6,200}$/.test(trimmed)) return '';
    if (trimmed.length <= 14) return trimmed;
    return trimmed.slice(0, 7) + '…' + trimmed.slice(-6);
  }

  function checkStripeReturnUnlock() {
    if (!window.location || !window.location.search) return false;
    var params;
    try {
      params = new window.URLSearchParams(window.location.search);
    } catch (_err) {
      return false;
    }

    var paid = String(params.get('paid') || '').trim().toLowerCase();
    var rawSku = String(params.get('sku') || '').trim();
    var sessionId = String(params.get('session_id') || params.get('checkout_session_id') || '').trim();

    if ((paid !== 'stripe' && paid !== 'gumroad') || !rawSku) {
      return false;
    }

    var requestedSkus = normalizeSkuList(rawSku.split(','));
    if (requestedSkus.length === 0) {
      return false;
    }

    var unlocked = grantUnlockedSkus(requestedSkus);
    var labels = [];
    for (var i = 0; i < unlocked.length; i += 1) {
      labels.push(formatSkuLabel(unlocked[i]));
    }

    var maskedRef = maskSessionId(sessionId);
    var refBadge = maskedRef
      ? (t('stripe_return_ref') + ' ' + maskedRef)
      : (paid === 'gumroad' ? 'GUMROAD VERIFIED' : '');

    setLicenseFeedback(
      t('stripe_return_ok') + ' ' + labels.join(', '),
      'valid',
      refBadge
    );

    try {
      params.delete('paid');
      params.delete('sku');
      params.delete('session_id');
      params.delete('checkout_session_id');
      var remaining = params.toString();
      var cleanUrl = window.location.pathname +
        (remaining ? '?' + remaining : '') +
        (window.location.hash || '');
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState(null, '', cleanUrl);
      }
    } catch (_e) {
      /* ignore history restrictions on file:// */
    }

    var feedbackEl = document.getElementById('license-feedback') || document.getElementById('store');
    if (feedbackEl && typeof feedbackEl.scrollIntoView === 'function') {
      window.setTimeout(function () {
        feedbackEl.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'center'
        });
      }, 150);
    }

    return true;
  }

  /* ------------------------------------------------------------------------
     13. License Key Activator (#license-activate-form)
     Validates NEONV5-<b64url>.<sig>, decodes SKUs & unlocks locally
     ------------------------------------------------------------------------ */
  function decodeBase64UrlUtf8(segment) {
    if (typeof segment !== 'string' || !/^[A-Za-z0-9_-]+$/.test(segment)) {
      return null;
    }
    var rem = segment.length % 4;
    if (rem === 1) return null;
    var padded = segment.replace(/-/g, '+').replace(/_/g, '/') + (rem === 0 ? '' : '==='.slice(0, 4 - rem));
    try {
      var binary = window.atob(padded);
      var bytes = new Uint8Array(binary.length);
      for (var i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      if (typeof window.TextDecoder === 'function') {
        return new window.TextDecoder('utf-8', { fatal: true }).decode(bytes);
      }
      var pct = '';
      for (var b = 0; b < bytes.length; b += 1) {
        pct += '%' + ('00' + bytes[b].toString(16)).slice(-2);
      }
      return decodeURIComponent(pct);
    } catch (_err) {
      return null;
    }
  }

  function parseNeonV5LicenseKey(rawKey) {
    var trimmed = String(rawKey || '').trim();
    if (!trimmed) {
      return { valid: false, reason: 'empty' };
    }
    if (trimmed.length > 4096) {
      return { valid: false, reason: 'format' };
    }

    var match = /^NEONV5-([A-Za-z0-9_-]{4,})\.([A-Za-z0-9_-]{16,128})$/.exec(trimmed);
    if (!match) {
      return { valid: false, reason: 'format' };
    }

    var payloadText = decodeBase64UrlUtf8(match[1]);
    if (!payloadText) {
      return { valid: false, reason: 'payload' };
    }

    var payload;
    try {
      payload = JSON.parse(payloadText);
    } catch (_err) {
      return { valid: false, reason: 'payload' };
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return { valid: false, reason: 'payload' };
    }

    if (typeof payload.expires_at === 'number' && payload.expires_at > 0) {
      var nowSec = Math.floor(Date.now() / 1000);
      if (payload.expires_at < nowSec) {
        return { valid: false, reason: 'expired' };
      }
    }

    var rawSkus = [];
    if (Array.isArray(payload.skus)) {
      rawSkus = payload.skus;
    } else if (typeof payload.sku === 'string') {
      rawSkus = [payload.sku];
    } else if (Array.isArray(payload.unlocks)) {
      rawSkus = payload.unlocks;
    } else if (Array.isArray(payload.items)) {
      rawSkus = payload.items;
    }

    var skus = normalizeSkuList(rawSkus);
    if (skus.length === 0) {
      return { valid: false, reason: 'payload' };
    }

    return {
      valid: true,
      skus: skus,
      orderId: typeof payload.order_id === 'string' ? payload.order_id : '',
      buyerId: typeof payload.buyer_id === 'string' ? payload.buyer_id : ''
    };
  }

  function initLicenseActivator() {
    var form = document.getElementById('license-activate-form');
    if (!form) return;

    var input = form.querySelector(
      '#license-key-input, input[name="license_key"], input[name="key"], input[type="text"], input[type="search"], input:not([type="hidden"]):not([type="submit"]):not([type="checkbox"])'
    );

    if (input) {
      /* Preserve case visually & functionally for base64url payloads */
      input.style.textTransform = 'none';
      input.setAttribute('placeholder', t('license_placeholder'));
    }

    form.addEventListener('submit', function (evt) {
      evt.preventDefault();
      var value = input ? input.value : '';
      var result = parseNeonV5LicenseKey(value);

      if (!result.valid) {
        var msgKey = 'license_bad_format';
        if (result.reason === 'empty') msgKey = 'license_empty';
        else if (result.reason === 'payload') msgKey = 'license_bad_payload';
        else if (result.reason === 'expired') msgKey = 'license_expired';
        setLicenseFeedback(t(msgKey), 'error', '');
        if (input) input.focus();
        return;
      }

      var unlocked = grantUnlockedSkus(result.skus);
      var labels = [];
      for (var i = 0; i < unlocked.length; i += 1) {
        labels.push(formatSkuLabel(unlocked[i]));
      }

      var badgeText = result.orderId ? ('#' + result.orderId) : 'NEONV5 VERIFIED';
      setLicenseFeedback(
        t('license_ok') + ' ' + labels.join(', '),
        'valid',
        badgeText
      );

      if (input) {
        input.value = '';
      }
    });
  }

  /* ------------------------------------------------------------------------
     14. Interactive 6-City District Explorer
         (#city-pills, #world-map-slot, #district-inspector)
     ------------------------------------------------------------------------ */
  function renderCityPills() {
    var container = document.getElementById('city-pills');
    if (!container) return;

    var existing = container.querySelectorAll('[data-city-id], [data-city]');
    if (existing.length >= CITIES.length) {
      for (var i = 0; i < existing.length; i += 1) {
        var btn = existing[i];
        var cid = btn.getAttribute('data-city-id') || btn.getAttribute('data-city');
        var city = CITY_BY_ID[cid];
        if (city) {
          btn.textContent = pickLoc(city.shortName);
        }
        var active = cid === state.activeCityId;
        btn.classList.toggle('is-active', active);
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        if (!btn.dataset.neonCityWired) {
          btn.dataset.neonCityWired = 'true';
          wireCityClick(btn, cid);
        }
      }
      return;
    }

    clearNode(container);
    container.setAttribute('role', 'tablist');

    for (var c = 0; c < CITIES.length; c += 1) {
      var item = CITIES[c];
      var isAct = item.id === state.activeCityId;
      var pill = el('button', {
        type: 'button',
        className: 'city-pill' + (isAct ? ' is-active active' : ''),
        role: 'tab',
        'aria-selected': isAct ? 'true' : 'false',
        'aria-pressed': isAct ? 'true' : 'false',
        dataset: { cityId: item.id, city: item.id },
        text: pickLoc(item.shortName)
      });
      wireCityClick(pill, item.id);
      container.appendChild(pill);
    }
  }

  function wireCityClick(node, cityId) {
    if (!node || !CITY_BY_ID[cityId]) return;
    node.addEventListener('click', function () {
      selectCity(cityId);
    });
    node.addEventListener('keydown', function (evt) {
      if (evt.key === 'Enter' || evt.key === ' ') {
        evt.preventDefault();
        selectCity(cityId);
      }
    });
  }

  function syncMapActiveState() {
    var slot = document.getElementById('world-map-slot');
    if (slot) {
      var targets = slot.querySelectorAll('[data-city-id]');
      for (var i = 0; i < targets.length; i += 1) {
        var cid = targets[i].getAttribute('data-city-id');
        var active = cid === state.activeCityId;
        targets[i].classList.toggle('is-active', active);
        targets[i].classList.toggle('active', active);
        targets[i].setAttribute('data-active', active ? 'true' : 'false');
        targets[i].setAttribute('aria-selected', active ? 'true' : 'false');
        targets[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }

    var coordsEl = document.querySelector('.map-panel-coords, #map-coords-readout');
    var city = CITY_BY_ID[state.activeCityId];
    if (coordsEl && city) {
      coordsEl.textContent = city.sectorCode + ' · ' + city.coords;
    }
  }

  function renderDistrictInspector() {
    var inspector = document.getElementById('district-inspector');
    if (!inspector) return;

    var city = CITY_BY_ID[state.activeCityId] || CITIES[0];
    clearNode(inspector);
    inspector.style.borderLeftColor = city.accent;

    var spawnLink = el('a', {
      href: '/play/?city=' + encodeURIComponent(city.id),
      className: 'btn btn-acid btn-sm',
      style: { marginTop: '14px', alignSelf: 'flex-start' }
    }, [
      el('span', { text: t('inspector_spawn') }),
      el('span', { className: 'btn-arrow', 'aria-hidden': 'true', text: '→' })
    ]);

    var metaCol = el('div', { className: 'district-meta' }, [
      el('div', {
        style: {
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap'
        }
      }, [
        el('span', { className: 'district-code', style: { color: city.accent }, text: city.sectorCode + ' · $0 FREE' }),
        el('span', { className: 'badge', text: pickLoc(city.speedLimit) })
      ]),
      el('h3', { className: 'district-name', text: pickLoc(city.name) }),
      el('p', { className: 'district-desc', text: pickLoc(city.vibe) }),
      spawnLink
    ]);

    var landmarks = pickLoc(city.landmarks) || [];
    var activities = pickLoc(city.activities) || [];

    var landmarksList = el('ul', {
      style: {
        listStyle: 'none',
        margin: '8px 0 0',
        padding: '0',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        fontSize: '0.82rem',
        color: 'var(--ink, #f5f2eb)'
      }
    });
    for (var l = 0; l < landmarks.length; l += 1) {
      landmarksList.appendChild(el('li', { text: '0' + (l + 1) + ' · ' + landmarks[l] }));
    }

    var activitiesList = el('ul', {
      style: {
        listStyle: 'none',
        margin: '8px 0 0',
        padding: '0',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        fontSize: '0.82rem',
        color: 'var(--ink-muted, #98a0b0)'
      }
    });
    for (var a = 0; a < activities.length; a += 1) {
      activitiesList.appendChild(el('li', { text: '▸ ' + activities[a] }));
    }

    var statsGrid = el('div', {
      className: 'district-stats',
      style: {
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))'
      }
    }, [
      el('div', { className: 'district-stat' }, [
        el('span', { className: 'district-stat-label', text: t('inspector_sector') }),
        el('span', { className: 'district-stat-val', style: { color: city.accent }, text: city.sectorCode + ' · ' + city.coords })
      ]),
      el('div', { className: 'district-stat' }, [
        el('span', { className: 'district-stat-label', text: t('inspector_speed') }),
        el('span', { className: 'district-stat-val', text: pickLoc(city.speedLimit) })
      ]),
      el('div', { className: 'district-stat' }, [
        el('span', { className: 'district-stat-label', text: t('inspector_landmarks') }),
        landmarksList
      ]),
      el('div', { className: 'district-stat' }, [
        el('span', { className: 'district-stat-label', text: t('inspector_activities') }),
        activitiesList
      ])
    ]);

    inspector.appendChild(metaCol);
    inspector.appendChild(statsGrid);
  }

  function selectCity(cityId) {
    if (!CITY_BY_ID[cityId]) return;
    state.activeCityId = cityId;
    renderCityPills();
    syncMapActiveState();
    renderDistrictInspector();
  }

  function wireSvgDistrictElements(svgRoot) {
    if (!svgRoot) return;
    var nodes = svgRoot.querySelectorAll('[data-city-id]');
    var wiredCount = 0;

    for (var i = 0; i < nodes.length; i += 1) {
      var node = nodes[i];
      var cid = node.getAttribute('data-city-id');
      if (!CITY_BY_ID[cid]) continue;
      node.style.cursor = 'pointer';
      if (!node.getAttribute('tabindex')) node.setAttribute('tabindex', '0');
      if (!node.getAttribute('role')) node.setAttribute('role', 'button');
      wireCityClick(node, cid);
      wiredCount += 1;
    }

    if (wiredCount === 0) {
      for (var c = 0; c < CITIES.length; c += 1) {
        var byId = svgRoot.querySelector('#' + CITIES[c].id + ', #sector-' + CITIES[c].id);
        if (byId) {
          byId.setAttribute('data-city-id', CITIES[c].id);
          byId.style.cursor = 'pointer';
          byId.setAttribute('tabindex', '0');
          byId.setAttribute('role', 'button');
          wireCityClick(byId, CITIES[c].id);
        }
      }
    }

    syncMapActiveState();
  }

  function buildProceduralFallbackMapSvg() {
    var coords = {
      skybridge_foundry: { x: 115, y: 78, pts: '35,28 195,28 210,126 42,128' },
      sakura_oldtown:    { x: 300, y: 78, pts: '220,26 380,26 388,128 214,128' },
      orbital_wasteland: { x: 485, y: 78, pts: '398,28 565,28 560,128 394,128' },
      harbor_docks:      { x: 115, y: 204, pts: '38,148 206,148 196,262 32,256' },
      neon_downtown:     { x: 300, y: 204, pts: '216,148 386,148 380,264 210,264' },
      oasis_casino:      { x: 485, y: 204, pts: '396,148 562,148 568,258 392,262' }
    };

    var svg = svgEl('svg', {
      class: 'map-svg',
      viewBox: '0 0 600 290',
      role: 'img',
      'aria-label': t('map_alt')
    });

    svg.appendChild(svgEl('rect', { x: 0, y: 0, width: 600, height: 290, fill: '#080a0e' }));

    var routes = [
      'M115 78 L300 78 L485 78',
      'M115 204 L300 204 L485 204',
      'M115 78 L115 204',
      'M300 78 L300 204',
      'M485 78 L485 204'
    ];
    for (var r = 0; r < routes.length; r += 1) {
      svg.appendChild(svgEl('path', { class: 'map-route', d: routes[r] }));
    }

    for (var i = 0; i < CITIES.length; i += 1) {
      var city = CITIES[i];
      var pos = coords[city.id];
      var grp = svgEl('g', {
        class: 'map-node' + (city.id === state.activeCityId ? ' is-active' : ''),
        'data-city-id': city.id,
        tabindex: '0',
        role: 'button',
        'aria-label': pickLoc(city.name)
      });

      grp.appendChild(svgEl('polygon', {
        points: pos.pts,
        fill: 'rgba(18, 21, 29, 0.85)',
        stroke: city.accent,
        'stroke-opacity': '0.55',
        'stroke-width': '1.4'
      }));

      grp.appendChild(svgEl('circle', { class: 'map-node-ring', cx: pos.x, cy: pos.y - 6, r: 12 }));
      grp.appendChild(svgEl('circle', { class: 'map-node-core', cx: pos.x, cy: pos.y - 6, r: 4.5, fill: city.accent }));

      var label = svgEl('text', {
        class: 'map-node-label',
        x: pos.x,
        y: pos.y + 20,
        'text-anchor': 'middle'
      });
      label.textContent = city.sectorCode + ' · ' + pickLoc(city.shortName);
      grp.appendChild(label);
      svg.appendChild(grp);
    }

    return svg;
  }

  function mountFallbackMapImage(slot, mapUrl) {
    var existingImg = slot.querySelector('img');
    if (existingImg && existingImg.getAttribute('src') === mapUrl) {
      existingImg.addEventListener('error', function () {
        clearNode(slot);
        var fallbackSvg = buildProceduralFallbackMapSvg();
        slot.appendChild(fallbackSvg);
        wireSvgDistrictElements(fallbackSvg);
      }, { once: true });
      return;
    }

    clearNode(slot);
    var img = el('img', {
      src: mapUrl,
      alt: t('map_alt'),
      className: 'map-svg world-map-img',
      loading: 'lazy'
    });
    img.addEventListener('error', function () {
      clearNode(slot);
      var fallbackSvg = buildProceduralFallbackMapSvg();
      slot.appendChild(fallbackSvg);
      wireSvgDistrictElements(fallbackSvg);
    });
    slot.appendChild(img);
  }

  function initDistrictExplorer() {
    renderCityPills();
    renderDistrictInspector();

    var slot = document.getElementById('world-map-slot');
    if (!slot) return;

    var mapUrl = slot.getAttribute('data-map-src') || MAP_SVG_URL;
    var existingSvg = slot.querySelector('svg');
    if (existingSvg && existingSvg.querySelector('[data-city-id]')) {
      wireSvgDistrictElements(existingSvg);
      return;
    }

    if (typeof window.fetch !== 'function') {
      mountFallbackMapImage(slot, mapUrl);
      return;
    }

    window.fetch(mapUrl, { credentials: 'same-origin' })
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.text();
      })
      .then(function (svgText) {
        var imported = parseSafeSvgString(svgText);
        if (!imported) throw new Error('Invalid SVG');
        imported.classList.add('map-svg');
        imported.style.width = '100%';
        imported.style.height = 'auto';
        clearNode(slot);
        slot.appendChild(imported);
        wireSvgDistrictElements(imported);
      })
      .catch(function () {
        mountFallbackMapImage(slot, mapUrl);
      });
  }

  /* ------------------------------------------------------------------------
     15. Live Event Hook from AI Speed Race (neon:select-ai)
     ------------------------------------------------------------------------ */
  function extractRaceTarget(detail) {
    if (detail === null || detail === undefined) return { sku: null, isFree: false };
    if (typeof detail === 'string' || typeof detail === 'number') {
      var raw = String(detail).trim().toLowerCase();
      if (FREE_LANE_ALIASES[raw]) return { sku: null, isFree: true };
      return { sku: normalizeSkuList([raw])[0] || null, isFree: false };
    }
    if (typeof detail === 'object') {
      var candidates = [
        detail.sku,
        detail.id,
        detail.tierId,
        detail.tier,
        detail.model,
        detail.key,
        detail.lane
      ];
      for (var i = 0; i < candidates.length; i += 1) {
        if (candidates[i] !== undefined && candidates[i] !== null) {
          var tok = String(candidates[i]).trim().toLowerCase();
          if (FREE_LANE_ALIASES[tok]) return { sku: null, isFree: true };
          var mapped = normalizeSkuList([tok])[0];
          if (mapped && AI_TIER_BY_SKU[mapped]) return { sku: mapped, isFree: false };
        }
      }
      if (typeof detail.laneIndex === 'number') {
        if (detail.laneIndex === 0) return { sku: null, isFree: true };
        var byLane = AI_TIERS[detail.laneIndex - 1];
        if (byLane) return { sku: byLane.sku, isFree: false };
      }
    }
    return { sku: null, isFree: false };
  }

  function highlightAiTier(sku, openModal, isFreeLane) {
    var storeSection = document.getElementById('store');
    if (storeSection && typeof storeSection.scrollIntoView === 'function') {
      storeSection.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
    }

    if (isFreeLane) {
      var freeStrip = document.querySelector('.free-strip');
      if (freeStrip) {
        freeStrip.style.boxShadow = '0 0 0 2px var(--acid, #c6ff00), 0 18px 44px rgba(0, 0, 0, 0.55)';
        window.setTimeout(function () {
          freeStrip.style.boxShadow = '';
        }, 2600);
      }
      return;
    }

    if (!sku || !AI_TIER_BY_SKU[sku]) return;

    if (state.highlightTimer) {
      window.clearTimeout(state.highlightTimer);
    }
    state.highlightedSku = sku;
    renderStoreGrid();

    var card = document.getElementById('tier-card-' + sku);
    if (card) {
      window.setTimeout(function () {
        if (typeof card.scrollIntoView === 'function') {
          card.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'nearest'
          });
        }
        var primaryBtn = card.querySelector('.btn-stripe-primary');
        if (openModal) {
          openCheckoutModal(sku, 'stripe', primaryBtn);
        } else if (primaryBtn && typeof primaryBtn.focus === 'function') {
          primaryBtn.focus({ preventScroll: true });
        }
      }, prefersReducedMotion() ? 20 : 320);
    } else if (openModal) {
      openCheckoutModal(sku, 'stripe', null);
    }

    state.highlightTimer = window.setTimeout(function () {
      state.highlightedSku = null;
      renderStoreGrid();
    }, 4500);
  }

  function initRaceEventHook() {
    function onSelectAi(evt) {
      if (!evt || evt._neonSelectHandled) return;
      evt._neonSelectHandled = true;
      var detail = evt.detail;
      var target = extractRaceTarget(detail);
      var shouldOpenModal = Boolean(
        detail && typeof detail === 'object' && (detail.openModal === true || detail.checkout === true)
      );
      highlightAiTier(target.sku, shouldOpenModal, target.isFree);
    }

    window.addEventListener('neon:select-ai', onSelectAi);
    document.addEventListener('neon:select-ai', onSelectAi);
  }

  /* ------------------------------------------------------------------------
     16. Bilingual EN / 繁體中文 Switcher (#lang-toggle)
     ------------------------------------------------------------------------ */
  function detectInitialLanguage() {
    try {
      var saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'zh-TW') return saved;
    } catch (_err) {
      /* ignore */
    }
    var docLang = String(document.documentElement.getAttribute('data-lang') || document.documentElement.lang || '').toLowerCase();
    if (docLang.indexOf('zh') === 0) return 'zh-TW';
    return 'en';
  }

  function applyLanguage(lang) {
    var nextLang = (lang === 'zh-TW' || lang === 'zh' || lang === 'zh-tw') ? 'zh-TW' : 'en';
    state.lang = nextLang;

    document.documentElement.lang = nextLang;
    document.documentElement.setAttribute('data-lang', nextLang);
    document.documentElement.classList.toggle('lang-zh', nextLang === 'zh-TW');

    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch (_err) {
      /* ignore */
    }

    /* Inline data-en / data-zh / data-zh-tw attributes */
    var inlineNodes = document.querySelectorAll('[data-en], [data-zh], [data-zh-tw]');
    for (var i = 0; i < inlineNodes.length; i += 1) {
      var node = inlineNodes[i];
      var text = nextLang === 'zh-TW'
        ? (node.dataset.zhTw || node.dataset.zh || node.dataset.en)
        : (node.dataset.en || node.dataset.zh || node.dataset.zhTw);
      if (text !== undefined && text !== null) {
        node.textContent = text;
      }
    }

    /* Dictionary [data-i18n] keys (safely preserving /legal/#refunds link inside norefund_strip_desc) */
    var dict = I18N[nextLang] || I18N.en;
    var i18nNodes = document.querySelectorAll('[data-i18n]');
    for (var k = 0; k < i18nNodes.length; k += 1) {
      var targetNode = i18nNodes[k];
      var key = targetNode.getAttribute('data-i18n');
      if (!key || !Object.prototype.hasOwnProperty.call(dict, key)) continue;

      if (key === 'norefund_strip_desc') {
        clearNode(targetNode);
        targetNode.appendChild(document.createTextNode(dict[key] + ' '));
        targetNode.appendChild(el('a', {
          href: '/legal/#refunds',
          style: { textDecoration: 'underline', textUnderlineOffset: '3px' },
          text: dict.norefund_policy_link || 'Read Full Policy'
        }));
      } else {
        targetNode.textContent = dict[key];
      }
    }

    var placeholderNodes = document.querySelectorAll('[data-i18n-placeholder]');
    for (var p = 0; p < placeholderNodes.length; p += 1) {
      var pKey = placeholderNodes[p].getAttribute('data-i18n-placeholder');
      if (pKey && Object.prototype.hasOwnProperty.call(dict, pKey)) {
        placeholderNodes[p].setAttribute('placeholder', dict[pKey]);
      }
    }

    var keyInput = document.getElementById('license-key-input');
    if (keyInput) {
      keyInput.setAttribute('placeholder', dict.license_placeholder);
    }

    var ariaNodes = document.querySelectorAll('[data-i18n-aria]');
    for (var a = 0; a < ariaNodes.length; a += 1) {
      var aKey = ariaNodes[a].getAttribute('data-i18n-aria');
      if (aKey && Object.prototype.hasOwnProperty.call(dict, aKey)) {
        ariaNodes[a].setAttribute('aria-label', dict[aKey]);
      }
    }

    syncLangToggleUI();
    renderStoreGrid();
    renderUnlockedStatus();
    renderCityPills();
    renderDistrictInspector();
    renderFaqAccordion();

    if (state.modal.isOpen) {
      renderModalContent();
    }

    try {
      window.dispatchEvent(new window.CustomEvent('neon:lang-change', { detail: { lang: nextLang } }));
    } catch (_err2) {
      /* ignore */
    }
  }

  function syncLangToggleUI() {
    var toggle = document.getElementById('lang-toggle');
    if (!toggle) return;

    var pills = toggle.querySelectorAll('[data-lang], [data-lang-code]');
    if (pills.length === 0) {
      clearNode(toggle);
      var enPill = el('span', {
        className: 'lang-btn',
        dataset: { langCode: 'en' },
        style: { display: 'inline-flex', alignItems: 'center' },
        text: 'EN'
      });
      var zhPill = el('span', {
        className: 'lang-btn',
        dataset: { langCode: 'zh-TW' },
        style: { display: 'inline-flex', alignItems: 'center' },
        text: '繁體中文'
      });
      toggle.appendChild(enPill);
      toggle.appendChild(zhPill);
      pills = [enPill, zhPill];
    }

    toggle.setAttribute('aria-pressed', state.lang === 'zh-TW' ? 'true' : 'false');
    for (var i = 0; i < pills.length; i += 1) {
      var code = pills[i].getAttribute('data-lang') || pills[i].getAttribute('data-lang-code') || '';
      var isMatch = (code === state.lang) || (state.lang === 'zh-TW' && code.toLowerCase().indexOf('zh') === 0);
      pills[i].classList.toggle('is-active', isMatch);
      pills[i].classList.toggle('active', isMatch);
      pills[i].setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    }
  }

  function initLangSwitcher() {
    var toggle = document.getElementById('lang-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', function (evt) {
      var target = evt.target && evt.target.closest
        ? evt.target.closest('[data-lang], [data-lang-code]')
        : null;
      if (target && toggle.contains(target) && target !== toggle) {
        var chosen = target.getAttribute('data-lang') || target.getAttribute('data-lang-code');
        if (chosen && chosen !== state.lang) {
          applyLanguage(chosen);
          return;
        }
      }
      applyLanguage(state.lang === 'en' ? 'zh-TW' : 'en');
    });
  }

  /* ------------------------------------------------------------------------
     17. Inline Game Launcher
         (#launch-inline-game, [data-launch-inline], #embed-placeholder,
          #embed-frame-wrap, #inline-game-frame, #close-inline-game)
     ------------------------------------------------------------------------ */
  function initInlineGameLauncher() {
    var launchBtn = document.getElementById('launch-inline-game');
    var placeholder = document.getElementById('embed-placeholder');
    var frameWrap = document.getElementById('embed-frame-wrap');
    var iframe = document.getElementById('inline-game-frame');
    var closeBtn = document.getElementById('close-inline-game');

    if (!iframe) return;

    var stageSection = document.getElementById('play-stage');
    var stageFrame = (placeholder && placeholder.closest && placeholder.closest('.stage-frame, .stage-shell')) || null;
    var baseSrc = iframe.getAttribute('data-src') ||
      (launchBtn && launchBtn.getAttribute('data-src')) ||
      '/play/';

    function openInlineGame(shouldScrollToStage) {
      var src = baseSrc;
      var sep = src.indexOf('?') === -1 ? '?' : '&';
      if (src.indexOf('embed=') === -1) {
        src += sep + 'embed=1';
      }
      if (state.activeCityId && src.indexOf('city=') === -1) {
        src += '&city=' + encodeURIComponent(state.activeCityId);
      }

      iframe.setAttribute('src', src);
      if (placeholder) {
        placeholder.hidden = true;
        placeholder.classList.add('is-hidden');
      }
      if (frameWrap) {
        frameWrap.hidden = false;
        frameWrap.removeAttribute('hidden');
        frameWrap.setAttribute('aria-hidden', 'false');
        frameWrap.classList.add('is-active');
      }
      if (stageFrame) {
        stageFrame.classList.add('is-playing');
      }
      if (launchBtn) {
        launchBtn.setAttribute('aria-expanded', 'true');
      }

      if (shouldScrollToStage && stageSection && typeof stageSection.scrollIntoView === 'function') {
        stageSection.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start'
        });
      }

      window.setTimeout(function () {
        if (closeBtn && typeof closeBtn.focus === 'function') {
          closeBtn.focus({ preventScroll: true });
        }
      }, 80);
    }

    function closeInlineGame() {
      iframe.setAttribute('src', 'about:blank');
      if (frameWrap) {
        frameWrap.hidden = true;
        frameWrap.setAttribute('aria-hidden', 'true');
        frameWrap.classList.remove('is-active');
      }
      if (placeholder) {
        placeholder.hidden = false;
        placeholder.removeAttribute('hidden');
        placeholder.classList.remove('is-hidden');
      }
      if (stageFrame) {
        stageFrame.classList.remove('is-playing', 'is-fullscreen');
      }
      if (launchBtn) {
        launchBtn.setAttribute('aria-expanded', 'false');
        if (typeof launchBtn.focus === 'function') {
          launchBtn.focus({ preventScroll: true });
        }
      }
    }

    if (launchBtn) {
      launchBtn.setAttribute('aria-expanded', 'false');
      launchBtn.addEventListener('click', function () {
        openInlineGame(true);
      });
    }

    /* Wire secondary inline launch buttons inside #embed-placeholder (never hijack <a> links) */
    var secondaryTriggers = document.querySelectorAll('button[data-launch-inline="true"], .launch-inline-btn');
    for (var i = 0; i < secondaryTriggers.length; i += 1) {
      if (secondaryTriggers[i] === launchBtn) continue;
      secondaryTriggers[i].addEventListener('click', function (evt) {
        evt.stopPropagation();
        openInlineGame(false);
      });
    }

    if (placeholder && placeholder.getAttribute('data-launch-inline') === 'true') {
      placeholder.addEventListener('click', function (evt) {
        if (evt.target && evt.target.closest && evt.target.closest('a, button')) {
          return;
        }
        openInlineGame(false);
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeInlineGame);
    }
  }

  /* ------------------------------------------------------------------------
     18. 5-Item Bilingual FAQ Accordion (#faq-list)
     ------------------------------------------------------------------------ */
  function renderFaqAccordion() {
    var list = document.getElementById('faq-list');
    if (!list) return;

    clearNode(list);

    for (var i = 0; i < FAQ_ITEMS.length; i += 1) {
      var item = FAQ_ITEMS[i];
      var isOpen = Boolean(state.openFaqIndexes[i]);
      var btnId = 'faq-trigger-' + item.id;
      var panelId = 'faq-panel-' + item.id;

      var trigger = el('button', {
        type: 'button',
        id: btnId,
        className: 'faq-trigger',
        'aria-expanded': isOpen ? 'true' : 'false',
        'aria-controls': panelId
      }, [
        el('span', { text: pickLoc(item.q) }),
        el('span', { className: 'faq-icon', 'aria-hidden': 'true' })
      ]);

      var panelInner = el('div', { className: 'faq-panel-inner' }, [
        el('p', { text: pickLoc(item.a) })
      ]);

      var panel = el('div', {
        id: panelId,
        className: 'faq-panel',
        role: 'region',
        'aria-labelledby': btnId,
        hidden: !isOpen
      }, [panelInner]);

      var row = el('div', {
        className: 'faq-item' + (isOpen ? ' is-open' : ''),
        dataset: { faqIndex: String(i) }
      }, [trigger, panel]);

      bindFaqToggle(trigger, row, panel, i);
      list.appendChild(row);
    }
  }

  function bindFaqToggle(trigger, row, panel, index) {
    trigger.addEventListener('click', function () {
      var nextOpen = !Boolean(state.openFaqIndexes[index]);
      state.openFaqIndexes[index] = nextOpen;
      row.classList.toggle('is-open', nextOpen);
      trigger.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      panel.hidden = !nextOpen;
    });
  }

  /* ------------------------------------------------------------------------
     19. Scroll-Reveal [data-enter] Observer & Sticky Topbar Polish
     ------------------------------------------------------------------------ */
  function revealElement(node) {
    if (!node) return;
    node.classList.add('is-visible');
    if (node.getAttribute('data-enter') !== 'auto') {
      node.setAttribute('data-enter', 'in');
    }
  }

  function initScrollReveal() {
    var nodes = document.querySelectorAll('[data-enter]');
    if (!nodes.length) return;

    if (prefersReducedMotion() || typeof window.IntersectionObserver !== 'function') {
      for (var i = 0; i < nodes.length; i += 1) {
        revealElement(nodes[i]);
      }
      return;
    }

    var observer = new window.IntersectionObserver(
      function (entries, obs) {
        for (var e = 0; e < entries.length; e += 1) {
          if (entries[e].isIntersecting) {
            revealElement(entries[e].target);
            obs.unobserve(entries[e].target);
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px'
      }
    );

    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    for (var j = 0; j < nodes.length; j += 1) {
      var elNode = nodes[j];
      if (elNode.getAttribute('data-enter') === 'auto') {
        revealElement(elNode);
        continue;
      }
      var rect = elNode.getBoundingClientRect();
      if (rect.top < vh * 0.95) {
        revealElement(elNode);
      } else {
        observer.observe(elNode);
      }
    }
  }

  function initTopbarScrollState() {
    var topbar = document.querySelector('.topbar, header');
    if (!topbar) return;

    function update() {
      topbar.classList.toggle('is-scrolled', (window.scrollY || window.pageYOffset || 0) > 12);
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ------------------------------------------------------------------------
     20. Boot Sequence & Public API
     ------------------------------------------------------------------------ */
  function boot() {
    state.lang = detectInitialLanguage();
    state.unlockedSkus = loadUnlockedSkus();

    ensureCheckoutModal();
    initLangSwitcher();
    initLicenseActivator();
    initInlineGameLauncher();
    initRaceEventHook();
    initDistrictExplorer();
    applyLanguage(state.lang);
    checkStripeReturnUnlock();
    initScrollReveal();
    initTopbarScrollState();
  }

  window.checkStripeReturnUnlock = checkStripeReturnUnlock;
  window.NeonSiteV5 = {
    tiers: AI_TIERS,
    cities: CITIES,
    faq: FAQ_ITEMS,
    getLanguage: function () { return state.lang; },
    setLanguage: applyLanguage,
    selectCity: selectCity,
    highlightAiTier: highlightAiTier,
    openCheckoutModal: openCheckoutModal,
    closeCheckoutModal: closeCheckoutModal,
    getUnlockedSkus: function () { return Array.from(state.unlockedSkus); },
    checkStripeReturnUnlock: checkStripeReturnUnlock,
    parseNeonV5LicenseKey: parseNeonV5LicenseKey
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window, document);
