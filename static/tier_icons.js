/**
 * GTA NEON CITY (newgod.vip) — Bespoke Architectural Vector Iconography
 * Pure Vanilla JS, DOM-only createElementNS SVG builders (24x24 viewBox).
 * Palette: Obsidian (#050608), Ivory (#f5f2eb), Acid-Lime (#c6ff00),
 *          Hyper-Amber (#ffb000), Ice (#38bdf8).
 */
(function (global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  var PALETTE = Object.freeze({
    obsidian: '#050608',
    ivory: '#f5f2eb',
    lime: '#c6ff00',
    amber: '#ffb000',
    ice: '#38bdf8'
  });

  var TIER_META = Object.freeze({
    ai_model1_normal: Object.freeze({
      tier: 1,
      motif: 'precision-lane-reticle',
      color: PALETTE.ice,
      accent: PALETTE.ivory
    }),
    ai_model2_crazy: Object.freeze({
      tier: 2,
      motif: 'twin-apex-drift-chevrons',
      color: PALETTE.amber,
      accent: PALETTE.lime
    }),
    ai_model3_god: Object.freeze({
      tier: 3,
      motif: 'hyper-velocity-warp-bolt',
      color: PALETTE.lime,
      accent: PALETTE.ice
    }),
    ai_model4_apex: Object.freeze({
      tier: 4,
      motif: 'quantum-prism-crown',
      color: PALETTE.lime,
      accent: PALETTE.amber,
      highlight: PALETTE.ivory
    })
  });

  /**
   * Create an SVG element in the W3C SVG namespace with explicit attributes.
   */
  function svgEl(tag, attrs, parent) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var val = attrs[key];
        if (val !== undefined && val !== null && val !== false) {
          node.setAttribute(key, String(val));
        }
      }
    }
    if (parent) {
      parent.appendChild(node);
    }
    return node;
  }

  /**
   * Normalize flexible caller options into a consistent spec object.
   */
  function normalizeOptions(rawOpts, defaults) {
    var opts = {};
    if (typeof rawOpts === 'number' && isFinite(rawOpts) && rawOpts > 0) {
      opts.size = rawOpts;
    } else if (typeof rawOpts === 'string') {
      var trimmed = rawOpts.trim();
      if (
        trimmed === 'currentColor' ||
        trimmed.charAt(0) === '#' ||
        trimmed.indexOf('rgb(') === 0 ||
        trimmed.indexOf('rgba(') === 0 ||
        trimmed.indexOf('hsl(') === 0 ||
        trimmed.indexOf('var(') === 0
      ) {
        opts.color = trimmed;
      } else if (trimmed.length > 0) {
        opts.className = trimmed;
      }
    } else if (rawOpts && typeof rawOpts === 'object') {
      opts = rawOpts;
    }

    var size = opts.size !== undefined ? opts.size : 24;
    var width = opts.width !== undefined ? opts.width : size;
    var height = opts.height !== undefined ? opts.height : size;
    var monochrome = Boolean(opts.monochrome);

    var hasExplicitColor = typeof opts.color === 'string' && opts.color.length > 0;
    var defaultColor = defaults && defaults.color ? defaults.color : 'currentColor';
    var defaultAccent = defaults && defaults.accent ? defaults.accent : defaultColor;
    var defaultHighlight = defaults && defaults.highlight ? defaults.highlight : PALETTE.ivory;

    var color = hasExplicitColor ? opts.color : (monochrome ? 'currentColor' : defaultColor);
    var accent;
    if (typeof opts.accent === 'string' && opts.accent.length > 0) {
      accent = opts.accent;
    } else if (typeof opts.secondary === 'string' && opts.secondary.length > 0) {
      accent = opts.secondary;
    } else if (monochrome || hasExplicitColor) {
      accent = color;
    } else {
      accent = defaultAccent;
    }

    var highlight = monochrome || hasExplicitColor ? color : defaultHighlight;

    return {
      width: width,
      height: height,
      color: color,
      accent: accent,
      highlight: highlight,
      strokeWidth: opts.strokeWidth !== undefined ? opts.strokeWidth : 1.65,
      className: typeof opts.className === 'string' ? opts.className.trim() : '',
      ariaLabel: typeof opts.ariaLabel === 'string' ? opts.ariaLabel.trim() : '',
      title: typeof opts.title === 'string' ? opts.title.trim() : ''
    };
  }

  /**
   * Build the root 24x24 <svg> container with accessible metadata.
   */
  function createRoot(name, cfg) {
    var classes = 'neon-icon neon-icon--' + name;
    if (cfg.className) {
      classes += ' ' + cfg.className;
    }

    var attrs = {
      viewBox: '0 0 24 24',
      width: cfg.width,
      height: cfg.height,
      fill: 'none',
      class: classes,
      'data-neon-icon': name,
      focusable: 'false'
    };

    var label = cfg.ariaLabel || cfg.title;
    if (label) {
      attrs.role = 'img';
      attrs['aria-label'] = label;
    } else {
      attrs['aria-hidden'] = 'true';
    }

    var svg = svgEl('svg', attrs);
    if (cfg.title) {
      var titleEl = svgEl('title', null, svg);
      titleEl.textContent = cfg.title;
    }
    return svg;
  }

  /* =========================================================================
   * AI TIER EMBLEMS (4 Signature Architectural Vectors)
   * ========================================================================= */

  /**
   * ai_model1_normal — Precision Lane Reticle
   * Optical HUD brackets, converging perspective lane corridor, calibrated lock core.
   */
  function buildAiModel1Normal(rawOpts) {
    var cfg = normalizeOptions(rawOpts, TIER_META.ai_model1_normal);
    var svg = createRoot('ai_model1_normal', cfg);
    var sw = cfg.strokeWidth;

    // 4 architectural chamfered HUD corner brackets
    svgEl('path', {
      d: 'M3.5 8.2V5.5L5.5 3.5H8.2M15.8 3.5H18.5L20.5 5.5V8.2M20.5 15.8V18.5L18.5 20.5H15.8M8.2 20.5H5.5L3.5 18.5V15.8',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linecap': 'square',
      'stroke-linejoin': 'miter'
    }, svg);

    // Converging perspective autonomous lane corridor
    svgEl('polygon', {
      points: '7.2,19.5 10.4,13.6 13.6,13.6 16.8,19.5',
      fill: cfg.color,
      'fill-opacity': '0.15'
    }, svg);
    svgEl('path', {
      d: 'M7.2 19.5L10.4 13.6M16.8 19.5L13.6 13.6',
      stroke: cfg.color,
      'stroke-width': (sw * 0.85).toFixed(2),
      'stroke-linecap': 'square'
    }, svg);
    svgEl('path', {
      d: 'M12 19.5V16.2',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.78).toFixed(2),
      'stroke-linecap': 'square',
      'stroke-dasharray': '1.6 1.6'
    }, svg);

    // Calibrated optical target ring & cardinal reticle hairs
    svgEl('circle', {
      cx: '12',
      cy: '10.2',
      r: '4.1',
      stroke: cfg.color,
      'stroke-width': (sw * 0.92).toFixed(2)
    }, svg);
    svgEl('path', {
      d: 'M12 4.6V6.4M12 14V15.4M6.4 10.2H8.2M15.8 10.2H17.6',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.78).toFixed(2),
      'stroke-linecap': 'square'
    }, svg);

    // Razor optical lock diamond
    svgEl('polygon', {
      points: '12,8.5 13.7,10.2 12,11.9 10.3,10.2',
      fill: cfg.accent
    }, svg);

    return svg;
  }

  /**
   * ai_model2_crazy — Twin Apex Drift Chevrons
   * Nested high-slip drift wedges banking across an apex telemetry corridor.
   */
  function buildAiModel2Crazy(rawOpts) {
    var cfg = normalizeOptions(rawOpts, TIER_META.ai_model2_crazy);
    var svg = createRoot('ai_model2_crazy', cfg);
    var sw = cfg.strokeWidth;

    // Upper & lower kinetic drift track rails
    svgEl('path', {
      d: 'M3 4.25H11.5M3 19.75H11.5',
      stroke: cfg.color,
      'stroke-width': (sw * 0.72).toFixed(2),
      'stroke-opacity': '0.52',
      'stroke-linecap': 'square'
    }, svg);

    // Trailing slip-angle chevron
    svgEl('polygon', {
      points: '3.25,6.75 11.4,12 3.25,17.25 6.35,12',
      fill: cfg.color,
      'fill-opacity': '0.24',
      stroke: cfg.color,
      'stroke-width': (sw * 0.95).toFixed(2),
      'stroke-linejoin': 'miter'
    }, svg);

    // Leading apex attack chevron
    svgEl('polygon', {
      points: '10.2,4.6 19.3,12 10.2,19.4 13.5,12',
      fill: cfg.color,
      'fill-opacity': '0.16',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);

    // Acid-lime apex inner kinetic spine & forward lock pip
    svgEl('path', {
      d: 'M13.2 9.2L16.8 12L13.2 14.8',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.92).toFixed(2),
      'stroke-linecap': 'square',
      'stroke-linejoin': 'miter'
    }, svg);
    svgEl('rect', {
      x: '20.45',
      y: '11.25',
      width: '1.5',
      height: '1.5',
      transform: 'rotate(45 21.2 12)',
      fill: cfg.accent
    }, svg);

    return svg;
  }

  /**
   * ai_model3_god — Hyper-Velocity Warp Bolt
   * Relativistic plasma bolt slicing through split sonic warp-ring shockwaves.
   */
  function buildAiModel3God(rawOpts) {
    var cfg = normalizeOptions(rawOpts, TIER_META.ai_model3_god);
    var svg = createRoot('ai_model3_god', cfg);
    var sw = cfg.strokeWidth;

    // Split relativistic warp shockwave arcs
    svgEl('path', {
      d: 'M5.1 15.8A7.9 7.9 0 0 1 11.6 4.15',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.85).toFixed(2),
      'stroke-linecap': 'square'
    }, svg);
    svgEl('path', {
      d: 'M18.9 8.2A7.9 7.9 0 0 1 12.4 19.85',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.85).toFixed(2),
      'stroke-linecap': 'square'
    }, svg);

    // Horizontal hyper-velocity slipstream streaks
    svgEl('path', {
      d: 'M2.2 9.4H6.1M17.9 14.6H21.8',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.72).toFixed(2),
      'stroke-opacity': '0.72',
      'stroke-linecap': 'square'
    }, svg);

    // Faceted architectural warp bolt
    svgEl('polygon', {
      points: '14.5,2.4 6.2,13.1 11.6,13.1 9.5,21.6 17.8,10.9 12.4,10.9',
      fill: cfg.color,
      'fill-opacity': '0.22',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);

    // High-energy core discharge seam
    svgEl('path', {
      d: 'M13.2 5.9L9.8 11.5H12.9L10.8 18.1',
      stroke: cfg.highlight,
      'stroke-width': (sw * 0.62).toFixed(2),
      'stroke-opacity': '0.88',
      'stroke-linecap': 'square',
      'stroke-linejoin': 'miter'
    }, svg);

    return svg;
  }

  /**
   * ai_model4_apex — Quantum Prism Crown
   * Sovereign 3-spire crystalline prism crown beneath a levitating quantum shard.
   */
  function buildAiModel4Apex(rawOpts) {
    var cfg = normalizeOptions(rawOpts, TIER_META.ai_model4_apex);
    var svg = createRoot('ai_model4_apex', cfg);
    var sw = cfg.strokeWidth;

    // Floating quantum singularity diamond above the central peak
    svgEl('polygon', {
      points: '12,2 14.1,4.35 12,6.7 9.9,4.35',
      fill: cfg.accent,
      stroke: cfg.highlight,
      'stroke-width': (sw * 0.45).toFixed(2),
      'stroke-linejoin': 'miter'
    }, svg);

    // Translucent prism facets inside the crown
    svgEl('polygon', {
      points: '12,7.6 15.5,12.1 12,16.6 8.5,12.1',
      fill: cfg.color,
      'fill-opacity': '0.28'
    }, svg);
    svgEl('polygon', {
      points: '4.6,16.6 2.8,8.5 8.5,12.1 12,7.6 15.5,12.1 21.2,8.5 19.4,16.6',
      fill: cfg.color,
      'fill-opacity': '0.12',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);

    // Internal crystalline prism rib geometry
    svgEl('path', {
      d: 'M8.5 12.1L12 16.6L15.5 12.1M12 7.6V16.6',
      stroke: cfg.highlight,
      'stroke-width': (sw * 0.68).toFixed(2),
      'stroke-opacity': '0.78',
      'stroke-linejoin': 'miter'
    }, svg);

    // Sovereign beveled base plinth
    svgEl('polygon', {
      points: '4.8,18.7 19.2,18.7 18.2,21.2 5.8,21.2',
      fill: cfg.accent,
      'fill-opacity': '0.24',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.85).toFixed(2),
      'stroke-linejoin': 'miter'
    }, svg);

    // Wing spire telemetry micro-nodes
    svgEl('circle', { cx: '2.8', cy: '8.5', r: '1.15', fill: cfg.accent }, svg);
    svgEl('circle', { cx: '21.2', cy: '8.5', r: '1.15', fill: cfg.accent }, svg);

    return svg;
  }

  /* =========================================================================
   * ARCHITECTURAL UI & TACTICAL HUD ICONS (9 Utility Vectors)
   * ========================================================================= */

  /**
   * play — Faceted launch-play prism with subtle vertical telemetry rail.
   */
  function buildPlay(rawOpts) {
    var cfg = normalizeOptions(rawOpts);
    var svg = createRoot('play', cfg);
    var sw = cfg.strokeWidth;

    svgEl('line', {
      x1: '4.25',
      y1: '6.5',
      x2: '4.25',
      y2: '17.5',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.85).toFixed(2),
      'stroke-opacity': '0.5',
      'stroke-linecap': 'square'
    }, svg);

    svgEl('polygon', {
      points: '7.5,4.8 19.8,12 7.5,19.2',
      fill: cfg.color,
      'fill-opacity': '0.18',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);

    svgEl('path', {
      d: 'M10.2 9.2L15.0 12L10.2 14.8',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.72).toFixed(2),
      'stroke-opacity': '0.78',
      'stroke-linecap': 'square',
      'stroke-linejoin': 'miter'
    }, svg);

    return svg;
  }

  /**
   * fullscreen — Four-corner tactical viewport expansion frame with vector ticks.
   */
  function buildFullscreen(rawOpts) {
    var cfg = normalizeOptions(rawOpts);
    var svg = createRoot('fullscreen', cfg);
    var sw = cfg.strokeWidth;

    // 4 sharp outer corner brackets
    svgEl('path', {
      d: 'M3.5 8.75V3.5H8.75M15.25 3.5H20.5V8.75M20.5 15.25V20.5H15.25M8.75 20.5H3.5V15.25',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linecap': 'square',
      'stroke-linejoin': 'miter'
    }, svg);

    // Diagonal expansion vectors
    svgEl('path', {
      d: 'M8.8 8.8L4.2 4.2M15.2 8.8L19.8 4.2M8.8 15.2L4.2 19.8M15.2 15.2L19.8 19.8',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.78).toFixed(2),
      'stroke-opacity': '0.72',
      'stroke-linecap': 'square'
    }, svg);

    // Micro center optical crosshair
    svgEl('path', {
      d: 'M10.75 12H13.25M12 10.75V13.25',
      stroke: cfg.color,
      'stroke-width': (sw * 0.72).toFixed(2),
      'stroke-opacity': '0.55',
      'stroke-linecap': 'square'
    }, svg);

    return svg;
  }

  /**
   * shield — Chamfered armored security crest with internal verification chevron.
   */
  function buildShield(rawOpts) {
    var cfg = normalizeOptions(rawOpts);
    var svg = createRoot('shield', cfg);
    var sw = cfg.strokeWidth;

    svgEl('path', {
      d: 'M12 2.75L19.5 5.65V11.4C19.5 16.05 16.35 19.45 12 21.25C7.65 19.45 4.5 16.05 4.5 11.4V5.65L12 2.75Z',
      fill: cfg.color,
      'fill-opacity': '0.13',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);

    // Subtle vertical armor spine
    svgEl('line', {
      x1: '12',
      y1: '5.5',
      x2: '12',
      y2: '18.2',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.65).toFixed(2),
      'stroke-opacity': '0.28'
    }, svg);

    // Sharp tactical verification check inside crest
    svgEl('path', {
      d: 'M8.7 11.8L11.0 14.1L15.6 9.3',
      stroke: cfg.accent,
      'stroke-width': sw,
      'stroke-linecap': 'square',
      'stroke-linejoin': 'miter'
    }, svg);

    return svg;
  }

  /**
   * globe — Orbital telemetry wireframe globe with meridian & latitude grid.
   */
  function buildGlobe(rawOpts) {
    var cfg = normalizeOptions(rawOpts);
    var svg = createRoot('globe', cfg);
    var sw = cfg.strokeWidth;

    svgEl('circle', {
      cx: '12',
      cy: '12',
      r: '8.75',
      fill: cfg.color,
      'fill-opacity': '0.09',
      stroke: cfg.color,
      'stroke-width': sw
    }, svg);

    svgEl('ellipse', {
      cx: '12',
      cy: '12',
      rx: '4.1',
      ry: '8.75',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.8).toFixed(2),
      'stroke-opacity': '0.85'
    }, svg);

    svgEl('path', {
      d: 'M3.25 12H20.75M4.75 7.75Q12 9.4 19.25 7.75M4.75 16.25Q12 14.6 19.25 16.25',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.78).toFixed(2),
      'stroke-opacity': '0.78'
    }, svg);

    svgEl('circle', {
      cx: '15.9',
      cy: '8.3',
      r: '1.25',
      fill: cfg.color
    }, svg);

    return svg;
  }

  /**
   * hub — Hexagonal central routing core wired to 4 cardinal network nodes.
   */
  function buildHub(rawOpts) {
    var cfg = normalizeOptions(rawOpts);
    var svg = createRoot('hub', cfg);
    var sw = cfg.strokeWidth;

    // Outer dashed orbital bus ring
    svgEl('circle', {
      cx: '12',
      cy: '12',
      r: '7.6',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.65).toFixed(2),
      'stroke-opacity': '0.35',
      'stroke-dasharray': '2.4 2.4'
    }, svg);

    // 4 cardinal circuit spokes
    svgEl('path', {
      d: 'M12 5.4V8.2M12 15.8V18.6M5.4 12H8.5M15.5 12H18.6',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.85).toFixed(2),
      'stroke-linecap': 'square'
    }, svg);

    // Central chamfered hexagonal core
    svgEl('polygon', {
      points: '12,8.2 15.3,10.1 15.3,13.9 12,15.8 8.7,13.9 8.7,10.1',
      fill: cfg.color,
      'fill-opacity': '0.2',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);
    svgEl('circle', { cx: '12', cy: '12', r: '1.25', fill: cfg.color }, svg);

    // 4 perimeter routing nodes
    var nodes = [
      { cx: '12', cy: '3.6' },
      { cx: '20.4', cy: '12' },
      { cx: '12', cy: '20.4' },
      { cx: '3.6', cy: '12' }
    ];
    for (var i = 0; i < nodes.length; i++) {
      svgEl('circle', {
        cx: nodes[i].cx,
        cy: nodes[i].cy,
        r: '1.7',
        fill: cfg.color,
        'fill-opacity': '0.2',
        stroke: cfg.color,
        'stroke-width': (sw * 0.82).toFixed(2)
      }, svg);
    }

    return svg;
  }

  /**
   * book — Precision open architectural codex / tactical manual.
   */
  function buildBook(rawOpts) {
    var cfg = normalizeOptions(rawOpts);
    var svg = createRoot('book', cfg);
    var sw = cfg.strokeWidth;

    // Left page
    svgEl('path', {
      d: 'M3.25 5.25H9.6C10.95 5.25 12 6.3 12 7.65V19.25C12 18.15 11.1 17.35 9.95 17.35H3.25V5.25Z',
      fill: cfg.color,
      'fill-opacity': '0.11',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);

    // Right page
    svgEl('path', {
      d: 'M20.75 5.25H14.4C13.05 5.25 12 6.3 12 7.65V19.25C12 18.15 12.9 17.35 14.05 17.35H20.75V5.25Z',
      fill: cfg.color,
      'fill-opacity': '0.16',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);

    // Technical text telemetry ticks
    svgEl('path', {
      d: 'M5.75 9.1H9.4M5.75 12.2H9.4M14.6 9.1H18.25M14.6 12.2H17.3',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.76).toFixed(2),
      'stroke-opacity': '0.78',
      'stroke-linecap': 'square'
    }, svg);

    return svg;
  }

  /**
   * lock — Chamfered cyber-vault armored padlock.
   */
  function buildLock(rawOpts) {
    var cfg = normalizeOptions(rawOpts);
    var svg = createRoot('lock', cfg);
    var sw = cfg.strokeWidth;

    // Precision steel shackle
    svgEl('path', {
      d: 'M8.25 10.5V7.35A3.75 3.75 0 0 1 15.75 7.35V10.5',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linecap': 'square'
    }, svg);

    // Chamfered armored vault body
    svgEl('polygon', {
      points: '5.5,10.5 18.5,10.5 19.75,11.75 19.75,19.25 18.5,20.5 5.5,20.5 4.25,19.25 4.25,11.75',
      fill: cfg.color,
      'fill-opacity': '0.15',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);

    // Keyhole optical cylinder & bolt channel
    svgEl('circle', {
      cx: '12',
      cy: '14.5',
      r: '1.4',
      fill: cfg.accent
    }, svg);
    svgEl('line', {
      x1: '12',
      y1: '15.9',
      x2: '12',
      y2: '18.2',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.9).toFixed(2),
      'stroke-linecap': 'square'
    }, svg);

    return svg;
  }

  /**
   * check — Razor-sharp architectural verification check with micro anchor tick.
   */
  function buildCheck(rawOpts) {
    var cfg = normalizeOptions(rawOpts);
    var svg = createRoot('check', cfg);
    var sw = cfg.strokeWidth;

    // Subtle chamfered corner framing accent
    svgEl('path', {
      d: 'M4.2 8.2V5.4L5.4 4.2H8.2M15.8 19.8H18.6L19.8 18.6V15.8',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.72).toFixed(2),
      'stroke-opacity': '0.38',
      'stroke-linecap': 'square'
    }, svg);

    // Primary precision checkmark
    svgEl('path', {
      d: 'M4.6 12.6L9.7 17.7L19.6 6.6',
      stroke: cfg.color,
      'stroke-width': (sw * 1.24).toFixed(2),
      'stroke-linecap': 'square',
      'stroke-linejoin': 'miter'
    }, svg);

    return svg;
  }

  /**
   * bolt — High-voltage architectural power bolt.
   */
  function buildBolt(rawOpts) {
    var cfg = normalizeOptions(rawOpts);
    var svg = createRoot('bolt', cfg);
    var sw = cfg.strokeWidth;

    svgEl('polygon', {
      points: '13.7,2.4 5.1,13.4 11.4,13.4 10.1,21.6 18.9,10.6 12.6,10.6',
      fill: cfg.color,
      'fill-opacity': '0.2',
      stroke: cfg.color,
      'stroke-width': sw,
      'stroke-linejoin': 'miter'
    }, svg);

    // Subtle charge telemetry spark pip
    svgEl('path', {
      d: 'M17.2 4.8L19.4 4.8M18.3 3.7V5.9',
      stroke: cfg.accent,
      'stroke-width': (sw * 0.72).toFixed(2),
      'stroke-opacity': '0.72',
      'stroke-linecap': 'square'
    }, svg);

    return svg;
  }

  /* =========================================================================
   * REGISTRY, ALIASES & SAFE MOUNTING API
   * ========================================================================= */

  var BUILDERS = Object.freeze({
    ai_model1_normal: buildAiModel1Normal,
    ai_model2_crazy: buildAiModel2Crazy,
    ai_model3_god: buildAiModel3God,
    ai_model4_apex: buildAiModel4Apex,
    play: buildPlay,
    fullscreen: buildFullscreen,
    shield: buildShield,
    globe: buildGlobe,
    hub: buildHub,
    book: buildBook,
    lock: buildLock,
    check: buildCheck,
    bolt: buildBolt
  });

  var ALIASES = Object.freeze({
    normal: 'ai_model1_normal',
    crazy: 'ai_model2_crazy',
    god: 'ai_model3_god',
    apex: 'ai_model4_apex',
    tier1: 'ai_model1_normal',
    tier2: 'ai_model2_crazy',
    tier3: 'ai_model3_god',
    tier4: 'ai_model4_apex'
  });

  var ICON_NAMES = Object.freeze(Object.keys(BUILDERS));

  function resolveName(name) {
    if (typeof name !== 'string') {
      return null;
    }
    var key = name.trim();
    if (Object.prototype.hasOwnProperty.call(BUILDERS, key)) {
      return key;
    }
    var lower = key.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(BUILDERS, lower)) {
      return lower;
    }
    if (Object.prototype.hasOwnProperty.call(ALIASES, lower)) {
      return ALIASES[lower];
    }
    return null;
  }

  function createIcon(name, opts) {
    var resolved = resolveName(name);
    if (!resolved) {
      return null;
    }
    return BUILDERS[resolved](opts);
  }

  function hasIcon(name) {
    return resolveName(name) !== null;
  }

  function listIcons() {
    return ICON_NAMES.slice();
  }

  /**
   * Safely clear a DOM container and mount the requested SVG icon node.
   */
  function mountIcon(container, name, opts) {
    if (!container || typeof container.appendChild !== 'function') {
      return null;
    }
    var icon = createIcon(name, opts);
    if (!icon) {
      return null;
    }
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(icon);
    return icon;
  }

  var NeonIcons = Object.freeze({
    // Canonical 4 AI Tier Emblems
    ai_model1_normal: buildAiModel1Normal,
    ai_model2_crazy: buildAiModel2Crazy,
    ai_model3_god: buildAiModel3God,
    ai_model4_apex: buildAiModel4Apex,

    // Canonical 9 UI & HUD Architectural Icons
    play: buildPlay,
    fullscreen: buildFullscreen,
    shield: buildShield,
    globe: buildGlobe,
    hub: buildHub,
    book: buildBook,
    lock: buildLock,
    check: buildCheck,
    bolt: buildBolt,

    // Generic Helpers & Design Tokens
    create: createIcon,
    get: createIcon,
    has: hasIcon,
    list: listIcons,
    mount: mountIcon,
    PALETTE: PALETTE,
    TIER_META: TIER_META
  });

  global.NeonIcons = NeonIcons;
})(typeof window !== 'undefined' ? window : globalThis);
