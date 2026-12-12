// Service Worker Oficial — Vértice Gestão & Ciclo de Estudos
// Garante funcionamento 100% offline como PWA instalado (Android/iOS/Desktop),
// faz precache automático de todo o app e imagens das provas, preserva Supabase
// (nunca intercepta APIs externas) e mantém notificações de cronômetro em 2º plano.

const BUILD_VERSION = 'c5d86e9701';
const CACHE_PREFIX = 'vertice-pwa-';
const CACHE_NAME = `${CACHE_PREFIX}v5-${BUILD_VERSION}`;

// Em produção (vite build), o plugin em vite.config.js injeta automaticamente
// todos os bundles gerados (JS/CSS) e todas as imagens em public/provas/.
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./assets/index-C34DW4oC.js",
  "./assets/index-CX9gFB70.css",
  "./favicon.svg",
  "./icons.svg",
  "./manifest.json",
  "./provas/cmc2021/q10_icones_win10.png",
  "./provas/cmc2021/q11_excel_cuiaba.jpg",
  "./provas/cmc2021/q19_manchete_grilagem.jpg",
  "./provas/cmc2021/q20_mapa_ferrograo.jpg"
];

function toScopedUrl(relativePath) {
  const base = (self.registration && self.registration.scope) || self.location.href;
  return new URL(relativePath, base).toString();
}

function shouldBypassCache(request) {
  if (!request || request.method !== 'GET') return true;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return true;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true;
  // Nunca intercepta requisições cross-origin (ex.: Supabase *.supabase.co)
  if (url.origin !== self.location.origin) return true;
  // Proteção extra contra endpoints de API/Supabase e contra o próprio sw.js
  if (
    url.hostname.includes('supabase') ||
    url.pathname.includes('/rest/v1/') ||
    url.pathname.includes('/auth/v1/') ||
    url.pathname.includes('/realtime/v1/') ||
    url.pathname.endsWith('/sw.js')
  ) {
    return true;
  }
  return false;
}

async function fetchFreshForCache(scopedUrl) {
  try {
    const response = await fetch(new Request(scopedUrl, { cache: 'no-cache' }));
    if (response && response.ok) return response;
  } catch {
    // fallback para ambientes que restringem opções de cache em Request
  }
  const fallbackResponse = await fetch(scopedUrl);
  if (fallbackResponse && fallbackResponse.ok) return fallbackResponse;
  return null;
}

async function precacheUrls() {
  const cache = await caches.open(CACHE_NAME);
  const failedUrls = [];
  let lastError = null;

  await Promise.all(
    PRECACHE_URLS.map(async relPath => {
      const scopedUrl = toScopedUrl(relPath);
      try {
        const response = await fetchFreshForCache(scopedUrl);
        if (response) {
          await cache.put(scopedUrl, response.clone());
        } else {
          failedUrls.push(relPath);
          lastError = `Resposta inválida para ${relPath}`;
        }
      } catch (err) {
        failedUrls.push(relPath);
        lastError = err ? String(err.message || err) : 'Erro desconhecido';
      }
    })
  );

  return { failedUrls, lastError };
}

async function cleanupOldCaches() {
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key))
  );
}

async function getOfflineStatusPayload() {
  const cache = await caches.open(CACHE_NAME);
  const keys = await cache.keys();
  const cachedUrlSet = new Set(keys.map(req => req.url));
  const expectedUrls = PRECACHE_URLS.map(toScopedUrl);
  const matchedCount = expectedUrls.filter(u => cachedUrlSet.has(u)).length;
  const expectedImages = expectedUrls.filter(u => u.includes('/provas/'));
  const cachedImagesCount = expectedImages.filter(u => cachedUrlSet.has(u)).length;

  return {
    type: 'OFFLINE_STATUS_RESULT',
    cacheName: CACHE_NAME,
    buildVersion: BUILD_VERSION,
    totalExpected: expectedUrls.length,
    cachedCount: matchedCount,
    totalCachedEntries: keys.length,
    expectedImagesCount: expectedImages.length,
    cachedImagesCount,
    ready: expectedUrls.length > 0 && matchedCount === expectedUrls.length
  };
}

function replyToMessage(event, payload) {
  if (event.ports && event.ports[0]) {
    event.ports[0].postMessage(payload);
  } else if (event.source && typeof event.source.postMessage === 'function') {
    event.source.postMessage(payload);
  }
}

self.addEventListener('install', event => {
  event.waitUntil(
    precacheUrls().then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    cleanupOldCaches().then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (shouldBypassCache(request)) return;

  // Navegação de página: Network-First com fallback instantâneo para o shell em cache
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
            await cache.put(toScopedUrl('./index.html'), networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cached =
            (await cache.match(request, { ignoreSearch: true })) ||
            (await cache.match(toScopedUrl('./index.html'))) ||
            (await cache.match(toScopedUrl('./')));
          if (cached) return cached;
          throw new Error('Offline e shell da aplicação indisponível no cache.');
        }
      })()
    );
    return;
  }

  // Assets estáticos (JS, CSS, imagens em /provas/, ícones, manifest): Cache-First com fallback de rede
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached =
        (await cache.match(request)) ||
        (await cache.match(request, { ignoreSearch: true }));
      if (cached) {
        return cached;
      }

      const networkResponse = await fetch(request);
      if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
        await cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    })()
  );
});

// Escuta mensagens da aplicação: notificações do cronômetro + gestão de cache offline
self.addEventListener('message', event => {
  const data = event.data || {};

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'GET_OFFLINE_STATUS') {
    event.waitUntil(
      getOfflineStatusPayload().then(status => replyToMessage(event, status))
    );
    return;
  }

  if (data.type === 'REFRESH_OFFLINE_CACHE') {
    event.waitUntil(
      (async () => {
        const { failedUrls, lastError } = await precacheUrls();
        await cleanupOldCaches();
        const status = await getOfflineStatusPayload();
        replyToMessage(event, {
          ...status,
          type: 'REFRESH_OFFLINE_CACHE_RESULT',
          ok: failedUrls.length === 0,
          failedUrls,
          lastError,
          updatedAt: new Date().toISOString()
        });
      })()
    );
    return;
  }

  if (data.type === 'SHOW_TIMER_NOTIFICATION') {
    const title = data.title || '⏱️ Cronômetro Vértice em andamento';
    const options = {
      body: data.body || 'Sua sessão de estudos continua sendo contabilizada em segundo plano.',
      tag: data.tag || 'vertice-active-timer',
      renotify: !!data.renotify,
      silent: data.silent !== false,
      requireInteraction: !!data.requireInteraction,
      icon: './favicon.svg',
      badge: './favicon.svg',
      data: { url: './' }
    };
    event.waitUntil(self.registration.showNotification(title, options));
    return;
  }

  if (data.type === 'CLEAR_TIMER_NOTIFICATION') {
    const tag = data.tag || 'vertice-active-timer';
    event.waitUntil(
      self.registration.getNotifications({ tag }).then(list => {
        list.forEach(n => n.close());
      })
    );
  }
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow('./');
      }
    })
  );
});
