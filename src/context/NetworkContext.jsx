import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  getBrowserConnectionInfo,
  getSyncQueue,
  getLocalStorageUsageKB
} from "../services/networkService";
import {
  flushOfflineQueue,
  pingFirestoreLatency,
  setFirestoreNetworkEnabled,
  subscribeToFirestoreSync
} from "../services/firebaseService";

const NetworkContext = createContext(null);

export function NetworkProvider({ children }) {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine !== false : true
  );
  const [connectionInfo, setConnectionInfo] = useState(() => getBrowserConnectionInfo());
  const [cloudReachable, setCloudReachable] = useState(true);
  const [latencyMs, setLatencyMs] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [pendingCount, setPendingCount] = useState(() => getSyncQueue().length);
  const [isSyncing, setIsSyncing] = useState(false);
  const [storageKB, setStorageKB] = useState(() => getLocalStorageUsageKB());
  const [forceOfflineMode, setForceOfflineMode] = useState(false);

  const refreshDiagnostics = useCallback(async () => {
    setConnectionInfo(getBrowserConnectionInfo());
    setPendingCount(getSyncQueue().length);
    setStorageKB(getLocalStorageUsageKB());

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setCloudReachable(false);
      setLatencyMs(null);
      return;
    }

    const ping = await pingFirestoreLatency();
    setCloudReachable(ping.reachable);
    setLatencyMs(ping.latencyMs);
  }, []);

  const syncNow = useCallback(async () => {
    if (isSyncing) return { flushed: 0, remaining: getSyncQueue().length };
    setIsSyncing(true);
    try {
      const result = await flushOfflineQueue();
      setPendingCount(result.remaining);
      if (result.flushed > 0) {
        setLastSyncedAt(new Date().toISOString());
      }
      await refreshDiagnostics();
      return result;
    } finally {
      setIsSyncing(false);
    }
  }, [isSyncing, refreshDiagnostics]);

  const toggleOfflineSimulation = useCallback(async () => {
    const nextOffline = !forceOfflineMode;
    setForceOfflineMode(nextOffline);
    await setFirestoreNetworkEnabled(!nextOffline);
    if (!nextOffline) {
      await syncNow();
    } else {
      setCloudReachable(false);
      setLatencyMs(null);
    }
  }, [forceOfflineMode, syncNow]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setConnectionInfo(getBrowserConnectionInfo());
      syncNow();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setCloudReachable(false);
      setLatencyMs(null);
      setConnectionInfo(getBrowserConnectionInfo());
    };

    const handleQueueChange = (e) => {
      setPendingCount(e?.detail?.count ?? getSyncQueue().length);
      setStorageKB(getLocalStorageUsageKB());
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("krishna_sync_queue_changed", handleQueueChange);

    const conn = navigator?.connection || navigator?.mozConnection || navigator?.webkitConnection;
    const handleConnChange = () => setConnectionInfo(getBrowserConnectionInfo());
    if (conn && conn.addEventListener) {
      conn.addEventListener("change", handleConnChange);
    }

    const unsubSync = subscribeToFirestoreSync((ts) => {
      setLastSyncedAt(ts);
      setCloudReachable(true);
    });

    // Initial ping + periodic heartbeat every 45s
    refreshDiagnostics();
    const interval = setInterval(() => {
      if (navigator.onLine !== false && !forceOfflineMode) {
        refreshDiagnostics();
      }
    }, 45000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("krishna_sync_queue_changed", handleQueueChange);
      if (conn && conn.removeEventListener) {
        conn.removeEventListener("change", handleConnChange);
      }
      if (unsubSync) unsubSync();
      clearInterval(interval);
    };
  }, [forceOfflineMode, refreshDiagnostics, syncNow]);

  const effectiveOnline = isOnline && !forceOfflineMode;
  const isSlowConnection =
    effectiveOnline &&
    (connectionInfo.effectiveType === "2g" ||
      connectionInfo.effectiveType === "slow-2g" ||
      (latencyMs !== null && latencyMs > 1200));

  return (
    <NetworkContext.Provider
      value={{
        isOnline: effectiveOnline,
        browserOnline: isOnline,
        cloudReachable: effectiveOnline && cloudReachable,
        latencyMs,
        connectionInfo,
        isSlowConnection,
        lastSyncedAt,
        pendingCount,
        isSyncing,
        storageKB,
        forceOfflineMode,
        syncNow,
        refreshDiagnostics,
        toggleOfflineSimulation
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
}

export function useNetwork() {
  const ctx = useContext(NetworkContext);
  if (!ctx) {
    return {
      isOnline: true,
      browserOnline: true,
      cloudReachable: true,
      latencyMs: null,
      connectionInfo: { online: true, effectiveType: "4g", downlink: 10, rtt: 50, saveData: false },
      isSlowConnection: false,
      lastSyncedAt: null,
      pendingCount: 0,
      isSyncing: false,
      storageKB: 0,
      forceOfflineMode: false,
      syncNow: async () => ({ flushed: 0, remaining: 0 }),
      refreshDiagnostics: async () => {},
      toggleOfflineSimulation: async () => {}
    };
  }
  return ctx;
}
