'use strict';

/**
 * GTA Neon City V5 — Offline-First PWA Service Worker
 *
 * Caching strategy:
 *  - Versioned shell cache: neon-v5-shell-v6 (old caches purged on activate)
 *  - Precache: core app shell assets + /offline.html
 *  - NEVER intercepts or caches non-GET (POST/PUT/PATCH/DELETE) requests
 *  - NEVER intercepts or caches SSE streams (/api/world/stream, text/event-stream)
 *  - Network-first for /api/* GET requests (live telemetry stays fresh; safe offline 503 JSON)
 *  - Stale-while-revalidate for HTML, CSS, JS, and static shell assets
 *  - Offline navigation fallback to /offline.html
 *  - Zero external CDN dependencies
 */

const CACHE_NAME = 'neon-v5-shell-v6';
const OFFLINE_URL = '/offline.html';

const CORE_PRECACHE_URLS = [
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/static/icon_neon_v5.svg',
  '/static/styles.css',
  '/static/site_v5.css',
  '/static/payment_config.js',
  '/static/tier_icons.js',
  '/static/hero_fx.js',
  '/static/site_v5.js',
  '/static/portal_polish.css',
  '/play/hud.css',
];

const OPTIONAL_SHELL_URLS = [
  '/',
  '/play/',
  '/wiki/',
];

const NO_CACHE_API_PREFIXES = [
  '/api/world/stream',
  '/api/health',
  '/api/platform/status',
  '/api/auth/',
  '/api/admin/',
  '/api/webhook',
  '/api/create-checkout-session',
  '/api/checkout-status',
];

const STATIC_EXT_RE = /\.(?:html?|css|m?js|svg|webmanifest|json|png|jpe?g|gif|webp|ico|woff2?|ttf)$/i;

/**
 * Determine whether a request is a Server-Sent Events (SSE) stream.
 * SSE streams must NEVER be intercepted or cached by the Service Worker.
 */
function isSseRequest(url, request) {
  const accept = (request.headers && request.headers.get('accept')) || '';
  if (accept.toLowerCase().includes('text/event-stream')) {
    return true;
  }
  const path = url.pathname;
  return (
    path === '/api/world/stream' ||
    path.startsWith('/api/world/stream/') ||
    path.endsWith('/stream')
  );
}

/**
 * Determine whether an API pathname must bypass runtime response caching.
 */
function isNoCacheApiPath(pathname) {
  for (let i = 0; i < NO_CACHE_API_PREFIXES.length; i += 1) {
    const prefix = NO_CACHE_API_PREFIXES[i];
    if (pathname === prefix || pathname.startsWith(prefix)) {
      return true;
    }
  }
  return false;
}

/**
 * Verify a Response is safe to store in Cache Storage.
 */
function isCacheableResponse(response, allowOpaque) {
  if (!response || !response.ok) {
    return false;
  }
  if (!allowOpaque && response.type !== 'basic' && response.type !== 'default') {
    return false;
  }
  const contentType = ((response.headers && response.headers.get('content-type')) || '').toLowerCase();
  if (contentType.includes('text/event-stream')) {
    return false;
  }
  const cacheControl = ((response.headers && response.headers.get('cache-control')) || '').toLowerCase();
  if (cacheControl.includes('no-store') || cacheControl.includes('private')) {
    return false;
  }
  return true;
}

/**
 * Determine whether a GET request is an HTML document navigation.
 */
function isNavigationRequest(request) {
  if (request.mode === 'navigate' || request.destination === 'document') {
    return true;
  }
  const accept = ((request.headers && request.headers.get('accept')) || '').toLowerCase();
  return accept.includes('text/html');
}

/**
 * Determine whether a GET request targets HTML, CSS, JS, or static shell assets.
 */
function isShellStaticAsset(url, request) {
  if (isNavigationRequest(request)) {
    return true;
  }
  const dest = request.destination || '';
  if (dest === 'style' || dest === 'script' || dest === 'image' || dest === 'font' || dest === 'manifest') {
    return true;
  }
  return STATIC_EXT_RE.test(url.pathname) || url.pathname.endsWith('/');
}

/**
 * Precache core shell assets gracefully so optional routes do not abort install.
 */
