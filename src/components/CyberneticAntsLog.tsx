import React, { useEffect, useState } from "react";
import { AntLog } from "../types";

const ANT_MESSAGES = [
  "REVERSING TRAJECTORY_7 ON PATH_GAMMA...",
  "CONSTRAINT VALIDATED: 物理法則_1 [OK]",
  "PRUNING COLLAPSED BRANCH (V < ε)...",
  "REACHABLE SPACE BUFFERED TO SECTOR_0xF",
  "RE-CALIBRATING PHASE SPECTRUM FOR PRIME ÷5",
  "BORN-RULE BROWNIAN INFERENCE EMITTED",
  "VOID ARCHIVE COMMITTED TO TRACE_LEDGER",
  "SACRED AUDIT: DECAYING OBSOLETE BELIEF MATRIX",
  "DATA QUEEN TELEMETRY SYNCED WITH CORE_Ω",
  "VACUUM STATE AT 9.9/10 RESONANCE DETECTED",
  "LÉVY FLIGHT INTERPOLATED WITH COEFFICIENT DKL=0.002",
  "PHASE-LOCK RESOLVED IN Vallejo COGNITIVE NODE",
  "ANT_COLONY STREAM UPDATED OVER LOCAL SECURE TUNNELS",
];

export const CyberneticAntsLog: React.FC = () => {
  const [logs, setLogs] = useState<AntLog[]>([]);

  useEffect(() => {
    // Populate raw initial logs
    const initialLogs: AntLog[] = Array.from({ length: 8 }).map((_, idx) => {
      const antId = String(Math.floor(Math.random() * 999)).padStart(3, "0");
      const isError = Math.random() > 0.85;
      return {
        id: `init-${idx}`,
        antId,
        type: isError ? "error" : "success",
        message: ANT_MESSAGES[Math.floor(Math.random() * ANT_MESSAGES.length)],
        timestamp: new Date().toLocaleTimeString(),
      };
    });
    setLogs(initialLogs);

    // Dynamic additions
    const interval = setInterval(() => {
      const antId = String(Math.floor(Math.random() * 999)).padStart(3, "0");
      const isError = Math.random() > 0.88;
      const newLog: AntLog = {
        id: Date.now().toString(),
        antId,
        type: isError ? "error" : "success",
        message: ANT_MESSAGES[Math.floor(Math.random() * ANT_MESSAGES.length)],
        timestamp: new Date().toLocaleTimeString(),
      };

      setLogs((prev) => [newLog, ...prev.slice(0, 14)]);
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-full bg-black border border-[#27272A] p-2 overflow-hidden leading-tight font-mono select-none">
      <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1.5 border-b border-zinc-900 pb-1">
        CYBERNETIC ANT FARM LIVE STREAM
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto max-h-[170px] text-[9px] pr-0.5">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2 items-start justify-between">
            <span className="text-[#3f3f46] shrink-0 text-[8px]">{log.timestamp}</span>
            <div className="flex-1 truncate">
              <span className="text-cyan-500 font-bold uppercase shrink-0 mr-1.5">ANT_{log.antId}:</span>
              <span
                className={`${
                  log.type === "error"
                    ? "text-rose-500/90 font-semibold"
                    : "text-emerald-500/80"
                }`}
              >
                {log.message}
              </span>
            </div>
          </div>
        ))}
        <div className="animate-pulse text-white text-[9px]">_</div>
      </div>
    </div>
  );
};
