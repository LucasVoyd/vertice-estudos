// Gerenciador de Status Offline e Atualização de Cache do PWA / Modo Portátil
import { registerVerticeServiceWorker } from './persistentTimer';

const LAST_CACHE_SYNC_KEY = 'vertice_offline_cache_updated_at_v1';

export function isPortableOfflineMode() {
  if (typeof window === 'undefined') return false;
  return window.__VERTICE_PORTABLE_OFFLINE__ === true || window.location?.protocol === 'file:';
}

export function getLastOfflineCacheSyncAt() {
  try {
    return localStorage.getItem(LAST_CACHE_SYNC_KEY) || null;
  } catch {
    return null;
  }
}

function saveLastOfflineCacheSyncAt(isoString) {
  try {
    if (isoString) {
      localStorage.setItem(LAST_CACHE_SYNC_KEY, isoString);
    }
  } catch {
    // ignora erro de quota
  }
}

async function getActiveServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  const reg = (await navigator.serviceWorker.getRegistration('./')) || (await registerVerticeServiceWorker());
  if (!reg) return null;

  if (reg.waiting) {
    reg.waiting.postMessage({ type: 'SKIP_WAITING' });
  }

  if (reg.active) return { reg, worker: reg.active };

  try {
    const readyReg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise(resolve => setTimeout(() => resolve(null), 5000))
    ]);
    if (readyReg?.active) {
      return { reg: readyReg, worker: readyReg.active };
    }
  } catch {
    // ignora
  }
  return { reg, worker: reg.active || reg.waiting || reg.installing || null };
}

function sendSwMessageWithReply(worker, message, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    if (!worker || typeof MessageChannel === 'undefined') {
      reject(new Error('Service Worker ativo indisponível.'));
      return;
    }

    const channel = new MessageChannel();
    const timer = setTimeout(() => {
      reject(new Error('Tempo limite excedido ao comunicar com o Service Worker.'));
    }, timeoutMs);

    channel.port1.onmessage = event => {
      clearTimeout(timer);
      resolve(event.data);
    };

    try {
      worker.postMessage(message, [channel.port2]);
    } catch (err) {
      clearTimeout(timer);
      reject(err);
    }
  });
}

export async function getOfflineCacheStatus() {
  if (isPortableOfflineMode()) {
    return {
      mode: 'portable',
      supported: true,
      ready: true,
      cachedCount: 1,
      totalExpected: 1,
      cachedImagesCount: 4,
      expectedImagesCount: 4,
      buildVersion: 'portable',
      lastUpdatedAt: null
    };
  }

  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return {
      mode: 'unsupported',
      supported: false,
      ready: false,
      cachedCount: 0,
      totalExpected: 0,
      cachedImagesCount: 0,
      expectedImagesCount: 0,
      buildVersion: null,
      lastUpdatedAt: getLastOfflineCacheSyncAt()
    };
  }

  try {
    const active = await getActiveServiceWorker();
    if (!active?.worker) {
      return {
        mode: 'pwa',
        supported: true,
        ready: false,
        cachedCount: 0,
        totalExpected: 0,
        cachedImagesCount: 0,
        expectedImagesCount: 0,
        buildVersion: null,
        lastUpdatedAt: getLastOfflineCacheSyncAt()
      };
    }

    const res = await sendSwMessageWithReply(active.worker, { type: 'GET_OFFLINE_STATUS' }, 8000);
    const storedLastUpdated = getLastOfflineCacheSyncAt();
    if (res?.ready && !storedLastUpdated) {
      const nowIso = new Date().toISOString();
      saveLastOfflineCacheSyncAt(nowIso);
    }

    return {
      mode: 'pwa',
      supported: true,
      ready: Boolean(res?.ready),
      cachedCount: Number(res?.cachedCount) || 0,
      totalExpected: Number(res?.totalExpected) || 0,
      cachedImagesCount: Number(res?.cachedImagesCount) || 0,
      expectedImagesCount: Number(res?.expectedImagesCount) || 0,
      buildVersion: res?.buildVersion || null,
      cacheName: res?.cacheName || null,
      lastUpdatedAt: getLastOfflineCacheSyncAt()
    };
  } catch {
    return {
      mode: 'pwa',
      supported: true,
      ready: false,
      cachedCount: 0,
      totalExpected: 0,
      cachedImagesCount: 0,
      expectedImagesCount: 0,
      buildVersion: null,
      lastUpdatedAt: getLastOfflineCacheSyncAt()
    };
  }
}

