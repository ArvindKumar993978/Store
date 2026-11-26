import React, { useState } from "react";
import { useNetwork } from "../context/NetworkContext";

export default function NetworkStatusBar() {
  const {
    isOnline,
    cloudReachable,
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
  } = useNetwork();

  const [showModal, setShowModal] = useState(false);

  const badgeTone = !isOnline
    ? "bg-[#93000a] text-white border-[#ffdad6]"
    : pendingCount > 0 || isSlowConnection
    ? "bg-[#b45309] text-white border-[#fde68a]"
    : "bg-white text-[#0b1c30] border-[#bfc7d2]";

  const dotColor = !isOnline
    ? "bg-red-300 animate-pulse"
    : pendingCount > 0 || isSlowConnection
    ? "bg-amber-300 animate-pulse"
    : "bg-emerald-500";

  const statusLabel = !isOnline
    ? pendingCount > 0
      ? `Offline • ${pendingCount} queued`
      : "Offline Cache Mode"
    : isSyncing
    ? "Syncing Cloud..."
    : pendingCount > 0
    ? `${pendingCount} Pending Sync`
    : isSlowConnection
    ? `Slow Net (${connectionInfo.effectiveType?.toUpperCase() || "2G"})`
    : cloudReachable
    ? latencyMs
      ? `Synced • ${latencyMs}ms`
      : "Cloud Connected"
    : "Local Fallback";

  return (
    <>
      {/* Top Offline Warning Strip when disconnected */}
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 z-[9998] bg-[#93000a] text-white text-xs font-semibold py-1.5 px-4 flex items-center justify-center gap-3 shadow-md">
          <span className="material-symbols-outlined text-[16px]">cloud_off</span>
          <span>
            You are offline. POS billing &amp; orders continue saving locally ({pendingCount} queued for cloud sync).
          </span>
          <button
            onClick={() => setShowModal(true)}
            className="underline font-bold hover:text-amber-200 cursor-pointer"
          >
            Diagnostics
          </button>
        </div>
      )}

      {/* Floating Bottom-Left Network Pill */}
      <div className="fixed bottom-4 left-4 z-40">
        <button
          onClick={() => setShowModal(true)}
          className={`px-3 py-1.5 rounded-full shadow-md border text-[11px] font-bold flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer ${badgeTone}`}
          title="Network & Cloud Sync Diagnostics"
        >
          <span className={`w-2 h-2 rounded-full ${dotColor}`} />
          <span className="hidden sm:inline">{statusLabel}</span>
          <span className="sm:hidden">{isOnline ? (latencyMs ? `${latencyMs}ms` : "Online") : "Offline"}</span>
        </button>
      </div>

      {/* Network & Cloud Diagnostics Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[10000] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-[#bfc7d2] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-[#bfc7d2]/40 bg-[#f8f9ff] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-white ${
                    isOnline && cloudReachable ? "bg-emerald-600" : "bg-[#b45309]"
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {isOnline ? "cloud_done" : "cloud_off"}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#0b1c30]">Network &amp; Cloud Sync</h3>
                  <p className="text-[11px] text-[#707881]">Real-time connectivity &amp; offline resilience</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 text-gray-500 hover:text-black hover:bg-gray-100 rounded-full cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#f8f9ff] border border-[#bfc7d2]/40">
                  <span className="text-[10px] uppercase font-bold text-[#707881] block">Internet Status</span>
                  <span className={`text-sm font-extrabold mt-0.5 block ${isOnline ? "text-emerald-700" : "text-red-600"}`}>
                    {isOnline ? "Online" : "Offline"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f8f9ff] border border-[#bfc7d2]/40">
                  <span className="text-[10px] uppercase font-bold text-[#707881] block">Firestore Cloud</span>
                  <span className={`text-sm font-extrabold mt-0.5 block ${cloudReachable ? "text-[#006194]" : "text-amber-700"}`}>
                    {cloudReachable ? `Connected (${latencyMs ?? "--"} ms)` : "Cached Mode"}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f8f9ff] border border-[#bfc7d2]/40">
                  <span className="text-[10px] uppercase font-bold text-[#707881] block">Connection Type</span>
                  <span className="text-sm font-bold text-[#0b1c30] mt-0.5 block uppercase">
                    {connectionInfo.effectiveType || "Auto"}
                    {connectionInfo.downlink ? ` • ${connectionInfo.downlink} Mbps` : ""}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f8f9ff] border border-[#bfc7d2]/40">
                  <span className="text-[10px] uppercase font-bold text-[#707881] block">Offline Queue</span>
                  <span className={`text-sm font-extrabold mt-0.5 block ${pendingCount > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                    {pendingCount} Pending Writes
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#eff4ff] border border-[#006194]/20 space-y-1 text-[11px] text-[#3f4850]">
                <div className="flex justify-between">
                  <span>Local Cache Used:</span>
                  <strong className="text-[#0b1c30]">{storageKB} KB</strong>
                </div>
                <div className="flex justify-between">
                  <span>Last Cloud Sync:</span>
                  <strong className="text-[#0b1c30]">
                    {lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString() : "Active Listener"}
                  </strong>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={syncNow}
                  disabled={isSyncing || !isOnline}
                  className="flex-1 py-2.5 bg-[#006194] hover:bg-[#007bb9] disabled:opacity-50 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span className={`material-symbols-outlined text-[16px] ${isSyncing ? "animate-spin" : ""}`}>
                    sync
                  </span>
                  {isSyncing ? "Syncing..." : "Sync & Ping Now"}
                </button>
                <button
                  onClick={toggleOfflineSimulation}
                  className={`px-3.5 py-2.5 rounded-xl font-bold border transition-colors cursor-pointer ${
                    forceOfflineMode
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                      : "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100"
                  }`}
                >
                  {forceOfflineMode ? "Go Online" : "Test Offline"}
                </button>
              </div>

              <button
                onClick={refreshDiagnostics}
                className="w-full py-2 text-[11px] font-semibold text-[#565e74] hover:text-[#006194] transition-colors cursor-pointer"
              >
                Refresh Network Telemetry
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
