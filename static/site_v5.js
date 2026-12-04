/* ============================================================================
   GTA NEON CITY — Official Website, Embedded Game Launcher & Dual AI Store
   Pure Vanilla JS · Zero External CDNs · XSS-Safe DOM · Bilingual EN / 繁體中文
   ============================================================================ */
(function () {
  'use strict';

  var CFG = window.NEON_PAYMENT_CONFIG || {
    currency: 'USD',
    stripeBackendBaseUrl: '',
    gumroadUrls: {},
    stripePaymentLinks: {}
  };

  var AI_TIERS = [
    {
      sku: 'ai_model1_normal',
      tier: 'MODEL 1',
      badgeEn: 'ENTRY AI',
      badgeZh: '入門神經 AI',
      priceUsd: 2.00,
      priceText: '$2.00',
      accent: 'cyan',
      speedTag: '30M Steps · ~372s 8/8',
      nameEn: 'Model 1 — Normal AI',
      nameZh: 'Model 1 — Normal 普通神經 AI',
      descEn: 'Clean neural street driver trained on 30M steps. Smooth lane control, clean checkpoint clears, and faster than built-in AutoPilot.',
      descZh: '經 3,000 萬步訓練的神經網路街頭駕駛，過彎穩健流暢，穩定勝過內建自動駕駛。',
      perksEn: [
        'Full 8/8 mission autonomous driving',
        '30M-step neural policy weights',
        'Beats built-in CarPilot cleanly',
        'Instant digital unlock key'
      ],
      perksZh: [
        '完整 8/8 任務全自動通關',
        '3,000 萬步神經策略權重',
        '實測穩定超越內建自動駕駛',
        '數位授權即時開通'
      ]
    },
    {
      sku: 'ai_model2_crazy',
      tier: 'MODEL 2',
      badgeEn: 'PRO DRIFT',
      badgeZh: '高速甩尾',
      priceUsd: 4.00,
      priceText: '$4.00',
      accent: 'magenta',
      speedTag: '40M Steps · ~319s · 0 Recovers',
      nameEn: 'Model 2 — Crazy AI',
      nameZh: 'Model 2 — Crazy 瘋狂競速 AI',
      descEn: 'Aggressive 40M-step drift-chaining neural driver. Cuts over 53 seconds off Model 1 with zero hard recoveries across all 8 missions.',
      descZh: '4,000 萬步高侵略性甩尾連擊 AI，全 8 關零卡牆救援，實測比 Model 1 快上 53 秒以上。',
      perksEn: [
        '40M-step high-speed drift policy',
        'Zero hard-recoveries on 8/8 runs',
        '-53s faster than Model 1 Normal',
        'Aggressive boost & apex cornering'
      ],
      perksZh: [
        '4,000 萬步高速甩尾策略',
        '8/8 全程零卡死救援紀錄',
        '比 Model 1 普通版快 53 秒以上',
        '極限氮氣與貼彎切線控制'
      ]
    },
    {
      sku: 'ai_model3_god',
      tier: 'MODEL 3',
      badgeEn: 'HYPER-SPEED',
      badgeZh: '超音速戰神',
      priceUsd: 8.00,
      priceText: '$8.00',
      accent: 'violet',
      speedTag: '160+ m/s · Diagonal Blink',
      nameEn: 'Model 3 — GOD AI',
      nameZh: 'Model 3 — GOD 戰神極速 AI',
      descEn: 'Hyper-velocity 160+ m/s neural engine with diagonal route compression, precision lag-blink skips, and nonstop hyper-carryover.',
      descZh: '160+ m/s 超音速神經戰神引擎，支援對角線壓縮路徑、精準閃現跳點與無間斷超速延續。',
      perksEn: [
        '160+ m/s hyper-speed carryover',
        'Precision waypoint lag-blink engine',
        'Dynamic long-horizon replanning',
        'Dominates Model 2 Crazy tier'
      ],
      perksZh: [
        '160+ m/s 超高速動能延續',
        '精準目標閃現跳點加速',
        '動態長距路線規劃引擎',
        '全面輾壓 Model 2 瘋狂版'
      ]
    },
    {
      sku: 'ai_model4_apex',
      tier: 'MODEL 4',
      badgeEn: 'FLAGSHIP · APEX',
      badgeZh: '終極旗艦 · APEX',
      priceUsd: 14.99,
      priceText: '$14.99',
      accent: 'gold',
      featured: true,
      speedTag: 'Sub-30s Target · 0 Fails · Quantum',
      nameEn: 'Model 4 — APEX Mode',
      nameZh: 'Model 4 — APEX 終極巔峰模式',
      descEn: 'The ultimate flagship AI tier. Quantum time-freeze, 0-frame animation cancel, star-desync evasion, Held-Karp optimal routing, and 0-fail mastery.',
      descZh: '最高階終極旗艦 AI：量子凍結加速、零幀動作取消、警星脫鉤規避、最優全域路徑與零失誤速通。',
      perksEn: [
        'Ultimate sub-30s APEX speed engine',
        'Quantum freeze + 0-frame cancel tech',
        'Zero-fail optimal Held-Karp TSP routing',
        'Includes exclusive APEX HUD & badge'
      ],
      perksZh: [
        '極限 30 秒內通關目標引擎',
        '量子時間凍結＋零幀動作取消',
        '零失誤全域最優路線演算法',
        '專屬 APEX 標誌與最高權限'
      ]
    }
  ];

  var I18N = {
    en: {
      brand_sub: '6-CITY OPEN WORLD',
      nav_play: '▶ Play Free',
      nav_world: 'Living World',
      nav_hub: 'Citizen Hub',
      nav_mmo: 'MMO',
      nav_wiki: 'Wiki',
      nav_store: 'AI Store',
      nav_legal: 'No-Refund & Legal',
      hero_chip_free: 'FULL GAME ENTRY: 100% FREE ($0)',
      hero_chip_pwa: 'iPHONE · iPAD · PC · ZERO INSTALL',
      hero_title: 'GTA NEON CITY',
      hero_sub: '6 Interconnected Cities · Persistent 12× Living World · Play Directly In Browser',
      hero_desc: 'Enter the entire 6-city cyberpunk world completely FREE. Drive, drift, trade stocks, build 16×16 blueprints, run co-op heists, and live from Age 1 to Age 500 — then upgrade anytime with optional Neural AI Auto-Pilot models.',
      btn_play_embed: '▶ Load Game Right Here (FREE)',
      btn_play_full: '⤢ Open Fullscreen Game',
      btn_jump_store: '⚡ AI Models ($2 – $14.99)',
      embed_ready_title: '6-CITY ENGINE READY — CLICK TO LAUNCH INSIDE THIS PAGE',
      embed_ready_sub: 'Zero download · Keyboard + iPhone/iPad Touch Controls · 60 FPS Canvas Engine',
      embed_close: 'Close Inline View',
      portals_eyebrow: 'ALL PORTALS FREE TO ENTER',
      portals_title: 'Explore Every District & System',
      p1_title: '6-City Browser Game',
      p1_desc: 'Drive across 6 districts with live 12× day/night lighting, weather particles, ghost racers & Cyber Breach hacking.',
      p2_title: 'Living World Portal',
      p2_desc: '6-city Mayor elections, 30-sector Syndicate turf wars, P2P Auction House, Crafting & Daily Newspaper.',
      p3_title: 'Citizen Hub',
      p3_desc: '12-ticker Stock Exchange K-Line charts, 16×16 Apartment Blueprint Studio, Age 1–500 Hall of Fame, Heists & Quests.',
      p4_title: 'MMO & Player Wiki',
      p4_desc: 'Multiplayer citizen lobby, Age 1–500 lifespan guide, vehicle specs, and full gameplay encyclopedia.',
      p_open: 'Enter Free →',
      store_eyebrow: 'NEURAL AI AUTO-PILOT STORE',
      store_title: 'Free Game Entry · 4 Neural AI Upgrades',
      store_desc: 'Entering and playing the entire game is 100% FREE ($0). Unlock stronger Neural AI Auto-Pilot models anytime via Gumroad or Stripe.',
      free_banner_title: 'WHOLE GAME ENTRY — $0.00 FREE FOREVER',
      free_banner_desc: 'All 6 cities, Living World Portal, Citizen Hub, Stock Exchange, 16×16 Blueprint Builder, Co-op Heists, and Built-in AutoPilot included free.',
      btn_enter_free: '▶ Enter Game Free',
      norefund_title: 'STRICT NO-REFUND POLICY · ALL DIGITAL SALES FINAL',
      norefund_desc: 'Because the entire game is FREE ($0) to enter and test before purchasing, all paid AI model unlocks and digital license keys are delivered instantly and are strictly NON-REFUNDABLE. Read full terms on /legal/.',
      btn_buy_gumroad: 'Buy on Gumroad',
      btn_buy_stripe: 'Pay with Stripe',
      key_title: 'Activate Your Purchased AI License Key',
      key_desc: 'After purchasing on Gumroad or Stripe, paste your NEONV5-... license key below to activate your AI tier on this device.',
      key_placeholder: 'Paste NEONV5-... license key here',
      key_btn: 'Activate Key',
      key_unlocked_none: 'Active unlocks on this device: Free Base Game ($0)',
      modal_title: 'Complete AI Model Checkout',
      modal_agree: 'I understand that all digital AI model purchases are FINAL with NO REFUNDS.',
      modal_gumroad_btn: 'Continue to Gumroad Checkout',
      modal_stripe_btn: 'Continue to Stripe Checkout',
      modal_cancel: 'Close',
      modal_gumroad_pending: 'Gumroad product link is being finalized. Once linked in /static/payment_config.js, this button opens live Gumroad checkout immediately.',
      modal_stripe_pending: 'Stripe live checkout is coming next. Gumroad checkout opens first; connect your Stripe backend or Payment Links in /static/payment_config.js when ready.',
      modal_need_agree: 'Please check the No-Refund acknowledgment box before proceeding.',
      footer_copy: 'GTA NEON CITY · 6-City Open World · Zero External CDNs · All Digital Sales Final (No Refunds)'
    },
    'zh-TW': {
      brand_sub: '六城開放世界官方入口',
      nav_play: '▶ 免費進遊戲',
      nav_world: '活體世界',
      nav_hub: '市民中樞',
      nav_mmo: '多人世界',
      nav_wiki: '百科指南',
      nav_store: 'AI 商城',
      nav_legal: '不退款條款與法務',
      hero_chip_free: '完整遊戲免費進入：\$0 永久免費',
      hero_chip_pwa: 'iPhone · iPad · 電腦免安裝即玩',
      hero_title: 'GTA 霓虹都市',
      hero_sub: '6 大無縫城市 · 12× 永續活體世界 · 打開網頁直接進遊戲',
      hero_desc: '整個 6 城賽博大世界 100% 免費進入遊玩！飆車甩尾、即時股匯、16×16 公寓藍圖建造、多人合作搶劫、從 1 歲活到 500 歲；隨時可加購 4 階神經網路 AI 自動駕駛模型。',
      btn_play_embed: '▶ 直接在首頁開玩（免費）',
      btn_play_full: '⤢ 全螢幕進入遊戲',
      btn_jump_store: '⚡ AI 模型商城（\$2 – \$14.99）',
      embed_ready_title: '6 城遊戲引擎就緒 — 點擊直接於本頁啟動',
      embed_ready_sub: '免下載免安裝 · 鍵盤＋iPhone/iPad 觸控完整支援 · 60 FPS 引擎',
      embed_close: '關閉內嵌畫面',
      portals_eyebrow: '全站系統免費進入',
      portals_title: '探索六大城市與所有玩法',
      p1_title: '6 城免安裝網頁遊戲',
      p1_desc: '暢遊 6 座賽博都市、12× 日夜光影、動態天氣粒子、線上幽靈車與 Cyber Breach 駭客小遊戲。',
      p2_title: '活體世界市民門戶',
      p2_desc: '6 城市長選舉、30 區幫派地盤爭奪、P2P 拍賣與鍛造工坊、每日霓虹日報與即時動態流。',
      p3_title: '市民中樞互動平台',
      p3_desc: '12 檔即時 K 線股市、16×16 公寓藍圖編輯器、Age 1–500 名人堂、合作搶劫與 50 階任務通行證。',
      p4_title: '多人世界與百科指南',
      p4_desc: '多人連線大廳、1–500 歲長壽指南、全載具性能規格與完整玩法百科。',
      p_open: '免費進入 →',
      store_eyebrow: '神經網路 AI 自動駕駛商城',
      store_title: '遊戲免費玩 · 4 階神經 AI 升級方案',
      store_desc: '進入並遊玩整款遊戲完全免費（\$0）；想體驗超強神經網路 AI 自動駕駛通關，可透過 Gumroad 或 Stripe 選購對應等級。',
      free_banner_title: '完整遊戲免費進入 — \$0.00 免費暢玩',
      free_banner_desc: '6 大城市、活體社會、市民中樞、模擬股匯、16×16 藍圖建造、合作搶劫與內建基本自動駕駛全數免費開放。',
      btn_enter_free: '▶ 免費進入遊戲',
      norefund_title: '嚴格不退款政策 · 所有數位商品售出概不退費',
      norefund_desc: '由於整款遊戲皆可免費（\$0）進入試玩，所有付費 AI 模型與數位授權序號一經售出即刻交付，恕不提供任何退款。購買前請詳閱 /legal/ 完整條款。',
      btn_buy_gumroad: '前往 Gumroad 購買',
      btn_buy_stripe: '使用 Stripe 付款',
      key_title: '啟用已購買的 AI 授權序號',
      key_desc: '於 Gumroad 或 Stripe 完成付款後，將收到的 NEONV5-... 授權序號貼於下方即可於本裝置解鎖對應 AI 等級。',
      key_placeholder: '在此貼上 NEONV5-... 授權序號',
      key_btn: '立即啟用序號',
      key_unlocked_none: '本裝置目前已啟用權限：免費主程式（\$0）',
      modal_title: '確認 AI 模型結帳',
      modal_agree: '我已了解並同意：所有數位 AI 模型商品一經售出皆為最終交易，恕不退款（NO REFUNDS）。',
      modal_gumroad_btn: '前往 Gumroad 結帳',
      modal_stripe_btn: '前往 Stripe 結帳',
      modal_cancel: '關閉',
      modal_gumroad_pending: 'Gumroad 商品連結正在上架綁定中；填入 /static/payment_config.js 後此按鈕即刻跳轉正式 Gumroad 結帳頁。',
      modal_stripe_pending: 'Stripe 線上金流將於下一階段開通（Gumroad 優先開放）；就緒後於 /static/payment_config.js 填入即可自動切換正式結帳。',
      modal_need_agree: '請先勾選「同意數位商品不退款」確認框後再繼續。',
      footer_copy: 'GTA 霓虹都市 · 六城開放世界 · 零外部 CDN · 所有數位商品售出概不退款'
    }
  };

  var state = {
    lang: 'en',
    activeSku: null
  };

  try {
    var savedLang = localStorage.getItem('neon_site_lang');
    if (savedLang === 'en' || savedLang === 'zh-TW') {
      state.lang = savedLang;
    }
  } catch (e) { /* ignore storage errors */ }

  function t(key) {
    var dict = I18N[state.lang] || I18N.en;
    var val = dict[key] !== undefined ? dict[key] : (I18N.en[key] || key);
    return val.replace(/\\\$/g, '$');
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function applyI18n() {
    document.documentElement.setAttribute('lang', state.lang);
    document.documentElement.setAttribute('data-lang', state.lang);
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute('data-i18n');
      nodes[i].textContent = t(k);
    }
    var inp = document.getElementById('license-key-input');
    if (inp) inp.setAttribute('placeholder', t('key_placeholder'));

    var pills = document.querySelectorAll('.lang-pill');
    for (var j = 0; j < pills.length; j++) {
      var code = pills[j].getAttribute('data-lang-code');
      pills[j].classList.toggle('active', code === state.lang);
    }
    renderStoreCards();
    renderUnlockedStatus();
  }

  function getUnlockedSkus() {
    try {
      var raw = localStorage.getItem('neon_v5_unlocked_skus');
      if (!raw) return [];
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveUnlockedSkus(skus) {
    try {
      localStorage.setItem('neon_v5_unlocked_skus', JSON.stringify(skus));
    } catch (e) { /* ignore */ }
  }

  function renderUnlockedStatus() {
    var box = document.getElementById('unlocked-status');
    if (!box) return;
    var skus = getUnlockedSkus();
    if (!skus.length) {
      box.textContent = t('key_unlocked_none');
      return;
    }
    var prefix = state.lang === 'zh-TW' ? '本裝置已解鎖權限：免費主程式 + ' : 'Active unlocks on this device: Free Base + ';
    box.textContent = prefix + skus.join(', ');
  }

  function renderStoreCards() {
    var grid = document.getElementById('ai-store-grid');
    if (!grid) return;
    while (grid.firstChild) grid.removeChild(grid.firstChild);

    var unlocked = getUnlockedSkus();
    for (var i = 0; i < AI_TIERS.length; i++) {
      (function (item) {
        var card = el('article', 'ai-card accent-' + item.accent + (item.featured ? ' is-featured' : ''));

        var top = el('div', 'ai-card-top');
        top.appendChild(el('span', 'ai-tier-pill', item.tier + ' · ' + (state.lang === 'zh-TW' ? item.badgeZh : item.badgeEn)));
        top.appendChild(el('span', 'ai-speed-tag', item.speedTag));
        card.appendChild(top);

        card.appendChild(el('h3', 'ai-card-name', state.lang === 'zh-TW' ? item.nameZh : item.nameEn));

        var priceRow = el('div', 'ai-price-row');
        priceRow.appendChild(el('span', 'ai-price-num', item.priceText));
        priceRow.appendChild(el('span', 'ai-price-unit', 'USD · ' + (state.lang === 'zh-TW' ? '單次買斷 / 不退款' : 'One-Time · No Refund')));
        card.appendChild(priceRow);

        card.appendChild(el('p', 'ai-card-desc', state.lang === 'zh-TW' ? item.descZh : item.descEn));

        var ul = el('ul', 'ai-perks');
        var perks = state.lang === 'zh-TW' ? item.perksZh : item.perksEn;
        for (var p = 0; p < perks.length; p++) {
          ul.appendChild(el('li', '', perks[p]));
        }
        card.appendChild(ul);

        var actions = el('div', 'ai-card-actions');
        var isOwned = unlocked.indexOf(item.sku) !== -1;

        var gumBtn = el('button', 'btn btn-gumroad', isOwned ? (state.lang === 'zh-TW' ? '✓ 已解鎖' : '✓ Unlocked') : t('btn_buy_gumroad'));
        gumBtn.type = 'button';
        gumBtn.addEventListener('click', function () {
          openCheckoutModal(item, 'gumroad');
        });
        actions.appendChild(gumBtn);

        var stripeBtn = el('button', 'btn btn-stripe', t('btn_buy_stripe'));
        stripeBtn.type = 'button';
        stripeBtn.addEventListener('click', function () {
          openCheckoutModal(item, 'stripe');
        });
        actions.appendChild(stripeBtn);

        card.appendChild(actions);
        grid.appendChild(card);
      })(AI_TIERS[i]);
    }
  }

  function openCheckoutModal(item, preferredProvider) {
    state.activeSku = item;
    var modal = document.getElementById('checkout-modal');
    var summary = document.getElementById('modal-item-summary');
    var note = document.getElementById('modal-status-note');
    var chk = document.getElementById('modal-norefund-check');
    if (!modal || !summary || !note || !chk) return;

    var name = state.lang === 'zh-TW' ? item.nameZh : item.nameEn;
    summary.textContent = name + ' — ' + item.priceText + ' USD (' + item.sku + ')';
    chk.checked = false;
    note.textContent = preferredProvider === 'gumroad'
      ? (state.lang === 'zh-TW' ? '請先勾選下方不退款條款，再點選 Gumroad 或 Stripe 付款。' : 'Confirm the No-Refund box below, then select Gumroad or Stripe.')
      : (state.lang === 'zh-TW' ? '請先勾選下方不退款條款，再選擇 Stripe 或 Gumroad 付款。' : 'Confirm the No-Refund box below, then select Stripe or Gumroad.');
    note.className = 'modal-note';
    modal.hidden = false;
  }

  function closeCheckoutModal() {
    var modal = document.getElementById('checkout-modal');
    if (modal) modal.hidden = true;
    state.activeSku = null;
  }

  function handleProviderClick(provider) {
    var item = state.activeSku;
    var chk = document.getElementById('modal-norefund-check');
    var note = document.getElementById('modal-status-note');
    if (!item || !chk || !note) return;

    if (!chk.checked) {
      note.textContent = t('modal_need_agree');
      note.className = 'modal-note is-error';
      return;
    }

    if (provider === 'gumroad') {
      var url = CFG.gumroadUrls && CFG.gumroadUrls[item.sku];
      if (url && /^https:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener,noreferrer');
        return;
      }
      note.textContent = t('modal_gumroad_pending');
      note.className = 'modal-note is-warn';
      return;
    }

    if (provider === 'stripe') {
      var plink = CFG.stripePaymentLinks && CFG.stripePaymentLinks[item.sku];
      if (plink && /^https:\/\//i.test(plink)) {
        window.open(plink, '_blank', 'noopener,noreferrer');
        return;
      }
      if (CFG.stripeBackendBaseUrl && /^https?:\/\//i.test(CFG.stripeBackendBaseUrl)) {
        note.textContent = state.lang === 'zh-TW' ? '正在連線 Stripe 結帳...' : 'Connecting to Stripe Checkout...';
        note.className = 'modal-note';
        fetch(CFG.stripeBackendBaseUrl.replace(/\/$/, '') + '/api/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ skus: [item.sku], no_refund_accepted: true })
        }).then(function (r) { return r.json(); }).then(function (data) {
          if (data && data.checkout_url && /^https:\/\//i.test(data.checkout_url)) {
            window.location.href = data.checkout_url;
          } else {
            note.textContent = t('modal_stripe_pending');
            note.className = 'modal-note is-warn';
          }
        }).catch(function () {
          note.textContent = t('modal_stripe_pending');
          note.className = 'modal-note is-warn';
        });
        return;
      }
      note.textContent = t('modal_stripe_pending');
      note.className = 'modal-note is-warn';
    }
  }

  function decodeLicensePreview(rawKey) {
    var trimmed = (rawKey || '').trim();
    if (!/^NEONV5-[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(trimmed)) {
      return { ok: false, error: state.lang === 'zh-TW' ? '序號格式不正確（應為 NEONV5-xxxxx.yyyyy）' : 'Invalid key format (expected NEONV5-xxxxx.yyyyy)' };
    }
    var payloadB64 = trimmed.slice(7).split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
    while (payloadB64.length % 4) payloadB64 += '=';
    try {
      var jsonStr = atob(payloadB64);
      var obj = JSON.parse(jsonStr);
      if (!obj || !Array.isArray(obj.skus) || !obj.skus.length) {
        return { ok: false, error: state.lang === 'zh-TW' ? '序號內容無效' : 'Invalid license payload' };
      }
      return { ok: true, skus: obj.skus, orderId: obj.order_id || '' };
    } catch (e) {
      return { ok: false, error: state.lang === 'zh-TW' ? '無法解析序號內容' : 'Could not decode license payload' };
    }
  }

  function bindEvents() {
    var langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        state.lang = state.lang === 'en' ? 'zh-TW' : 'en';
        try { localStorage.setItem('neon_site_lang', state.lang); } catch (e) { /* ignore */ }
        applyI18n();
      });
    }

    var launchInline = document.getElementById('launch-inline-game');
    var placeholder = document.getElementById('embed-placeholder');
    var frameWrap = document.getElementById('embed-frame-wrap');
    var frame = document.getElementById('inline-game-frame');
    var closeInline = document.getElementById('close-inline-game');

    function openInlineGame() {
      if (!placeholder || !frameWrap || !frame) return;
      if (!frame.getAttribute('src')) {
        frame.setAttribute('src', '/play/');
      }
      placeholder.hidden = true;
      frameWrap.hidden = false;
      frameWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (launchInline) launchInline.addEventListener('click', openInlineGame);
    if (placeholder) placeholder.addEventListener('click', openInlineGame);
    if (closeInline) {
      closeInline.addEventListener('click', function () {
        if (frameWrap && placeholder && frame) {
          frameWrap.hidden = true;
          placeholder.hidden = false;
          frame.removeAttribute('src');
        }
      });
    }

    var modalClose = document.getElementById('modal-close-btn');
    var modalBackdrop = document.getElementById('checkout-modal');
    if (modalClose) modalClose.addEventListener('click', closeCheckoutModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function (ev) {
        if (ev.target === modalBackdrop) closeCheckoutModal();
      });
    }
    var mGum = document.getElementById('modal-gumroad-btn');
    var mStr = document.getElementById('modal-stripe-btn');
    if (mGum) mGum.addEventListener('click', function () { handleProviderClick('gumroad'); });
    if (mStr) mStr.addEventListener('click', function () { handleProviderClick('stripe'); });

    var keyForm = document.getElementById('license-activate-form');
    var keyInp = document.getElementById('license-key-input');
    var keyMsg = document.getElementById('license-feedback');
    if (keyForm && keyInp && keyMsg) {
      keyForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var res = decodeLicensePreview(keyInp.value);
        if (!res.ok) {
          keyMsg.textContent = res.error;
          keyMsg.className = 'license-msg is-error';
          return;
        }
        var current = getUnlockedSkus();
        for (var i = 0; i < res.skus.length; i++) {
          if (current.indexOf(res.skus[i]) === -1) current.push(res.skus[i]);
        }
        saveUnlockedSkus(current);
        renderStoreCards();
        renderUnlockedStatus();
        keyMsg.textContent = (state.lang === 'zh-TW' ? '✓ 序號格式驗證成功，已於本機啟用：' : '✓ License key activated locally for: ') + res.skus.join(', ');
        keyMsg.className = 'license-msg is-ok';
      });
    }
  }

  function checkStripeReturnUnlock() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      var paid = params.get('paid');
      var sku = params.get('sku');
      var sess = params.get('session_id') || '';
      var validSkus = ['ai_model1_normal', 'ai_model2_crazy', 'ai_model3_god', 'ai_model4_apex'];
      if (paid === 'stripe' && sku && validSkus.indexOf(sku) !== -1 && sess.indexOf('cs_') === 0) {
        var current = getUnlockedSkus();
        if (current.indexOf(sku) === -1) {
          current.push(sku);
          saveUnlockedSkus(current);
        }
        var keyMsg = document.getElementById('license-feedback');
        if (keyMsg) {
          keyMsg.textContent = (state.lang === 'zh-TW'
            ? '✓ Stripe 付款成功！已為本裝置解鎖：'
            : '✓ Stripe payment received! Unlocked on this device: ') + sku + ' (' + sess.slice(0, 16) + '...)';
          keyMsg.className = 'license-msg is-ok';
        }
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, document.title, window.location.pathname + '#store');
        }
      }
    } catch (e) { /* ignore */ }
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents();
    checkStripeReturnUnlock();
    applyI18n();
  });
})();
