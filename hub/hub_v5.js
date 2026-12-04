/* ============================================================================
 * GTA Neon City V5 — 6-City Citizen Hub (/hub/) Client & Deterministic Sandbox
 * Zero-CDN · Pure Vanilla JS · Strictly DOM-Native XSS-Safe · EN / 繁體中文
 *
 * Connects to /api/hub/* live backend when available and seamlessly runs a
 * full deterministic seeded offline sandbox when opened standalone or offline.
 * ============================================================================ */
(function () {
  "use strict";

  // ==========================================================================
  // 1. CONSTANTS, API ROUTES & DETERMINISTIC SEEDED PRNG
  // ==========================================================================
  const GRID_SIZE = 16;
  const GRID_TOTAL_CELLS = GRID_SIZE * GRID_SIZE; // 256
  const PASS_MAX_TIER = 50;
  const XP_PER_PASS_TIER = 500;
  const MAX_LIFE_AGE = 500;
  const CANDLE_COUNT = 32;
  const STORAGE_KEY_LANG = "neon_v5_hub_lang";
  const STORAGE_KEY_STATE = "neon_v5_hub_sandbox_v1";

  const HUB_API = {
    STATUS: "/api/hub/status",
    STOCKS: "/api/hub/stocks",
    STOCKS_TRADE: "/api/hub/stocks/trade",
    BLUEPRINT: "/api/hub/blueprint",
    BLUEPRINT_SAVE: "/api/hub/blueprint/save",
    HALL_OF_FAME: "/api/hub/hall-of-fame",
    MISSIONS: "/api/hub/missions",
    MISSIONS_LAUNCH: "/api/hub/missions/launch",
    QUESTS: "/api/hub/quests",
    QUESTS_CLAIM: "/api/hub/quests/claim",
    PASS: "/api/hub/pass",
    PASS_CLAIM: "/api/hub/pass/claim",
    MAILBOX: "/api/hub/mailbox",
    MAILBOX_CLAIM: "/api/hub/mailbox/claim",
    MAILBOX_SEND: "/api/hub/mailbox/send",
    FRIENDS: "/api/hub/friends"
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ==========================================================================
  // 2. BILINGUAL I18N DICTIONARY (EN / 繁體中文 — 100% KEY PARITY)
  // ==========================================================================
  const I18N = {
    en: {
      skipToMain: "Skip to Citizen Hub",
      brandSub: "6-CITY CITIZEN HUB",
      navHome: "Store",
      navPlay: "Play 2.5D",
      navWorld: "World",
      navHub: "Citizen Hub",
      navMmo: "MMO Portal",
      navWiki: "Wiki",
      navLegal: "Legal",
      navAdmin: "Admin",
      mailBtn: "Inbox",
      hubHeroTitle: "6-City Citizen Command Hub",
      syncHubBtn: "Sync /api/hub",
      resetSandboxBtn: "Reset Sandbox",
      kpiCash: "CITIZEN CASH",
      kpiPortfolio: "STOCKS & NCOIN",
      kpiReputation: "REPUTATION",
      kpiPassTier: "ZERO-P2W PASS",
      kpiBlueprintGrade: "ESTATE PRESTIGE",
      sandboxBannerText: "Interactive Deterministic Sandbox Active — All 12 stock tickers, 16×16 blueprint editor, Hall of Fame, missions, 50-tier pass & mailbox work offline. Connect to /api/hub/* anytime for live server sync.",
      liveBannerText: "Connected to Live /api/hub/* Backend — Portfolio, blueprints, rankings, quests & mailbox synced in real time across all 6 cities.",
      connLive: "LIVE /api/hub",
      connSandbox: "OFFLINE SANDBOX",
      modAll: "All 5 Modules",
      modExchange: "Stock Exchange",
      modBlueprint: "16×16 Blueprint",
      modHall: "Hall of Fame",
      modMissions: "Missions & Careers",
      modRewards: "Quests & 50-Tier Pass",
      exEyebrow: "MODULE 1 · 12 LIVE TICKERS · CANVAS2D CANDLESTICK & SPARKLINES",
      exTitle: "6-City Stock Exchange & NeonCoin",
      exStepTickBtn: "Tick Market",
      exAutoTickOn: "Auto-Tick: ON",
      exAutoTickOff: "Auto-Tick: OFF",
      exWireBadge: "MARKET WIRE",
      qtyMax: "MAX",
      buySharesBtn: "Buy Shares",
      sellSharesBtn: "Sell Shares",
      sellAllBtn: "Sell All",
      pfEquity: "MARKET VALUE",
      pfNetWorth: "NET WORTH",
      pfUnrealized: "UNREALIZED P&L",
      pfRealized: "REALIZED P&L",
      pfHoldingsTitle: "ACTIVE HOLDINGS",
      noHoldingsMsg: "No active holdings yet — buy any of the 12 tickers or NCOIN above to track live P&L.",
      sharesUnit: "sh",
      avgCostLbl: "Avg",
      bpEyebrow: "MODULE 2 · 16×16 NEON GRID · LIVE COMFORT & PRESTIGE SCORING",
      bpTitle: "16×16 Apartment & Creative Blueprint Studio",
      bpPresetLoft: "Downtown Loft",
      bpPresetSakura: "Sakura Zen",
      bpPresetOrbital: "Orbital Penthouse",
      bpSaveBtn: "Save Blueprint",
      bpComfortLbl: "COMFORT SCORE",
      bpPrestigeLbl: "PRESTIGE SCORE",
      bpSynergyLbl: "STYLE SYNERGY",
      bpValueLbl: "ESTATE VALUE",
      bpToolPlace: "Place",
      bpToolRotate: "Rotate 90°",
      bpToolErase: "Remove",
      bpUndoBtn: "Undo",
      bpClearBtn: "Clear",
      bpGridTip: "Tap/Click to Place · Same tile rotates 90° · Right-click removes",
      catAll: "All",
      catLiving: "Living",
      catTech: "Tech",
      catNeon: "Neon",
      catLuxury: "Luxury",
      bpJsonTitle: "JSON Blueprint Export / Import",
      bpExportBtn: "Export JSON",
      bpImportBtn: "Import JSON",
      bpSelectedPrefix: "Selected",
      bpTileEmpty: "EMPTY",
      bpJsonReady: "Ready to export or import validated 16×16 JSON blueprints.",
      bpJsonExported: "Exported valid 16×16 JSON blueprint.",
      bpJsonImported: "Imported blueprint successfully!",
      bpJsonInvalid: "Invalid blueprint JSON: check schema, gridSize (16), coordinates (0-15) & itemIds.",
      hofEyebrow: "MODULE 3 · 6-CATEGORY RANKINGS · AGE 500 IMMORTAL MONUMENTS",
      hofTitle: "Age 1–500 Dynasty Hall of Fame",
      hofCatWealth: "Megaworld Tycoons",
      hofCatAge: "Age 1–500 Dynasties",
      hofCatHeist: "Grand Heist Legends",
      hofCatRace: "6-City GP Kings",
      hofCatArch: "Blueprint Architects",
      hofCatApex: "9-AI APEX Challengers",
      hofMonumentTitle: "AGE 500 IMMORTAL MONUMENT GALLERY",
      hofAllCities: "All 6 Cities",
      hofSearchPlaceholder: "Filter citizen...",
      hofNoMatches: "No citizens match this filter.",
      hofYouTag: "YOU",
      hofSaluteBtn: "Pay Tribute (+5 Rep)",
      hofTributesLbl: "Tributes",
      misEyebrow: "MODULE 4 · 6 HEISTS · 6 GP TRACKS · 12 NON-DRIVING CIVILIAN CAREERS",
      misTitle: "Co-op Mission Board, Racing Leagues & Civilian Careers",
      misNoneActive: "No Active Contract — Pick a Heist, GP League, or Civilian Career below.",
      misSelectHint: "1-click Launch or Accept updates your cash, Daily Quests & 50-Tier Pass XP immediately.",
      misCompleteBtn: "Complete & Collect Payout",
      misTabHeists: "6 Co-op Heists",
      misTabRacing: "6 GP Racing Leagues",
      misTabCareers: "12 Civilian Careers (Non-Driving)",
      heistApproachLbl: "APPROACH:",
      approachStealth: "Stealth Ghost",
      approachEmp: "Cyber-EMP Breach",
      approachLoud: "Heavy Assault",
      launchHeistBtn: "Launch Co-op Heist",
      enterRaceBtn: "Enter GP League",
      acceptCareerBtn: "Accept Career Contract",
      nonDrivingBadge: "NON-DRIVING CAREER",
      payoutLbl: "Payout",
      rewEyebrow: "MODULE 5 · DAILY QUESTS · 50-TIER ZERO-P2W PASS · CITIZEN MAILBOX",
      rewTitle: "Daily Quests, 50-Tier Zero-P2W Pass & Citizen Inbox",
      passClaimAllBtn: "Claim All Unlocked",
      openMailboxDrawerBtn: "Open Mailbox & Friends",
      questsHeading: "Daily Citizen Quests (6)",
      zeroP2wTitle: "ZERO PAY-TO-WIN GUARANTEE · 50 EARNABLE TIERS",
      zeroP2wSub: "100% Cosmetic Holos, Blueprint Blocks, Titles & Dynasty Emblems — Zero Combat/Stat Boosts Sold.",
      passXpLbl: "SEASON PASS XP",
      passAll50: "All 50",
      viewInboxBtn: "View Inbox",
      viewFriendsBtn: "Friends Roster",
      questStepBtn: "+1 Progress",
      questClaimBtn: "Claim Reward",
      questClaimedLbl: "Claimed",
      tierClaimBtn: "Claim",
      tierClaimedLbl: "Claimed",
      tierLockedLbl: "Locked",
      footerCopy: "GTA Neon City V5: MEGAWORLD · Interactive 6-City Citizen Hub · Zero-CDN Pure HTML5/CSS3/Vanilla JS · Desktop, iPad & iPhone Ready",
      drawerEyebrow: "6-CITY ENCRYPTED COMMS",
      drawerTitle: "Citizen Mailbox & Friends",
      closeBtn: "Close",
      drawerInboxTab: "Inbox",
      drawerFriendsTab: "Friends",
      mailClaimAllBtn: "Claim All Gifts",
      mailComposeTitle: "Send Encrypted Citizen Mail",
      mailSendBtn: "Send Citizen Mail",
      addFriendBtn: "Add",
      mailMarkReadBtn: "Mark Read",
      mailClaimGiftBtn: "Claim Gift",
      mailGiftClaimedLbl: "Gift Claimed",
      friendGiftBtn: "Gift $100",
      friendInviteBtn: "Invite Co-op",
      unreadUnit: "unread",
      onlineFriendsUnit: "friends online across 6 cities",
      mailToPlaceholder: "Recipient handle (e.g. Akira_S)",
      mailSubPlaceholder: "Subject",
      mailBodyPlaceholder: "Write message...",
      friendAddPlaceholder: "Add citizen handle...",
      toastSynced: "Synced with live /api/hub backend.",
      toastSandboxFallback: "Live /api/hub unavailable — running deterministic Offline Sandbox.",
      toastReset: "Sandbox reset to deterministic initial state.",
      toastInsufficientCash: "Not enough Citizen Cash for this order.",
      toastInsufficientShares: "Not enough shares owned to sell.",
      toastBought: "Bought",
      toastSold: "Sold",
      toastBlueprintSaved: "Blueprint saved to Citizen Hub.",
      toastQuestClaimed: "Daily Quest claimed!",
      toastPassClaimed: "Pass tier reward unlocked & claimed!",
      toastMailSent: "Encrypted citizen mail dispatched.",
      toastFriendAdded: "Added citizen to 6-City Friends Roster.",
      toastGiftSent: "Sent $100 Neon Gift to",
      toastInviteSent: "Sent Co-op Lobby invite to",
      toastMissionStarted: "Active contract deployed:",
      toastMissionCompleted: "Contract completed! Collected",
      toastTributePaid: "Paid tribute at Age 500 Monument (+5 Rep)."
    },
    zh: {
      skipToMain: "跳至市民中心主區",
      brandSub: "六城永續市民中心",
      navHome: "官方商店",
      navPlay: "2.5D 即玩",
      navWorld: "六城世界",
      navHub: "市民中心",
      navMmo: "MMO 入口",
      navWiki: "百科 Wiki",
      navLegal: "法務條款",
      navAdmin: "管理後台",
      mailBtn: "信箱",
      hubHeroTitle: "六城永續市民指揮中心",
      syncHubBtn: "同步 /api/hub",
      resetSandboxBtn: "重置沙盒模擬",
      kpiCash: "市民現金",
      kpiPortfolio: "股票與霓虹幣",
      kpiReputation: "城市聲望",
      kpiPassTier: "零課金通行證",
      kpiBlueprintGrade: "豪宅聲譽評級",
      sandboxBannerText: "確定性離線沙盒已啟動 — 12 檔即時行情、16×16 藍圖編輯器、1–500 歲名人堂、合作劫案與 12 種非駕駛職業、50 階通行證與市民信箱皆可離線完整互動；連線 /api/hub/* 即可即時同步。",
      liveBannerText: "已連線即時 /api/hub/* 伺服器 — 投資組合、藍圖設計、六城排行、每日任務與信箱全面即時同步。",
      connLive: "即時 /api/hub",
      connSandbox: "離線沙盒預覽",
      modAll: "全部 5 大模組",
      modExchange: "六城證券交易所",
      modBlueprint: "16×16 藍圖工坊",
      modHall: "王朝名人堂",
      modMissions: "任務與 12 職業",
      modRewards: "任務與 50 階通行證",
      exEyebrow: "模組 1 · 12 檔即時標的 · CANVAS2D K 線與走勢迷你圖",
      exTitle: "六城證券交易所與霓虹幣 (NCOIN)",
      exStepTickBtn: "推進一筆報價",
      exAutoTickOn: "自動報價：開",
      exAutoTickOff: "自動報價：關",
      exWireBadge: "即時財經快訊",
      qtyMax: "最大",
      buySharesBtn: "一鍵買入",
      sellSharesBtn: "一鍵賣出",
      sellAllBtn: "全部出清",
      pfEquity: "持倉市值",
      pfNetWorth: "總淨資產",
      pfUnrealized: "未實現損益",
      pfRealized: "已實現損益",
      pfHoldingsTitle: "目前持倉明細",
      noHoldingsMsg: "尚未持有任何標的 — 點選上方 12 檔股票或霓虹幣一鍵買入，即時追蹤損益。",
      sharesUnit: "股",
      avgCostLbl: "均價",
      bpEyebrow: "模組 2 · 16×16 霓虹格線 · 即時舒適度與奢華評分",
      bpTitle: "16×16 公寓與創意藍圖工坊",
      bpPresetLoft: "市中心閣樓",
      bpPresetSakura: "櫻花禪意套房",
      bpPresetOrbital: "軌道天際豪宅",
      bpSaveBtn: "儲存藍圖",
      bpComfortLbl: "舒適度分數",
      bpPrestigeLbl: "尊榮聲譽分數",
      bpSynergyLbl: "風格協同加成",
      bpValueLbl: "房產估值",
      bpToolPlace: "放置",
      bpToolRotate: "旋轉 90°",
      bpToolErase: "移除",
      bpUndoBtn: "復原",
      bpClearBtn: "清空網格",
      bpGridTip: "點擊放置 · 點擊同格旋轉 90° · 右鍵直接移除",
      catAll: "全部",
      catLiving: "生活起居",
      catTech: "賽博科技",
      catNeon: "霓虹裝飾",
      catLuxury: "奢華收藏",
      bpJsonTitle: "JSON 藍圖匯出 / 匯入",
      bpExportBtn: "匯出 JSON",
      bpImportBtn: "匯入 JSON",
      bpSelectedPrefix: "目前選取",
      bpTileEmpty: "空位",
      bpJsonReady: "可隨時匯出或貼上 16×16 JSON 藍圖進行安全驗證與載入。",
      bpJsonExported: "已匯出有效 16×16 JSON 藍圖。",
      bpJsonImported: "藍圖驗證通過並成功載入！",
      bpJsonInvalid: "藍圖 JSON 格式無效：請確認 schema、gridSize (16)、座標 (0–15) 與物件 ID。",
      hofEyebrow: "模組 3 · 六大分類排行榜 · 500 歲永生紀念碑藝廊",
      hofTitle: "1–500 歲王朝名人堂",
      hofCatWealth: "六城財富大亨",
      hofCatAge: "1–500 歲長生王朝",
      hofCatHeist: "世紀劫案傳奇",
      hofCatRace: "六城 GP 競速王",
      hofCatArch: "藍圖空間建築師",
      hofCatApex: "9-AI APEX 挑戰者",
      hofMonumentTitle: "500 歲永生紀念碑藝廊",
      hofAllCities: "全部 6 座城市",
      hofSearchPlaceholder: "搜尋市民代號...",
      hofNoMatches: "沒有符合篩選條件的市民紀錄。",
      hofYouTag: "你",
      hofSaluteBtn: "致敬獻禮 (+5 聲望)",
      hofTributesLbl: "致敬次數",
      misEyebrow: "模組 4 · 6 大合作劫案 · 6 條 GP 賽道 · 12 種非駕駛市民職業",
      misTitle: "合作任務佈告欄、GP 競速聯賽與 12 種市民職業",
      misNoneActive: "目前無進行中合約 — 請從下方選擇合作劫案、GP 賽事或市民職業。",
      misSelectHint: "一鍵啟動或接取合約，完成後立即發放現金、推進每日任務與 50 階通行證經驗。",
      misCompleteBtn: "完成合約並領取報酬",
      misTabHeists: "6 大合作劫案",
      misTabRacing: "6 條 GP 競速聯賽",
      misTabCareers: "12 種市民職業（非駕駛）",
      heistApproachLbl: "戰術路線：",
      approachStealth: "幽靈潛行",
      approachEmp: "賽博 EMP 駭入",
      approachLoud: "重裝強攻",
      launchHeistBtn: "一鍵啟動合作劫案",
      enterRaceBtn: "報名 GP 聯賽",
      acceptCareerBtn: "接取職業班表",
      nonDrivingBadge: "非駕駛市民職業",
      payoutLbl: "報酬",
      rewEyebrow: "模組 5 · 每日任務 · 50 階零課金通行證 · 市民加密信箱",
      rewTitle: "每日任務、50 階零課金通行證與市民信箱",
      passClaimAllBtn: "一鍵領取已解鎖",
      openMailboxDrawerBtn: "開啟信箱與好友抽屜",
      questsHeading: "每日市民任務 (6)",
      zeroP2wTitle: "零課金公平承諾 · 50 階全免費可肝解鎖",
      zeroP2wSub: "100% 僅含外觀全息特效、公寓藍圖方塊、稱號與王朝徽章 — 絕不販售任何數值加成。",
      passXpLbl: "賽季通行證經驗",
      passAll50: "全部 50 階",
      viewInboxBtn: "查看收件匣",
      viewFriendsBtn: "好友名單",
      questStepBtn: "+1 進度",
      questClaimBtn: "領取獎勵",
      questClaimedLbl: "已領取",
      tierClaimBtn: "領取",
      tierClaimedLbl: "已領取",
      tierLockedLbl: "未解鎖",
      footerCopy: "GTA 霓虹都市 V5：超級世界 · 六城互動市民中心 · 零外部 CDN 純原生 HTML5/CSS3/JS · 支援桌機、iPad 與 iPhone",
      drawerEyebrow: "六城加密通訊系統",
      drawerTitle: "市民信箱與好友抽屜",
      closeBtn: "關閉",
      drawerInboxTab: "加密信箱",
      drawerFriendsTab: "六城好友",
      mailClaimAllBtn: "一鍵領取全部附件",
      mailComposeTitle: "撰寫加密市民郵件",
      mailSendBtn: "發送市民郵件",
      addFriendBtn: "新增",
      mailMarkReadBtn: "標為已讀",
      mailClaimGiftBtn: "領取附件",
      mailGiftClaimedLbl: "附件已領取",
      friendGiftBtn: "贈送 $100",
      friendInviteBtn: "邀請合作",
      unreadUnit: "封未讀",
      onlineFriendsUnit: "位好友在六城線上",
      mailToPlaceholder: "收件人代號（如 Akira_S）",
      mailSubPlaceholder: "信件主旨",
      mailBodyPlaceholder: "輸入加密訊息內容...",
      friendAddPlaceholder: "輸入市民代號加入好友...",
      toastSynced: "已與即時 /api/hub 伺服器完成同步。",
      toastSandboxFallback: "偵測不到即時 /api/hub — 已切換至確定性離線沙盒模式。",
      toastReset: "已重置沙盒至初始確定性狀態。",
      toastInsufficientCash: "市民現金餘額不足，無法下單。",
      toastInsufficientShares: "持股數量不足，無法賣出。",
      toastBought: "已買入",
      toastSold: "已賣出",
      toastBlueprintSaved: "16×16 藍圖已儲存至市民中心。",
      toastQuestClaimed: "每日任務獎勵已領取！",
      toastPassClaimed: "通行證外觀獎勵已領取！",
      toastMailSent: "加密市民郵件已發送。",
      toastFriendAdded: "已將市民加入六城好友名單。",
      toastGiftSent: "已贈送 $100 霓虹禮金給",
      toastInviteSent: "已發送合作大廳邀請給",
      toastMissionStarted: "已啟動合約：",
      toastMissionCompleted: "合約完成！獲得報酬",
      toastTributePaid: "已向 500 歲永生紀念碑致敬 (+5 聲望)。"
    }
  };

  // ==========================================================================
  // 3. STATIC V5 6-CITY CATALOGS (12 TICKERS, 12 FURNITURE, 6+6+12 MISSIONS, 50 TIERS)
  // ==========================================================================
  const CITIES = [
    { id: "downtown", en: "Neon Downtown", zh: "霓虹市中心", color: "#5eead4" },
    { id: "harbor", en: "Cyber Harbor", zh: "賽博港灣", color: "#38bdf8" },
    { id: "foundry", en: "Iron Foundry", zh: "鋼鐵鑄區", color: "#f59e0b" },
    { id: "sakura", en: "Sakura District", zh: "櫻花科技區", color: "#ff4fb8" },
    { id: "oasis", en: "Neon Oasis", zh: "霓虹綠洲", color: "#f5c46b" },
    { id: "orbital", en: "Orbital Spire", zh: "軌道天塔", color: "#c084fc" }
  ];

  const CITY_MAP = {};
  for (let i = 0; i < CITIES.length; i++) {
    CITY_MAP[CITIES[i].id] = CITIES[i];
  }

  const STOCK_SPECS = [
    { symbol: "NEONCORP", city: "downtown", nameEn: "NeonCorp Holdings", nameZh: "霓虹集團", sectorEn: "Megacorp & Grid", sectorZh: "巨企與電網", basePrice: 124.5, vol: 0.022, min: 30, max: 520 },
    { symbol: "HARBORX", city: "harbor", nameEn: "HarborX Logistics", nameZh: "港灣物流", sectorEn: "Maritime Freight", sectorZh: "海運與貨運", basePrice: 86.2, vol: 0.025, min: 20, max: 390 },
    { symbol: "FOUNDRY_IND", city: "foundry", nameEn: "Foundry Industries", nameZh: "鑄造重工", sectorEn: "Heavy Robotics", sectorZh: "重型賽博製造", basePrice: 97.8, vol: 0.024, min: 22, max: 440 },
    { symbol: "SAKURA_TECH", city: "sakura", nameEn: "Sakura Tech Labs", nameZh: "櫻花科技", sectorEn: "Neural AI & Chips", sectorZh: "神經 AI 晶片", basePrice: 162.4, vol: 0.028, min: 40, max: 680 },
    { symbol: "OASIS_ENT", city: "oasis", nameEn: "Oasis Entertainment", nameZh: "綠洲娛樂", sectorEn: "Resorts & Holo-VR", sectorZh: "度假與全息娛樂", basePrice: 74.6, vol: 0.030, min: 15, max: 360 },
    { symbol: "ORBITAL_AI", city: "orbital", nameEn: "Orbital AI Systems", nameZh: "軌道智核", sectorEn: "Aerospace Core", sectorZh: "軌道航太 AI", basePrice: 215.0, vol: 0.032, min: 55, max: 920 },
    { symbol: "NCOIN", city: "downtown", nameEn: "NeonCoin (NCOIN)", nameZh: "霓虹幣 (NCOIN)", sectorEn: "6-City Crypto", sectorZh: "六城加密貨幣", basePrice: 48.8, vol: 0.048, min: 8, max: 420 },
    { symbol: "CYBERMED", city: "sakura", nameEn: "Longevity BioMed", nameZh: "永生生醫", sectorEn: "Age 500 Clinic", sectorZh: "500 歲長壽醫療", basePrice: 143.0, vol: 0.021, min: 35, max: 600 },
    { symbol: "HYPERGRID", city: "foundry", nameEn: "HyperGrid Energy", nameZh: "超能電網", sectorEn: "Fusion Utilities", sectorZh: "核融合能源", basePrice: 63.5, vol: 0.019, min: 18, max: 290 },
    { symbol: "APEX_AERO", city: "orbital", nameEn: "Apex Aero Dynamics", nameZh: "巔峰航太", sectorEn: "Hovercraft Fleet", sectorZh: "懸浮載具製造", basePrice: 178.9, vol: 0.029, min: 42, max: 760 },
    { symbol: "SKYLINE_RE", city: "downtown", nameEn: "Skyline Realty REIT", nameZh: "天際地產信託", sectorEn: "Penthouse REIT", sectorZh: "豪宅不動產信託", basePrice: 54.2, vol: 0.017, min: 16, max: 250 },
    { symbol: "SYNTHWAVE", city: "oasis", nameEn: "SynthWave Media", nameZh: "合成波傳媒", sectorEn: "Holo-Broadcast", sectorZh: "全息傳媒娛樂", basePrice: 39.4, vol: 0.035, min: 10, max: 220 }
  ];

  const FURNITURE_CATALOG = [
    { id: "neon_bed", code: "BD", cat: "living", nameEn: "Cyber Pod Bed", nameZh: "霓虹睡眠艙", comfort: 14, prestige: 8, cost: 450, color: "#5eead4" },
    { id: "holo_desk", code: "DK", cat: "tech", nameEn: "Holo-Workstation", nameZh: "全息工作站", comfort: 8, prestige: 14, cost: 680, color: "#38bdf8" },
    { id: "ramen_bar", code: "RM", cat: "living", nameEn: "Neon Ramen Counter", nameZh: "霓虹拉麵吧台", comfort: 16, prestige: 10, cost: 520, color: "#f59e0b" },
    { id: "synth_sofa", code: "SF", cat: "living", nameEn: "Synth-Leather Sofa", nameZh: "合成革沙發", comfort: 12, prestige: 7, cost: 360, color: "#2dd4bf" },
    { id: "arcade_cab", code: "AR", cat: "neon", nameEn: "Retro Arcade Cabinet", nameZh: "復古街機台", comfort: 10, prestige: 11, cost: 600, color: "#ff4fb8" },
    { id: "bonsai_pod", code: "BN", cat: "neon", nameEn: "Cyber Sakura Bonsai", nameZh: "賽博櫻花盆栽", comfort: 9, prestige: 15, cost: 750, color: "#f472b6" },
    { id: "server_rack", code: "QR", cat: "tech", nameEn: "Quantum Crypto Rig", nameZh: "量子礦機塔", comfort: 2, prestige: 18, cost: 1100, color: "#818cf8" },
    { id: "neon_wall", code: "NW", cat: "neon", nameEn: "Neon Pulse Partition", nameZh: "霓虹光牆隔間", comfort: 4, prestige: 6, cost: 180, color: "#c084fc" },
    { id: "sky_window", code: "SW", cat: "luxury", nameEn: "Panoramic Sky Glass", nameZh: "天際全景落地窗", comfort: 11, prestige: 16, cost: 840, color: "#67e8f9" },
    { id: "dj_booth", code: "DJ", cat: "neon", nameEn: "Holo-DJ Turntable", nameZh: "全息 DJ 控制台", comfort: 13, prestige: 19, cost: 1250, color: "#fb7185" },
    { id: "cryo_tub", code: "SP", cat: "luxury", nameEn: "Longevity Spa Pod", nameZh: "永生水療艙", comfort: 20, prestige: 22, cost: 1800, color: "#34d399" },
    { id: "trophy_ped", code: "★", cat: "luxury", nameEn: "Age 500 Relic Pedestal", nameZh: "500 歲傳奇底座", comfort: 5, prestige: 28, cost: 2400, color: "#f5c46b" }
  ];

  const FURNITURE_MAP = {};
  for (let i = 0; i < FURNITURE_CATALOG.length; i++) {
    FURNITURE_MAP[FURNITURE_CATALOG[i].id] = FURNITURE_CATALOG[i];
  }

  const BLUEPRINT_PRESETS = {
    loft: {
      nameEn: "Neon Downtown Loft #77",
      nameZh: "霓虹市中心閣樓 #77",
      city: "downtown",
      tiles: [
        { x: 1, y: 1, itemId: "sky_window", rot: 0 }, { x: 2, y: 1, itemId: "sky_window", rot: 0 },
        { x: 3, y: 1, itemId: "sky_window", rot: 0 }, { x: 4, y: 1, itemId: "sky_window", rot: 0 },
        { x: 2, y: 3, itemId: "neon_bed", rot: 0 }, { x: 5, y: 3, itemId: "holo_desk", rot: 90 },
        { x: 6, y: 3, itemId: "server_rack", rot: 0 }, { x: 10, y: 3, itemId: "ramen_bar", rot: 180 },
        { x: 11, y: 3, itemId: "ramen_bar", rot: 180 }, { x: 4, y: 8, itemId: "synth_sofa", rot: 0 },
        { x: 5, y: 8, itemId: "synth_sofa", rot: 0 }, { x: 8, y: 8, itemId: "arcade_cab", rot: 270 },
        { x: 12, y: 9, itemId: "bonsai_pod", rot: 0 }, { x: 7, y: 12, itemId: "dj_booth", rot: 0 },
        { x: 2, y: 12, itemId: "neon_wall", rot: 90 }, { x: 3, y: 12, itemId: "neon_wall", rot: 90 }
      ]
    },
    sakura: {
      nameEn: "Sakura Zen Bio-Suite",
      nameZh: "櫻花禪意生化套房",
      city: "sakura",
      tiles: [
        { x: 3, y: 2, itemId: "bonsai_pod", rot: 0 }, { x: 12, y: 2, itemId: "bonsai_pod", rot: 90 },
        { x: 6, y: 2, itemId: "sky_window", rot: 0 }, { x: 7, y: 2, itemId: "sky_window", rot: 0 },
        { x: 8, y: 2, itemId: "sky_window", rot: 0 }, { x: 9, y: 2, itemId: "sky_window", rot: 0 },
        { x: 7, y: 6, itemId: "cryo_tub", rot: 0 }, { x: 8, y: 6, itemId: "cryo_tub", rot: 180 },
        { x: 3, y: 7, itemId: "ramen_bar", rot: 90 }, { x: 3, y: 8, itemId: "ramen_bar", rot: 90 },
        { x: 11, y: 7, itemId: "neon_bed", rot: 270 }, { x: 11, y: 9, itemId: "synth_sofa", rot: 270 },
        { x: 6, y: 11, itemId: "neon_wall", rot: 0 }, { x: 9, y: 11, itemId: "neon_wall", rot: 0 },
        { x: 7, y: 12, itemId: "bonsai_pod", rot: 180 }, { x: 8, y: 12, itemId: "trophy_ped", rot: 0 }
      ]
    },
    orbital: {
      nameEn: "Orbital Spire APEX Penthouse",
      nameZh: "軌道天塔 APEX 頂層豪宅",
      city: "orbital",
      tiles: [
        { x: 4, y: 1, itemId: "sky_window", rot: 0 }, { x: 5, y: 1, itemId: "sky_window", rot: 0 },
        { x: 6, y: 1, itemId: "sky_window", rot: 0 }, { x: 7, y: 1, itemId: "sky_window", rot: 0 },
        { x: 8, y: 1, itemId: "sky_window", rot: 0 }, { x: 9, y: 1, itemId: "sky_window", rot: 0 },
        { x: 10, y: 1, itemId: "sky_window", rot: 0 }, { x: 11, y: 1, itemId: "sky_window", rot: 0 },
        { x: 7, y: 4, itemId: "trophy_ped", rot: 0 }, { x: 8, y: 4, itemId: "trophy_ped", rot: 0 },
        { x: 3, y: 5, itemId: "server_rack", rot: 0 }, { x: 4, y: 5, itemId: "holo_desk", rot: 0 },
        { x: 11, y: 5, itemId: "cryo_tub", rot: 0 }, { x: 12, y: 5, itemId: "cryo_tub", rot: 0 },
        { x: 6, y: 9, itemId: "dj_booth", rot: 0 }, { x: 9, y: 9, itemId: "dj_booth", rot: 0 },
        { x: 4, y: 11, itemId: "synth_sofa", rot: 90 }, { x: 11, y: 11, itemId: "synth_sofa", rot: 270 },
        { x: 7, y: 12, itemId: "neon_bed", rot: 0 }, { x: 8, y: 12, itemId: "bonsai_pod", rot: 0 }
      ]
    }
  };

  const HALL_OF_FAME_BASE = {
    net_worth: [
      { handle: "Kurogane_V", city: "orbital", gen: 5, age: 412, val: 9420000, labelEn: "$9,420,000", labelZh: "$9,420,000" },
      { handle: "Akira_S", city: "sakura", gen: 4, age: 318, val: 6850000, labelEn: "$6,850,000", labelZh: "$6,850,000" },
      { handle: "MirageQueen", city: "oasis", gen: 3, age: 244, val: 5110000, labelEn: "$5,110,000", labelZh: "$5,110,000" },
      { handle: "HarborBaron", city: "harbor", gen: 2, age: 162, val: 3480000, labelEn: "$3,480,000", labelZh: "$3,480,000" },
      { handle: "IronSovereign", city: "foundry", gen: 2, age: 128, val: 2290000, labelEn: "$2,290,000", labelZh: "$2,290,000" }
    ],
    age_dynasty: [
      { handle: "Elder_Sora", city: "sakura", gen: 7, age: 500, val: 3500, labelEn: "Age 500 · GEN 7", labelZh: "500 歲 · 第 7 代" },
      { handle: "Chronos_01", city: "orbital", gen: 6, age: 488, val: 3000, labelEn: "Age 488 · GEN 6", labelZh: "488 歲 · 第 6 代" },
      { handle: "Kurogane_V", city: "orbital", gen: 5, age: 412, val: 2500, labelEn: "Age 412 · GEN 5", labelZh: "412 歲 · 第 5 代" },
      { handle: "NeonMatriarch", city: "downtown", gen: 4, age: 365, val: 2000, labelEn: "Age 365 · GEN 4", labelZh: "365 歲 · 第 4 代" },
      { handle: "DocksideSage", city: "harbor", gen: 3, age: 280, val: 1500, labelEn: "Age 280 · GEN 3", labelZh: "280 歲 · 第 3 代" }
    ],
    heist_master: [
      { handle: "Wraith_99", city: "downtown", gen: 3, age: 185, val: 84, labelEn: "84 Heists · 98% Ghost", labelZh: "84 次劫案 · 98% 幽靈" },
      { handle: "EMP_Valkyrie", city: "orbital", gen: 4, age: 290, val: 71, labelEn: "71 Heists · 0 Alarms", labelZh: "71 次劫案 · 0 警報" },
      { handle: "ZeroDayFox", city: "sakura", gen: 2, age: 112, val: 58, labelEn: "58 Heists · $11.2M Take", labelZh: "58 次劫案 · 奪得 $11.2M" },
      { handle: "FoundryBreach", city: "foundry", gen: 2, age: 95, val: 46, labelEn: "46 Heists · Vault Ace", labelZh: "46 次劫案 · 金庫大師" },
      { handle: "OasisPhantom", city: "oasis", gen: 1, age: 54, val: 33, labelEn: "33 Heists · Mirage King", labelZh: "33 次劫案 · 賭城幻影" }
    ],
    gp_racing: [
      { handle: "Volt_Tanaka", city: "downtown", gen: 3, age: 140, val: 62, labelEn: "62 GP Wins · 1:34.12", labelZh: "62 座冠軍 · 1:34.12" },
      { handle: "Touge_Hana", city: "sakura", gen: 2, age: 88, val: 54, labelEn: "54 GP Wins · Drift S+", labelZh: "54 座冠軍 · 飄移 S+" },
      { handle: "ZeroG_Kite", city: "orbital", gen: 4, age: 220, val: 47, labelEn: "47 GP Wins · Skyring WR", labelZh: "47 座冠軍 · 天環紀錄" },
      { handle: "MagLev_Rex", city: "foundry", gen: 2, age: 76, val: 39, labelEn: "39 GP Wins · Slag GP", labelZh: "39 座冠軍 · 鍛造賽王" },
      { handle: "SolarDrift", city: "oasis", gen: 1, age: 49, val: 28, labelEn: "28 GP Wins · Strip Ace", labelZh: "28 座冠軍 · 綠洲極速" }
    ],
    blueprint_arch: [
      { handle: "ZenStudio_Mei", city: "sakura", gen: 3, age: 175, val: 1420, labelEn: "1,420 Prestige · APEX", labelZh: "1,420 尊榮 · APEX 級" },
      { handle: "SpireDesigner", city: "orbital", gen: 4, age: 260, val: 1290, labelEn: "1,290 Prestige · APEX", labelZh: "1,290 尊榮 · APEX 級" },
      { handle: "NeonLoftCo", city: "downtown", gen: 2, age: 102, val: 1085, labelEn: "1,085 Prestige · Grade S", labelZh: "1,085 尊榮 · S 級" },
      { handle: "OasisAtrium", city: "oasis", gen: 2, age: 91, val: 920, labelEn: "920 Prestige · Grade S", labelZh: "920 尊榮 · S 級" },
      { handle: "HarborGlass", city: "harbor", gen: 1, age: 64, val: 760, labelEn: "760 Prestige · Grade A", labelZh: "760 尊榮 · A 級" }
    ],
    ai_apex: [
      { handle: "NeuralSlayer", city: "orbital", gen: 5, age: 390, val: 98400, labelEn: "98,400 APEX · 9/9 AIs", labelZh: "98,400 APEX · 制霸 9 AI" },
      { handle: "FlowChain_Kai", city: "downtown", gen: 3, age: 210, val: 89200, labelEn: "89,200 APEX · 0-Exploit", labelZh: "89,200 APEX · 零漏洞通關" },
      { handle: "SakuraMatrix", city: "sakura", gen: 3, age: 188, val: 81500, labelEn: "81,500 APEX · GOD Clear", labelZh: "81,500 APEX · GOD 紀錄" },
      { handle: "GridRunnerX", city: "harbor", gen: 2, age: 134, val: 74100, labelEn: "74,100 APEX · Cyber Boss", labelZh: "74,100 APEX · 網路首領" },
      { handle: "FoundryPulse", city: "foundry", gen: 2, age: 108, val: 66800, labelEn: "66,800 APEX · Crazy Tier", labelZh: "66,800 APEX · 瘋狂階級" }
    ]
  };

  const IMMORTAL_MONUMENTS = [
    {
      id: "mon_sora",
      handle: "Elder_Sora",
      city: "sakura",
      gen: 7,
      legacyBonus: "+70%",
      accent: "#ff4fb8",
      titleEn: "First Mythic Ancient of Sakura",
      titleZh: "櫻花區首位 500 歲傳說古神",
      epitaphEn: "Walked 500 neon winters without a single alarm triggered across six cities.",
      epitaphZh: "歷經五百載霓虹寒暑，走遍六城未曾觸發一次警報的永生傳奇。",
      tributes: 1428
    },
    {
      id: "mon_kuro",
      handle: "Kurogane_V",
      city: "orbital",
      gen: 5,
      legacyBonus: "+50%",
      accent: "#5eead4",
      titleEn: "Architect of the Orbital Tether",
      titleZh: "軌道天塔經濟帝國締造者",
      epitaphEn: "Turned a single downtown ramen stall into a 6-city orbital dynasty.",
      epitaphZh: "從市中心一間霓虹拉麵攤起家，建立橫跨六城的軌道商業王朝。",
      tributes: 1192
    },
    {
      id: "mon_chronos",
      handle: "Chronos_01",
      city: "downtown",
      gen: 6,
      legacyBonus: "+60%",
      accent: "#f5c46b",
      titleEn: "Keeper of the 12× Global Clock",
      titleZh: "十二倍世界時鐘永恆守望者",
      epitaphEn: "Ascended six dynasties at Age 500; bequeathed open blueprints to every newcomer.",
      epitaphZh: "六度抵達 500 歲重生飛昇，將全數頂層公寓藍圖無償留予新生市民。",
      tributes: 1650
    },
    {
      id: "mon_mirage",
      handle: "MirageQueen",
      city: "oasis",
      gen: 4,
      legacyBonus: "+40%",
      accent: "#c084fc",
      titleEn: "Empress of Neon Oasis",
      titleZh: "霓虹綠洲永夜女皇",
      epitaphEn: "Crowned 6-City GP & Casino Heist Champion before ascending at Age 500.",
      epitaphZh: "於 500 歲飛昇前橫掃六城 GP 聯賽與綠洲劫案傳奇榜。",
      tributes: 984
    }
  ];

  // 6 Co-op Heists (1 per city)
  const HEISTS_CATALOG = [
    { id: "heist_neon_vault", city: "downtown", tier: "S", crew: "2–4 Co-op", payout: 185000, xp: 450, nameEn: "NeonCorp Sky-Vault Breach", nameZh: "霓虹集團天際金庫劫案", descEn: "Infiltrate Floor 88 of NeonCorp Tower and extract bearer NeonCoin cold-keys.", descZh: "潛入霓虹集團 88 樓天際金庫，奪取不記名霓虹幣冷錢包金鑰。" },
    { id: "heist_harbor_convoy", city: "harbor", tier: "A", crew: "2–4 Co-op", payout: 140000, xp: 360, nameEn: "Sovereign Freighter Intercept", nameZh: "賽博港灣主權貨輪攔截", descEn: "Disable HarborX automated cranes and board the armored cyber-cargo vessel.", descZh: "癱瘓港灣物流自動吊臂，登船劫取裝甲貨櫃中的頂級晶片。" },
    { id: "heist_foundry_core", city: "foundry", tier: "S", crew: "3–4 Co-op", payout: 165000, xp: 420, nameEn: "Iron Foundry Fusion Core", nameZh: "鋼鐵鑄區核融合核心竊案", descEn: "Cool down the mag-lev reactor shield and airlift a prototype fusion battery.", descZh: "冷卻磁浮反應爐護盾，以重型無人機吊掛原型核融合核心撤離。" },
    { id: "heist_sakura_zero", city: "sakura", tier: "A", crew: "2–4 Co-op", payout: 155000, xp: 390, nameEn: "Sakura Zero-Day Neural Archive", nameZh: "櫻花零日神經檔案庫", descEn: "Sync dual hex-matrix terminals beneath Sakura Oldtown without alerting Ronin ICE.", descZh: "在櫻花舊城地底同步雙重十六進位駭客矩陣，避開零日防火牆。" },
    { id: "heist_oasis_mirage", city: "oasis", tier: "S+", crew: "2–4 Co-op", payout: 210000, xp: 520, nameEn: "Oasis Mirage Casino Reserve", nameZh: "綠洲幻影賭場金庫", descEn: "Cut the holographic dome power during midnight fountain show and crack the main vault.", descZh: "於午夜水舞全息秀切斷穹頂電力，破解幻影賭場主金庫。" },
    { id: "heist_orbital_tether", city: "orbital", tier: "APEX", crew: "4 Co-op", payout: 280000, xp: 680, nameEn: "Orbital Spire Elevator Hijack", nameZh: "軌道天塔太空電梯劫案", descEn: "High-altitude co-op raid aboard the Orbital Spire tether before zero-G lockdown.", descZh: "在無重力封鎖前夕突襲軌道天塔太空電梯，挑戰最高 APEX 收益。" }
  ];

  // 6 Grand Prix Racing Leagues (1 per city)
  const RACING_CATALOG = [
    { id: "gp_downtown_loop", city: "downtown", laps: 3, lengthKm: 4.8, par: "1:42.5", payout: 18500, xp: 240, nameEn: "Neon Downtown Hyper-Loop GP", nameZh: "霓虹市中心極速環道 GP", surfaceEn: "Wet Neon Asphalt", surfaceZh: "雨夜霓虹柏油" },
    { id: "gp_harbor_viaduct", city: "harbor", laps: 3, lengthKm: 5.4, par: "1:54.0", payout: 16200, xp: 220, nameEn: "Cyber Harbor Container Viaduct", nameZh: "賽博港灣貨櫃高架賽", surfaceEn: "Steel Deck & Bridges", surfaceZh: "鋼構橋面與貨櫃灣" },
    { id: "gp_foundry_slag", city: "foundry", laps: 3, lengthKm: 6.1, par: "2:06.8", payout: 19800, xp: 260, nameEn: "Iron Foundry Mag-Lev Circuit", nameZh: "鋼鐵鑄區磁浮工業賽道", surfaceEn: "Thermal Mag-Rails", surfaceZh: "高熱磁浮賽道" },
    { id: "gp_sakura_touge", city: "sakura", laps: 4, lengthKm: 4.2, par: "1:38.2", payout: 21400, xp: 280, nameEn: "Sakura Neon Touge Drift GP", nameZh: "櫻花夜櫻山道飄移大賽", surfaceEn: "Petal Hairpins", surfaceZh: "夜櫻連續髮夾彎" },
    { id: "gp_oasis_mirage", city: "oasis", laps: 2, lengthKm: 7.0, par: "1:58.4", payout: 23000, xp: 300, nameEn: "Oasis Solar Strip Sprint", nameZh: "綠洲太陽能極速大道", surfaceEn: "High-Speed Glass Strip", surfaceZh: "超高速太陽能直道" },
    { id: "gp_orbital_ring", city: "orbital", laps: 3, lengthKm: 6.6, par: "2:11.0", payout: 28500, xp: 350, nameEn: "Orbital Zero-G Skyring GP", nameZh: "軌道無重力天環大獎賽", surfaceEn: "Low-G Mag-Carbon", surfaceZh: "低重力碳纖天環" }
  ];

  // 12 Non-Driving Civilian Careers across all 6 Cities
  const CAREERS_CATALOG = [
    { id: "career_cyber_medic", city: "sakura", payout: 1850, xp: 140, nameEn: "Cyber-Longevity Clinic Medic", nameZh: "永生診所生化醫療師", roleEn: "Calibrate telomere pods for Age 1–500 citizens.", roleZh: "為 1–500 歲市民校準端粒延壽艙與生命徵象。" },
    { id: "career_net_auditor", city: "downtown", payout: 2100, xp: 165, nameEn: "NetRunner Security Auditor", nameZh: "網路資安白帽駭客", roleEn: "Patch hex-matrix ICE firewalls for Downtown banks.", roleZh: "為市中心銀行修補十六進位防火牆漏洞。" },
    { id: "career_ramen_chef", city: "sakura", payout: 1250, xp: 110, nameEn: "Neon Ramen Master Chef", nameZh: "霓虹拉麵職人主廚", roleEn: "Run the midnight rush at Sakura Oldtown noodle stalls.", roleZh: "主持櫻花舊城深夜拉麵吧台的高峰餐期。" },
    { id: "career_drone_arch", city: "harbor", payout: 1600, xp: 130, nameEn: "Aerial Drone Traffic Architect", nameZh: "無人機空域調度師", roleEn: "Route autonomous cargo drones above Cyber Harbor.", roleZh: "規劃賽博港灣上空數百架物流無人機航道。" },
    { id: "career_holo_dj", city: "oasis", payout: 1900, xp: 150, nameEn: "Skyline Holo-DJ & Producer", nameZh: "天際全息 DJ 製作人", roleEn: "Mix synthwave laser sets at Neon Oasis rooftop lounges.", roleZh: "於霓虹綠洲頂樓俱樂部演出全息合成波電音秀。" },
    { id: "career_precinct_det", city: "downtown", payout: 2050, xp: 160, nameEn: "Metro Precinct Cyber Detective", nameZh: "霓虹警局賽博偵探", roleEn: "Analyze holo-clues & close cold cases without firing a shot.", roleZh: "解析全息線索與數位足跡，偵破六城懸案。" },
    { id: "career_chronicle_rep", city: "downtown", payout: 1450, xp: 125, nameEn: "Neon Chronicle Reporter", nameZh: "霓虹紀事報調查記者", roleEn: "Publish verified city scoops & interview Age 500 elders.", roleZh: "撰寫六城頭條報導並專訪 500 歲傳奇長老。" },
    { id: "career_fusion_eng", city: "foundry", payout: 2200, xp: 175, nameEn: "Fusion Reactor Engineer", nameZh: "核融合反應爐工程師", roleEn: "Balance plasma output across Iron Foundry power grids.", roleZh: "平衡鋼鐵鑄區核融合電網與散熱輸出。" },
    { id: "career_bonsai_bio", city: "sakura", payout: 1500, xp: 120, nameEn: "Bio-Synthetic Botanist", nameZh: "生化櫻花植物學家", roleEn: "Cultivate luminescent sakura bonsai for skyline penthouses.", roleZh: "培育發光賽博櫻花盆栽供應六城豪宅。" },
    { id: "career_estate_broker", city: "oasis", payout: 1950, xp: 155, nameEn: "Penthouse Blueprint Curator", nameZh: "天際豪宅藍圖策展顧問", roleEn: "Appraise 16×16 apartment blueprints & stage VIP tours.", roleZh: "鑑價 16×16 創意公寓藍圖並主持貴賓鑑賞。" },
    { id: "career_orbital_bot", city: "orbital", payout: 2400, xp: 190, nameEn: "Orbital Telemetry Analyst", nameZh: "軌道遙測數據分析師", roleEn: "Track solar flares & space-elevator weather from Spire Deck.", roleZh: "於軌道天塔觀測太陽風暴與太空電梯氣象。" },
    { id: "career_street_paramedic", city: "harbor", payout: 1750, xp: 145, nameEn: "Trauma-Drone Field Paramedic", nameZh: "創傷無人機急救員", roleEn: "Deploy med-drones across Harbor walkways & rooftops.", roleZh: "操控醫療無人機穿梭港灣步道與屋頂救援。" }
  ];

  // Build all 50 Zero-P2W Pass Tiers deterministically (100% Cosmetics / Titles / Blocks)
  function buildZeroP2wPassTiers() {
    const categories = [
      { kindEn: "Holo Banner", kindZh: "全息橫幅", accent: "#5eead4" },
      { kindEn: "Blueprint Block", kindZh: "藍圖方塊外觀", accent: "#ff4fb8" },
      { kindEn: "Citizen Title", kindZh: "市民稱號", accent: "#f5c46b" },
      { kindEn: "Neon Visor Skin", kindZh: "霓虹護目鏡造型", accent: "#38bdf8" },
      { kindEn: "Emote & Sticker", kindZh: "全息表情貼圖", accent: "#c084fc" }
    ];
    const milestones = {
      10: { en: "Downtown Prism Aura", zh: "市中心稜鏡光環" },
      20: { en: "Sakura Petal Trail", zh: "夜櫻飄落軌跡" },
      30: { en: "Oasis Gold Holo-Frame", zh: "綠洲鎏金全息框" },
      40: { en: "Orbital Zero-G Wings", zh: "軌道無重力光翼" },
      50: { en: "Age 500 Mythic Halo", zh: "500 歲傳說永生光環" }
    };
    const tiers = [];
    for (let t = 1; t <= PASS_MAX_TIER; t++) {
      const cat = categories[(t - 1) % categories.length];
      const ms = milestones[t];
      tiers.push({
        tier: t,
        xpRequired: t * XP_PER_PASS_TIER,
        isMilestone: Boolean(ms),
        kindEn: ms ? "MYTHIC COSMETIC" : cat.kindEn,
        kindZh: ms ? "傳說純外觀" : cat.kindZh,
        nameEn: ms ? ms.en : (cat.kindEn + " #" + t),
        nameZh: ms ? ms.zh : (cat.kindZh + " #" + t),
        accent: ms ? "#f5c46b" : cat.accent
      });
    }
    return tiers;
  }
  const PASS_TIERS = buildZeroP2wPassTiers();

  const MARKET_NEWS_POOL = [
    { en: "NeonCorp Holdings rallies as Neon Downtown expands its smart-grid.", zh: "霓虹市中心擴大智慧電網，霓虹集團股價走強。" },
    { en: "NeonCoin (NCOIN) trading volume spikes across all 6 citizen exchanges.", zh: "六城市民交易所湧現買盤，霓虹幣 (NCOIN) 成交量暴增。" },
    { en: "Sakura Tech Labs unveils next-gen neural chip with zero latency.", zh: "櫻花科技發表次世代零延遲神經晶片，市場熱烈追捧。" },
    { en: "Cyber Harbor clears record armored convoy shipments for HarborX.", zh: "賽博港灣裝甲貨運量創歷史新高，港灣物流營收亮眼。" },
    { en: "Orbital AI Systems confirms clean weather window for Spire launches.", zh: "軌道智核確認太空電梯氣象晴朗，航太板塊同步上攻。" },
    { en: "Longevity BioMed announces Tier-5 Age 500 telomere breakthrough.", zh: "永生生醫宣布 500 歲五階端粒療法突破，帶動生醫股走揚。" }
  ];

  // ==========================================================================
  // 4. DOM HELPERS (100% XSS-SAFE: createElement + textContent ONLY)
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
      if (opts.cls) node.className = opts.cls;
      if (opts.text !== undefined && opts.text !== null) node.textContent = String(opts.text);
      if (opts.id) node.id = opts.id;
      if (opts.type) node.type = opts.type;
      if (opts.title) node.title = opts.title;
      if (opts.value !== undefined) node.value = String(opts.value);
      if (opts.disabled) node.disabled = true;
      if (opts.attrs) {
        const keys = Object.keys(opts.attrs);
        for (let i = 0; i < keys.length; i++) {
          node.setAttribute(keys[i], String(opts.attrs[keys[i]]));
        }
      }
      if (opts.style) {
        const sk = Object.keys(opts.style);
        for (let i = 0; i < sk.length; i++) {
          node.style[sk[i]] = opts.style[sk[i]];
        }
      }
      if (opts.onClick) {
        node.addEventListener("click", opts.onClick);
      }
    }
    if (children) {
      for (let i = 0; i < children.length; i++) {
        const c = children[i];
        if (c !== null && c !== undefined) {
          if (typeof c === "string" || typeof c === "number") {
            node.appendChild(document.createTextNode(String(c)));
          } else {
            node.appendChild(c);
          }
        }
      }
    }
    return node;
  }

  function buildObeliskSvg(accentHex) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "26");
    svg.setAttribute("height", "26");
    svg.setAttribute("viewBox", "0 0 26 26");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    const spire = document.createElementNS(ns, "polygon");
    spire.setAttribute("points", "13,2 18,9 16.5,22 9.5,22 8,9");
    spire.setAttribute("stroke", accentHex);
    spire.setAttribute("stroke-width", "1.6");
    spire.setAttribute("fill", "rgba(245,196,107,0.16)");
    svg.appendChild(spire);

    const core = document.createElementNS(ns, "circle");
    core.setAttribute("cx", "13");
    core.setAttribute("cy", "11");
    core.setAttribute("r", "2.4");
    core.setAttribute("fill", accentHex);
    svg.appendChild(core);

    const base = document.createElementNS(ns, "rect");
    base.setAttribute("x", "6");
    base.setAttribute("y", "22");
    base.setAttribute("width", "14");
    base.setAttribute("height", "2.4");
    base.setAttribute("rx", "1");
    base.setAttribute("fill", "#f5c46b");
    svg.appendChild(base);
    return svg;
  }

  function fmtMoney(num) {
    const n = Number(num) || 0;
    const sign = n < 0 ? "-" : "";
    return sign + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function fmtInt(num) {
    return Math.round(Number(num) || 0).toLocaleString("en-US");
  }

  function fmtPct(num) {
    const n = Number(num) || 0;
    return (n >= 0 ? "+" : "") + n.toFixed(2) + "%";
  }

  // ==========================================================================
  // 5. DETERMINISTIC SANDBOX STATE FACTORY & PERSISTENCE
  // ==========================================================================
  function createInitialMarket(rng) {
    const market = {};
    for (let i = 0; i < STOCK_SPECS.length; i++) {
      const spec = STOCK_SPECS[i];
      const candles = [];
      let price = spec.basePrice * (0.94 + rng() * 0.12);
      for (let c = 0; c < CANDLE_COUNT; c++) {
        const open = price;
        const drift = (spec.basePrice - open) * 0.04;
        const move = open * spec.vol * (rng() * 2 - 0.98) + drift;
        const close = Math.max(spec.min, Math.min(spec.max, open + move));
        const wickHi = Math.max(open, close) * (1 + rng() * spec.vol * 0.65);
        const wickLo = Math.min(open, close) * (1 - rng() * spec.vol * 0.65);
        const high = Math.min(spec.max, wickHi);
        const low = Math.max(spec.min, wickLo);
        const vol = Math.round(450 + rng() * 3800);
        candles.push({
          o: Number(open.toFixed(2)),
          h: Number(high.toFixed(2)),
          l: Number(low.toFixed(2)),
          c: Number(close.toFixed(2)),
          v: vol
        });
        price = close;
      }
      market[spec.symbol] = {
        symbol: spec.symbol,
        candles: candles,
        price: candles[candles.length - 1].c,
        openRef: candles[0].o
      };
    }
    return market;
  }

  function createInitialQuests() {
    return [
      { id: "q_trade", titleEn: "Market Maverick", titleZh: "市場交易先鋒", descEn: "Execute 2 trades on the 6-City Stock Exchange or NeonCoin.", descZh: "於六城交易所或霓虹幣完成 2 筆買賣交易。", target: 2, progress: 0, rewardCash: 1200, rewardXp: 350, claimed: false },
      { id: "q_blueprint", titleEn: "Neon Interior Architect", titleZh: "霓虹空間建築師", descEn: "Place or rotate 5 pieces in the 16×16 Blueprint Studio.", descZh: "於 16×16 藍圖工坊放置或旋轉 5 件賽博家具。", target: 5, progress: 0, rewardCash: 950, rewardXp: 300, claimed: false },
      { id: "q_heist", titleEn: "Syndicate Ops Runner", titleZh: "合作劫案行動組", descEn: "Launch & complete 1 Co-op Heist or GP Racing League.", descZh: "啟動並完成 1 場六城合作劫案或 GP 競速聯賽。", target: 1, progress: 0, rewardCash: 2200, rewardXp: 500, claimed: false },
      { id: "q_career", titleEn: "Civic Backbone Shift", titleZh: "城市骨幹輪班", descEn: "Complete 1 Non-Driving Civilian Career contract.", descZh: "完成 1 份非駕駛市民職業合約班表。", target: 1, progress: 0, rewardCash: 1100, rewardXp: 320, claimed: false },
      { id: "q_tribute", titleEn: "Respect the Ancients", titleZh: "致敬 500 歲先賢", descEn: "Pay tribute at any Age 500 Immortal Monument.", descZh: "向任一座 500 歲永生紀念碑致敬獻禮。", target: 1, progress: 0, rewardCash: 700, rewardXp: 250, claimed: false },
      { id: "q_mail", titleEn: "Encrypted Networker", titleZh: "加密社群達人", descEn: "Claim a Citizen Mailbox gift or send encrypted mail.", descZh: "於市民信箱領取附件或發送 1 封加密郵件。", target: 1, progress: 0, rewardCash: 800, rewardXp: 280, claimed: false }
    ];
  }

  function createInitialMail() {
    return [
      {
        id: "mail_1",
        from: "NeonExchange Clearing",
        subjectEn: "Welcome Dividend: +$1,500 Cash & 150 Pass XP",
        subjectZh: "開戶股息通知：+$1,500 現金與 150 通行證經驗",
        bodyEn: "Your 6-City Citizen Hub trading account is cleared for all 12 tickers including NeonCoin (NCOIN).",
        bodyZh: "您的六城市民證券帳戶已全面開通 12 檔標的與霓虹幣交易權限，請領取迎新股息。",
        time: "10m ago",
        unread: true,
        giftCash: 1500,
        giftXp: 150,
        giftClaimed: false
      },
      {
        id: "mail_2",
        from: "Akira_S",
        subjectEn: "Co-op Invite: Sakura Zero-Day Vault",
        subjectZh: "合作邀請：櫻花零日神經檔案庫",
        bodyEn: "Need a calm Cyber-EMP hacker for our 4-player stealth run tonight. Sending starter prep stipend!",
        bodyZh: "今晚四人幽靈潛行缺一位 EMP 駭客，先附上前置裝備補貼！",
        time: "42m ago",
        unread: true,
        giftCash: 600,
        giftXp: 100,
        giftClaimed: false
      },
      {
        id: "mail_3",
        from: "Chronos_01 (Age 500)",
        subjectEn: "Dynasty Architect Blueprint Grant",
        subjectZh: "500 歲王朝建築師藍圖補助",
        bodyEn: "Design a Grade S penthouse in the 16×16 Studio and export your JSON layout to share with the city.",
        bodyZh: "歡迎使用 16×16 藍圖工坊打造 S 級頂層豪宅，並透過 JSON 分享你的空間創意。",
        time: "2h ago",
        unread: true,
        giftCash: 850,
        giftXp: 200,
        giftClaimed: false
      }
    ];
  }

  function createInitialFriends() {
    return [
      { handle: "Akira_S", city: "sakura", age: 318, eraEn: "Bio-Immortal", eraZh: "生化永生者", statusEn: "In Heist Lobby", statusZh: "劫案大廳中", online: true },
      { handle: "Volt_Tanaka", city: "downtown", age: 140, eraEn: "Cyber Veteran", eraZh: "賽博老將", statusEn: "Racing GP Loop", statusZh: "GP 競速中", online: true },
      { handle: "ZenStudio_Mei", city: "sakura", age: 175, eraEn: "Bio-Immortal", eraZh: "生化永生者", statusEn: "16×16 Blueprint", statusZh: "設計藍圖中", online: true },
      { handle: "HarborBaron", city: "harbor", age: 162, eraEn: "Bio-Immortal", eraZh: "生化永生者", statusEn: "Trading NCOIN", statusZh: "交易霓虹幣", online: true },
      { handle: "ZeroG_Kite", city: "orbital", age: 220, eraEn: "Bio-Immortal", eraZh: "生化永生者", statusEn: "Orbital Shift", statusZh: "軌道遙測班表", online: true },
      { handle: "IronSovereign", city: "foundry", age: 128, eraEn: "Cyber Veteran", eraZh: "賽博老將", statusEn: "Offline (Rest)", statusZh: "離線休養中", online: false }
    ];
  }

  function createDefaultState() {
    const rng = mulberry32(20770509);
    const market = createInitialMarket(rng);
    const neonPrice = market.NEONCORP.price;
    const ncoinPrice = market.NCOIN.price;

    // Pre-seed Loft preset tiles into 16x16 grid
    const grid = {};
    const loft = BLUEPRINT_PRESETS.loft;
    for (let i = 0; i < loft.tiles.length; i++) {
      const tile = loft.tiles[i];
      grid[tile.x + "," + tile.y] = { itemId: tile.itemId, rot: tile.rot };
    }

    return {
      seedCounter: 20770999,
      citizen: {
        handle: "NeonVanguard_77",
        initials: "NV",
        age: 42,
        generation: 2,
        city: "downtown",
        cash: 25000,
        reputation: 1280,
        realizedPnl: 0,
        passXp: 3850,
        claimedPassTiers: [1, 2, 3, 4, 5],
        completedMissions: 0,
        earnedFromMissions: 0,
        heistsCompleted: 4,
        gpWins: 2
      },
      market: market,
      selectedTicker: "NEONCORP",
      tradeQty: 1,
      autoTick: true,
      newsIdx: 0,
      holdings: {
        NEONCORP: { shares: 10, avgCost: Number((neonPrice * 0.96).toFixed(2)) },
        NCOIN: { shares: 25, avgCost: Number((ncoinPrice * 0.94).toFixed(2)) }
      },
      blueprint: {
        name: "Neon Downtown Loft #77",
        city: "downtown",
        grid: grid,
        tool: "place",
        selectedItem: "neon_bed",
        catFilter: "all"
      },
      hof: {
        category: "net_worth",
        cityFilter: "all",
        search: "",
        monumentTributes: {
          mon_sora: 1428,
          mon_kuro: 1192,
          mon_chronos: 1650,
          mon_mirage: 984
        }
      },
      missions: {
        tab: "heists",
        approach: "stealth",
        active: null
      },
      quests: createInitialQuests(),
      passRange: "1-10",
      mailbox: createInitialMail(),
      friends: createInitialFriends()
    };
  }

  // ==========================================================================
  // 6. MAIN CITIZEN HUB CONTROLLER CLASS
  // ==========================================================================
  class NeonCitizenHubV5 {
    constructor() {
      this.lang = this._loadLang();
      this.mode = "sandbox"; // "live" | "sandbox"
      this.activeModule = "all";
      this.drawerTab = "inbox";
      this.hoverCandleIdx = -1;
      this.isPointerPainting = false;
      this.undoStack = [];
      this.tickTimer = null;
      this.clockTimer = null;

      this.state = this._loadState();
      this.rng = mulberry32(this.state.seedCounter || 20770999);
    }

    _loadLang() {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY_LANG);
        if (saved === "zh" || saved === "en") return saved;
      } catch (_err) {
        // Ignore storage restrictions
      }
      return "en";
    }

    _saveLang() {
      try {
        window.localStorage.setItem(STORAGE_KEY_LANG, this.lang);
      } catch (_err) {
        // Ignore storage restrictions
      }
    }

    _loadState() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY_STATE);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.citizen && parsed.market && parsed.blueprint && parsed.quests) {
            return parsed;
          }
        }
      } catch (_err) {
        // Fallback to fresh deterministic state
      }
      return createDefaultState();
    }

    _saveState() {
      try {
        window.localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(this.state));
      } catch (_err) {
        // Ignore quota errors
      }
    }

    t(key) {
      const dict = I18N[this.lang] || I18N.en;
      if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
      return I18N.en[key] || key;
    }

    cityLabel(cityId) {
      const c = CITY_MAP[cityId];
      if (!c) return cityId;
      return this.lang === "zh" ? c.zh : c.en;
    }

    // ------------------------------------------------------------------------
    // INITIALIZATION & EVENT WIRING
    // ------------------------------------------------------------------------
    init() {
      this._populateCitySelects();
      this._buildBlueprintGridDom();
      this._bindEvents();
      this.applyLanguage();
      this.renderAll();
      this._startMarketAutoTick();
      this._startWorldClock();
      this.probeLiveBackend(true);
    }

    _populateCitySelects() {
      const bpCity = g("bp-city-select");
      const hofCity = g("hof-city-filter");
      if (bpCity) {
        clearEl(bpCity);
        for (let i = 0; i < CITIES.length; i++) {
          bpCity.appendChild(el("option", { value: CITIES[i].id, text: this.cityLabel(CITIES[i].id) }));
        }
        bpCity.value = this.state.blueprint.city;
      }
      if (hofCity) {
        clearEl(hofCity);
        hofCity.appendChild(el("option", { value: "all", text: this.t("hofAllCities") }));
        for (let i = 0; i < CITIES.length; i++) {
          hofCity.appendChild(el("option", { value: CITIES[i].id, text: this.cityLabel(CITIES[i].id) }));
        }
        hofCity.value = this.state.hof.cityFilter;
      }
    }

    _bindEvents() {
      const self = this;

      // Header Language & Mobile Nav
      const btnLang = g("btn-lang-toggle");
      if (btnLang) {
        btnLang.addEventListener("click", function () {
          self.lang = self.lang === "en" ? "zh" : "en";
          self._saveLang();
          self.applyLanguage();
          self.renderAll();
        });
      }

      const btnMob = g("btn-mobile-nav");
      const mobPanel = g("mobile-nav-panel");
      if (btnMob && mobPanel) {
        btnMob.addEventListener("click", function () {
          const isOpen = !mobPanel.hidden;
          mobPanel.hidden = isOpen;
          btnMob.setAttribute("aria-expanded", String(!isOpen));
        });
      }

      // Sync /api/hub & Reset Sandbox
      const btnSync = g("btn-sync-hub");
      if (btnSync) {
        btnSync.addEventListener("click", function () {
          self.probeLiveBackend(false);
        });
      }

      const btnReset = g("btn-reset-sandbox");
      if (btnReset) {
        btnReset.addEventListener("click", function () {
          self.state = createDefaultState();
          self.rng = mulberry32(self.state.seedCounter);
          self.undoStack = [];
          self._saveState();
          self._populateCitySelects();
          self.renderAll();
          self.showToast(self.t("toastReset"), "gold");
        });
      }

      // Module Filter Tabs
      const modNav = g("module-nav-bar");
      if (modNav) {
        const tabs = modNav.querySelectorAll("[data-module-target]");
        for (let i = 0; i < tabs.length; i++) {
          tabs[i].addEventListener("click", function (ev) {
            const target = ev.currentTarget.getAttribute("data-module-target") || "all";
            self.setActiveModule(target);
          });
        }
      }

      // Module 1: Stock Exchange
      const btnTick = g("btn-market-tick");
      if (btnTick) {
        btnTick.addEventListener("click", function () {
          self.advanceMarketTick();
        });
      }

      const btnAuto = g("btn-market-autotick");
      if (btnAuto) {
        btnAuto.addEventListener("click", function () {
          self.state.autoTick = !self.state.autoTick;
          self._saveState();
          self._updateAutoTickButton();
          if (self.state.autoTick) self._startMarketAutoTick();
          else self._stopMarketAutoTick();
        });
      }

      const qtyChips = g("trade-qty-chips");
      if (qtyChips) {
        const btns = qtyChips.querySelectorAll("[data-qty]");
        for (let i = 0; i < btns.length; i++) {
          btns[i].addEventListener("click", function (ev) {
            const raw = ev.currentTarget.getAttribute("data-qty");
            const ticker = self.state.market[self.state.selectedTicker];
            let nextQty = 1;
            if (raw === "max" && ticker && ticker.price > 0) {
              nextQty = Math.max(1, Math.floor(self.state.citizen.cash / ticker.price));
            } else {
              nextQty = Math.max(1, parseInt(raw, 10) || 1);
            }
            self.state.tradeQty = nextQty;
            const inp = g("trade-qty-input");
            if (inp) inp.value = String(nextQty);
            for (let j = 0; j < btns.length; j++) btns[j].classList.remove("btn-active");
            ev.currentTarget.classList.add("btn-active");
            self._renderOrderPreview();
          });
        }
      }

      const qtyInput = g("trade-qty-input");
      if (qtyInput) {
        qtyInput.addEventListener("input", function () {
          const val = Math.max(1, Math.min(100000, parseInt(qtyInput.value, 10) || 1));
          self.state.tradeQty = val;
          self._renderOrderPreview();
        });
      }

      const btnBuy = g("btn-stock-buy");
      if (btnBuy) btnBuy.addEventListener("click", function () { self.executeTrade("buy"); });

      const btnSell = g("btn-stock-sell");
      if (btnSell) btnSell.addEventListener("click", function () { self.executeTrade("sell"); });

      const btnSellAll = g("btn-stock-sell-all");
      if (btnSellAll) btnSellAll.addEventListener("click", function () { self.executeTrade("sell_all"); });

      const candleCanvas = g("stock-candlestick-canvas");
      if (candleCanvas) {
        const handlePointer = function (clientX) {
          const rect = candleCanvas.getBoundingClientRect();
          const x = clientX - rect.left;
          const padL = 16;
          const padR = 64;
          const plotW = Math.max(1, rect.width - padL - padR);
          const ratio = (x - padL) / plotW;
          const idx = Math.floor(ratio * CANDLE_COUNT);
          self.hoverCandleIdx = idx >= 0 && idx < CANDLE_COUNT ? idx : -1;
          self.renderCandlestickChart();
        };
        candleCanvas.addEventListener("mousemove", function (ev) { handlePointer(ev.clientX); });
        candleCanvas.addEventListener("mouseleave", function () {
          self.hoverCandleIdx = -1;
          self.renderCandlestickChart();
        });
        candleCanvas.addEventListener("touchstart", function (ev) {
          if (ev.touches && ev.touches[0]) handlePointer(ev.touches[0].clientX);
        }, { passive: true });
      }

      // Module 2: 16x16 Blueprint Studio
      const toolIds = ["btn-bp-tool-place", "btn-bp-tool-rotate", "btn-bp-tool-erase"];
      for (let i = 0; i < toolIds.length; i++) {
        const tb = g(toolIds[i]);
        if (tb) {
          tb.addEventListener("click", function (ev) {
            self.state.blueprint.tool = ev.currentTarget.getAttribute("data-bp-tool") || "place";
            self._updateBlueprintToolButtons();
          });
        }
      }

      const btnUndo = g("btn-bp-undo");
      if (btnUndo) btnUndo.addEventListener("click", function () { self.undoBlueprint(); });

      const btnClear = g("btn-bp-clear");
      if (btnClear) {
        btnClear.addEventListener("click", function () {
          self._pushBlueprintUndo();
          self.state.blueprint.grid = {};
          self._saveState();
          self.renderBlueprintStudio();
          self.renderHeroHud();
        });
      }

      const btnLoft = g("btn-bp-preset-loft");
      if (btnLoft) btnLoft.addEventListener("click", function () { self.loadBlueprintPreset("loft"); });

      const btnSakura = g("btn-bp-preset-sakura");
      if (btnSakura) btnSakura.addEventListener("click", function () { self.loadBlueprintPreset("sakura"); });

      const btnOrbital = g("btn-bp-preset-orbital");
      if (btnOrbital) btnOrbital.addEventListener("click", function () { self.loadBlueprintPreset("orbital"); });

      const btnBpSave = g("btn-bp-save");
      if (btnBpSave) btnBpSave.addEventListener("click", function () { self.saveBlueprintToHub(); });

      const bpName = g("bp-name-input");
      if (bpName) {
        bpName.addEventListener("input", function () {
          self.state.blueprint.name = bpName.value.slice(0, 48);
          self._saveState();
        });
      }

      const bpCity = g("bp-city-select");
      if (bpCity) {
        bpCity.addEventListener("change", function () {
          self.state.blueprint.city = bpCity.value;
          self._saveState();
        });
      }

      const bpCatWrap = g("bp-category-filters");
      if (bpCatWrap) {
        const cbtns = bpCatWrap.querySelectorAll("[data-bp-cat]");
        for (let i = 0; i < cbtns.length; i++) {
          cbtns[i].addEventListener("click", function (ev) {
            self.state.blueprint.catFilter = ev.currentTarget.getAttribute("data-bp-cat") || "all";
            for (let j = 0; j < cbtns.length; j++) cbtns[j].classList.remove("active");
            ev.currentTarget.classList.add("active");
            self.renderBlueprintPalette();
          });
        }
      }

      const btnExport = g("btn-bp-export");
      if (btnExport) btnExport.addEventListener("click", function () { self.exportBlueprintJson(); });

      const btnImport = g("btn-bp-import");
      if (btnImport) btnImport.addEventListener("click", function () { self.importBlueprintJson(); });

      window.addEventListener("pointerup", function () { self.isPointerPainting = false; });
      window.addEventListener("pointercancel", function () { self.isPointerPainting = false; });

      // Module 3: Hall of Fame
      const hofTabs = g("hof-category-tabs");
      if (hofTabs) {
        const hbtns = hofTabs.querySelectorAll("[data-hof-cat]");
        for (let i = 0; i < hbtns.length; i++) {
          hbtns[i].addEventListener("click", function (ev) {
            self.state.hof.category = ev.currentTarget.getAttribute("data-hof-cat") || "net_worth";
            for (let j = 0; j < hbtns.length; j++) {
              hbtns[j].classList.remove("active");
              hbtns[j].setAttribute("aria-selected", "false");
            }
            ev.currentTarget.classList.add("active");
            ev.currentTarget.setAttribute("aria-selected", "true");
            self.renderHallOfFame();
          });
        }
      }

      const hofSearch = g("hof-search-input");
      if (hofSearch) {
        hofSearch.addEventListener("input", function () {
          self.state.hof.search = hofSearch.value.trim().toLowerCase();
          self.renderHallOfFame();
        });
      }

      const hofCity = g("hof-city-filter");
      if (hofCity) {
        hofCity.addEventListener("change", function () {
          self.state.hof.cityFilter = hofCity.value;
          self.renderHallOfFame();
        });
      }

      // Module 4: Missions, GP Racing & 12 Careers
      const misTabs = g("mission-subtabs");
      if (misTabs) {
        const mbtns = misTabs.querySelectorAll("[data-mis-tab]");
        for (let i = 0; i < mbtns.length; i++) {
          mbtns[i].addEventListener("click", function (ev) {
            self.state.missions.tab = ev.currentTarget.getAttribute("data-mis-tab") || "heists";
            for (let j = 0; j < mbtns.length; j++) {
              mbtns[j].classList.remove("active");
              mbtns[j].setAttribute("aria-selected", "false");
            }
            ev.currentTarget.classList.add("active");
            ev.currentTarget.setAttribute("aria-selected", "true");
            self.renderMissionsModule();
          });
        }
      }

      const approachSel = g("heist-approach-select");
      if (approachSel) {
        approachSel.addEventListener("change", function () {
          self.state.missions.approach = approachSel.value;
          self._saveState();
        });
      }

      const btnCompleteMission = g("btn-complete-active-mission");
      if (btnCompleteMission) {
        btnCompleteMission.addEventListener("click", function () {
          self.completeActiveMission();
        });
      }

      // Module 5: Daily Quests, 50-Tier Pass & Mailbox Drawer
      const passRanges = g("pass-range-tabs");
      if (passRanges) {
        const rbtns = passRanges.querySelectorAll("[data-pass-range]");
        for (let i = 0; i < rbtns.length; i++) {
          rbtns[i].addEventListener("click", function (ev) {
            self.state.passRange = ev.currentTarget.getAttribute("data-pass-range") || "1-10";
            for (let j = 0; j < rbtns.length; j++) rbtns[j].classList.remove("active");
            ev.currentTarget.classList.add("active");
            self.renderPassGrid();
          });
        }
      }

      const btnClaimAllPass = g("btn-pass-claim-all");
      if (btnClaimAllPass) {
        btnClaimAllPass.addEventListener("click", function () {
          self.claimAllUnlockedPassTiers();
        });
      }

      const openInboxBtns = [g("btn-open-mailbox"), g("btn-open-mailbox-inline"), g("btn-open-inbox-tab")];
      for (let i = 0; i < openInboxBtns.length; i++) {
        if (openInboxBtns[i]) {
          openInboxBtns[i].addEventListener("click", function () { self.openDrawer("inbox"); });
        }
      }

      const btnOpenFriends = g("btn-open-friends-inline");
      if (btnOpenFriends) {
        btnOpenFriends.addEventListener("click", function () { self.openDrawer("friends"); });
      }

      const btnCloseDrawer = g("btn-close-drawer");
      if (btnCloseDrawer) btnCloseDrawer.addEventListener("click", function () { self.closeDrawer(); });

      const backdrop = g("drawer-backdrop");
      if (backdrop) backdrop.addEventListener("click", function () { self.closeDrawer(); });

      const tabInbox = g("tab-drawer-inbox");
      if (tabInbox) tabInbox.addEventListener("click", function () { self.switchDrawerTab("inbox"); });

      const tabFriends = g("tab-drawer-friends");
      if (tabFriends) tabFriends.addEventListener("click", function () { self.switchDrawerTab("friends"); });

      const btnMailClaimAll = g("btn-mail-claim-all");
      if (btnMailClaimAll) btnMailClaimAll.addEventListener("click", function () { self.claimAllMailGifts(); });

      const mailForm = g("mail-compose-form");
      if (mailForm) {
        mailForm.addEventListener("submit", function (ev) {
          ev.preventDefault();
          self.sendCitizenMail();
        });
      }

      const friendForm = g("friend-add-form");
      if (friendForm) {
        friendForm.addEventListener("submit", function (ev) {
          ev.preventDefault();
          self.addFriend();
        });
      }

      window.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") self.closeDrawer();
      });

      window.addEventListener("resize", function () {
        self.renderCandlestickChart();
      });
    }

    // ------------------------------------------------------------------------
    // LIVE /api/hub/* BACKEND PROBE & HYBRID DISPATCH
    // ------------------------------------------------------------------------
    async _apiFetch(path, method, payload) {
      if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
        throw new Error("Standalone file preview");
      }
      const opts = {
        method: method || "GET",
        headers: { "Accept": "application/json" }
      };
      if (payload !== undefined) {
        opts.headers["Content-Type"] = "application/json";
        opts.body = JSON.stringify(payload);
      }
      const resp = await window.fetch(path, opts);
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      return await resp.json();
    }

    async probeLiveBackend(silent) {
      try {
        const statusData = await this._apiFetch(HUB_API.STATUS, "GET");
        if (statusData && (statusData.ok || statusData.status === "ok" || statusData.hub)) {
          this.mode = "live";
          this._updateConnectionChrome();
          // Opportunistically hydrate optional hub payloads if present
          try {
            const stockData = await this._apiFetch(HUB_API.STOCKS, "GET");
            if (stockData && Array.isArray(stockData.tickers)) {
              for (let i = 0; i < stockData.tickers.length; i++) {
                const tk = stockData.tickers[i];
                if (tk && tk.symbol && this.state.market[tk.symbol] && typeof tk.price === "number" && tk.price > 0) {
                  this.state.market[tk.symbol].price = Number(tk.price.toFixed(2));
                }
              }
            }
          } catch (_subErr) {
            // Partial hub API ok — keep local simulation data seamlessly
          }
          this.renderAll();
          if (!silent) this.showToast(this.t("toastSynced"), "cyan");
          return;
        }
      } catch (_err) {
        // Graceful fallback to deterministic offline sandbox
      }
      this.mode = "sandbox";
      this._updateConnectionChrome();
      if (!silent) this.showToast(this.t("toastSandboxFallback"), "gold");
    }

    _updateConnectionChrome() {
      const pill = g("hub-conn-pill");
      const text = g("hub-conn-text");
      const bannerText = g("hub-mode-banner-text");
      if (pill && text) {
        pill.classList.remove("is-live", "is-sandbox");
        if (this.mode === "live") {
          pill.classList.add("is-live");
          text.textContent = this.t("connLive");
        } else {
          pill.classList.add("is-sandbox");
          text.textContent = this.t("connSandbox");
        }
      }
      if (bannerText) {
        bannerText.textContent = this.mode === "live" ? this.t("liveBannerText") : this.t("sandboxBannerText");
      }
    }

    // ------------------------------------------------------------------------
    // BILINGUAL APPLICATION & MODULE VISIBILITY
    // ------------------------------------------------------------------------
    applyLanguage() {
      document.documentElement.lang = this.lang === "zh" ? "zh-Hant" : "en";
      document.documentElement.setAttribute("data-lang", this.lang);

      const pillEn = g("lang-pill-en");
      const pillZh = g("lang-pill-zh");
      if (pillEn) pillEn.classList.toggle("active", this.lang === "en");
      if (pillZh) pillZh.classList.toggle("active", this.lang === "zh");

      const nodes = document.querySelectorAll("[data-i18n]");
      for (let i = 0; i < nodes.length; i++) {
        const key = nodes[i].getAttribute("data-i18n");
        if (key) nodes[i].textContent = this.t(key);
      }

      const hofSearch = g("hof-search-input");
      if (hofSearch) hofSearch.placeholder = this.t("hofSearchPlaceholder");
      const mailTo = g("mail-to-input");
      if (mailTo) mailTo.placeholder = this.t("mailToPlaceholder");
      const mailSub = g("mail-subject-input");
      if (mailSub) mailSub.placeholder = this.t("mailSubPlaceholder");
      const mailBody = g("mail-body-input");
      if (mailBody) mailBody.placeholder = this.t("mailBodyPlaceholder");
      const friendAdd = g("friend-add-input");
      if (friendAdd) friendAdd.placeholder = this.t("friendAddPlaceholder");

      const approachSel = g("heist-approach-select");
      if (approachSel && approachSel.options.length >= 3) {
        approachSel.options[0].textContent = this.t("approachStealth");
        approachSel.options[1].textContent = this.t("approachEmp");
        approachSel.options[2].textContent = this.t("approachLoud");
      }

      this._populateCitySelects();
      this._updateConnectionChrome();
      this._updateAutoTickButton();
    }

    setActiveModule(target) {
      this.activeModule = target;
      const modNav = g("module-nav-bar");
      if (modNav) {
        const tabs = modNav.querySelectorAll("[data-module-target]");
        for (let i = 0; i < tabs.length; i++) {
          const isMatch = tabs[i].getAttribute("data-module-target") === target;
          tabs[i].classList.toggle("active", isMatch);
        }
      }
      const sections = document.querySelectorAll(".hub-module");
      for (let i = 0; i < sections.length; i++) {
        const mod = sections[i].getAttribute("data-module");
        sections[i].hidden = target !== "all" && mod !== target;
      }
      if (target === "all" || target === "exchange") {
        this.renderCandlestickChart();
      }
    }

    // ------------------------------------------------------------------------
    // 12x WORLD CLOCK & HERO HUD
    // ------------------------------------------------------------------------
    _startWorldClock() {
      const self = this;
      const updateClock = function () {
        const clockPill = g("hub-clock-pill");
        if (!clockPill) return;
        const nowSec = Math.floor(Date.now() / 1000);
        const inGameSec = nowSec * 12;
        const secOfDay = inGameSec % 86400;
        const hh = String(Math.floor(secOfDay / 3600)).padStart(2, "0");
        const mm = String(Math.floor((secOfDay % 3600) / 60)).padStart(2, "0");
        const day = (Math.floor(inGameSec / 86400) % 365) + 1;
        clockPill.textContent = (self.lang === "zh" ? "12× 時鐘 · 2077 年 第 " : "12× CLOCK · YEAR 2077 DAY ") + day + " · " + hh + ":" + mm;
      };
      updateClock();
      if (this.clockTimer) window.clearInterval(this.clockTimer);
      this.clockTimer = window.setInterval(updateClock, 4000);
    }

    computePortfolioStats() {
      let equity = 0;
      let costBasis = 0;
      const holdings = this.state.holdings;
      const syms = Object.keys(holdings);
      for (let i = 0; i < syms.length; i++) {
        const sym = syms[i];
        const pos = holdings[sym];
        const tk = this.state.market[sym];
        if (pos && pos.shares > 0 && tk) {
          equity += pos.shares * tk.price;
          costBasis += pos.shares * pos.avgCost;
        }
      }
      const unrealized = equity - costBasis;
      const unrealizedPct = costBasis > 0 ? (unrealized / costBasis) * 100 : 0;
      const netWorth = this.state.citizen.cash + equity;
      return { equity: equity, costBasis: costBasis, unrealized: unrealized, unrealizedPct: unrealizedPct, netWorth: netWorth };
    }

    computePassTier() {
      const xp = Math.max(0, Math.floor(this.state.citizen.passXp || 0));
      return Math.min(PASS_MAX_TIER, Math.max(1, Math.floor(xp / XP_PER_PASS_TIER) + 1));
    }

    renderHeroHud() {
      const c = this.state.citizen;
      const pf = this.computePortfolioStats();
      const bpScore = this.computeBlueprintScore();
      const tier = this.computePassTier();

      const avatar = g("citizen-avatar");
      if (avatar) avatar.textContent = c.initials;
      const handleEl = g("citizen-handle-text");
      if (handleEl) handleEl.textContent = c.handle;
      const eraPill = g("citizen-era-pill");
      if (eraPill) {
        eraPill.textContent = this.lang === "zh"
          ? ("年齡 " + c.age + " / " + MAX_LIFE_AGE + " · 黃金壯年")
          : ("Age " + c.age + " / " + MAX_LIFE_AGE + " · Prime Adult");
      }
      const genPill = g("citizen-gen-pill");
      if (genPill) {
        const bonus = (c.generation - 1) * 10;
        genPill.textContent = this.lang === "zh"
          ? ("第 " + c.generation + " 代王朝 · +" + bonus + "% 傳承")
          : ("GEN " + c.generation + " · +" + bonus + "% Legacy");
      }
      const cityPill = g("citizen-city-pill");
      if (cityPill) cityPill.textContent = this.cityLabel(c.city);

      const hudCash = g("hud-cash-val");
      if (hudCash) hudCash.textContent = fmtMoney(c.cash);
      const hudPf = g("hud-portfolio-val");
      if (hudPf) hudPf.textContent = fmtMoney(pf.equity);
      const hudRep = g("hud-rep-val");
      if (hudRep) hudRep.textContent = fmtInt(c.reputation);
      const hudPass = g("hud-pass-val");
      if (hudPass) {
        hudPass.textContent = this.lang === "zh"
          ? ("第 " + tier + " / " + PASS_MAX_TIER + " 階")
          : ("Tier " + tier + " / " + PASS_MAX_TIER);
      }
      const hudEstate = g("hud-estate-val");
      if (hudEstate) {
        hudEstate.textContent = fmtInt(bpScore.prestige) + " · " + bpScore.grade;
      }
    }

    // ------------------------------------------------------------------------
    // MODULE 1: 6-CITY STOCK EXCHANGE & NEONCOIN (CANVAS2D CANDLESTICK + SPARKLINES)
    // ------------------------------------------------------------------------
    _startMarketAutoTick() {
      this._stopMarketAutoTick();
      if (!this.state.autoTick) return;
      const self = this;
      this.tickTimer = window.setInterval(function () {
        self.advanceMarketTick();
      }, 4500);
    }

    _stopMarketAutoTick() {
      if (this.tickTimer) {
        window.clearInterval(this.tickTimer);
        this.tickTimer = null;
      }
    }

    _updateAutoTickButton() {
      const btn = g("btn-market-autotick");
      if (!btn) return;
      btn.textContent = this.state.autoTick ? this.t("exAutoTickOn") : this.t("exAutoTickOff");
      btn.classList.toggle("btn-active", this.state.autoTick);
    }

    advanceMarketTick() {
      for (let i = 0; i < STOCK_SPECS.length; i++) {
        const spec = STOCK_SPECS[i];
        const entry = this.state.market[spec.symbol];
        if (!entry) continue;
        const open = entry.price;
        const meanPull = (spec.basePrice - open) * 0.035;
        const shock = open * spec.vol * (this.rng() * 2 - 0.99);
        const close = Math.max(spec.min, Math.min(spec.max, open + meanPull + shock));
        const high = Math.min(spec.max, Math.max(open, close) * (1 + this.rng() * spec.vol * 0.55));
        const low = Math.max(spec.min, Math.min(open, close) * (1 - this.rng() * spec.vol * 0.55));
        const vol = Math.round(500 + this.rng() * 4200);
        entry.candles.push({
          o: Number(open.toFixed(2)),
          h: Number(high.toFixed(2)),
          l: Number(low.toFixed(2)),
          c: Number(close.toFixed(2)),
          v: vol
        });
        if (entry.candles.length > CANDLE_COUNT) {
          entry.candles.shift();
        }
        entry.price = entry.candles[entry.candles.length - 1].c;
      }
      this.state.newsIdx = (this.state.newsIdx + 1) % MARKET_NEWS_POOL.length;
      this.state.seedCounter = (this.state.seedCounter + 17) >>> 0;
      this._saveState();
      this.renderExchangeModule();
      this.renderHeroHud();
    }

    executeTrade(side) {
      const sym = this.state.selectedTicker;
      const tk = this.state.market[sym];
      if (!tk) return;
      const pos = this.state.holdings[sym] || { shares: 0, avgCost: 0 };
      let qty = Math.max(1, parseInt(this.state.tradeQty, 10) || 1);
      if (side === "sell_all") {
        qty = pos.shares;
        side = "sell";
      }
      if (qty <= 0) {
        this.showToast(this.t("toastInsufficientShares"), "magenta");
        return;
      }

      if (side === "buy") {
        const totalCost = Number((tk.price * qty).toFixed(2));
        if (this.state.citizen.cash < totalCost) {
          this.showToast(this.t("toastInsufficientCash"), "magenta");
          return;
        }
        const newShares = pos.shares + qty;
        const newAvg = (pos.shares * pos.avgCost + totalCost) / newShares;
        this.state.citizen.cash = Number((this.state.citizen.cash - totalCost).toFixed(2));
        this.state.holdings[sym] = { shares: newShares, avgCost: Number(newAvg.toFixed(2)) };
        this.showToast(this.t("toastBought") + " " + qty + " " + sym + " @ " + fmtMoney(tk.price), "cyan");
      } else {
        if (pos.shares < qty) {
          this.showToast(this.t("toastInsufficientShares"), "magenta");
          return;
        }
        const proceeds = Number((tk.price * qty).toFixed(2));
        const pnl = Number(((tk.price - pos.avgCost) * qty).toFixed(2));
        this.state.citizen.cash = Number((this.state.citizen.cash + proceeds).toFixed(2));
        this.state.citizen.realizedPnl = Number((this.state.citizen.realizedPnl + pnl).toFixed(2));
        pos.shares -= qty;
        if (pos.shares <= 0) {
          delete this.state.holdings[sym];
        } else {
          this.state.holdings[sym] = pos;
        }
        this.showToast(this.t("toastSold") + " " + qty + " " + sym + " (" + fmtMoney(pnl) + ")", pnl >= 0 ? "cyan" : "magenta");
      }

      // Sync to live /api/hub/stocks/trade if connected
      if (this.mode === "live") {
        this._apiFetch(HUB_API.STOCKS_TRADE, "POST", { symbol: sym, side: side, quantity: qty }).catch(function () {});
      }

      this._advanceQuest("q_trade", 1);
      this._grantPassXp(45);
      this._saveState();
      this.renderExchangeModule();
      this.renderHeroHud();
      this.renderHallOfFame();
      this.renderRewardsModule();
    }

    renderExchangeModule() {
      const self = this;
      const news = MARKET_NEWS_POOL[this.state.newsIdx % MARKET_NEWS_POOL.length];
      const newsEl = g("market-news-text");
      if (newsEl && news) newsEl.textContent = this.lang === "zh" ? news.zh : news.en;

      const listEl = g("ticker-list");
      if (listEl) {
        clearEl(listEl);
        for (let i = 0; i < STOCK_SPECS.length; i++) {
          const spec = STOCK_SPECS[i];
          const entry = this.state.market[spec.symbol];
          if (!entry) continue;
          const pct = entry.openRef > 0 ? ((entry.price - entry.openRef) / entry.openRef) * 100 : 0;
          const isUp = pct >= 0;
          const owned = this.state.holdings[spec.symbol] ? this.state.holdings[spec.symbol].shares : 0;

          const sparkCanvas = el("canvas", {
            cls: "ticker-sparkline",
            attrs: { width: "144", height: "56", "aria-hidden": "true" }
          });

          const leftCol = el("div", { style: { minWidth: "0" } }, [
            el("div", { cls: "ticker-sym" }, [
              el("span", { text: spec.symbol }),
              owned > 0 ? el("span", { cls: "pill-tag pill-gold", text: owned + " " + this.t("sharesUnit") }) : null
            ]),
            el("div", { cls: "ticker-sub", text: (this.lang === "zh" ? spec.nameZh : spec.nameEn) + " · " + this.cityLabel(spec.city) })
          ]);

          const rightCol = el("div", { cls: "ticker-price-col" }, [
            el("div", { cls: "ticker-price-val", text: fmtMoney(entry.price) }),
            el("div", { cls: "ticker-chg " + (isUp ? "chg-up" : "chg-down"), text: fmtPct(pct) })
          ]);

          const rowBtn = el("button", {
            type: "button",
            cls: "ticker-row-btn" + (this.state.selectedTicker === spec.symbol ? " selected" : ""),
            attrs: { role: "option", "aria-selected": String(this.state.selectedTicker === spec.symbol) },
            onClick: function () {
              self.state.selectedTicker = spec.symbol;
              self.hoverCandleIdx = -1;
              self._saveState();
              self.renderExchangeModule();
            }
          }, [leftCol, sparkCanvas, rightCol]);

          listEl.appendChild(rowBtn);
          this._drawSparkline(sparkCanvas, entry.candles, isUp);
        }
      }

      // Selected ticker header
      const selSpec = STOCK_SPECS.find(function (s) { return s.symbol === self.state.selectedTicker; }) || STOCK_SPECS[0];
      const selEntry = this.state.market[selSpec.symbol];
      if (selEntry) {
        const pct = selEntry.openRef > 0 ? ((selEntry.price - selEntry.openRef) / selEntry.openRef) * 100 : 0;
        const symEl = g("selected-ticker-sym");
        if (symEl) symEl.textContent = selSpec.symbol;
        const cityEl = g("selected-ticker-city");
        if (cityEl) cityEl.textContent = this.cityLabel(selSpec.city);
        const secEl = g("selected-ticker-sector");
        if (secEl) secEl.textContent = this.lang === "zh" ? selSpec.sectorZh : selSpec.sectorEn;
        const nameEl = g("selected-ticker-name");
        if (nameEl) nameEl.textContent = this.lang === "zh" ? selSpec.nameZh : selSpec.nameEn;
        const priceEl = g("selected-ticker-price");
        if (priceEl) priceEl.textContent = fmtMoney(selEntry.price);
        const chgEl = g("selected-ticker-chg");
        if (chgEl) {
          chgEl.textContent = fmtPct(pct);
          chgEl.className = "mono " + (pct >= 0 ? "chg-up" : "chg-down");
        }
      }

      this.renderCandlestickChart();
      this._renderOrderPreview();
      this._renderPortfolioPanel();
    }

    _drawSparkline(canvas, candles, isUp) {
      if (!canvas || !canvas.getContext || !candles || candles.length < 2) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      let minP = Infinity;
      let maxP = -Infinity;
      for (let i = 0; i < candles.length; i++) {
        if (candles[i].c < minP) minP = candles[i].c;
        if (candles[i].c > maxP) maxP = candles[i].c;
      }
      const span = Math.max(0.01, maxP - minP);
      const strokeColor = isUp ? "#5eead4" : "#ff4fb8";

      ctx.beginPath();
      for (let i = 0; i < candles.length; i++) {
        const x = (i / (candles.length - 1)) * (w - 4) + 2;
        const y = h - 4 - ((candles[i].c - minP) / span) * (h - 8);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.lineTo(w - 2, h);
      ctx.lineTo(2, h);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, isUp ? "rgba(94, 234, 212, 0.28)" : "rgba(255, 79, 184, 0.28)");
      grad.addColorStop(1, "rgba(11, 15, 26, 0.0)");
      ctx.fillStyle = grad;
      ctx.fill();
    }

    renderCandlestickChart() {
      const canvas = g("stock-candlestick-canvas");
      const entry = this.state.market[this.state.selectedTicker];
      if (!canvas || !canvas.getContext || !entry || !entry.candles.length) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = Math.max(300, canvas.clientWidth || 720);
      const cssH = Math.max(210, canvas.clientHeight || 290);
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const candles = entry.candles;
      const padL = 16;
      const padR = 66;
      const padT = 16;
      const padB = 34;
      const plotW = cssW - padL - padR;
      const plotH = cssH - padT - padB;
      const volH = Math.round(plotH * 0.2);

      // Background
      ctx.fillStyle = "#080c16";
      ctx.fillRect(0, 0, cssW, cssH);

      let minP = Infinity;
      let maxP = -Infinity;
      let maxV = 1;
      for (let i = 0; i < candles.length; i++) {
        if (candles[i].l < minP) minP = candles[i].l;
        if (candles[i].h > maxP) maxP = candles[i].h;
        if (candles[i].v > maxV) maxV = candles[i].v;
      }
      const padPrice = Math.max(0.5, (maxP - minP) * 0.12);
      minP = Math.max(0, minP - padPrice);
      maxP = maxP + padPrice;
      const priceSpan = Math.max(0.01, maxP - minP);
      const priceToY = function (p) {
        return padT + ((maxP - p) / priceSpan) * (plotH - volH - 6);
      };

      // Horizontal Grid & Price Axis
      ctx.strokeStyle = "rgba(148, 169, 209, 0.13)";
      ctx.lineWidth = 1;
      ctx.font = "11px Consolas, monospace";
      ctx.fillStyle = "#8da2c6";
      for (let step = 0; step <= 4; step++) {
        const y = padT + (step / 4) * (plotH - volH - 6);
        const pVal = maxP - (step / 4) * priceSpan;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(cssW - padR, y);
        ctx.stroke();
        ctx.fillText("$" + pVal.toFixed(1), cssW - padR + 6, y + 4);
      }

      // Candlesticks & Volume Bars
      const slotW = plotW / candles.length;
      const bodyW = Math.max(4, Math.min(14, slotW * 0.62));
      const emaPts = [];
      let ema = candles[0].c;
      const kEma = 2 / (7 + 1);

      for (let i = 0; i < candles.length; i++) {
        const c = candles[i];
        const cx = padL + i * slotW + slotW * 0.5;
        const isBull = c.c >= c.o;
        const color = isBull ? "#5eead4" : "#ff4fb8";

        // Volume bar
        const vh = (c.v / maxV) * volH;
        ctx.fillStyle = isBull ? "rgba(94, 234, 212, 0.22)" : "rgba(255, 79, 184, 0.22)";
        ctx.fillRect(cx - bodyW * 0.5, padT + plotH - vh, bodyW, vh);

        // Wick
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, priceToY(c.h));
        ctx.lineTo(cx, priceToY(c.l));
        ctx.stroke();

        // Body
        const yOpen = priceToY(c.o);
        const yClose = priceToY(c.c);
        const top = Math.min(yOpen, yClose);
        const bh = Math.max(2, Math.abs(yClose - yOpen));
        ctx.fillStyle = color;
        ctx.fillRect(cx - bodyW * 0.5, top, bodyW, bh);

        ema = i === 0 ? c.c : c.c * kEma + ema * (1 - kEma);
        emaPts.push({ x: cx, y: priceToY(ema) });
      }

      // EMA-7 Gold Curve (#f5c46b)
      ctx.beginPath();
      for (let i = 0; i < emaPts.length; i++) {
        if (i === 0) ctx.moveTo(emaPts[i].x, emaPts[i].y);
        else ctx.lineTo(emaPts[i].x, emaPts[i].y);
      }
      ctx.strokeStyle = "#f5c46b";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Current Price Dashed Line + Pill
      const last = candles[candles.length - 1];
      const yCur = priceToY(last.c);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(94, 234, 212, 0.58)";
      ctx.beginPath();
      ctx.moveTo(padL, yCur);
      ctx.lineTo(cssW - padR, yCur);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#5eead4";
      ctx.fillRect(cssW - padR + 2, yCur - 9, padR - 6, 18);
      ctx.fillStyle = "#06141a";
      ctx.font = "bold 11px Consolas, monospace";
      ctx.fillText("$" + last.c.toFixed(1), cssW - padR + 6, yCur + 4);

      // Interactive Hover Crosshair
      const activeIdx = this.hoverCandleIdx >= 0 && this.hoverCandleIdx < candles.length
        ? this.hoverCandleIdx
        : candles.length - 1;
      const focusCandle = candles[activeIdx];
      if (this.hoverCandleIdx >= 0) {
        const hx = padL + activeIdx * slotW + slotW * 0.5;
        ctx.strokeStyle = "rgba(245, 196, 107, 0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(hx, padT);
        ctx.lineTo(hx, padT + plotH);
        ctx.stroke();
      }

      const ohlcEl = g("chart-ohlc-readout");
      if (ohlcEl && focusCandle) {
        clearEl(ohlcEl);
        ohlcEl.appendChild(el("span", {
          text: "O: " + fmtMoney(focusCandle.o) + " · H: " + fmtMoney(focusCandle.h) + " · L: " + fmtMoney(focusCandle.l) + " · C: " + fmtMoney(focusCandle.c)
        }));
        ohlcEl.appendChild(el("span", {
          cls: "accent-gold",
          text: "EMA-7 · VOL: " + fmtInt(focusCandle.v)
        }));
      }
    }

    _renderOrderPreview() {
      const tk = this.state.market[this.state.selectedTicker];
      const preview = g("trade-order-preview");
      if (preview && tk) {
        const qty = Math.max(1, parseInt(this.state.tradeQty, 10) || 1);
        const total = tk.price * qty;
        preview.textContent = (this.lang === "zh" ? "預估金額: " : "Est: ") + fmtMoney(total);
      }
    }

    _renderPortfolioPanel() {
      const self = this;
      const pf = this.computePortfolioStats();
      const eqEl = g("pf-equity-val");
      if (eqEl) eqEl.textContent = fmtMoney(pf.equity);
      const nwEl = g("pf-networth-val");
      if (nwEl) nwEl.textContent = fmtMoney(pf.netWorth);
      const unEl = g("pf-unrealized-val");
      if (unEl) {
        unEl.textContent = fmtMoney(pf.unrealized) + " (" + fmtPct(pf.unrealizedPct) + ")";
        unEl.className = "kpi-val " + (pf.unrealized >= 0 ? "chg-up" : "chg-down");
      }
      const reEl = g("pf-realized-val");
      if (reEl) {
        reEl.textContent = fmtMoney(this.state.citizen.realizedPnl);
        reEl.className = "kpi-val " + (this.state.citizen.realizedPnl >= 0 ? "chg-up" : "chg-down");
      }

      const list = g("portfolio-holdings-list");
      if (!list) return;
      clearEl(list);
      const syms = Object.keys(this.state.holdings);
      if (syms.length === 0) {
        list.appendChild(el("div", {
          cls: "holding-card",
          text: this.t("noHoldingsMsg"),
          style: { color: "#a8b9d8", fontSize: "0.8rem" }
        }));
        return;
      }

      for (let i = 0; i < syms.length; i++) {
        const sym = syms[i];
        const pos = this.state.holdings[sym];
        const tk = this.state.market[sym];
        if (!pos || pos.shares <= 0 || !tk) continue;
        const mktVal = pos.shares * tk.price;
        const pnl = (tk.price - pos.avgCost) * pos.shares;
        const card = el("div", { cls: "holding-card" }, [
          el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" } }, [
            el("strong", { cls: "mono", text: sym + " × " + pos.shares }),
            el("span", { cls: "mono " + (pnl >= 0 ? "chg-up" : "chg-down"), text: fmtMoney(pnl) })
          ]),
          el("div", {
            cls: "mono",
            style: { fontSize: "0.74rem", color: "#a8b9d8" },
            text: this.t("avgCostLbl") + " " + fmtMoney(pos.avgCost) + " → " + fmtMoney(mktVal)
          }),
          el("button", {
            type: "button",
            cls: "btn",
            text: this.lang === "zh" ? ("查看 " + sym) : ("Focus " + sym),
            onClick: function () {
              self.state.selectedTicker = sym;
              self.renderExchangeModule();
            }
          })
        ]);
        list.appendChild(card);
      }
    }

    // ------------------------------------------------------------------------
    // MODULE 2: 16x16 APARTMENT & CREATIVE BLUEPRINT STUDIO
    // ------------------------------------------------------------------------
    _buildBlueprintGridDom() {
      const gridEl = g("blueprint-grid-16x16");
      if (!gridEl) return;
      clearEl(gridEl);
      const self = this;
      for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
          const cx = x;
          const cy = y;
          const cellBtn = el("button", {
            type: "button",
            cls: "bp-cell",
            attrs: {
              "data-x": String(cx),
              "data-y": String(cy),
              role: "gridcell",
              "aria-label": "Tile " + cx + "," + cy
            }
          });
          cellBtn.addEventListener("pointerdown", function (ev) {
            if (ev.button === 2) return;
            self.isPointerPainting = true;
            self.interactBlueprintCell(cx, cy, false);
          });
          cellBtn.addEventListener("pointerenter", function () {
            self._updateBlueprintHoverHud(cx, cy);
            if (self.isPointerPainting) {
              self.interactBlueprintCell(cx, cy, true);
            }
          });
          cellBtn.addEventListener("keydown", function (ev) {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              self.interactBlueprintCell(cx, cy, false);
            }
          });
          cellBtn.addEventListener("contextmenu", function (ev) {
            ev.preventDefault();
            self._pushBlueprintUndo();
            delete self.state.blueprint.grid[cx + "," + cy];
            self._saveState();
            self.renderBlueprintStudio();
            self.renderHeroHud();
          });
          gridEl.appendChild(cellBtn);
        }
      }
    }

    _pushBlueprintUndo() {
      const snap = JSON.stringify(this.state.blueprint.grid);
      this.undoStack.push(snap);
      if (this.undoStack.length > 30) this.undoStack.shift();
    }

    undoBlueprint() {
      if (!this.undoStack.length) return;
      try {
        this.state.blueprint.grid = JSON.parse(this.undoStack.pop());
        this._saveState();
        this.renderBlueprintStudio();
        this.renderHeroHud();
      } catch (_err) {
        // Ignore malformed undo snapshot
      }
    }

    interactBlueprintCell(x, y, isDrag) {
      const key = x + "," + y;
      const grid = this.state.blueprint.grid;
      const tool = this.state.blueprint.tool;
      const current = grid[key];

      if (!isDrag) this._pushBlueprintUndo();

      if (tool === "erase") {
        if (!current) return;
        delete grid[key];
      } else if (tool === "rotate") {
        if (!current || isDrag) return;
        current.rot = (current.rot + 90) % 360;
      } else {
        const chosenId = this.state.blueprint.selectedItem;
        if (current && current.itemId === chosenId && !isDrag) {
          current.rot = (current.rot + 90) % 360;
        } else {
          grid[key] = { itemId: chosenId, rot: 0 };
        }
      }

      this._advanceQuest("q_blueprint", 1);
      this._saveState();
      this.renderBlueprintStudio();
      this.renderHeroHud();
      this.renderHallOfFame();
      this.renderRewardsModule();
      this._updateBlueprintHoverHud(x, y);
    }

    _updateBlueprintHoverHud(x, y) {
      const hud = g("bp-hover-coord");
      if (!hud) return;
      const tile = this.state.blueprint.grid[x + "," + y];
      if (tile && FURNITURE_MAP[tile.itemId]) {
        const spec = FURNITURE_MAP[tile.itemId];
        const nm = this.lang === "zh" ? spec.nameZh : spec.nameEn;
        hud.textContent = "TILE: (" + x + ", " + y + ") · " + nm + " (" + tile.rot + "°)";
      } else {
        hud.textContent = "TILE: (" + x + ", " + y + ") · " + this.t("bpTileEmpty");
      }
    }

    computeBlueprintScore() {
      const grid = this.state.blueprint.grid;
      const keys = Object.keys(grid);
      let comfort = 0;
      let prestige = 0;
      let value = 0;
      const cats = {};

      for (let i = 0; i < keys.length; i++) {
        const tile = grid[keys[i]];
        const spec = tile ? FURNITURE_MAP[tile.itemId] : null;
        if (!spec) continue;
        comfort += spec.comfort;
        prestige += spec.prestige;
        value += spec.cost;
        cats[spec.cat] = true;
      }

      const distinctCats = Object.keys(cats).length;
      const synergyPct = distinctCats >= 4 ? 25 : (distinctCats === 3 ? 15 : (distinctCats === 2 ? 8 : 0));
      const finalComfort = Math.round(comfort * (1 + synergyPct / 100));
      const finalPrestige = Math.round(prestige * (1 + synergyPct / 100));
      const combined = finalComfort + finalPrestige;

      let grade = "GRADE D";
      if (combined >= 1200) grade = "APEX";
      else if (combined >= 800) grade = "GRADE S";
      else if (combined >= 520) grade = "GRADE A";
      else if (combined >= 300) grade = "GRADE B";
      else if (combined >= 120) grade = "GRADE C";

      return {
        tiles: keys.length,
        comfort: finalComfort,
        prestige: finalPrestige,
        synergyPct: synergyPct,
        value: value,
        grade: grade
      };
    }

    loadBlueprintPreset(presetKey) {
      const preset = BLUEPRINT_PRESETS[presetKey];
      if (!preset) return;
      this._pushBlueprintUndo();
      const nextGrid = {};
      for (let i = 0; i < preset.tiles.length; i++) {
        const t = preset.tiles[i];
        nextGrid[t.x + "," + t.y] = { itemId: t.itemId, rot: t.rot };
      }
      this.state.blueprint.grid = nextGrid;
      this.state.blueprint.city = preset.city;
      this.state.blueprint.name = this.lang === "zh" ? preset.nameZh : preset.nameEn;
      this._saveState();
      this.renderBlueprintStudio();
      this.renderHeroHud();
      this.renderHallOfFame();
    }

    exportBlueprintJson(silent) {
      const tiles = [];
      const keys = Object.keys(this.state.blueprint.grid).sort();
      for (let i = 0; i < keys.length; i++) {
        const parts = keys[i].split(",");
        const tile = this.state.blueprint.grid[keys[i]];
        tiles.push({
          x: parseInt(parts[0], 10),
          y: parseInt(parts[1], 10),
          itemId: tile.itemId,
          rot: tile.rot
        });
      }
      const payload = {
        schema: "neon_v5_blueprint",
        version: 1,
        gridSize: GRID_SIZE,
        name: this.state.blueprint.name,
        city: this.state.blueprint.city,
        scores: this.computeBlueprintScore(),
        tiles: tiles
      };
      const jsonStr = JSON.stringify(payload, null, 2);
      const area = g("bp-json-textarea");
      if (area) area.value = jsonStr;
      const status = g("bp-json-status");
      if (status) status.textContent = this.t("bpJsonExported") + " (" + tiles.length + " tiles)";
      if (!silent) {
        if (window.navigator && window.navigator.clipboard && window.navigator.clipboard.writeText) {
          window.navigator.clipboard.writeText(jsonStr).catch(function () {});
        }
        this.showToast(this.t("bpJsonExported"), "cyan");
      }
      return jsonStr;
    }

    importBlueprintJson() {
      const area = g("bp-json-textarea");
      const status = g("bp-json-status");
      if (!area) return false;
      try {
        const parsed = JSON.parse(area.value);
        if (!parsed || parsed.schema !== "neon_v5_blueprint" || parsed.gridSize !== GRID_SIZE || !Array.isArray(parsed.tiles)) {
          throw new Error("Invalid schema");
        }
        if (parsed.tiles.length > GRID_TOTAL_CELLS) throw new Error("Too many tiles");
        const nextGrid = {};
        for (let i = 0; i < parsed.tiles.length; i++) {
          const t = parsed.tiles[i];
          if (!t || typeof t.x !== "number" || typeof t.y !== "number") throw new Error("Invalid coords");
          const ix = Math.floor(t.x);
          const iy = Math.floor(t.y);
          if (ix < 0 || ix >= GRID_SIZE || iy < 0 || iy >= GRID_SIZE) throw new Error("Out of bounds");
          if (!FURNITURE_MAP[t.itemId]) throw new Error("Unknown item");
          const rot = [0, 90, 180, 270].indexOf(t.rot) >= 0 ? t.rot : 0;
          nextGrid[ix + "," + iy] = { itemId: t.itemId, rot: rot };
        }
        this._pushBlueprintUndo();
        this.state.blueprint.grid = nextGrid;
        if (typeof parsed.name === "string" && parsed.name.trim()) {
          this.state.blueprint.name = parsed.name.trim().slice(0, 48);
        }
        if (typeof parsed.city === "string" && CITY_MAP[parsed.city]) {
          this.state.blueprint.city = parsed.city;
        }
        this._saveState();
        this.renderBlueprintStudio();
        this.renderHeroHud();
        this.renderHallOfFame();
        if (status) status.textContent = this.t("bpJsonImported") + " (" + parsed.tiles.length + " tiles)";
        this.showToast(this.t("bpJsonImported"), "gold");
        return true;
      } catch (_err) {
        if (status) status.textContent = this.t("bpJsonInvalid");
        this.showToast(this.t("bpJsonInvalid"), "magenta");
        return false;
      }
    }

    saveBlueprintToHub() {
      const jsonStr = this.exportBlueprintJson(true);
      if (this.mode === "live") {
        try {
          this._apiFetch(HUB_API.BLUEPRINT_SAVE, "POST", JSON.parse(jsonStr)).catch(function () {});
        } catch (_err) {
          // Ignore
        }
      }
      this._saveState();
      this.showToast(this.t("toastBlueprintSaved"), "cyan");
    }

    _updateBlueprintToolButtons() {
      const tool = this.state.blueprint.tool;
      const map = { place: "btn-bp-tool-place", rotate: "btn-bp-tool-rotate", erase: "btn-bp-tool-erase" };
      const keys = Object.keys(map);
      for (let i = 0; i < keys.length; i++) {
        const b = g(map[keys[i]]);
        if (b) b.classList.toggle("btn-active", tool === keys[i]);
      }
    }

    renderBlueprintPalette() {
      const self = this;
      const palEl = g("bp-palette-list");
      if (!palEl) return;
      clearEl(palEl);
      const filter = this.state.blueprint.catFilter || "all";

      for (let i = 0; i < FURNITURE_CATALOG.length; i++) {
        const item = FURNITURE_CATALOG[i];
        if (filter !== "all" && item.cat !== filter) continue;
        const isSel = this.state.blueprint.selectedItem === item.id;
        const btn = el("button", {
          type: "button",
          cls: "palette-btn" + (isSel ? " selected" : ""),
          attrs: { role: "option", "aria-selected": String(isSel) },
          onClick: function () {
            self.state.blueprint.selectedItem = item.id;
            self.state.blueprint.tool = "place";
            self._updateBlueprintToolButtons();
            self.renderBlueprintPalette();
            self._renderBlueprintSelectedHint();
          }
        }, [
          el("span", { cls: "palette-swatch", text: item.code, style: { backgroundColor: item.color } }),
          el("div", { style: { minWidth: "0" } }, [
            el("div", { style: { fontSize: "0.8rem", fontWeight: "800" }, text: this.lang === "zh" ? item.nameZh : item.nameEn }),
            el("div", {
              cls: "mono",
              style: { fontSize: "0.69rem", color: "#a8b9d8" },
              text: "+" + item.comfort + "C / +" + item.prestige + "P · $" + fmtInt(item.cost)
            })
          ])
        ]);
        palEl.appendChild(btn);
      }
      this._renderBlueprintSelectedHint();
    }

    _renderBlueprintSelectedHint() {
      const hint = g("bp-selected-hint");
      const spec = FURNITURE_MAP[this.state.blueprint.selectedItem];
      if (hint && spec) {
        hint.textContent = this.t("bpSelectedPrefix") + ": " + (this.lang === "zh" ? spec.nameZh : spec.nameEn);
      }
    }

    renderBlueprintStudio() {
      const score = this.computeBlueprintScore();
      const comfortEl = g("bp-comfort-score");
      if (comfortEl) comfortEl.textContent = fmtInt(score.comfort);
      const comfortBar = g("bp-comfort-bar");
      if (comfortBar) comfortBar.style.width = Math.min(100, Math.round((score.comfort / 600) * 100)) + "%";

      const prestigeEl = g("bp-prestige-score");
      if (prestigeEl) prestigeEl.textContent = fmtInt(score.prestige);
      const prestigeBar = g("bp-prestige-bar");
      if (prestigeBar) prestigeBar.style.width = Math.min(100, Math.round((score.prestige / 800) * 100)) + "%";

      const synEl = g("bp-synergy-val");
      if (synEl) synEl.textContent = "+" + score.synergyPct + "%";
      const cntEl = g("bp-tile-count");
      if (cntEl) cntEl.textContent = score.tiles + " / " + GRID_TOTAL_CELLS;
      const gradeEl = g("bp-grade-badge");
      if (gradeEl) gradeEl.textContent = score.grade;
      const valEl = g("bp-value-val");
      if (valEl) valEl.textContent = "$" + fmtInt(score.value);

      const bpName = g("bp-name-input");
      if (bpName && bpName.value !== this.state.blueprint.name) bpName.value = this.state.blueprint.name;
      const bpCity = g("bp-city-select");
      if (bpCity) bpCity.value = this.state.blueprint.city;

      this._updateBlueprintToolButtons();

      const gridEl = g("blueprint-grid-16x16");
      const rotArrows = { 0: "▲", 90: "▶", 180: "▼", 270: "◀" };
      if (gridEl) {
        const cells = gridEl.children;
        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          const key = cell.getAttribute("data-x") + "," + cell.getAttribute("data-y");
          const tile = this.state.blueprint.grid[key];
          clearEl(cell);
          if (tile && FURNITURE_MAP[tile.itemId]) {
            const spec = FURNITURE_MAP[tile.itemId];
            cell.classList.add("is-occupied");
            cell.style.backgroundColor = spec.color;
            cell.appendChild(el("span", { text: spec.code }));
            cell.appendChild(el("span", { cls: "bp-rot-arrow", text: rotArrows[tile.rot] || "▲" }));
          } else {
            cell.classList.remove("is-occupied");
            cell.style.backgroundColor = "";
          }
        }
      }
      this.renderBlueprintPalette();
    }

    // ------------------------------------------------------------------------
    // MODULE 3: AGE 1-500 DYNASTY HALL OF FAME & MONUMENT GALLERY
    // ------------------------------------------------------------------------
    renderHallOfFame() {
      const self = this;
      const cat = this.state.hof.category || "net_worth";
      const catTitleMap = {
        net_worth: this.t("hofCatWealth"),
        age_dynasty: this.t("hofCatAge"),
        heist_master: this.t("hofCatHeist"),
        gp_racing: this.t("hofCatRace"),
        blueprint_arch: this.t("hofCatArch"),
        ai_apex: this.t("hofCatApex")
      };

      const lblEl = g("hof-active-cat-label");
      if (lblEl) lblEl.textContent = (catTitleMap[cat] || cat).toUpperCase();

      // Inject current citizen dynamically so progress reflects live on leaderboard
      const pf = this.computePortfolioStats();
      const bp = this.computeBlueprintScore();
      const c = this.state.citizen;
      const selfEntries = {
        net_worth: { handle: c.handle, city: c.city, gen: c.generation, age: c.age, val: Math.round(pf.netWorth), labelEn: fmtMoney(pf.netWorth), labelZh: fmtMoney(pf.netWorth), isSelf: true },
        age_dynasty: { handle: c.handle, city: c.city, gen: c.generation, age: c.age, val: c.generation * 500 + c.age, labelEn: "Age " + c.age + " · GEN " + c.generation, labelZh: c.age + " 歲 · 第 " + c.generation + " 代", isSelf: true },
        heist_master: { handle: c.handle, city: c.city, gen: c.generation, age: c.age, val: c.heistsCompleted, labelEn: c.heistsCompleted + " Heists Cleared", labelZh: "完成 " + c.heistsCompleted + " 場劫案", isSelf: true },
        gp_racing: { handle: c.handle, city: c.city, gen: c.generation, age: c.age, val: c.gpWins, labelEn: c.gpWins + " GP Wins", labelZh: c.gpWins + " 座 GP 冠軍", isSelf: true },
        blueprint_arch: { handle: c.handle, city: this.state.blueprint.city, gen: c.generation, age: c.age, val: bp.prestige, labelEn: fmtInt(bp.prestige) + " Prestige · " + bp.grade, labelZh: fmtInt(bp.prestige) + " 尊榮 · " + bp.grade, isSelf: true },
        ai_apex: { handle: c.handle, city: c.city, gen: c.generation, age: c.age, val: 42500 + c.reputation * 10, labelEn: fmtInt(42500 + c.reputation * 10) + " APEX", labelZh: fmtInt(42500 + c.reputation * 10) + " APEX", isSelf: true }
      };

      const combined = (HALL_OF_FAME_BASE[cat] || []).slice();
      if (selfEntries[cat]) combined.push(selfEntries[cat]);
      combined.sort(function (a, b) { return b.val - a.val; });

      const cityFilter = this.state.hof.cityFilter || "all";
      const searchQ = this.state.hof.search || "";
      const listEl = g("hof-leaderboard-list");
      if (listEl) {
        clearEl(listEl);
        let shown = 0;
        for (let i = 0; i < combined.length; i++) {
          const row = combined[i];
          if (cityFilter !== "all" && row.city !== cityFilter) continue;
          if (searchQ && row.handle.toLowerCase().indexOf(searchQ) < 0) continue;
          shown++;
          const rankNum = i + 1;
          const rankCls = rankNum === 1 ? "rank-badge rank-1" : (rankNum === 2 ? "rank-badge rank-2" : (rankNum === 3 ? "rank-badge rank-3" : "rank-badge"));

          const rowEl = el("div", { cls: "hof-row" + (row.isSelf ? " is-self" : "") }, [
            el("div", { cls: rankCls, text: "#" + rankNum }),
            el("div", { style: { minWidth: "0" } }, [
              el("div", { style: { display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" } }, [
                el("strong", { text: row.handle }),
                row.isSelf ? el("span", { cls: "pill-tag pill-cyan", text: this.t("hofYouTag") }) : null,
                el("span", { cls: "pill-tag pill-gold", text: "GEN " + row.gen })
              ]),
              el("div", {
                style: { fontSize: "0.75rem", color: "#a8b9d8" },
                text: this.cityLabel(row.city) + " · " + (this.lang === "zh" ? (row.age + " 歲") : ("Age " + row.age))
              })
            ]),
            el("div", {
              cls: "mono accent-cyan",
              style: { fontWeight: "900", fontSize: "0.86rem", textAlign: "right" },
              text: this.lang === "zh" ? row.labelZh : row.labelEn
            })
          ]);
          listEl.appendChild(rowEl);
        }
        if (shown === 0) {
          listEl.appendChild(el("div", { cls: "hof-row", text: this.t("hofNoMatches") }));
        }
      }

      // Age 500 Immortal Monument Gallery
      const monGrid = g("hof-monuments-grid");
      if (monGrid) {
        clearEl(monGrid);
        for (let i = 0; i < IMMORTAL_MONUMENTS.length; i++) {
          const m = IMMORTAL_MONUMENTS[i];
          const tribCount = this.state.hof.monumentTributes[m.id] || m.tributes;
          const obeliskBox = el("div", { cls: "monument-obelisk" });
          obeliskBox.appendChild(buildObeliskSvg(m.accent));

          const card = el("article", { cls: "monument-card" }, [
            el("div", { cls: "monument-head" }, [
              obeliskBox,
              el("div", { style: { minWidth: "0" } }, [
                el("strong", { style: { fontSize: "0.92rem" }, text: m.handle }),
                el("div", { style: { display: "flex", gap: "5px", flexWrap: "wrap", marginTop: "2px" } }, [
                  el("span", { cls: "pill-tag pill-gold", text: "AGE 500" }),
                  el("span", { cls: "pill-tag pill-cyan", text: "GEN " + m.gen + " · " + m.legacyBonus })
                ])
              ])
            ]),
            el("div", { style: { fontSize: "0.8rem", fontWeight: "800", color: "#f5c46b" }, text: this.lang === "zh" ? m.titleZh : m.titleEn }),
            el("div", { style: { fontSize: "0.75rem", color: "#a8b9d8" }, text: this.lang === "zh" ? m.epitaphZh : m.epitaphEn }),
            el("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginTop: "auto" } }, [
              el("span", { cls: "mono", style: { fontSize: "0.74rem", color: "#5eead4" }, text: this.t("hofTributesLbl") + ": " + fmtInt(tribCount) }),
              el("button", {
                type: "button",
                cls: "btn btn-gold",
                text: this.t("hofSaluteBtn"),
                onClick: function () {
                  self.payMonumentTribute(m.id);
                }
              })
            ])
          ]);
          monGrid.appendChild(card);
        }
      }
    }

    payMonumentTribute(monumentId) {
      const cur = this.state.hof.monumentTributes[monumentId] || 1000;
      this.state.hof.monumentTributes[monumentId] = cur + 1;
      this.state.citizen.reputation += 5;
      this._advanceQuest("q_tribute", 1);
      this._grantPassXp(60);
      this._saveState();
      this.renderHallOfFame();
      this.renderHeroHud();
      this.renderRewardsModule();
      this.showToast(this.t("toastTributePaid"), "gold");
    }

    // ------------------------------------------------------------------------
    // MODULE 4: 6 CO-OP HEISTS, 6 GP RACING LEAGUES & 12 CIVILIAN CAREERS
    // ------------------------------------------------------------------------
    launchMission(kind, spec) {
      const title = this.lang === "zh" ? spec.nameZh : spec.nameEn;
      this.state.missions.active = {
        kind: kind,
        id: spec.id,
        nameEn: spec.nameEn,
        nameZh: spec.nameZh,
        city: spec.city,
        payout: spec.payout,
        xp: spec.xp,
        approach: kind === "heists" ? this.state.missions.approach : null
      };
      if (this.mode === "live") {
        this._apiFetch(HUB_API.MISSIONS_LAUNCH, "POST", { kind: kind, id: spec.id, approach: this.state.missions.approach }).catch(function () {});
      }
      this._saveState();
      this.renderMissionsModule();
      this.showToast(this.t("toastMissionStarted") + " " + title, "cyan");
    }

    completeActiveMission() {
      const active = this.state.missions.active;
      if (!active) return;
      this.state.citizen.cash = Number((this.state.citizen.cash + active.payout).toFixed(2));
      this.state.citizen.reputation += Math.round(active.xp / 4);
      this.state.citizen.completedMissions += 1;
      this.state.citizen.earnedFromMissions += active.payout;

      if (active.kind === "heists") {
        this.state.citizen.heistsCompleted += 1;
        this._advanceQuest("q_heist", 1);
      } else if (active.kind === "racing") {
        this.state.citizen.gpWins += 1;
        this._advanceQuest("q_heist", 1);
      } else {
        this._advanceQuest("q_career", 1);
      }

      this._grantPassXp(active.xp);
      this.state.missions.active = null;
      this._saveState();
      this.renderMissionsModule();
      this.renderHeroHud();
      this.renderHallOfFame();
      this.renderRewardsModule();
      this.showToast(this.t("toastMissionCompleted") + " " + fmtMoney(active.payout) + " & +" + active.xp + " XP", "gold");
    }

    renderMissionsModule() {
      const self = this;
      const tab = this.state.missions.tab || "heists";
      const statsEl = g("missions-stats-summary");
      if (statsEl) {
        statsEl.textContent = (this.lang === "zh" ? "已完成: " : "Completed: ")
          + this.state.citizen.completedMissions
          + " · " + (this.lang === "zh" ? "累計收入: " : "Earned: ")
          + fmtMoney(this.state.citizen.earnedFromMissions);
      }

      const approachWrap = g("heist-approach-wrap");
      if (approachWrap) approachWrap.hidden = tab !== "heists";

      // Active Contract Banner
      const active = this.state.missions.active;
      const actTitle = g("active-mission-title");
      const actMeta = g("active-mission-meta");
      const btnDone = g("btn-complete-active-mission");
      if (active) {
        if (actTitle) {
          actTitle.textContent = (this.lang === "zh" ? "進行中合約：" : "ACTIVE CONTRACT: ") + (this.lang === "zh" ? active.nameZh : active.nameEn);
        }
        if (actMeta) {
          actMeta.textContent = this.cityLabel(active.city) + " · " + this.t("payoutLbl") + " " + fmtMoney(active.payout) + " · +" + active.xp + " Pass XP";
        }
        if (btnDone) btnDone.disabled = false;
      } else {
        if (actTitle) actTitle.textContent = this.t("misNoneActive");
        if (actMeta) actMeta.textContent = this.t("misSelectHint");
        if (btnDone) btnDone.disabled = true;
      }

      const grid = g("missions-grid");
      if (!grid) return;
      clearEl(grid);

      if (tab === "heists") {
        for (let i = 0; i < HEISTS_CATALOG.length; i++) {
          const h = HEISTS_CATALOG[i];
          grid.appendChild(el("article", { cls: "mission-card" }, [
            el("div", {}, [
              el("div", { cls: "mission-meta-row" }, [
                el("span", { cls: "pill-tag pill-magenta", text: "TIER " + h.tier }),
                el("span", { cls: "pill-tag pill-cyan", text: this.cityLabel(h.city) }),
                el("span", { cls: "pill-tag", text: h.crew })
              ]),
              el("h3", { cls: "mission-card-title", style: { marginTop: "8px" }, text: this.lang === "zh" ? h.nameZh : h.nameEn }),
              el("p", { style: { margin: "6px 0 0", fontSize: "0.8rem", color: "#a8b9d8" }, text: this.lang === "zh" ? h.descZh : h.descEn })
            ]),
            el("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" } }, [
              el("span", { cls: "mono accent-gold", style: { fontWeight: "900" }, text: "$" + fmtInt(h.payout) + " · +" + h.xp + " XP" }),
              el("button", {
                type: "button",
                cls: "btn btn-magenta",
                text: this.t("launchHeistBtn"),
                onClick: function () { self.launchMission("heists", h); }
              })
            ])
          ]));
        }
      } else if (tab === "racing") {
        for (let i = 0; i < RACING_CATALOG.length; i++) {
          const r = RACING_CATALOG[i];
          grid.appendChild(el("article", { cls: "mission-card" }, [
            el("div", {}, [
              el("div", { cls: "mission-meta-row" }, [
                el("span", { cls: "pill-tag pill-cyan", text: this.cityLabel(r.city) }),
                el("span", { cls: "pill-tag pill-gold", text: r.lengthKm + " km × " + r.laps + " Laps" }),
                el("span", { cls: "pill-tag", text: "Par " + r.par })
              ]),
              el("h3", { cls: "mission-card-title", style: { marginTop: "8px" }, text: this.lang === "zh" ? r.nameZh : r.nameEn }),
              el("p", { style: { margin: "6px 0 0", fontSize: "0.8rem", color: "#a8b9d8" }, text: this.lang === "zh" ? r.surfaceZh : r.surfaceEn })
            ]),
            el("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" } }, [
              el("span", { cls: "mono accent-gold", style: { fontWeight: "900" }, text: "$" + fmtInt(r.payout) + " · +" + r.xp + " XP" }),
              el("button", {
                type: "button",
                cls: "btn btn-primary",
                text: this.t("enterRaceBtn"),
                onClick: function () { self.launchMission("racing", r); }
              })
            ])
          ]));
        }
      } else {
        for (let i = 0; i < CAREERS_CATALOG.length; i++) {
          const j = CAREERS_CATALOG[i];
          grid.appendChild(el("article", { cls: "mission-card" }, [
            el("div", {}, [
              el("div", { cls: "mission-meta-row" }, [
                el("span", { cls: "pill-tag pill-green", text: this.t("nonDrivingBadge") }),
                el("span", { cls: "pill-tag pill-cyan", text: this.cityLabel(j.city) })
              ]),
              el("h3", { cls: "mission-card-title", style: { marginTop: "8px" }, text: this.lang === "zh" ? j.nameZh : j.nameEn }),
              el("p", { style: { margin: "6px 0 0", fontSize: "0.8rem", color: "#a8b9d8" }, text: this.lang === "zh" ? j.roleZh : j.roleEn })
            ]),
            el("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" } }, [
              el("span", { cls: "mono accent-gold", style: { fontWeight: "900" }, text: "$" + fmtInt(j.payout) + " · +" + j.xp + " XP" }),
              el("button", {
                type: "button",
                cls: "btn btn-gold",
                text: this.t("acceptCareerBtn"),
                onClick: function () { self.launchMission("careers", j); }
              })
            ])
          ]));
        }
      }
    }

    // ------------------------------------------------------------------------
    // MODULE 5: DAILY QUESTS, 50-TIER ZERO-P2W PASS & MAILBOX / FRIENDS DRAWER
    // ------------------------------------------------------------------------
    _advanceQuest(questId, delta) {
      for (let i = 0; i < this.state.quests.length; i++) {
        const q = this.state.quests[i];
        if (q.id === questId && !q.claimed) {
          q.progress = Math.min(q.target, q.progress + delta);
        }
      }
    }

    _grantPassXp(amount) {
      this.state.citizen.passXp = Math.min(PASS_MAX_TIER * XP_PER_PASS_TIER, (this.state.citizen.passXp || 0) + amount);
    }

    claimDailyQuest(questId) {
      for (let i = 0; i < this.state.quests.length; i++) {
        const q = this.state.quests[i];
        if (q.id === questId && !q.claimed && q.progress >= q.target) {
          q.claimed = true;
          this.state.citizen.cash = Number((this.state.citizen.cash + q.rewardCash).toFixed(2));
          this._grantPassXp(q.rewardXp);
          if (this.mode === "live") {
            this._apiFetch(HUB_API.QUESTS_CLAIM, "POST", { questId: questId }).catch(function () {});
          }
          this._saveState();
          this.renderRewardsModule();
          this.renderHeroHud();
          this.showToast(this.t("toastQuestClaimed") + " +" + fmtMoney(q.rewardCash) + " / +" + q.rewardXp + " XP", "gold");
          return;
        }
      }
    }

    claimPassTier(tierNum) {
      const currentTier = this.computePassTier();
      if (tierNum > currentTier) return;
      if (this.state.citizen.claimedPassTiers.indexOf(tierNum) >= 0) return;
      this.state.citizen.claimedPassTiers.push(tierNum);
      this.state.citizen.reputation += 15;
      if (this.mode === "live") {
        this._apiFetch(HUB_API.PASS_CLAIM, "POST", { tier: tierNum }).catch(function () {});
      }
      this._saveState();
      this.renderRewardsModule();
      this.renderHeroHud();
      this.showToast(this.t("toastPassClaimed") + " (Tier " + tierNum + ")", "cyan");
    }

    claimAllUnlockedPassTiers() {
      const currentTier = this.computePassTier();
      let count = 0;
      for (let t = 1; t <= currentTier; t++) {
        if (this.state.citizen.claimedPassTiers.indexOf(t) < 0) {
          this.state.citizen.claimedPassTiers.push(t);
          this.state.citizen.reputation += 15;
          count++;
        }
      }
      if (count > 0) {
        this._saveState();
        this.renderRewardsModule();
        this.renderHeroHud();
        this.showToast(this.t("toastPassClaimed") + " (×" + count + ")", "gold");
      }
    }

    renderRewardsModule() {
      const self = this;
      const qList = g("daily-quests-list");
      let claimedCount = 0;
      if (qList) {
        clearEl(qList);
        for (let i = 0; i < this.state.quests.length; i++) {
          const q = this.state.quests[i];
          if (q.claimed) claimedCount++;
          const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
          const isReady = q.progress >= q.target && !q.claimed;

          const actionBtn = q.claimed
            ? el("button", { type: "button", cls: "btn", disabled: true, text: this.t("questClaimedLbl") })
            : (isReady
              ? el("button", { type: "button", cls: "btn btn-gold", text: this.t("questClaimBtn"), onClick: function () { self.claimDailyQuest(q.id); } })
              : el("button", {
                  type: "button",
                  cls: "btn",
                  text: this.t("questStepBtn"),
                  onClick: function () {
                    self._advanceQuest(q.id, 1);
                    self._saveState();
                    self.renderRewardsModule();
                  }
                }));

          qList.appendChild(el("div", { cls: "quest-card" + (q.claimed ? " is-claimed" : "") }, [
            el("div", { cls: "quest-top" }, [
              el("div", {}, [
                el("strong", { style: { fontSize: "0.88rem" }, text: this.lang === "zh" ? q.titleZh : q.titleEn }),
                el("div", { style: { fontSize: "0.76rem", color: "#a8b9d8" }, text: this.lang === "zh" ? q.descZh : q.descEn })
              ]),
              actionBtn
            ]),
            el("div", { cls: "meter-head" }, [
              el("span", { cls: "mono", text: q.progress + " / " + q.target }),
              el("span", { cls: "mono accent-gold", text: "$" + fmtInt(q.rewardCash) + " · +" + q.rewardXp + " XP" })
            ]),
            el("div", { cls: "meter-track" }, [
              el("div", { cls: "meter-fill fill-cyan", style: { width: pct + "%" } })
            ])
          ]));
        }
      }

      const bonusEl = g("daily-bonus-progress");
      if (bonusEl) {
        bonusEl.textContent = claimedCount + " / " + this.state.quests.length + " " + this.t("questClaimedLbl");
      }

      this.renderPassGrid();
      this.renderMailboxSummary();
    }

    renderPassGrid() {
      const self = this;
      const curTier = this.computePassTier();
      const maxXp = PASS_MAX_TIER * XP_PER_PASS_TIER;
      const xp = Math.min(maxXp, this.state.citizen.passXp || 0);

      const tierBadge = g("pass-current-tier");
      if (tierBadge) tierBadge.textContent = (this.lang === "zh" ? "第 " : "TIER ") + curTier + " / " + PASS_MAX_TIER;
      const xpLabel = g("pass-xp-label");
      if (xpLabel) xpLabel.textContent = fmtInt(xp) + " / " + fmtInt(maxXp) + " XP";
      const xpBar = g("pass-xp-bar");
      if (xpBar) xpBar.style.width = Math.min(100, Math.round((xp / maxXp) * 100)) + "%";

      const grid = g("pass-tiers-grid");
      if (!grid) return;
      clearEl(grid);

      const range = this.state.passRange || "1-10";
      let start = 1;
      let end = 50;
      if (range !== "all") {
        const parts = range.split("-");
        start = parseInt(parts[0], 10) || 1;
        end = parseInt(parts[1], 10) || 10;
      }

      for (let i = 0; i < PASS_TIERS.length; i++) {
        const pt = PASS_TIERS[i];
        if (pt.tier < start || pt.tier > end) continue;
        const unlocked = pt.tier <= curTier;
        const claimed = this.state.citizen.claimedPassTiers.indexOf(pt.tier) >= 0;

        let cls = "pass-tier-card";
        if (pt.isMilestone) cls += " is-milestone";
        if (claimed) cls += " is-claimed";
        else if (unlocked) cls += " is-unlocked";

        const btn = claimed
          ? el("button", { type: "button", cls: "btn", disabled: true, text: this.t("tierClaimedLbl") })
          : (unlocked
            ? el("button", { type: "button", cls: "btn btn-primary", text: this.t("tierClaimBtn"), onClick: function () { self.claimPassTier(pt.tier); } })
            : el("button", { type: "button", cls: "btn", disabled: true, text: this.t("tierLockedLbl") }));

        grid.appendChild(el("div", { cls: cls }, [
          el("div", { cls: "mono", style: { fontSize: "0.74rem", fontWeight: "900", color: pt.accent }, text: "T" + pt.tier }),
          el("div", { style: { fontSize: "0.68rem", color: "#a8b9d8" }, text: this.lang === "zh" ? pt.kindZh : pt.kindEn }),
          el("strong", { style: { fontSize: "0.76rem", lineHeight: "1.25" }, text: this.lang === "zh" ? pt.nameZh : pt.nameEn }),
          btn
        ]));
      }
    }

    // ------------------------------------------------------------------------
    // CITIZEN MAILBOX & FRIENDS DRAWER
    // ------------------------------------------------------------------------
    openDrawer(tab) {
      const drawer = g("mailbox-drawer");
      const backdrop = g("drawer-backdrop");
      const btn = g("btn-open-mailbox");
      if (drawer) drawer.hidden = false;
      if (backdrop) backdrop.hidden = false;
      if (btn) btn.setAttribute("aria-expanded", "true");
      this.switchDrawerTab(tab || "inbox");
    }

    closeDrawer() {
      const drawer = g("mailbox-drawer");
      const backdrop = g("drawer-backdrop");
      const btn = g("btn-open-mailbox");
      if (drawer) drawer.hidden = true;
      if (backdrop) backdrop.hidden = true;
      if (btn) btn.setAttribute("aria-expanded", "false");
    }

    switchDrawerTab(tab) {
      this.drawerTab = tab;
      const tIn = g("tab-drawer-inbox");
      const tFr = g("tab-drawer-friends");
      const vIn = g("drawer-inbox-view");
      const vFr = g("drawer-friends-view");
      if (tIn) {
        tIn.classList.toggle("active", tab === "inbox");
        tIn.setAttribute("aria-selected", String(tab === "inbox"));
      }
      if (tFr) {
        tFr.classList.toggle("active", tab === "friends");
        tFr.setAttribute("aria-selected", String(tab === "friends"));
      }
      if (vIn) vIn.hidden = tab !== "inbox";
      if (vFr) vFr.hidden = tab !== "friends";
      this.renderMailboxDrawer();
    }

    claimMailGift(mailId) {
      for (let i = 0; i < this.state.mailbox.length; i++) {
        const m = this.state.mailbox[i];
        if (m.id === mailId) {
          m.unread = false;
          if (!m.giftClaimed && (m.giftCash > 0 || m.giftXp > 0)) {
            m.giftClaimed = true;
            this.state.citizen.cash = Number((this.state.citizen.cash + (m.giftCash || 0)).toFixed(2));
            this._grantPassXp(m.giftXp || 0);
            this._advanceQuest("q_mail", 1);
            if (this.mode === "live") {
              this._apiFetch(HUB_API.MAILBOX_CLAIM, "POST", { mailId: mailId }).catch(function () {});
            }
            this.showToast(this.t("mailGiftClaimedLbl") + ": " + fmtMoney(m.giftCash || 0) + " / +" + (m.giftXp || 0) + " XP", "gold");
          }
          this._saveState();
          this.renderMailboxDrawer();
          this.renderMailboxSummary();
          this.renderHeroHud();
          this.renderRewardsModule();
          return;
        }
      }
    }

    claimAllMailGifts() {
      let claimed = 0;
      for (let i = 0; i < this.state.mailbox.length; i++) {
        const m = this.state.mailbox[i];
        m.unread = false;
        if (!m.giftClaimed && (m.giftCash > 0 || m.giftXp > 0)) {
          m.giftClaimed = true;
          this.state.citizen.cash = Number((this.state.citizen.cash + (m.giftCash || 0)).toFixed(2));
          this._grantPassXp(m.giftXp || 0);
          claimed++;
        }
      }
      if (claimed > 0) {
        this._advanceQuest("q_mail", 1);
        this.showToast(this.t("mailGiftClaimedLbl") + " (×" + claimed + ")", "gold");
      }
      this._saveState();
      this.renderMailboxDrawer();
      this.renderMailboxSummary();
      this.renderHeroHud();
      this.renderRewardsModule();
    }

    sendCitizenMail() {
      const toEl = g("mail-to-input");
      const subEl = g("mail-subject-input");
      const bodyEl = g("mail-body-input");
      if (!toEl || !subEl || !bodyEl) return;
      const to = toEl.value.trim().slice(0, 32);
      const sub = subEl.value.trim().slice(0, 64);
      const body = bodyEl.value.trim().slice(0, 240);
      if (!to || !sub || !body) return;

      const msg = {
        id: "mail_sent_" + Date.now(),
        from: this.state.citizen.handle + " → " + to,
        subjectEn: sub,
        subjectZh: sub,
        bodyEn: body,
        bodyZh: body,
        time: "Just now",
        unread: false,
        giftCash: 0,
        giftXp: 0,
        giftClaimed: true
      };
      this.state.mailbox.unshift(msg);
      if (this.mode === "live") {
        this._apiFetch(HUB_API.MAILBOX_SEND, "POST", { to: to, subject: sub, body: body }).catch(function () {});
      }
      toEl.value = "";
      subEl.value = "";
      bodyEl.value = "";
      this._advanceQuest("q_mail", 1);
      this._saveState();
      this.renderMailboxDrawer();
      this.renderMailboxSummary();
      this.renderRewardsModule();
      this.showToast(this.t("toastMailSent"), "cyan");
    }

    addFriend() {
      const inp = g("friend-add-input");
      if (!inp) return;
      const handle = inp.value.trim().slice(0, 24);
      if (!handle) return;
      const exists = this.state.friends.some(function (f) { return f.handle.toLowerCase() === handle.toLowerCase(); });
      if (!exists) {
        this.state.friends.unshift({
          handle: handle,
          city: "downtown",
          age: 28,
          eraEn: "Prime Adult",
          eraZh: "黃金壯年",
          statusEn: "Online in Hub",
          statusZh: "市民中心線上",
          online: true
        });
        this._saveState();
        this.showToast(this.t("toastFriendAdded") + " (" + handle + ")", "cyan");
      }
      inp.value = "";
      this.renderMailboxDrawer();
      this.renderMailboxSummary();
    }

    renderMailboxSummary() {
      let unread = 0;
      for (let i = 0; i < this.state.mailbox.length; i++) {
        if (this.state.mailbox[i].unread) unread++;
      }
      let onlineFriends = 0;
      for (let i = 0; i < this.state.friends.length; i++) {
        if (this.state.friends[i].online) onlineFriends++;
      }

      const headerBadge = g("header-mail-badge");
      if (headerBadge) headerBadge.textContent = String(unread);
      const unreadSum = g("drawer-unread-summary");
      if (unreadSum) unreadSum.textContent = unread + " " + this.t("unreadUnit");

      const prevHead = g("mail-preview-headline");
      if (prevHead) prevHead.textContent = this.t("drawerTitle");
      const prevSub = g("mail-preview-sub");
      if (prevSub) {
        prevSub.textContent = unread + " " + this.t("unreadUnit") + " · " + onlineFriends + " " + this.t("onlineFriendsUnit");
      }
    }

    renderMailboxDrawer() {
      const self = this;
      this.renderMailboxSummary();

      const mailList = g("mailbox-list");
      if (mailList) {
        clearEl(mailList);
        for (let i = 0; i < this.state.mailbox.length; i++) {
          const m = this.state.mailbox[i];
          const hasUnclaimedGift = !m.giftClaimed && (m.giftCash > 0 || m.giftXp > 0);
          const actionRow = el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "4px" } });

          if (hasUnclaimedGift) {
            actionRow.appendChild(el("button", {
              type: "button",
              cls: "btn btn-gold",
              text: this.t("mailClaimGiftBtn") + " ($" + fmtInt(m.giftCash) + ")",
              onClick: function () { self.claimMailGift(m.id); }
            }));
          } else if (m.unread) {
            actionRow.appendChild(el("button", {
              type: "button",
              cls: "btn",
              text: this.t("mailMarkReadBtn"),
              onClick: function () {
                m.unread = false;
                self._saveState();
                self.renderMailboxDrawer();
              }
            }));
          } else if (m.giftCash > 0) {
            actionRow.appendChild(el("span", { cls: "pill-tag pill-green", text: this.t("mailGiftClaimedLbl") }));
          }

          mailList.appendChild(el("article", { cls: "mail-item-card" + (m.unread ? " is-unread" : "") }, [
            el("div", { style: { display: "flex", justifyContent: "space-between", gap: "8px", fontSize: "0.74rem", color: "#5eead4" } }, [
              el("strong", { text: m.from }),
              el("span", { cls: "mono", style: { color: "#7688ab" }, text: m.time })
            ]),
            el("strong", { style: { fontSize: "0.86rem" }, text: this.lang === "zh" ? m.subjectZh : m.subjectEn }),
            el("p", { style: { margin: "0", fontSize: "0.78rem", color: "#a8b9d8" }, text: this.lang === "zh" ? m.bodyZh : m.bodyEn }),
            actionRow
          ]));
        }
      }

      const frList = g("friends-list");
      if (frList) {
        clearEl(frList);
        for (let i = 0; i < this.state.friends.length; i++) {
          const f = this.state.friends[i];
          frList.appendChild(el("div", { cls: "friend-card" }, [
            el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" } }, [
              el("strong", { text: f.handle }),
              el("span", {
                cls: "pill-tag " + (f.online ? "pill-green" : ""),
                text: this.lang === "zh" ? f.statusZh : f.statusEn
              })
            ]),
            el("div", {
              style: { fontSize: "0.76rem", color: "#a8b9d8" },
              text: this.cityLabel(f.city) + " · " + (this.lang === "zh" ? (f.age + " 歲 · " + f.eraZh) : ("Age " + f.age + " · " + f.eraEn))
            }),
            el("div", { style: { display: "flex", gap: "6px", flexWrap: "wrap" } }, [
              el("button", {
                type: "button",
                cls: "btn btn-gold",
                text: this.t("friendGiftBtn"),
                onClick: function () {
                  if (self.state.citizen.cash < 100) {
                    self.showToast(self.t("toastInsufficientCash"), "magenta");
                    return;
                  }
                  self.state.citizen.cash = Number((self.state.citizen.cash - 100).toFixed(2));
                  self.state.citizen.reputation += 10;
                  self._saveState();
                  self.renderHeroHud();
                  self.showToast(self.t("toastGiftSent") + " " + f.handle, "gold");
                }
              }),
              el("button", {
                type: "button",
                cls: "btn",
                text: this.t("friendInviteBtn"),
                onClick: function () {
                  self.showToast(self.t("toastInviteSent") + " " + f.handle, "cyan");
                }
              })
            ])
          ]));
        }
      }
    }

    // ------------------------------------------------------------------------
    // TOASTS & FULL RENDER
    // ------------------------------------------------------------------------
    showToast(message, variant) {
      const stack = g("hub-toast-stack");
      if (!stack) return;
      const cls = "toast-item" + (variant === "gold" ? " is-gold" : (variant === "magenta" ? " is-magenta" : ""));
      const item = el("div", { cls: cls, text: message });
      stack.appendChild(item);
      window.setTimeout(function () {
        if (item.parentNode === stack) stack.removeChild(item);
      }, 3600);
    }

    renderAll() {
      this.renderHeroHud();
      this.renderExchangeModule();
      this.renderBlueprintStudio();
      this.renderHallOfFame();
      this.renderMissionsModule();
      this.renderRewardsModule();
      this.renderMailboxDrawer();
    }
  }

  // Expose clean namespace for inspection/testing without globals pollution
  window.NeonCitizenHubV5 = NeonCitizenHubV5;
  window.NEON_HUB_CATALOGS = {
    GRID_SIZE: GRID_SIZE,
    PASS_MAX_TIER: PASS_MAX_TIER,
    CITIES: CITIES,
    STOCK_SPECS: STOCK_SPECS,
    FURNITURE_CATALOG: FURNITURE_CATALOG,
    HEISTS_CATALOG: HEISTS_CATALOG,
    RACING_CATALOG: RACING_CATALOG,
    CAREERS_CATALOG: CAREERS_CATALOG,
    PASS_TIERS: PASS_TIERS,
    IMMORTAL_MONUMENTS: IMMORTAL_MONUMENTS,
    I18N: I18N,
    HUB_API: HUB_API
  };

  document.addEventListener("DOMContentLoaded", function () {
    const hub = new NeonCitizenHubV5();
    window.neonHubInstance = hub;
    hub.init();
  });
})();