export async function refreshOfflineCache() {
  if (isPortableOfflineMode()) {
    return {
      ok: true,
      mode: 'portable',
      status: await getOfflineCacheStatus(),
      message: 'Modo Portátil ativo: todo o aplicativo, questões e imagens já estão embutidos neste arquivo HTML.'
    };
  }

  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return {
      ok: false,
      mode: 'unsupported',
      status: await getOfflineCacheStatus(),
      message: 'Este navegador não suporta Service Worker para cache offline.'
    };
  }

  try {
    const reg = (await navigator.serviceWorker.getRegistration('./')) || (await registerVerticeServiceWorker());
    if (!reg) {
      return {
        ok: false,
        mode: 'pwa',
        status: await getOfflineCacheStatus(),
        message: 'Não foi possível registrar o Service Worker neste ambiente.'
      };
    }

    if (navigator.onLine !== false) {
      try {
        await reg.update();
      } catch {
        // segue com o SW atual se o check de rede falhar
      }
    }

    if (reg.installing) {
      await new Promise(resolve => {
        const sw = reg.installing;
        const done = () => resolve();
        const timer = setTimeout(done, 4000);
        sw.addEventListener('statechange', () => {
          if (sw.state === 'activated' || sw.state === 'installed' || sw.state === 'redundant') {
            clearTimeout(timer);
            done();
          }
        });
      });
    }

    if (reg.waiting) {
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      await new Promise(resolve => setTimeout(resolve, 350));
    }

    const active = await getActiveServiceWorker();
    if (!active?.worker) {
      return {
        ok: false,
        mode: 'pwa',
        status: await getOfflineCacheStatus(),
        message: 'Service Worker ainda está inicializando. Recarregue a página online e tente novamente.'
      };
    }

    const res = await sendSwMessageWithReply(active.worker, { type: 'REFRESH_OFFLINE_CACHE' }, 30000);
    if (res?.ok && res.updatedAt) {
      saveLastOfflineCacheSyncAt(res.updatedAt);
    }

    const status = {
      mode: 'pwa',
      supported: true,
      ready: Boolean(res?.ready),
      cachedCount: Number(res?.cachedCount) || 0,
      totalExpected: Number(res?.totalExpected) || 0,
      cachedImagesCount: Number(res?.cachedImagesCount) || 0,
      expectedImagesCount: Number(res?.expectedImagesCount) || 0,
      buildVersion: res?.buildVersion || null,
      cacheName: res?.cacheName || null,
      lastUpdatedAt: getLastOfflineCacheSyncAt()
    };

    if (res?.ok) {
      return {
        ok: true,
        mode: 'pwa',
        status,
        message: `Cache offline atualizado! ${status.cachedCount}/${status.totalExpected} arquivos e ${status.cachedImagesCount}/${status.expectedImagesCount} imagens das provas salvos no aparelho.`
      };
    }

    const failedCount = Array.isArray(res?.failedUrls) ? res.failedUrls.length : 0;
    if (navigator.onLine === false) {
      return {
        ok: false,
        offline: true,
        mode: 'pwa',
        status,
        message: `Você está sem internet no momento. O cache anterior (${status.cachedCount}/${status.totalExpected} arquivos) foi mantido intacto.`
      };
    }

    const detail = res?.lastError ? ` (${res.lastError})` : '';
    return {
      ok: false,
      mode: 'pwa',
      status,
      message: `Atualização parcial (${status.cachedCount}/${status.totalExpected} arquivos em cache; ${failedCount} falharam${detail}). Tente novamente com conexão estável.`
    };
  } catch (err) {
    return {
      ok: false,
      mode: 'pwa',
      status: await getOfflineCacheStatus(),
      message: err?.message || 'Erro ao atualizar o cache offline.'
    };
  }
}

export function formatCacheTimestamp(isoString) {
  if (!isoString) return null;
  try {
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return null;
    return dt.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return null;
  }
}
