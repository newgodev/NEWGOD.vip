/* ==========================================================================
   GTA NEON CITY (https://newgod.vip) — Hero Rain FX & 5-Tier AI Speed Race
   Pure IIFE Vanilla JS · Zero External CDNs · Zero innerHTML / eval
   Motion Craft: GPU-friendly 60fps Canvas2D, critically-damped springs,
   IntersectionObserver auto-pause, full prefers-reduced-motion support.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Shared Utilities, Typography & Motion Primitives
     ------------------------------------------------------------------------ */
  var FONT_SANS =
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  var FONT_MONO =
    '"SF Mono", ui-monospace, "Cascadia Code", "JetBrains Mono", Menlo, Consolas, monospace';

  var DPR_CAP = 2;

  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function getDpr() {
    var ratio = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
    return ratio > DPR_CAP ? DPR_CAP : ratio < 1 ? 1 : ratio;
  }

  function hexToRgb(hex) {
    var clean = hex.replace('#', '');
    var num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function rgba(rgb, alpha) {
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + clamp(alpha, 0, 1).toFixed(3) + ')';
  }

  /**
   * Exact analytical critically-damped spring step (damping ratio = 1.0).
   * Preserves velocity across rapid interruptions with zero overshoot.
   */
  function stepSpring(spring, target, responseSec, dt) {
    var omega = (2 * Math.PI) / Math.max(0.05, responseSec);
    var e = Math.exp(-omega * dt);
    var x0 = spring.v - target;
    var v0 = spring.vel;
    var nextV = target + (x0 + (v0 + omega * x0) * dt) * e;
    var nextVel = (v0 - omega * (v0 + omega * x0) * dt) * e;

    if (Math.abs(nextV - target) < 0.0008 && Math.abs(nextVel) < 0.0008) {
      spring.v = target;
      spring.vel = 0;
      return false;
    }
    spring.v = nextV;
    spring.vel = nextVel;
    return true;
  }

  /**
   * Cross-browser rounded rectangle path helper (avoids ctx.roundRect dependency).
   */
  function traceRoundedRect(ctx, x, y, w, h, r) {
    var radius = Math.min(r, w * 0.5, h * 0.5);
    if (radius < 0) radius = 0;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  /**
   * Reduced-motion media query helper with live subscription.
   */
  var reducedMotionQuery =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  var reducedMotionListeners = [];

  function onReducedMotionChange(fn) {
    reducedMotionListeners.push(fn);
  }

  if (reducedMotionQuery) {
    var handleRmChange = function () {
      var reduced = isReducedMotion();
      for (var i = 0; i < reducedMotionListeners.length; i += 1) {
        reducedMotionListeners[i](reduced);
      }
    };
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', handleRmChange);
    } else if (typeof reducedMotionQuery.addListener === 'function') {
      reducedMotionQuery.addListener(handleRmChange);
    }
  }

  /* ------------------------------------------------------------------------
     1. Ambient Hero Rain & Distant Acid-Lime / Amber Bokeh (#hero-fx-canvas)
     ------------------------------------------------------------------------ */
  function createHeroAmbientFX(canvas) {
    var ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return null;

    var width = 0;
    var height = 0;
    var dpr = getDpr();
    var rafId = 0;
    var lastTs = 0;
    var isVisible = true;
    var isTabVisible = !document.hidden;

    // Ensure overlay canvas sits cleanly over hero-keyart.png if CSS left position static
    if (typeof window.getComputedStyle === 'function') {
      var computed = window.getComputedStyle(canvas);
      if (computed.position === 'static') {
        canvas.style.position = 'absolute';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.pointerEvents = 'none';
      }
    }

    // Pre-rendered soft bokeh sprites (zero per-frame blur or gradient allocs)
    var bokehSprites = [
      buildBokehSprite(198, 255, 0),   // Acid-lime #c6ff00
      buildBokehSprite(255, 176, 0),   // Hyper-amber #ffb000
      buildBokehSprite(56, 189, 248)   // Distant ice-cyan #38bdf8
    ];

    var bokehOrbs = [];
    var rainDrops = [];
    var sheenRibbons = [];

    function buildBokehSprite(r, g, b) {
      var size = 96;
      var off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      var octx = off.getContext('2d');
      if (!octx) return off;

      var half = size * 0.5;
      var grad = octx.createRadialGradient(half, half, 2, half, half, half);
      grad.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.72)');
      grad.addColorStop(0.28, 'rgba(' + r + ',' + g + ',' + b + ',0.32)');
      grad.addColorStop(0.65, 'rgba(' + r + ',' + g + ',' + b + ',0.08)');
      grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, size, size);
      return off;
    }

    // Deterministic pseudo-random generator for composed initial framing
    function mulberry32(seed) {
      var a = seed >>> 0;
      return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function populateScene(w, h) {
      var rand = mulberry32(20260519);

      // Subtle distant bokeh orbs (acid-lime & amber primary, touch of cool depth)
      var orbCount = w < 640 ? 8 : 13;
      bokehOrbs = [];
      for (var i = 0; i < orbCount; i += 1) {
        var spriteIdx = i % 5 === 4 ? 2 : i % 2; // ~40% lime, ~40% amber, ~20% cyan
        var radius = lerp(34, w < 640 ? 82 : 128, rand());
        bokehOrbs.push({
          x: rand() * w,
          y: lerp(h * 0.08, h * 0.88, rand()),
          r: radius,
          vx: lerp(-9, -2.5, rand()),
          vy: lerp(-2.2, 2.2, rand()),
          baseAlpha: spriteIdx === 2 ? lerp(0.05, 0.11, rand()) : lerp(0.08, 0.17, rand()),
          phase: rand() * Math.PI * 2,
          phaseSpeed: lerp(0.25, 0.55, rand()),
          spriteIdx: spriteIdx
        });
      }

      // Diagonal rain streaks in 2 depth planes (far atmospheric + near crisp)
      var rainCount = clamp(Math.round((w * h) / 15500), 32, 92);
      rainDrops = [];
      for (var j = 0; j < rainCount; j += 1) {
        var isNear = j % 3 === 0;
        var accentRoll = rand();
        // 0 = silver-slate, 1 = subtle acid-lime catchlight, 2 = subtle amber catchlight
        var tone = accentRoll > 0.87 ? 1 : accentRoll > 0.74 ? 2 : 0;
        var speed = isNear ? lerp(620, 940, rand()) : lerp(340, 540, rand());
        var length = isNear ? lerp(28, 52, rand()) : lerp(14, 28, rand());
        rainDrops.push({
          x: rand() * (w + 180) - 90,
          y: rand() * (h + 120) - 60,
          len: length,
          speed: speed,
          angle: lerp(-0.27, -0.21, rand()), // ~13°–15° wind slant
          alpha: isNear
            ? tone === 0
              ? lerp(0.11, 0.21, rand())
              : lerp(0.16, 0.28, rand())
            : tone === 0
              ? lerp(0.05, 0.11, rand())
              : lerp(0.08, 0.15, rand()),
          width: isNear ? 1.15 : 0.7,
          tone: tone
        });
      }

      // Subtle horizon wet-asphalt reflection ribbons
      var ribbonCount = w < 640 ? 4 : 6;
      sheenRibbons = [];
      for (var k = 0; k < ribbonCount; k += 1) {
        sheenRibbons.push({
          x: rand() * w,
          y: lerp(h * 0.66, h * 0.94, rand()),
          len: lerp(70, 190, rand()),
          vx: lerp(18, 46, rand()) * (k % 2 === 0 ? 1 : -1),
          alpha: lerp(0.04, 0.085, rand()),
          isAmber: k % 2 === 1
        });
      }
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var parent = canvas.parentElement;
      var nextW = Math.round(rect.width || (parent ? parent.clientWidth : window.innerWidth));
      var nextH = Math.round(rect.height || (parent ? parent.clientHeight : 540));
      if (nextW < 1 || nextH < 1) return;

      var nextDpr = getDpr();
      if (nextW === width && nextH === height && nextDpr === dpr) return;

      width = nextW;
      height = nextH;
      dpr = nextDpr;

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      populateScene(width, height);

      if (isReducedMotion()) {
        drawFrame(0, true);
      } else if (!rafId && isVisible && isTabVisible) {
        startLoop();
      }
    }

    function drawFrame(dt, staticSnapshot) {
      if (width < 1 || height < 1) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Distant acid-lime & hyper-amber bokeh layer
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (var i = 0; i < bokehOrbs.length; i += 1) {
        var orb = bokehOrbs[i];
        if (!staticSnapshot && dt > 0) {
          orb.x += orb.vx * dt;
          orb.y += orb.vy * dt;
          orb.phase += orb.phaseSpeed * dt;
          if (orb.x < -orb.r) orb.x = width + orb.r;
          if (orb.x > width + orb.r) orb.x = -orb.r;
          if (orb.y < -orb.r) orb.y = height + orb.r;
          if (orb.y > height + orb.r) orb.y = -orb.r;
        }
        var shimmer = staticSnapshot ? 1 : 0.86 + 0.14 * Math.sin(orb.phase);
        ctx.globalAlpha = orb.baseAlpha * shimmer;
        var sprite = bokehSprites[orb.spriteIdx];
        var d = orb.r * 2;
        ctx.drawImage(sprite, orb.x - orb.r, orb.y - orb.r, d, d);
      }
      ctx.restore();

      // 2. Subtle horizon wet-street light streaks
      ctx.save();
      ctx.lineCap = 'round';
      for (var s = 0; s < sheenRibbons.length; s += 1) {
        var rib = sheenRibbons[s];
        if (!staticSnapshot && dt > 0) {
          rib.x += rib.vx * dt;
          if (rib.vx > 0 && rib.x - rib.len > width) rib.x = -rib.len;
          if (rib.vx < 0 && rib.x + rib.len < 0) rib.x = width + rib.len;
        }
        var rGrad = ctx.createLinearGradient(rib.x, rib.y, rib.x + rib.len, rib.y);
        var cStr = rib.isAmber ? '255,176,0' : '198,255,0';
        rGrad.addColorStop(0, 'rgba(' + cStr + ',0)');
        rGrad.addColorStop(0.5, 'rgba(' + cStr + ',' + rib.alpha.toFixed(3) + ')');
        rGrad.addColorStop(1, 'rgba(' + cStr + ',0)');
        ctx.strokeStyle = rGrad;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(rib.x, rib.y);
        ctx.lineTo(rib.x + rib.len, rib.y);
        ctx.stroke();
      }
      ctx.restore();

      // Under reduced motion, omit moving rain streaks completely (static ambient bokeh only)
      if (staticSnapshot) return;

      // 3. Diagonal neon-city rain streaks (batched by tone/plane)
      ctx.save();
      ctx.lineCap = 'round';
      for (var j = 0; j < rainDrops.length; j += 1) {
        var drop = rainDrops[j];
        var dx = drop.angle * drop.len;
        var dy = drop.len;

        if (dt > 0) {
          drop.x += drop.angle * drop.speed * dt;
          drop.y += drop.speed * dt;
          if (drop.y - drop.len > height || drop.x < -120) {
            drop.y = -drop.len - (j % 7) * 14;
            drop.x = ((drop.x + width + 220) % (width + 180)) - 40;
          }
        }

        if (drop.tone === 1) {
          ctx.strokeStyle = 'rgba(198,255,0,' + drop.alpha.toFixed(3) + ')';
        } else if (drop.tone === 2) {
          ctx.strokeStyle = 'rgba(255,176,0,' + drop.alpha.toFixed(3) + ')';
        } else {
          ctx.strokeStyle = 'rgba(218,228,242,' + drop.alpha.toFixed(3) + ')';
        }
        ctx.lineWidth = drop.width;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + dx, drop.y + dy);
        ctx.stroke();
      }
      ctx.restore();
    }

    function tick(now) {
      if (!isVisible || !isTabVisible || isReducedMotion()) {
        rafId = 0;
        return;
      }
      var dt = lastTs ? Math.min((now - lastTs) / 1000, 0.05) : 0.016;
      lastTs = now;
      drawFrame(dt, false);
      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (isReducedMotion()) {
        stopLoop();
        drawFrame(0, true);
        return;
      }
      if (!isVisible || !isTabVisible || rafId) return;
      lastTs = 0;
      rafId = window.requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    // Pause automatically when offscreen
    if (typeof IntersectionObserver === 'function') {
      var io = new IntersectionObserver(
        function (entries) {
          if (!entries || !entries.length) return;
          isVisible = entries[0].isIntersecting;
          if (isVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.01, rootMargin: '40px 0px' }
      );
      io.observe(canvas);
    }

    // Pause automatically when browser tab is backgrounded
    document.addEventListener('visibilitychange', function () {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    });

    // Resize sync
    if (typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(function () {
        resize();
      });
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    onReducedMotionChange(function (reduced) {
      if (reduced) {
        stopLoop();
        drawFrame(0, true);
      } else {
        startLoop();
      }
    });

    resize();
    if (isReducedMotion()) {
      drawFrame(0, true);
    } else {
      startLoop();
    }

    return {
      resize: resize,
      pause: stopLoop,
      resume: startLoop
    };
  }

  /* ------------------------------------------------------------------------
     2. Interactive 5-Tier Neural AI Speed Race Visualizer (#ai-race-canvas)
     ------------------------------------------------------------------------ */
  var LOOP_DURATION = 12.0; // Exact 12-second showcase loop
  var TOTAL_MISSIONS = 8;

  var AI_TIERS = [
    {
      index: 0,
      id: 'builtin',
      defaultSku: 'ai_builtin',
      skuMatcher: /(^|[_-])(builtin|free|core_base|autopilot|model[_-]?0|tier[_-]?0)($|[_-])/i,
      name: 'Built-in AutoPilot',
      shortName: 'Built-in AutoPilot',
      priceLabel: 'FREE $0',
      metaSpec: '460.6s · 36 m/s',
      finishTime: 11.4,
      realSeconds: 460.6,
      realTimeText: '460.6s',
      speedPeak: 36,
      speedUnitText: '36 m/s',
      rankLabel: '#5',
      finishBanner: '8/8 · 460.6s',
      colorHex: '#7b8494',
      accentHex: '#94a3b8',
      rgb: hexToRgb('#7b8494'),
      accentRgb: hexToRgb('#94a3b8'),
      mode: 'baseline'
    },
    {
      index: 1,
      id: 'normal',
      defaultSku: 'ai_model1_normal',
      skuMatcher: /(^|[_-])(normal|model[_-]?1|lv1|tier[_-]?1)($|[_-])/i,
      name: 'Model 1 — Normal AI',
      shortName: 'Model 1 · Normal',
      priceLabel: '$2.00',
      metaSpec: '372.4s · 48 m/s',
      finishTime: 9.2,
      realSeconds: 372.4,
      realTimeText: '372.4s',
      speedPeak: 48,
      speedUnitText: '48 m/s',
      rankLabel: '#4',
      finishBanner: '8/8 · 372.4s',
      colorHex: '#38bdf8',
      accentHex: '#7dd3fc',
      rgb: hexToRgb('#38bdf8'),
      accentRgb: hexToRgb('#7dd3fc'),
      mode: 'normal'
    },
    {
      index: 2,
      id: 'crazy',
      defaultSku: 'ai_model2_crazy',
      skuMatcher: /(^|[_-])(crazy|model[_-]?2|lv2|tier[_-]?2)($|[_-])/i,
      name: 'Model 2 — Crazy AI',
      shortName: 'Model 2 · Crazy',
      priceLabel: '$4.00',
      metaSpec: '319.5s · 0 Recovers · 64 m/s',
      finishTime: 7.8,
      realSeconds: 319.5,
      realTimeText: '319.5s',
      speedPeak: 64,
      speedUnitText: '64 m/s',
      rankLabel: '#3',
      finishBanner: '8/8 · 0 RECOVERS',
      colorHex: '#e2e8f0',
      accentHex: '#a7f3d0',
      rgb: hexToRgb('#e2e8f0'),
      accentRgb: hexToRgb('#a7f3d0'),
      mode: 'crazy'
    },
    {
      index: 3,
      id: 'god',
      defaultSku: 'ai_model3_god',
      skuMatcher: /(^|[_-])(god|model[_-]?3|lv3|tier[_-]?3)($|[_-])/i,
      name: 'Model 3 — GOD AI',
      shortName: 'Model 3 · GOD AI',
      priceLabel: '$8.00',
      metaSpec: '~62s · 163 m/s · Lag-Blink',
      finishTime: 3.6,
      realSeconds: 62.0,
      realTimeText: '~62s',
      speedPeak: 163,
      speedUnitText: '163 m/s',
      rankLabel: '#2',
      finishBanner: '8/8 · ~62s · 163 m/s',
      colorHex: '#c6ff00',
      accentHex: '#e4ff80',
      rgb: hexToRgb('#c6ff00'),
      accentRgb: hexToRgb('#e4ff80'),
      mode: 'god'
    },
    {
      index: 4,
      id: 'apex',
      defaultSku: 'ai_model4_apex',
      skuMatcher: /(^|[_-])(apex|model[_-]?4|lv4|tier[_-]?4)($|[_-])/i,
      name: 'Model 4 — APEX Mode',
      shortName: 'Model 4 · APEX',
      priceLabel: '$14.99',
      metaSpec: '<30s · 0 Fails · Quantum',
      finishTime: 1.8,
      realSeconds: 28.4,
      realTimeText: '<30s',
      speedPeak: 248,
      speedUnitText: 'QUANTUM',
      rankLabel: '#1',
      finishBanner: '8/8 FINISHED',
      colorHex: '#ffb000',
      accentHex: '#ffe08a',
      rgb: hexToRgb('#ffb000'),
      accentRgb: hexToRgb('#ffe08a'),
      mode: 'apex'
    }
  ];

  // Normalized logistic sigmoid used for GOD AI's crisp Lag-Blink warp dashes
  function normSigmoid(u, center, steepness) {
    var s = function (x) {
      return 1 / (1 + Math.exp(-steepness * (x - center)));
    };
    var s0 = s(0);
    var s1 = s(1);
    return (s(u) - s0) / (s1 - s0);
  }

  function normSigmoidDeriv(u, center, steepness) {
    var s = function (x) {
      return 1 / (1 + Math.exp(-steepness * (x - center)));
    };
    var s0 = s(0);
    var s1 = s(1);
    var su = s(u);
    return (steepness * su * (1 - su)) / (s1 - s0);
  }

  /**
   * Computes monotonic race progress [0..1], instantaneous speed (m/s),
   * and special effect intensity (e.g., GOD Lag-Blink surge, APEX quantum burst).
   */
  function evaluateTierKinematics(tier, elapsedLoopSec) {
    if (elapsedLoopSec <= 0) {
      return {
        progress: 0,
        finished: false,
        sinceFinish: 0,
        speedMs: 0,
        simElapsed: 0,
        blinkStrength: 0,
        normVel: 0
      };
    }

    var u = clamp(elapsedLoopSec / tier.finishTime, 0, 1);
    var finished = elapsedLoopSec >= tier.finishTime;
    var sinceFinish = finished ? elapsedLoopSec - tier.finishTime : 0;

    var progress = u;
    var deriv = 1;
    var blinkStrength = 0;

    if (finished) {
      progress = 1;
      deriv = 0;
    } else if (tier.mode === 'baseline') {
      // Built-in AutoPilot: modest crawl with subtle recovery hesitations
      var wave = Math.sin(u * Math.PI * 6) * Math.sin(u * Math.PI);
      progress = clamp(u - 0.015 * wave, 0, 1);
      deriv =
        1 -
        0.015 *
          (6 * Math.PI * Math.cos(u * Math.PI * 6) * Math.sin(u * Math.PI) +
            Math.PI * Math.sin(u * Math.PI * 6) * Math.cos(u * Math.PI));
    } else if (tier.mode === 'normal') {
      // Model 1 Normal: disciplined steady driving
      var smoothRamp = 0.92 * u + 0.08 * (1 - Math.pow(1 - u, 2));
      var ripple = Math.sin(u * Math.PI * 4) * Math.sin(u * Math.PI);
      progress = clamp(smoothRamp - 0.006 * ripple, 0, 1);
      deriv = 0.92 + 0.16 * (1 - u) - 0.024 * Math.cos(u * Math.PI * 4) * Math.sin(u * Math.PI);
    } else if (tier.mode === 'crazy') {
      // Model 2 Crazy: punchy torque, zero stumbles (0 Recovers)
      progress = clamp(0.68 * u + 0.32 * (1 - Math.pow(1 - u, 1.55)), 0, 1);
      deriv = 0.68 + 0.32 * 1.55 * Math.pow(1 - u, 0.55);
    } else if (tier.mode === 'god') {
      // Model 3 GOD: relentless cruise + 3 crisp Lag-Blink warp-dashes
      var b1 = normSigmoid(u, 0.24, 28);
      var b2 = normSigmoid(u, 0.55, 28);
      var b3 = normSigmoid(u, 0.82, 28);
      progress = clamp(0.56 * u + 0.145 * b1 + 0.15 * b2 + 0.145 * b3, 0, 1);

      var d1 = normSigmoidDeriv(u, 0.24, 28);
      var d2 = normSigmoidDeriv(u, 0.55, 28);
      var d3 = normSigmoidDeriv(u, 0.82, 28);
      deriv = 0.56 + 0.145 * d1 + 0.15 * d2 + 0.145 * d3;
      blinkStrength = clamp((deriv - 1.15) / 1.85, 0, 1);
    } else if (tier.mode === 'apex') {
      // Model 4 APEX: explosive quantum launch & dominance
      progress = clamp(0.32 * u + 0.68 * (1 - Math.pow(1 - u, 2.15)), 0, 1);
      deriv = 0.32 + 0.68 * 2.15 * Math.pow(1 - u, 1.15);
    }

    // Calculate realistic live m/s telemetry readout
    var speedMs = tier.speedPeak;
    if (!finished) {
      var launchEnv = clamp(u / 0.06, 0.28, 1);
      if (tier.mode === 'god') {
        speedMs = (118 + 45 * blinkStrength + 12 * Math.sin(u * 19)) * launchEnv;
        speedMs = clamp(speedMs, 74, 163);
      } else if (tier.mode === 'apex') {
        speedMs = (214 + 42 * Math.min(1.2, deriv * 0.65)) * launchEnv;
        speedMs = clamp(speedMs, 140, 268);
      } else {
        speedMs = tier.speedPeak * clamp(0.84 + 0.18 * deriv, 0.66, 1.07) * launchEnv;
      }
    }

    var simElapsed = finished ? tier.realSeconds : tier.realSeconds * u;

    return {
      progress: progress,
      finished: finished,
      sinceFinish: sinceFinish,
      speedMs: speedMs,
      simElapsed: simElapsed,
      blinkStrength: blinkStrength,
      normVel: deriv
    };
  }

  function createAIRaceVisualizer(canvas) {
    var ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return null;

    var width = 0;
    var height = 0;
    var dpr = getDpr();

    var rafId = 0;
    var lastTs = 0;
    var raceElapsed = 0;
    var isPlaying = !isReducedMotion();
    var userPaused = false;
    var isVisible = false;
    var hasStartedOnce = false;
    var isTabVisible = !document.hidden;

    // Interactive state (hover, active pointer press, selected tier)
    var hoveredLane = -1;
    var pressedLane = -1;
    var selectedLane = -1;
    var pointerDownLane = -1;

    // Cached layout geometry for crisp rendering + exact hit-testing
    var layout = {
      isCompact: false,
      isMedium: false,
      padX: 20,
      labelColW: 252,
      headerH: 38,
      rulerH: 22,
      footerH: 24,
      lanesTop: 64,
      laneH: 52,
      laneGap: 6,
      trackLeft: 284,
      trackRight: 760,
      trackW: 476,
      telemetryRight: 900,
      laneRects: []
    };

    // Per-lane spring states & ephemeral FX trails
    var laneStates = [];
    for (var i = 0; i < AI_TIERS.length; i += 1) {
      laneStates.push({
        hoverSpring: { v: 0, vel: 0 },
        pressSpring: { v: 0, vel: 0 },
        selectSpring: { v: 0, vel: 0 },
        finishSpring: { v: 0, vel: 0 },
        blinkGhosts: [],
        quantumSlices: [],
        lastQuantumEmit: -1,
        lastBlinkEmit: -1
      });
    }

    // SKU resolution: honors canvas data-sku-0..4 / data-skus, then matches DOM [data-sku], then canonical defaults
    function resolveSkuForTier(tier) {
      var explicitAttr = canvas.getAttribute('data-sku-' + tier.index);
      if (explicitAttr && explicitAttr.trim()) {
        return explicitAttr.trim();
      }
      var listAttr = canvas.getAttribute('data-skus');
      if (listAttr) {
        var parts = listAttr.split(',');
        if (parts[tier.index] && parts[tier.index].trim()) {
          return parts[tier.index].trim();
        }
      }
      var nodes = document.querySelectorAll('[data-sku], [data-ai-sku], [data-tier-sku]');
      for (var n = 0; n < nodes.length; n += 1) {
        var candidate =
          nodes[n].getAttribute('data-ai-sku') ||
          nodes[n].getAttribute('data-tier-sku') ||
          nodes[n].getAttribute('data-sku');
        if (candidate && tier.skuMatcher.test(candidate)) {
          return candidate;
        }
      }
      return tier.defaultSku;
    }

    function resetRaceEffects() {
      for (var s = 0; s < laneStates.length; s += 1) {
        laneStates[s].finishSpring.v = 0;
        laneStates[s].finishSpring.vel = 0;
        laneStates[s].blinkGhosts = [];
        laneStates[s].quantumSlices = [];
        laneStates[s].lastQuantumEmit = -1;
        laneStates[s].lastBlinkEmit = -1;
      }
    }

    function computeLayout(w, h) {
      var isCompact = w < 680;
      var isMedium = w >= 680 && w < 940;
      var padX = isCompact ? 12 : 20;
      var headerH = isCompact ? 38 : 38;
      var rulerH = 22;
      var footerH = 24;
      var laneGap = isCompact ? 6 : 6;
      var lanesTop = headerH + rulerH + 4;
      var availH = Math.max(220, h - lanesTop - footerH - 6);
      var laneH = (availH - laneGap * (AI_TIERS.length - 1)) / AI_TIERS.length;

      var labelColW = isCompact ? 0 : isMedium ? 212 : 252;
      var telemetryColW = isCompact ? 0 : isMedium ? 126 : 150;
      var trackLeft;
      var trackRight;
      if (isCompact) {
        trackLeft = padX + 10;
        trackRight = w - padX - 10;
      } else {
        trackLeft = padX + labelColW + 12;
        trackRight = w - padX - telemetryColW - 12;
      }
      if (trackRight - trackLeft < 140) {
        trackLeft = padX + 10;
        trackRight = w - padX - 10;
      }

      var laneRects = [];
      for (var idx = 0; idx < AI_TIERS.length; idx += 1) {
        var ly = lanesTop + idx * (laneH + laneGap);
        laneRects.push({
          x: padX,
          y: ly,
          w: w - padX * 2,
          h: laneH
        });
      }

      layout = {
        isCompact: isCompact,
        isMedium: isMedium,
        padX: padX,
        labelColW: labelColW,
        headerH: headerH,
        rulerH: rulerH,
        footerH: footerH,
        lanesTop: lanesTop,
        laneH: laneH,
        laneGap: laneGap,
        trackLeft: trackLeft,
        trackRight: trackRight,
        trackW: trackRight - trackLeft,
        telemetryRight: w - padX - 12,
        laneRects: laneRects
      };
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var parent = canvas.parentElement;
      var nextW = Math.round(rect.width || (parent ? parent.clientWidth : 920));
      if (nextW < 1) return;

      // Respect site_v5.css desktop clamp (340-370px); ensure mobile has room for 5 stacked lanes
      var minNeededH = nextW < 680 ? 436 : 310;
      var measuredH = Math.round(rect.height);
      var nextH = measuredH >= minNeededH ? measuredH : nextW < 680 ? 442 : 364;
      if (measuredH < minNeededH) {
        canvas.style.height = nextH + 'px';
      }

      var nextDpr = getDpr();
      if (nextW === width && nextH === height && nextDpr === dpr) return;

      width = nextW;
      height = nextH;
      dpr = nextDpr;

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      computeLayout(width, height);
      drawRace(0);
    }

    /* ----- Vector Drawing Helpers ----- */
    function drawCrownIcon(c, cx, cy, size, color) {
      c.save();
      c.translate(cx, cy);
      var hw = size * 0.62;
      var hh = size * 0.44;
      c.beginPath();
      c.moveTo(-hw, hh);
      c.lineTo(-hw * 0.88, -hh * 0.55);
      c.lineTo(-hw * 0.32, hh * 0.12);
      c.lineTo(0, -hh);
      c.lineTo(hw * 0.32, hh * 0.12);
      c.lineTo(hw * 0.88, -hh * 0.55);
      c.lineTo(hw, hh);
      c.closePath();
      c.fillStyle = color;
      c.fill();
      c.restore();
    }

    function drawVehicleNode(c, x, y, tier, stretchPx, blinkBoost, isFinished) {
      c.save();
      c.translate(x, y);

      // Soft outer halo (restrained, crisp telemetry glow)
      var haloR = tier.mode === 'apex' ? 18 : tier.mode === 'god' ? 16 + blinkBoost * 6 : 12;
      var haloGrad = c.createRadialGradient(0, 0, 1, 0, 0, haloR);
      haloGrad.addColorStop(0, rgba(tier.rgb, isFinished ? 0.42 : 0.55 + blinkBoost * 0.3));
      haloGrad.addColorStop(0.5, rgba(tier.rgb, 0.16));
      haloGrad.addColorStop(1, rgba(tier.rgb, 0));
      c.fillStyle = haloGrad;
      c.beginPath();
      c.arc(0, 0, haloR, 0, Math.PI * 2);
      c.fill();

      // Velocity-proportional motion stretch cone behind the node (Apple §11)
      if (!isFinished && stretchPx > 4) {
        var streakGrad = c.createLinearGradient(-stretchPx, 0, 4, 0);
        streakGrad.addColorStop(0, rgba(tier.rgb, 0));
        streakGrad.addColorStop(0.65, rgba(tier.rgb, 0.35 + blinkBoost * 0.25));
        streakGrad.addColorStop(1, rgba(tier.accentRgb, 0.85));
        c.fillStyle = streakGrad;
        c.beginPath();
        c.moveTo(4, 0);
        c.lineTo(-stretchPx, -3.5);
        c.lineTo(-stretchPx, 3.5);
        c.closePath();
        c.fill();
      }

      // Aerodynamic telemetry chevron body
      var nose = tier.mode === 'apex' ? 8.5 : tier.mode === 'god' ? 7.8 : 6.8;
      var tail = -6.5;
      var wing = tier.mode === 'apex' ? 5.2 : 4.6;
      c.beginPath();
      c.moveTo(nose, 0);
      c.lineTo(tail, -wing);
      c.lineTo(tail + 2.6, 0);
      c.lineTo(tail, wing);
      c.closePath();
      c.fillStyle = tier.colorHex;
      c.fill();

      // Specular white-hot leading core
      c.beginPath();
      c.arc(1.2, 0, tier.mode === 'apex' ? 2.4 : 1.9, 0, Math.PI * 2);
      c.fillStyle = '#ffffff';
      c.fill();

      c.restore();
    }

    function drawFinishBanner(c, tier, trackRight, trackY, revealProgress, isCompact, isApex) {
      if (revealProgress <= 0.01) return;

      c.save();
      c.globalAlpha = clamp(revealProgress, 0, 1);

      var slideOffset = (1 - revealProgress) * 10;
      var labelText = tier.finishBanner;
      var rankText = tier.rankLabel;

      c.font = '700 ' + (isCompact ? 10 : 10.5) + 'px ' + FONT_MONO;
      var mainW = c.measureText(labelText).width;
      var rankW = c.measureText(rankText).width;
      var crownSpace = isApex ? 17 : 0;
      var padX = 9;
      var pillW = Math.ceil(padX * 2 + rankW + 8 + crownSpace + mainW);
      var pillH = isCompact ? 19 : 21;
      var pillX = Math.round(trackRight - pillW - 6 + slideOffset);
      var pillY = Math.round(trackY - pillH * 0.5);

      // Glass pill backing
      traceRoundedRect(c, pillX, pillY, pillW, pillH, 5);
      c.fillStyle = isApex
        ? 'rgba(28, 20, 6, 0.92)'
        : tier.mode === 'god'
          ? 'rgba(18, 26, 6, 0.9)'
          : 'rgba(10, 14, 22, 0.88)';
      c.fill();

      c.lineWidth = isApex ? 1.2 : 1;
      c.strokeStyle = rgba(tier.rgb, isApex ? 0.88 : 0.55);
      c.stroke();

      // Rank badge text
      var cursorX = pillX + padX;
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillStyle = tier.colorHex;
      c.fillText(rankText, cursorX, trackY + 0.5);
      cursorX += rankW + 7;

      // Vector crown for APEX #1
      if (isApex) {
        drawCrownIcon(c, cursorX + 5.5, trackY - 0.5, 10, '#ffb000');
        cursorX += crownSpace;
      }

      // Main banner label
      c.fillStyle = isApex ? '#fff7dc' : '#f1f5f9';
      c.fillText(labelText, cursorX, trackY + 0.5);

      c.restore();
    }

    function drawRace(dt) {
      if (width < 1 || height < 1) return;

      var reduced = isReducedMotion();
      // In reduced-motion mode, freeze cleanly at the finish comparison moment
      var effectiveTime = reduced ? LOOP_DURATION - 0.05 : raceElapsed;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Volcanic Obsidian Telemetry Console Surface (aligned with site_v5.css)
      traceRoundedRect(ctx, 0.5, 0.5, width - 1, height - 1, 4);
      var bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#080a0f');
      bgGrad.addColorStop(1, '#050608');
      ctx.fillStyle = bgGrad;
      ctx.fill();

      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(245, 242, 235, 0.08)';
      ctx.stroke();

      // Subtle top translucent rim catchlight (Apple §12 material edge)
      ctx.beginPath();
      ctx.moveTo(8, 1.5);
      ctx.lineTo(width - 8, 1.5);
      ctx.strokeStyle = 'rgba(245, 242, 235, 0.11)';
      ctx.stroke();

      // 2. Top Telemetry Header Bar
      var headerMidY = layout.headerH * 0.5 + 1;
      var statusColor = reduced
        ? '#ffb000'
        : isPlaying
          ? '#c6ff00'
          : '#7b8494';

      // Static status beacon dot (purposeful state readout, never AI-slop pulsing)
      ctx.beginPath();
      ctx.arc(layout.padX + 6, headerMidY, 4, 0, Math.PI * 2);
      ctx.fillStyle = statusColor;
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '700 ' + (layout.isCompact ? 11.5 : 12.5) + 'px ' + FONT_MONO;
      ctx.fillStyle = '#f8fafc';
      var titleText = layout.isCompact
        ? '5-TIER AI RACE · 8 MISSIONS'
        : '5-TIER NEURAL AI TELEMETRY RACE  //  8-MISSION BENCHMARK';
      ctx.fillText(titleText, layout.padX + 18, headerMidY + 0.5);

      // Right-aligned live loop timer / mode badge
      ctx.textAlign = 'right';
      ctx.font = '600 ' + (layout.isCompact ? 10.5 : 11.5) + 'px ' + FONT_MONO;
      var clockText = reduced
        ? 'SNAPSHOT · REDUCED MOTION'
        : (isPlaying ? 'LOOP ' : 'PAUSED ') +
          effectiveTime.toFixed(1) +
          's / ' +
          LOOP_DURATION.toFixed(0) +
          's';
      ctx.fillStyle = reduced ? '#ffb000' : isPlaying ? 'rgba(226,232,240,0.82)' : '#94a3b8';
      ctx.fillText(clockText, width - layout.padX, headerMidY + 0.5);

      // Header bottom hairline divider
      var headerSepY = Math.floor(layout.headerH) + 0.5;
      ctx.beginPath();
      ctx.moveTo(layout.padX, headerSepY);
      ctx.lineTo(width - layout.padX, headerSepY);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.stroke();

      // 3. Mission Distance Scale (0/8 to 8/8 Missions) & Vertical Grid Lines
      var rulerY = layout.headerH + layout.rulerH * 0.5 + 2;
      var gridTop = layout.lanesTop - 2;
      var gridBottom =
        layout.lanesTop +
        AI_TIERS.length * layout.laneH +
        (AI_TIERS.length - 1) * layout.laneGap +
        2;

      ctx.font = '600 ' + (layout.isCompact ? 9.5 : 10) + 'px ' + FONT_MONO;
      ctx.textBaseline = 'middle';

      for (var m = 0; m <= TOTAL_MISSIONS; m += 1) {
        var frac = m / TOTAL_MISSIONS;
        var gx = Math.floor(layout.trackLeft + frac * layout.trackW) + 0.5;
        var isFinishLine = m === TOTAL_MISSIONS;

        // Vertical telemetry datum line
        ctx.beginPath();
        ctx.moveTo(gx, gridTop);
        ctx.lineTo(gx, gridBottom);
        if (isFinishLine) {
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = 'rgba(255, 176, 0, 0.42)';
          ctx.lineWidth = 1.25;
        } else {
          ctx.setLineDash([]);
          ctx.strokeStyle = m === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.055)';
          ctx.lineWidth = 1;
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Mission tick label
        var showLabel = !layout.isCompact || m % 2 === 0;
        if (showLabel) {
          ctx.textAlign = m === 0 ? 'left' : isFinishLine ? 'right' : 'center';
          ctx.fillStyle = isFinishLine ? '#ffb000' : 'rgba(148, 163, 184, 0.72)';
          var mLabel = isFinishLine
            ? layout.isCompact
              ? '8/8'
              : '8/8 Missions'
            : m + '/8';
          ctx.fillText(mLabel, gx, rulerY);
        }
      }

      // Subtle finish-gate completion ripple when APEX crosses 8/8 at 1.8s
      if (!reduced && effectiveTime >= 1.8 && effectiveTime < 2.35) {
        var pulseT = (effectiveTime - 1.8) / 0.55;
        var pulseAlpha = (1 - pulseT) * (1 - pulseT) * 0.65;
        var finishGx = Math.floor(layout.trackRight) + 0.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 176, 0, ' + pulseAlpha.toFixed(3) + ')';
        ctx.lineWidth = 2 + pulseT * 4;
        ctx.beginPath();
        ctx.moveTo(finishGx, gridTop);
        ctx.lineTo(finishGx, gridBottom);
        ctx.stroke();
        ctx.restore();
      }

      // Reset-fade envelope at the final 0.18s of the 12s loop for silky seamless cycling
      var resetEnvelope = 1;
      if (!reduced && effectiveTime > LOOP_DURATION - 0.18) {
        resetEnvelope = clamp((LOOP_DURATION - effectiveTime) / 0.18, 0.25, 1);
      }

      // 4. Render All 5 Futuristic Telemetry Lanes
      for (var i = 0; i < AI_TIERS.length; i += 1) {
        var tier = AI_TIERS[i];
        var st = laneStates[i];
        var rect = layout.laneRects[i];
        var kin = evaluateTierKinematics(tier, effectiveTime);

        // Advance interaction & banner springs (instant under reduced motion)
        if (reduced) {
          st.hoverSpring.v = hoveredLane === i ? 1 : 0;
          st.pressSpring.v = pressedLane === i ? 1 : 0;
          st.selectSpring.v = selectedLane === i ? 1 : 0;
          st.finishSpring.v = 1;
        } else if (dt > 0) {
          stepSpring(st.hoverSpring, hoveredLane === i ? 1 : 0, 0.16, dt);
          stepSpring(st.pressSpring, pressedLane === i ? 1 : 0, 0.1, dt);
          stepSpring(st.selectSpring, selectedLane === i ? 1 : 0, 0.24, dt);
          stepSpring(st.finishSpring, kin.finished ? 1 : 0, 0.3, dt);
        }

        var hoverAmt = clamp(st.hoverSpring.v, 0, 1);
        var pressAmt = clamp(st.pressSpring.v, 0, 1);
        var selectAmt = clamp(st.selectSpring.v, 0, 1);
        var finishReveal = clamp(st.finishSpring.v, 0, 1);

        // Lane Card Surface
        var cardInset = pressAmt * 1.1;
        traceRoundedRect(
          ctx,
          rect.x + cardInset,
          rect.y + cardInset * 0.5,
          rect.w - cardInset * 2,
          rect.h - cardInset,
          4
        );

        var isApex = tier.mode === 'apex';
        var baseBgAlpha = isApex ? 0.085 : 0.032;
        var activeBgBoost = hoverAmt * 0.045 + selectAmt * 0.065;
        ctx.fillStyle = rgba(tier.rgb, baseBgAlpha + activeBgBoost);
        ctx.fill();

        // Crisp lane border highlighting selected / hovered / APEX tier
        var borderAlpha =
          (isApex ? 0.28 : 0.09) + hoverAmt * 0.24 + selectAmt * 0.45 + pressAmt * 0.18;
        ctx.lineWidth = selectAmt > 0.3 ? 1.35 : 1;
        ctx.strokeStyle = rgba(tier.rgb, clamp(borderAlpha, 0.08, 0.9));
        ctx.stroke();

        // Left vertical tier accent spine
        var spineH = lerp(rect.h * 0.48, rect.h - 10, Math.max(hoverAmt, selectAmt, isApex ? 0.5 : 0));
        traceRoundedRect(
          ctx,
          rect.x + 3,
          rect.y + (rect.h - spineH) * 0.5,
          3.2,
          spineH,
          2
        );
        ctx.fillStyle = tier.colorHex;
        ctx.fill();

        // Compute track Y center and text layout coordinates
        var trackY;
        var trackH;
        if (layout.isCompact) {
          var topRowY = rect.y + 14;
          trackY = rect.y + rect.h - 15;
          trackH = 11;

          // Compact Upper Left: Tier Name + Price Pill
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = '700 11.5px ' + FONT_SANS;
          ctx.fillStyle = isApex ? '#fff7dc' : '#f5f2eb';
          ctx.fillText(tier.shortName, rect.x + 12, topRowY);

          var nameW = ctx.measureText(tier.shortName).width;
          drawPricePill(ctx, rect.x + 18 + nameW, topRowY, tier);

          // Compact Upper Right: Live Speed + Elapsed Sim Time
          var compactSpeedStr = formatSpeedReadout(tier, kin, reduced);
          var compactTimeStr = formatTimeReadout(tier, kin, reduced);
          ctx.textAlign = 'right';
          ctx.font = '700 11px ' + FONT_MONO;
          ctx.fillStyle = tier.colorHex;
          ctx.fillText(compactSpeedStr + '  ' + compactTimeStr, rect.x + rect.w - 10, topRowY);

          // Compact Sub-meta directly under title
          if (rect.h >= 56) {
            ctx.textAlign = 'left';
            ctx.font = '500 9.5px ' + FONT_MONO;
            ctx.fillStyle = 'rgba(152, 160, 176, 0.82)';
            ctx.fillText(tier.metaSpec, rect.x + 12, topRowY + 14);
          }
        } else {
          trackY = rect.y + rect.h * 0.5;
          trackH = rect.h >= 58 ? 14 : 12;

          var labelX = rect.x + 14;
          var line1Y = rect.y + Math.round(rect.h * 0.34);
          var line2Y = rect.y + Math.round(rect.h * 0.71);

          // Desktop Left Column (clipped safely to never collide with track)
          ctx.save();
          ctx.beginPath();
          ctx.rect(rect.x + 8, rect.y, layout.labelColW - 4, rect.h);
          ctx.clip();

          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.font = '700 ' + (layout.isMedium ? 11.5 : 12.5) + 'px ' + FONT_SANS;
          ctx.fillStyle = isApex ? '#fff7dc' : '#f5f2eb';
          var titleDisplay = layout.isMedium ? tier.shortName : tier.name;
          ctx.fillText(titleDisplay, labelX, line1Y);

          var measuredNameW = ctx.measureText(titleDisplay).width;
          drawPricePill(ctx, labelX + measuredNameW + 7, line1Y, tier);

          // Desktop Left Sub-line: Exact Benchmark Spec
          ctx.font = '500 ' + (layout.isMedium ? 9.5 : 10) + 'px ' + FONT_MONO;
          ctx.fillStyle = 'rgba(152, 160, 176, 0.84)';
          ctx.fillText(tier.metaSpec, labelX, line2Y);
          ctx.restore();

          // Desktop Right Column: Real-Time Speed (m/s) + Elapsed Sim Time + Missions
          var rightX = layout.telemetryRight;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';

          ctx.font = '700 ' + (layout.isMedium ? 12 : 13) + 'px ' + FONT_MONO;
          ctx.fillStyle = tier.colorHex;
          ctx.fillText(formatSpeedReadout(tier, kin, reduced), rightX, line1Y);

          var missionDone = kin.finished
            ? TOTAL_MISSIONS
            : Math.min(TOTAL_MISSIONS - 1, Math.floor(kin.progress * TOTAL_MISSIONS));
          var timeLine = formatTimeReadout(tier, kin, reduced) + ' · ' + missionDone + '/8';
          ctx.font = '600 ' + (layout.isMedium ? 9.5 : 10) + 'px ' + FONT_MONO;
          ctx.fillStyle = kin.finished ? '#f5f2eb' : 'rgba(152, 160, 176, 0.86)';
          ctx.fillText(timeLine, rightX, line2Y);
        }

        // 5. Recessed Telemetry Track Channel
        var trackTopY = trackY - trackH * 0.5;
        traceRoundedRect(ctx, layout.trackLeft, trackTopY, layout.trackW, trackH, trackH * 0.5);
        ctx.fillStyle = 'rgba(2, 6, 14, 0.72)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.065)';
        ctx.stroke();

        // Passed mission waypoint micro-nodes inside track
        var nodeX = layout.trackLeft + kin.progress * layout.trackW;
        for (var wp = 1; wp < TOTAL_MISSIONS; wp += 1) {
          var wpFrac = wp / TOTAL_MISSIONS;
          var wpX = layout.trackLeft + wpFrac * layout.trackW;
          var passed = kin.progress >= wpFrac;
          ctx.beginPath();
          ctx.arc(wpX, trackY, passed ? 2 : 1.3, 0, Math.PI * 2);
          ctx.fillStyle = passed ? rgba(tier.rgb, 0.65) : 'rgba(148, 163, 184, 0.2)';
          ctx.fill();
        }

        // Reduced-motion static comparison snapshot: show proportional "At APEX Finish (<30s)" bar
        if (reduced) {
          var atApexFrac = clamp(1.8 / tier.finishTime, 0, 1);
          var snapW = Math.max(8, atApexFrac * layout.trackW);
          traceRoundedRect(ctx, layout.trackLeft, trackTopY + 1, snapW, trackH - 2, (trackH - 2) * 0.5);
          var snapGrad = ctx.createLinearGradient(layout.trackLeft, 0, layout.trackLeft + snapW, 0);
          snapGrad.addColorStop(0, rgba(tier.rgb, 0.22));
          snapGrad.addColorStop(1, rgba(tier.rgb, isApex ? 0.85 : 0.62));
          ctx.fillStyle = snapGrad;
          ctx.fill();

          // Position vehicle node cleanly at its snapshot comparison marker to prove the speed gap!
          var snapNodeX = layout.trackLeft + atApexFrac * layout.trackW;
          drawVehicleNode(ctx, snapNodeX, trackY, tier, 0, 0, isApex);

          // Render crisp finish comparison badge on the right of the lane
          drawFinishBanner(ctx, tier, layout.trackRight, trackY, 1, layout.isCompact, isApex);
          continue;
        }

        // 6. Active Motion Progress Ribbon & Tier-Specific Visual Signatures
        ctx.save();
        ctx.globalAlpha = resetEnvelope;

        var fillW = Math.max(0, nodeX - layout.trackLeft);
        if (fillW > 2) {
          traceRoundedRect(ctx, layout.trackLeft, trackTopY + 1, fillW, trackH - 2, (trackH - 2) * 0.5);
          var ribbonGrad = ctx.createLinearGradient(layout.trackLeft, 0, nodeX, 0);
          if (isApex) {
            ribbonGrad.addColorStop(0, 'rgba(255, 176, 0, 0.14)');
            ribbonGrad.addColorStop(0.6, 'rgba(255, 176, 0, 0.42)');
            ribbonGrad.addColorStop(1, 'rgba(255, 224, 138, 0.92)');
          } else if (tier.mode === 'god') {
            ribbonGrad.addColorStop(0, 'rgba(198, 255, 0, 0.10)');
            ribbonGrad.addColorStop(0.7, 'rgba(198, 255, 0, 0.36)');
            ribbonGrad.addColorStop(1, 'rgba(228, 255, 128, 0.88)');
          } else {
            ribbonGrad.addColorStop(0, rgba(tier.rgb, 0.08));
            ribbonGrad.addColorStop(1, rgba(tier.rgb, kin.finished ? 0.32 : 0.58));
          }
          ctx.fillStyle = ribbonGrad;
          ctx.fill();
        }

        // GOD AI Signature: Lag-Blink Warp-Dash Flash & Afterimage Echoes
        if (tier.mode === 'god') {
          if (!kin.finished && kin.blinkStrength > 0.35 && effectiveTime - st.lastBlinkEmit > 0.09) {
            st.lastBlinkEmit = effectiveTime;
            st.blinkGhosts.push({
              x: Math.max(layout.trackLeft + 8, nodeX - 24),
              targetX: nodeX,
              age: 0,
              life: 0.34
            });
          }

          for (var g = st.blinkGhosts.length - 1; g >= 0; g -= 1) {
            var ghost = st.blinkGhosts[g];
            if (isPlaying && dt > 0) ghost.age += dt;
            if (ghost.age >= ghost.life) {
              st.blinkGhosts.splice(g, 1);
              continue;
            }
            var gAlpha = (1 - ghost.age / ghost.life) * 0.72;
            // Razor-thin horizontal warp-dash flash beam
            ctx.strokeStyle = 'rgba(198, 255, 0, ' + gAlpha.toFixed(3) + ')';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(ghost.x, trackY);
            ctx.lineTo(ghost.targetX, trackY);
            ctx.stroke();

            // Decaying afterimage echo chevron
            ctx.fillStyle = 'rgba(198, 255, 0, ' + (gAlpha * 0.65).toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(ghost.x + 6, trackY);
            ctx.lineTo(ghost.x - 5, trackY - 4);
            ctx.lineTo(ghost.x - 2.5, trackY);
            ctx.lineTo(ghost.x - 5, trackY + 4);
            ctx.closePath();
            ctx.fill();
          }

          // Subtle live "BLINK" micro-tag above track during dash
          if (!kin.finished && kin.blinkStrength > 0.45) {
            ctx.font = '700 8.5px ' + FONT_MONO;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillStyle = 'rgba(198, 255, 0, ' + (0.65 + kin.blinkStrength * 0.35).toFixed(2) + ')';
            ctx.fillText('LAG-BLINK', clamp(nodeX, layout.trackLeft + 30, layout.trackRight - 30), trackTopY - 2);
          }
        }

        // APEX Mode Signature: Quantum-Freeze Phase-Slice Trail
        if (isApex) {
          if (!kin.finished && effectiveTime - st.lastQuantumEmit > 0.055) {
            st.lastQuantumEmit = effectiveTime;
            st.quantumSlices.push({
              x: nodeX,
              age: 0,
              life: 0.95
            });
          }

          for (var q = st.quantumSlices.length - 1; q >= 0; q -= 1) {
            var slice = st.quantumSlices[q];
            if (isPlaying && dt > 0) slice.age += dt;
            if (slice.age >= slice.life) {
              st.quantumSlices.splice(q, 1);
              continue;
            }
            var qProg = slice.age / slice.life;
            var qAlpha = (1 - qProg) * (1 - qProg) * 0.85;
            var qHalfH = (trackH * 0.5 + 3) * (1 - qProg * 0.35);

            // Crystallized quantum phase tick frozen along APEX trajectory
            ctx.strokeStyle = 'rgba(255, 224, 138, ' + qAlpha.toFixed(3) + ')';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(slice.x, trackY - qHalfH);
            ctx.lineTo(slice.x, trackY + qHalfH);
            ctx.stroke();

            // Subtle diamond prism glint on fresh slices
            if (qProg < 0.45) {
              ctx.fillStyle = 'rgba(255, 176, 0, ' + (qAlpha * 0.7).toFixed(3) + ')';
              ctx.fillRect(slice.x - 1.5, trackY - 1.5, 3, 3);
            }
          }
        }

        // Glowing Aerodynamic Vehicle Node
        var motionStretch = kin.finished
          ? 0
          : clamp((kin.speedMs / 36) * 9 + kin.blinkStrength * 26, 8, 56);
        var visualNodeX = kin.finished ? layout.trackRight - 2 : nodeX;
        drawVehicleNode(ctx, visualNodeX, trackY, tier, motionStretch, kin.blinkStrength, kin.finished);

        // Materializing Finish Banner (APEX gets #1 + Crown + "8/8 FINISHED" first at 1.8s!)
        if (kin.finished) {
          drawFinishBanner(ctx, tier, layout.trackRight, trackY, finishReveal, layout.isCompact, isApex);
        }

        ctx.restore();
      }

      // 7. Bottom Footer: 12-Second Loop Progress Bar & Tier Finish Ticks + Interactive Hint
      var footerY = height - layout.footerH * 0.5 - 1;
      var barLeft = layout.padX;
      var barW = layout.isCompact ? width - layout.padX * 2 : Math.min(300, width * 0.32);
      var barY = footerY;

      // Loop progress rail
      traceRoundedRect(ctx, barLeft, barY - 2, barW, 4, 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fill();

      var loopFrac = reduced ? 1 : clamp(effectiveTime / LOOP_DURATION, 0, 1);
      if (loopFrac > 0) {
        traceRoundedRect(ctx, barLeft, barY - 2, Math.max(4, barW * loopFrac), 4, 2);
        var footGrad = ctx.createLinearGradient(barLeft, 0, barLeft + barW, 0);
        footGrad.addColorStop(0, '#ffb000');
        footGrad.addColorStop(0.32, '#c6ff00');
        footGrad.addColorStop(1, '#38bdf8');
        ctx.fillStyle = footGrad;
        ctx.fill();
      }

      // Tier finish timestamp ticks along the 12s progress rail
      for (var tIdx = 0; tIdx < AI_TIERS.length; tIdx += 1) {
        var tickX = barLeft + (AI_TIERS[tIdx].finishTime / LOOP_DURATION) * barW;
        ctx.fillStyle = AI_TIERS[tIdx].colorHex;
        ctx.fillRect(Math.round(tickX) - 1, barY - 4.5, 2, 9);
      }

      // Interactive status / click hint (right side on desktop/tablet)
      if (!layout.isCompact) {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.font = '500 10.5px ' + FONT_MONO;
        if (selectedLane >= 0) {
          var selTier = AI_TIERS[selectedLane];
          ctx.fillStyle = selTier.colorHex;
          ctx.fillText(
            'SELECTED: ' + selTier.name + ' (' + selTier.priceLabel + ')',
            width - layout.padX,
            footerY
          );
        } else {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
          ctx.fillText('Click any lane to select AI tier', width - layout.padX, footerY);
        }
      }
    }

    function drawPricePill(c, x, cy, tier) {
      c.save();
      c.font = '700 9.5px ' + FONT_MONO;
      var textW = c.measureText(tier.priceLabel).width;
      var pw = Math.ceil(textW + 10);
      var ph = 16;
      traceRoundedRect(c, x, cy - ph * 0.5, pw, ph, 4);
      c.fillStyle = rgba(tier.rgb, tier.mode === 'apex' ? 0.2 : 0.13);
      c.fill();
      c.lineWidth = 1;
      c.strokeStyle = rgba(tier.rgb, 0.42);
      c.stroke();

      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = tier.mode === 'baseline' ? '#cbd5e1' : tier.colorHex;
      c.fillText(tier.priceLabel, x + pw * 0.5, cy + 0.5);
      c.restore();
    }

    function formatSpeedReadout(tier, kin, reduced) {
      if (reduced || kin.finished) {
        return tier.mode === 'apex' ? 'QUANTUM' : tier.speedUnitText;
      }
      return Math.round(kin.speedMs) + ' m/s';
    }

    function formatTimeReadout(tier, kin, reduced) {
      if (reduced || kin.finished) {
        return tier.realTimeText;
      }
      return kin.simElapsed.toFixed(1) + 's';
    }

    function hasActiveUiSprings() {
      for (var i = 0; i < laneStates.length; i += 1) {
        var st = laneStates[i];
        var hTarget = hoveredLane === i ? 1 : 0;
        var pTarget = pressedLane === i ? 1 : 0;
        var sTarget = selectedLane === i ? 1 : 0;
        if (
          Math.abs(st.hoverSpring.v - hTarget) > 0.002 ||
          Math.abs(st.pressSpring.v - pTarget) > 0.002 ||
          Math.abs(st.selectSpring.v - sTarget) > 0.002 ||
          Math.abs(st.hoverSpring.vel) > 0.002 ||
          Math.abs(st.pressSpring.vel) > 0.002 ||
          Math.abs(st.selectSpring.vel) > 0.002
        ) {
          return true;
        }
      }
      return false;
    }

    function tick(now) {
      var reduced = isReducedMotion();
      var shouldAdvanceRace = isPlaying && isVisible && isTabVisible && !reduced;
      var shouldRunSprings = !reduced && isVisible && isTabVisible && hasActiveUiSprings();

      if (!shouldAdvanceRace && !shouldRunSprings) {
        rafId = 0;
        return;
      }

      var dt = lastTs ? Math.min((now - lastTs) / 1000, 0.05) : 0.016;
      lastTs = now;

      if (shouldAdvanceRace) {
        raceElapsed += dt;
        if (raceElapsed >= LOOP_DURATION) {
          raceElapsed = raceElapsed % LOOP_DURATION;
          resetRaceEffects();
        }
      }

      drawRace(dt);
      rafId = window.requestAnimationFrame(tick);
    }

    function ensureLoop() {
      if (isReducedMotion()) {
        stopLoop();
        drawRace(0);
        return;
      }
      if (rafId || !isVisible || !isTabVisible) return;
      if (!isPlaying && !hasActiveUiSprings()) return;
      lastTs = 0;
      rafId = window.requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    /* ----- Hit-Testing & Fluid Pointer / Keyboard Interaction ----- */
    function hitTestLane(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      var x = clientX - rect.left;
      var y = clientY - rect.top;
      for (var i = 0; i < layout.laneRects.length; i += 1) {
        var r = layout.laneRects[i];
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          return i;
        }
      }
      return -1;
    }

    function selectLane(laneIndex) {
      if (laneIndex < 0 || laneIndex >= AI_TIERS.length) return;
      selectedLane = laneIndex;
      var tier = AI_TIERS[laneIndex];
      var sku = resolveSkuForTier(tier);

      window.dispatchEvent(
        new CustomEvent('neon:select-ai', {
          detail: {
            sku: sku,
            laneIndex: laneIndex,
            id: tier.id,
            name: tier.name,
            price: tier.priceLabel
          }
        })
      );

      if (isReducedMotion()) {
        drawRace(0);
      } else {
        ensureLoop();
      }
    }

    canvas.addEventListener('pointermove', function (e) {
      var hit = hitTestLane(e.clientX, e.clientY);
      if (hit !== hoveredLane) {
        hoveredLane = hit;
        canvas.style.cursor = hit >= 0 ? 'pointer' : 'default';
        if (isReducedMotion()) {
          drawRace(0);
        } else {
          ensureLoop();
        }
      }
      if (pointerDownLane >= 0 && hit !== pointerDownLane) {
        pressedLane = -1;
        if (isReducedMotion()) drawRace(0);
        else ensureLoop();
      } else if (pointerDownLane >= 0 && hit === pointerDownLane && pressedLane !== pointerDownLane) {
        pressedLane = pointerDownLane;
        if (isReducedMotion()) drawRace(0);
        else ensureLoop();
      }
    });

    canvas.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      var hit = hitTestLane(e.clientX, e.clientY);
      pointerDownLane = hit;
      pressedLane = hit;
      if (hit >= 0) {
        if (isReducedMotion()) drawRace(0);
        else ensureLoop();
      }
    });

    canvas.addEventListener('pointerup', function (e) {
      var hit = hitTestLane(e.clientX, e.clientY);
      var shouldCommit = pointerDownLane >= 0 && hit === pointerDownLane;
      pointerDownLane = -1;
      pressedLane = -1;
      if (shouldCommit) {
        selectLane(hit);
      } else if (isReducedMotion()) {
        drawRace(0);
      } else {
        ensureLoop();
      }
    });

    canvas.addEventListener('pointerleave', function () {
      hoveredLane = -1;
      pressedLane = -1;
      pointerDownLane = -1;
      canvas.style.cursor = 'default';
      if (isReducedMotion()) drawRace(0);
      else ensureLoop();
    });

    canvas.addEventListener('pointercancel', function () {
      pressedLane = -1;
      pointerDownLane = -1;
      if (isReducedMotion()) drawRace(0);
      else ensureLoop();
    });

    // Keyboard accessibility (Emil frequency gate: crisp instant selection response)
    if (!canvas.hasAttribute('tabindex')) {
      canvas.setAttribute('tabindex', '0');
    }
    if (!canvas.hasAttribute('role')) {
      canvas.setAttribute('role', 'region');
    }
    if (!canvas.hasAttribute('aria-label')) {
      canvas.setAttribute(
        'aria-label',
        'Interactive 5-Tier Neural AI Speed Race Visualizer comparing Built-in AutoPilot, Normal AI, Crazy AI, GOD AI, and APEX Mode across 8 missions. Press Arrow keys and Enter to select a tier.'
      );
    }

    canvas.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        hoveredLane = (hoveredLane + 1) % AI_TIERS.length;
        if (isReducedMotion()) drawRace(0);
        else ensureLoop();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        hoveredLane = hoveredLane <= 0 ? AI_TIERS.length - 1 : hoveredLane - 1;
        if (isReducedMotion()) drawRace(0);
        else ensureLoop();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectLane(hoveredLane >= 0 ? hoveredLane : 4);
      }
    });

    /* ----- Controls & Public API Methods ----- */
    function syncToggleButton() {
      var btn = document.getElementById('race-toggle-btn');
      if (!btn) return;
      var running = isPlaying && !isReducedMotion();
      btn.setAttribute('aria-pressed', running ? 'false' : 'true');
      btn.setAttribute('data-state', running ? 'playing' : 'paused');

      var isZh =
        (document.documentElement.getAttribute('data-lang') || document.documentElement.lang || '')
          .toLowerCase()
          .indexOf('zh') === 0;
      var pauseLabel = btn.getAttribute('data-label-pause') || (isZh ? '暫停競賽' : 'Pause');
      var playLabel = btn.getAttribute('data-label-play') || (isZh ? '繼續競賽' : 'Resume');
      var labelNode = btn.querySelector('[data-race-toggle-label], .btn-label');
      if (labelNode) {
        labelNode.textContent = running ? pauseLabel : playLabel;
      } else if (btn.children.length === 0) {
        btn.textContent = running ? pauseLabel : playLabel;
      }
    }

    function replayRace() {
      raceElapsed = 0;
      resetRaceEffects();
      userPaused = false;
      if (isReducedMotion()) {
        isPlaying = false;
        syncToggleButton();
        drawRace(0);
        return false;
      }
      isPlaying = true;
      syncToggleButton();
      drawRace(0);
      ensureLoop();
      return true;
    }

    function toggleRace(forcePlay) {
      if (isReducedMotion()) {
        isPlaying = false;
        userPaused = true;
        syncToggleButton();
        drawRace(0);
        return false;
      }
      var nextState = typeof forcePlay === 'boolean' ? forcePlay : !isPlaying;
      isPlaying = nextState;
      userPaused = !nextState;
      syncToggleButton();
      if (isPlaying) {
        ensureLoop();
      } else {
        drawRace(0);
      }
      return isPlaying;
    }

    // Bind optional DOM buttons safely
    var replayBtn = document.getElementById('race-replay-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', function () {
        replayRace();
      });
    }

    var toggleBtn = document.getElementById('race-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        toggleRace();
      });
    }

    // Auto-pause offscreen & launch dramatically from t=0 on first reveal
    if (typeof IntersectionObserver === 'function') {
      var io = new IntersectionObserver(
        function (entries) {
          if (!entries || !entries.length) return;
          isVisible = entries[0].isIntersecting;
          if (isVisible) {
            if (!hasStartedOnce) {
              hasStartedOnce = true;
              raceElapsed = 0;
              resetRaceEffects();
            }
            if (!userPaused && !isReducedMotion()) {
              isPlaying = true;
            }
            syncToggleButton();
            drawRace(0);
            ensureLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.08 }
      );
      io.observe(canvas);
    } else {
      isVisible = true;
      hasStartedOnce = true;
    }

    document.addEventListener('visibilitychange', function () {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        ensureLoop();
      } else {
        stopLoop();
      }
    });

    if (typeof ResizeObserver === 'function') {
      var ro = new ResizeObserver(function () {
        resize();
      });
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }

    onReducedMotionChange(function (reduced) {
      if (reduced) {
        isPlaying = false;
        stopLoop();
        syncToggleButton();
        drawRace(0);
      } else {
        isPlaying = !userPaused;
        syncToggleButton();
        drawRace(0);
        ensureLoop();
      }
    });

    // Re-sync play/pause label if page switches EN <-> 繁體中文
    window.addEventListener('neon:lang-change', function () {
      syncToggleButton();
    });

    syncToggleButton();
    resize();
    if (isVisible && isPlaying && !isReducedMotion()) {
      ensureLoop();
    } else {
      drawRace(0);
    }

    return {
      replayRace: replayRace,
      toggleRace: toggleRace,
      resize: resize
    };
  }

  /* ------------------------------------------------------------------------
     3. Bootstrap & Public API (window.NeonHeroFX)
     ------------------------------------------------------------------------ */
  var raceController = null;

  function publicReplayRace() {
    if (raceController) return raceController.replayRace();
    return false;
  }

  function publicToggleRace(forcePlay) {
    if (raceController) return raceController.toggleRace(forcePlay);
    return false;
  }

  window.NeonHeroFX = {
    replayRace: publicReplayRace,
    toggleRace: publicToggleRace
  };

  function init() {
    var heroCanvas = document.getElementById('hero-fx-canvas');
    if (heroCanvas) {
      createHeroAmbientFX(heroCanvas);
    }

    var raceCanvas = document.getElementById('ai-race-canvas');
    if (raceCanvas) {
      raceController = createAIRaceVisualizer(raceCanvas);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