async function precacheShell() {
  const cache = await caches.open(CACHE_NAME);
  const allUrls = CORE_PRECACHE_URLS.concat(OPTIONAL_SHELL_URLS);

  await Promise.all(
    allUrls.map(async (assetUrl) => {
      try {
        const response = await fetch(assetUrl, { cache: 'reload' });
        if (response && response.ok) {
          await cache.put(assetUrl, response.clone());
        }
      } catch (_err) {
        // Optional or temporarily unavailable route during install; continue safely.
      }
    })
  );
}

/**
 * Network-first strategy for /api/* GET endpoints.
 * Live network data is always prioritized; falls back to cache only for
 * cache-safe read endpoints, otherwise returns a structured 503 JSON payload.
 */
async function networkFirstApi(request, url) {
  const skipCache = isNoCacheApiPath(url.pathname);

  try {
    const networkResponse = await fetch(request);
    if (!skipCache && isCacheableResponse(networkResponse, false)) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkResponse.clone()).catch(() => {});
    }
    return networkResponse;
  } catch (_networkErr) {
    if (!skipCache) {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) {
        return cached;
      }
    }

    return new Response(
      JSON.stringify({
        ok: false,
        offline: true,
        error: 'network_unavailable',
        message: 'GTA Neon City V5 is currently offline. Live API is unreachable.',
      }),
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}

/**
 * Return the precached /offline.html document or a compact inline HTML fallback.
 */
async function getOfflineNavigationResponse(cache) {
  const cachedOffline = await cache.match(OFFLINE_URL);
  if (cachedOffline) {
    return cachedOffline;
  }
  return new Response(
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Offline — GTA Neon City V5</title></head>' +
      '<body style="background:#0b0f1a;color:#eef4ff;font-family:system-ui,sans-serif;padding:2rem;text-align:center;">' +
      '<h1 style="color:#5eead4;">GTA Neon City V5 — Offline / 離線模式</h1>' +
      '<p>Network connection lost. <a href="/play/" style="color:#f5c46b;">Launch /play/</a></p>' +
      '</body></html>',
    {
      status: 503,
      statusText: 'Service Unavailable',
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    }
  );
}

/**
 * Network-first strategy for HTML document navigations so deployments (like 3D engine
 * upgrades) appear immediately on iOS Safari without stale cached 2D pages.
 */
async function networkFirstNavigation(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const networkResponse = await fetch(request, { cache: 'no-cache' });
    if (isCacheableResponse(networkResponse, false)) {
      cache.put(request, networkResponse.clone()).catch(() => {});
    }
    return networkResponse;
  } catch (_err) {
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
    return getOfflineNavigationResponse(cache);
  }
}

/**
 * Stale-while-revalidate strategy for static CSS, JS, and media shell assets.
 */
async function staleWhileRevalidate(event, request, isNavigation) {
  if (isNavigation) {
    return networkFirstNavigation(request);
  }
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (isCacheableResponse(response, false)) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    if (event && typeof event.waitUntil === 'function') {
      event.waitUntil(networkPromise);
    }
    return cached;
  }

  const networkResponse = await networkPromise;
  if (networkResponse) {
    return networkResponse;
  }

  if (isNavigation) {
    return getOfflineNavigationResponse(cache);
  }

  return new Response('Offline — requested asset is not in local cache.', {
    status: 503,
    statusText: 'Service Unavailable',
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precacheShell().then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheKeys) =>
        Promise.all(
          cacheKeys
            .filter((key) => key !== CACHE_NAME)
            .map((staleKey) => caches.delete(staleKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Never intercept or cache POST, PUT, PATCH, DELETE, or other non-GET methods.
  if (request.method !== 'GET') {
    return;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch (_err) {
    return;
  }

  // Only manage same-origin HTTP(S) requests.
  if (url.origin !== self.location.origin) {
    return;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return;
  }

  // Never intercept or cache SSE world streams.
  if (isSseRequest(url, request)) {
    return;
  }

  // Network-first for /api/* GET endpoints.
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirstApi(request, url));
    return;
  }

  // Stale-while-revalidate for HTML, CSS, JS, and static shell assets.
  if (isShellStaticAsset(url, request)) {
    const isNavigation = isNavigationRequest(request);
    event.respondWith(staleWhileRevalidate(event, request, isNavigation));
  }
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (data.type === 'GET_SW_VERSION' && event.ports && event.ports[0]) {
    event.ports[0].postMessage({
      type: 'SW_VERSION',
      cacheName: CACHE_NAME,
    });
  }
});
