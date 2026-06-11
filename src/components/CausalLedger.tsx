import React from "react";
import { CausalEvent } from "../types";
import { Copy, Terminal } from "lucide-react";

interface CausalLedgerProps {
  events: CausalEvent[];
  onClearLedger: () => void;
}

export const CausalLedger: React.FC<CausalLedgerProps> = ({ events, onClearLedger }) => {
  const handleCopyLedger = () => {
    const rawText = JSON.stringify(events, null, 2);
    // Silent fallback since iframe permissions might block clipboard.writeText
    try {
      navigator.clipboard.writeText(rawText);
    } catch (e) {
      // Ignored
    }
  };

  return (
    <div className="flex flex-col bg-[#0A0A0B] border border-[#27272A] p-3 font-mono leading-tight flex-1">
      <div className="flex justify-between items-center border-b border-zinc-900 pb-1.5 mb-2 select-none">
        <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
          Layer 0 :: Causal Trace Ledger
        </span>
        <div className="flex gap-2">
          <button
            onClick={handleCopyLedger}
            className="px-2 py-0.5 text-[8px] bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded uppercase font-bold text-zinc-300 flex items-center gap-1 cursor-pointer"
          >
            <Copy className="w-2.5 h-2.5" />
            Copy JSON
          </button>
          <button
            onClick={onClearLedger}
            className="px-2 py-0.5 text-[8px] bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-900 rounded uppercase font-bold cursor-pointer"
          >
            Clear Causal Spine
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[160px] space-y-1 pr-1">
        {events.length === 0 ? (
          <div className="text-center py-6 text-[9px] text-[#52525B]">
            - NO CAUSAL EVENTS REGISTERED YET -
          </div>
        ) : (
          events.map((ev) => (
            <div
              key={ev.id}
              className="p-1 px-2 text-[9px] bg-black/40 border border-[#27272A] rounded flex flex-col hover:border-zinc-700 transition"
            >
              <div className="flex justify-between items-center text-[8px] text-[#52525B] mb-0.5">
                <span>EVENT_ID: #{ev.id}</span>
                <span>{ev.timestamp}</span>
              </div>
              <div className="flex justify-between text-white uppercase font-bold">
                <span className="text-rose-400 font-bold">TYPE: {ev.type}</span>
                <span className="text-[#A1A1AA] text-[8px]">SOURCE: Ω_KERNEL</span>
              </div>
              <pre className="text-[8px] text-cyan-200 bg-black/80 p-1 mt-1 font-mono rounded overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(ev.payload)}
              </pre>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
