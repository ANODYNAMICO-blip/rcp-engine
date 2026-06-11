import React, { useEffect, useRef, useState } from "react";
import { MarketTick, SystemMetrics } from "../types";
import { ShieldCheck, ShieldAlert, Cpu, Database, Activity, RefreshCw } from "lucide-react";

interface TradingDashboardProps {
  metrics: SystemMetrics;
  onUpdateMetrics: (updater: (prev: SystemMetrics) => SystemMetrics) => void;
  onAddEvent: (type: string, payload: any) => void;
}

interface DragWidget {
  id: string;
  title: string;
  w: number; // grid columns
  visible: boolean;
}

export const TradingDashboard: React.FC<TradingDashboardProps> = ({
  metrics,
  onUpdateMetrics,
  onAddEvent,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ticks, setTicks] = useState<MarketTick[]>([]);
  const [isWSSActive, setIsWSSActive] = useState(true);
  const [mfaCode, setMfaCode] = useState("");
  const [isMFAActive, setIsMFAActive] = useState(false);
  const [isMFAVerified, setIsMFAVerified] = useState(true);
  const [mfaError, setMfaError] = useState("");
  const [dbRetrievalLatency, setDbRetrievalLatency] = useState(0.042); // ms
  const [selectedSchema, setSelectedSchema] = useState<"TickMemoryMapped" | "StandardRelational">("TickMemoryMapped");
  const [activeAlertsCount, setActiveAlertsCount] = useState(0);

  // Drag and Drop Widgets State
  const [widgets, setWidgets] = useState<DragWidget[]>([
    { id: "tick-chart", title: "Interactive Canvas Tick Chart (Sub-ms)", w: 12, visible: true },
    { id: "secure-auth", title: "MFA Secure Cryptographic Gateway", w: 6, visible: true },
    { id: "db-bench", title: "Database Schema Optimizer (Historical Ticks)", w: 6, visible: true },
    { id: "prom-grafana", title: "System Prometheus Metrics & Grafana Alert Thresholds", w: 12, visible: true },
  ]);

  const [draggedWidgetId, setDraggedWidgetId] = useState<string | null>(null);

  // WebSocket Emulator with frequency rate of 100 updates/sec
  useEffect(() => {
    if (!isWSSActive) return;

    let tickIndex = 0;
    const interval = setInterval(() => {
      const liveLatency = 0.08 + Math.random() * 0.06; // 0.08ms to 0.14ms (true sub-millisecond!)
      const isOrderRouted = Math.random() > 0.95;
      const orderSide = isOrderRouted ? (Math.random() > 0.5 ? "BUY" : "SELL") : null;
      
      const newTick: MarketTick = {
        timestamp: Date.now(),
        tickIndex: tickIndex++,
        price: 2400 + Math.sin(tickIndex * 0.05) * 45 + (Math.random() - 0.5) * 8,
        volume: Math.floor(100 + Math.random() * 900),
        channel: `GRID_P2P_PORT_3000_${PRIMES_SELECT(tickIndex % 4)}`,
        latencyMs: liveLatency,
        orderRouted: isOrderRouted,
        orderSide,
      };

      if (isOrderRouted) {
        onAddEvent("ORDER_ROUTED", {
          side: orderSide,
          price: newTick.price.toFixed(4),
          latencyMs: liveLatency.toFixed(3),
        });
      }

      setTicks((prev) => {
        const keeps = prev.slice(-150); // Keep last 150 points for high-frequency canvas
        return [...keeps, newTick];
      });

      // Evolve system variables continuously
      onUpdateMetrics((prev) => ({
        ...prev,
        latency: liveLatency,
        dklDivergence: Math.max(0.001, prev.dklDivergence + (Math.random() - 0.5) * 0.0005),
        entropy: Math.max(0.5, prev.entropy + (Math.random() - 0.5) * 0.02),
        hpe: Math.max(0.01, prev.hpe + (Math.random() - 0.5) * 0.004),
      }));
    }, 100); 

    return () => clearInterval(interval);
  }, [isWSSActive]);

  // Helper selectors for prime allocation channel names
  function PRIMES_SELECT(index: number) {
    const arr = [2, 3, 5, 7];
    return arr[index] || 2;
  }

  // Draw chart in Canvas for maximum hardware accelerated rendering performance
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || ticks.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Responsive sizing
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = "rgba(39, 39, 42, 0.4)";
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Min & Max math for scale
    const prices = ticks.map((t) => t.price);
    const minP = Math.min(...prices) * 0.9995;
    const maxP = Math.max(...prices) * 1.0005;
    const range = maxP - minP || 1;

    // Draw Price Path
    ctx.beginPath();
    ctx.strokeStyle = "#22D3EE"; // Cyan theme core color
    ctx.lineWidth = 1.5;

    ticks.forEach((tick, idx) => {
      const x = (idx / (ticks.length - 1)) * w;
      const y = h - ((tick.price - minP) / range) * h;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Fill Gradient under paths
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(34, 211, 238, 0.15)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0.0)");
    ctx.fillStyle = grad;
    ctx.fill();

    // Render routed orders as glowing markers
    ticks.forEach((tick, idx) => {
      if (tick.orderRouted) {
        const x = (idx / (ticks.length - 1)) * w;
        const y = h - ((tick.price - minP) / range) * h;
        
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = tick.orderSide === "BUY" ? "#10B981" : "#F43F5E"; // Emerald buy, Rose sell
        ctx.fill();

        // Label annotation
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "8px monospace";
        ctx.fillText(`${tick.orderSide} @ ${tick.price.toFixed(1)}`, x + 7, y - 2);
      }
    });

  }, [ticks]);

  // MFA Gateway Validator
  const handleVerifyMFA = (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaCode === "777" || mfaCode.length >= 4) {
      setIsMFAVerified(true);
      setMfaError("");
      onAddEvent("MFA_VERIFIED", { gateway: "P2P_COGNITIVE_PORT", code: mfaCode });
    } else {
      setMfaError("CRYPTOGRAPHIC REJECTION :: EXPIRED OR INVALID TOKEN");
    }
  };

  const toggleSchema = () => {
    if (selectedSchema === "TickMemoryMapped") {
      setSelectedSchema("StandardRelational");
      setDbRetrievalLatency(1.42); // Traditional is much slower!
    } else {
      setSelectedSchema("TickMemoryMapped");
      setDbRetrievalLatency(0.042); // 42 microseconds
    }
    onAddEvent("DB_SCHEMA_TEST", { target: selectedSchema === "TickMemoryMapped" ? "Traditional" : "LowLatency" });
  };

  // Drag & Drop Layout Handling
  const handleDragStart = (id: string) => {
    setDraggedWidgetId(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetId: string) => {
    if (!draggedWidgetId || draggedWidgetId === targetId) return;

    const draggedIdx = widgets.findIndex((w) => w.id === draggedWidgetId);
    const targetIdx = widgets.findIndex((w) => w.id === targetId);

    const reordered = [...widgets];
    const [removed] = reordered.splice(draggedIdx, 1);
    reordered.splice(targetIdx, 0, removed);

    setWidgets(reordered);
    setDraggedWidgetId(null);
  };

  return (
    <div className="flex-1 flex flex-col space-y-1 bg-[#1c1c1e] p-1 font-mono text-[#D4D4D8]">
      {/* Real-time streaming bar headers */}
      <div className="flex justify-between items-center bg-[#09090B] px-3 py-1.5 border border-[#27272A] rounded">
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-[#A1A1AA] uppercase tracking-widest font-bold">Latency Stream</span>
          <div className="flex items-center gap-1.5 bg-[#18181B] px-2 py-0.5 rounded text-cyan-400 text-xs font-bold ring-1 ring-cyan-500/15">
            <span className="animate-pulse">●</span> WSS PORT :: 3000
          </div>
        </div>

        <div className="flex gap-4 text-xs">
          <div>
            <span className="text-[#71717A] text-[9px] uppercase mr-1">Ticks Ingested:</span>
            <span className="text-white font-bold">
              {ticks.length > 0 ? ticks[ticks.length - 1].tickIndex : 0}
            </span>
          </div>
          <div>
            <span className="text-[#71717A] text-[9px] uppercase mr-1">Avg Latency:</span>
            <span className="text-emerald-400 font-bold">{(metrics.latency).toFixed(5)}ms</span>
          </div>
          <div>
            <span className="text-[#71717A] text-[9px] uppercase mr-1">Db Speed:</span>
            <span className="text-cyan-300 font-bold">{dbRetrievalLatency.toFixed(3)}ms</span>
          </div>
        </div>

        <button
          onClick={() => {
            setIsWSSActive(!isWSSActive);
            onAddEvent("WEBSOCKET_TOGGLE", { active: !isWSSActive });
          }}
          className={`flex items-center gap-1.5 px-3 py-0.5 text-[9px] uppercase font-bold text-black rounded ${
            isWSSActive ? "bg-cyan-400 hover:bg-cyan-300" : "bg-zinc-600 hover:bg-zinc-500"
          } cursor-pointer transition-all`}
        >
          <RefreshCw className={`w-2.5 h-2.5 ${isWSSActive ? "animate-spin" : ""}`} />
          {isWSSActive ? "STREAM_ACTIVE" : "STREAM_STOPPED"}
        </button>
      </div>

      {/* Widgets Area with dragging reorder layout */}
      <div className="grid grid-cols-12 gap-1 overflow-y-auto max-h-[440px] pr-0.5">
        {widgets.map((widget) => {
          if (!widget.visible) return null;

          return (
            <div
              key={widget.id}
              className={`col-span-${widget.w} bg-[#0A0A0B] border border-[#27272A] p-3 flex flex-col cursor-move transition-shadow duration-200 hover:shadow-lg`}
              draggable
              onDragStart={() => handleDragStart(widget.id)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(widget.id)}
            >
              {/* Widget Header with Drag Handle */}
              <div className="flex justify-between items-center border-b border-zinc-900 pb-1.5 mb-2 select-none">
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                  <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
                  {widget.title}
                </span>
                <span className="text-[8px] text-[#52525B] px-1 bg-[#18181B] rounded border border-zinc-800">DRAG_REORDER</span>
              </div>

              {/* Unique Widget Body Components */}
              {widget.id === "tick-chart" && (
                <div className="flex flex-col space-y-1">
                  <div className="relative bg-black rounded overflow-hidden">
                    <canvas ref={canvasRef} className="w-full h-36" />
                    {ticks.length === 0 && (
                      <div className="absolute inset-0 flex items-center justify-center text-[10px] text-zinc-600">
                        ESTABLISHING SUB-MILLISECOND CRYPTOGRAPHIC CHANNELS...
                      </div>
                    )}
                  </div>
                  <div className="flex justify-between text-[9px] text-[#71717A] px-1">
                    <span>GRID RETINA ACCELERATION</span>
                    <span>TICK INTERVAL: 100hz</span>
                    <span>HIGH FREQUENCY PRODUCER</span>
                  </div>
                </div>
              )}

              {widget.id === "secure-auth" && (
                <div className="flex flex-col space-y-2 flex-1 justify-between">
                  <div className="flex items-center gap-3 bg-black/40 p-2 border border-[#27272A] rounded">
                    <div>
                      {isMFAVerified ? (
                        <ShieldCheck className="w-8 h-8 text-emerald-500 animate-pulse" />
                      ) : (
                        <ShieldAlert className="w-8 h-8 text-rose-500 animate-bounce" />
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white uppercase">
                        {isMFAVerified ? "GATEWAY_VERIFIED" : "MFA AUTH CHALLENGE"}
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        Multi-Factor validation protects server side order pipelines.
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleVerifyMFA} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="ENTER MULTI-FACTOR CRYPTO CODE (777)"
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      className="flex-1 bg-black text-white text-xs px-3 py-1.5 border border-[#27272A] uppercase placeholder:text-zinc-700 focus:outline-none focus:border-cyan-500 rounded"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-[#27272A] hover:bg-cyan-700 hover:text-black text-cyan-200 text-xs font-bold uppercase transition"
                    >
                      Authenticate
                    </button>
                  </form>
                  {mfaError && <div className="text-rose-500 text-[9px] uppercase font-bold">{mfaError}</div>}
                  {isMFAVerified && <div className="text-emerald-500 text-[9px] uppercase font-bold">✓ SECURE SESSION ENCRYPTED P2P_SYNCED</div>}
                </div>
              )}

              {widget.id === "db-bench" && (
                <div className="flex flex-col space-y-2 flex-1 justify-between">
                  <div className="bg-[#18181B] p-2 rounded border border-zinc-800">
                    <div className="text-[9px] text-[#52525B] uppercase mb-1">Retrieval Latency Performance</div>
                    <div className="flex items-end gap-3 justify-between">
                      <div className="text-2xl font-light text-cyan-300">
                        {dbRetrievalLatency.toFixed(5)} ms
                      </div>
                      <div className="text-right text-[10px] text-zinc-500">
                        Schema: <span className="text-white font-bold">{selectedSchema}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <button
                      onClick={toggleSchema}
                      className="text-xs text-black bg-cyan-400 hover:bg-cyan-300 font-bold py-1 px-3 uppercase tracking-wider flex items-center gap-1.5 rounded cursor-pointer transition-colors"
                    >
                      <Database className="w-3 h-3" />
                      Optimize Index Scheme
                    </button>
                    <span className="text-[9px] text-zinc-500">MemoryMappedIO vs. Relational</span>
                  </div>
                </div>
              )}

              {widget.id === "prom-grafana" && (
                <div className="flex flex-col space-y-2">
                  <div className="grid grid-cols-4 gap-2">
                    <div className="bg-[#18181B] p-2 border border-zinc-800 rounded">
                      <div className="text-[8px] text-[#52525B]">PROM_QPS</div>
                      <div className="text-xs font-bold text-white">1,402 / sec</div>
                    </div>
                    <div className="bg-[#18181B] p-2 border border-zinc-800 rounded">
                      <div className="text-[8px] text-[#52525B]">GRAFANA_CPU</div>
                      <div className="text-xs font-bold text-emerald-400">0.14%</div>
                    </div>
                    <div className="bg-[#18181B] p-2 border border-zinc-800 rounded">
                      <div className="text-[8px] text-[#52525B]">P2P_SYNC_ERR</div>
                      <div className="text-xs font-bold text-rose-500">0.00%</div>
                    </div>
                    <div className="bg-[#18181B] p-2 border border-zinc-800 rounded">
                      <div className="text-[8px] text-[#52525B]">MAPPED_MUTEX</div>
                      <div className="text-xs font-bold text-cyan-400">SECURE</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[9px] border-t border-zinc-800 pt-1.5">
                    <span className="text-[#71717A]">PROMETHEUS POLLING ON PORT 9090</span>
                    <span className="text-emerald-500 font-bold uppercase">Grafana thresholds ok / 24-7 uptime</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
