/*
  Network & Offline Sync Queue Service
  ------------------------------------
  Provides enterprise-grade network resilience:
  - Deduplicated offline mutation queue persisted in localStorage
  - Browser Network Information API inspection (4g/3g/2g, RTT, downlink)
  - Storage quota/usage inspection
  - Exponential backoff retry calculation
*/

const SYNC_QUEUE_KEY = "krishna_offline_sync_queue_v1";
const MAX_QUEUE_SIZE = 250;

export function getSyncQueue() {
  try {
    const raw = localStorage.getItem(SYNC_QUEUE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

export function saveSyncQueue(queue) {
  try {
    localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue.slice(-MAX_QUEUE_SIZE)));
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("krishna_sync_queue_changed", { detail: { count: queue.length } })
      );
    }
  } catch (e) {
    console.warn("Failed to persist offline sync queue:", e);
  }
}

/**
 * Enqueue a failed or offline Firestore operation for automatic retry on reconnect.
 * Deduplicates by collectionName + docId + op so rapid edits collapse cleanly.
 */
export function enqueueSyncOperation({ op = "set", collectionName, docId, payload = null, merge = true }) {
  if (!collectionName || !docId) return [];
  const queue = getSyncQueue();
  const key = `${collectionName}::${docId}`;
  const filtered = queue.filter((item) => `${item.collectionName}::${item.docId}` !== key);

  const entry = {
    id: `${key}::${Date.now()}`,
    op,
    collectionName,
    docId: String(docId),
    payload,
    merge,
    attempts: 0,
    queuedAt: new Date().toISOString()
  };

  const next = [...filtered, entry];
  saveSyncQueue(next);
  return next;
}

export function clearSyncQueue() {
  saveSyncQueue([]);
}

export function getRetryDelayMs(attempts) {
  const safeAttempts = Math.max(0, Number(attempts) || 0);
  return Math.min(30000, 1000 * Math.pow(2, safeAttempts));
}

export function getBrowserConnectionInfo() {
  if (typeof navigator === "undefined") {
    return {
      online: true,
      effectiveType: "4g",
      downlink: 10,
      rtt: 50,
      saveData: false
    };
  }

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  return {
    online: navigator.onLine !== false,
    effectiveType: conn?.effectiveType || "unknown",
    downlink: typeof conn?.downlink === "number" ? conn.downlink : null,
    rtt: typeof conn?.rtt === "number" ? conn.rtt : null,
    saveData: Boolean(conn?.saveData)
  };
}

export function getLocalStorageUsageKB() {
  try {
    let totalBytes = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const v = localStorage.getItem(k);
      if (k && v) {
        totalBytes += (k.length + v.length) * 2;
      }
    }
    return Number((totalBytes / 1024).toFixed(2));
  } catch (e) {
    return 0;
  }
}
