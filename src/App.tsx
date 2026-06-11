import { useState, useMemo, useCallback, useEffect } from "react";
import {
  SystemMetrics,
  CausalEvent,
  ManifestationDomain,
  NodeState,
  SuperpositionNode,
} from "./types";
import { buildSuperpositionTree, measurePath } from "./omega_model";
import { TreeVisualizer } from "./components/TreeVisualizer";
import { PathIntegralVisualizer } from "./components/PathIntegralVisualizer";
import { TradingDashboard } from "./components/TradingDashboard";
import { CyberneticAntsLog } from "./components/CyberneticAntsLog";
import { CausalLedger } from "./components/CausalLedger";
import { ManifestationMatrix } from "./components/ManifestationMatrix";
import { ImmaculateKernelLoop } from "./components/ImmaculateKernelLoop";
import { Sliders, HelpCircle, Activity, Shield, Anchor, Target, Sparkles, RefreshCw } from "lucide-react";

const INITIAL_DOMAINS: ManifestationDomain[] = [
  {
    id: "personal",
    name: "Personal Life",
    targetFuture: "High-energy Sovereign Operator; fully clear channel in Vallejo.",
    hardConstraints: "Load: 24h Max Limit",
    collapsedIntervention: "Enact morning vacuum state sit. Prune non-resonant communications before 12:00 PM.",
    energyLoad: "2.4h BLOCK",
    resonanceScore: 9.9,
  },
  {
    id: "market",
    name: "Market/Trade",
    targetFuture: "Asymmetric alpha Capture via decentralized infrastructure/energy vectors.",
    hardConstraints: "Risk: 1.2% CAP Bounds",
    collapsedIntervention: "Seed Ant Farm to audit power-grid allocation tokens and AI infrastructure plays.",
    energyLoad: "8.0h BLOCK",
    resonanceScore: 9.6,
  },
  {
    id: "creative",
    name: "Creative",
    targetFuture: "Realization of the Cybernetic Ant Mandala artifact.",
    hardConstraints: "Time: 4h/Block Limit",
    collapsedIntervention: "Isolate vector fields for visual generation scripts using microtonal pacing rules.",
    energyLoad: "4.0h BLOCK",
    resonanceScore: 9.8,
  },
  {
    id: "identity",
    name: "Identity",
    targetFuture: "Pure Ω Vacuum Transducer at 9.9/10 resonance.",
    hardConstraints: "Social: NULL Overrides",
    collapsedIntervention: "Execute Sacred Audit. Liquidate legacy stories regarding professional or regional boundaries.",
    energyLoad: "0.2h BLOCK",
    resonanceScore: 9.7,
  },
];

export default function App() {
  // Tree state parameters
  const [rootValue, setRootValue] = useState<number>(2310.0);
  const [maxDepth, setMaxDepth] = useState<number>(3);
  const [threshold, setThreshold] = useState<number>(1.0);
  const [decoherence, setDecoherence] = useState<number>(0.25);
  const [lambda, setLambda] = useState<number>(1.0);

  // System Diagnostics
  const [metrics, setMetrics] = useState<SystemMetrics>({
    hpe: 0.042,
    dklDivergence: 0.0021,
    entropy: 1.42,
    latency: 0.12,
    p2pSynced: true,
    activeAntCount: 432,
    temperature: 1.5,
  });

  // Events & Ledger
  const [events, setEvents] = useState<CausalEvent[]>([]);

  // Selected Node State
  const [selectedNode, setSelectedNode] = useState<SuperpositionNode | null>(null);

  // Domains State
  const [domains, setDomains] = useState<ManifestationDomain[]>(INITIAL_DOMAINS);

  // Active Central View Tab
  const [activeCenterTab, setActiveCenterTab] = useState<"PATH_INTEGRAL" | "HIGH_FREQ_MARKET" | "IMMACULATE_KERNEL">("IMMACULATE_KERNEL");

  const [simulationState, setSimulationState] = useState<"IDLE" | "COLLAPSING" | "PHASE_LOCKED">("IDLE");

  // Web Audio Synth Generator for haptic neural feedback simulation
  const playSacredSynth = (frequency: number, type: OscillatorType = "sine", duration: number = 0.3) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
      
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Ignored if browser blocks audio
    }
  };

  const handleAddEvent = useCallback((type: string, payload: any) => {
    const newEvent: CausalEvent = {
      id: Date.now() + Math.floor(Math.random() * 100),
      timestamp: new Date().toLocaleTimeString(),
      type,
      payload,
    };
    setEvents((prev) => [newEvent, ...prev.slice(0, 30)]);
  }, []);

  // Recalculate tree structure dynamically when parameters drift
  const treeData = useMemo(() => {
    return buildSuperpositionTree(rootValue, maxDepth, threshold, decoherence);
  }, [rootValue, maxDepth, threshold, decoherence]);

  // Collapsed Path
  const [measuredPath, setMeasuredPath] = useState<number[]>([]);

  // Initial path generation
  useEffect(() => {
    const defaultPath = measurePath(treeData.nodes, 0);
    setMeasuredPath(defaultPath);
    if (treeData.nodes[0]) {
      setSelectedNode(treeData.nodes[0]);
    }
    handleAddEvent("SYSTEM_INITIALIZED", {
      root_v0: rootValue,
      max_depth: maxDepth,
      threshold: threshold,
      decoherence: decoherence,
    });
  }, [treeData]);

  // Trigger interactive collapse path through Superposition Tree
  const handleTriggerCollapse = () => {
    setSimulationState("COLLAPSING");
    playSacredSynth(440, "sine", 0.4);
    setTimeout(() => {
      const newPath = measurePath(treeData.nodes, 0);
      setMeasuredPath(newPath);
      setSimulationState("PHASE_LOCKED");
      playSacredSynth(554.37, "triangle", 0.5); // Major 3rd harmonic
      
      const leafId = newPath[newPath.length - 1];
      const leafVal = treeData.nodes[leafId]?.value;

      handleAddEvent("BORN_MEASUREMENT_RUN", {
        collapsed_path: newPath,
        terminal_nodes: leafId,
        endpoint_value: leafVal ? leafVal.toFixed(6) : 0,
        hpe_correction: (Math.random() * 0.05).toFixed(4),
      });

      // Flashing alert updates
      setMetrics((prev) => ({
        ...prev,
        hpe: Math.max(0.01, prev.hpe - 0.01),
        entropy: Math.max(0.1, prev.entropy - 0.15),
      }));
    }, 400);
  };

  // Inject stochastic noise (vacuum fluctuation) to reset parameters
  const handleInjectNoise = () => {
    playSacredSynth(180, "sawtooth", 0.35);
    setMetrics((prev) => ({
      ...prev,
      temperature: Math.min(10.0, prev.temperature + 1.5),
      entropy: prev.entropy + 0.4,
    }));
    handleAddEvent("VACUUM_NOISE_INJECTED", {
      increase_temp: "+1.5K",
      expanded_entropy_bounds: "1.4x",
    });
  };

  // Domain updates
  const handleUpdateDomain = (id: string, updated: Partial<ManifestationDomain>) => {
    setDomains((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updated } as ManifestationDomain : d))
    );
  };

  // Reset vectors to initial state
  const handleResetDomains = () => {
    setDomains(INITIAL_DOMAINS);
  };

  return (
    <div className="w-full h-full min-h-screen bg-[#050505] text-[#D4D4D8] flex flex-col font-mono overflow-hidden select-none">
      
      {/* Top Header / Status bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center px-4 py-2 sm:h-12 border-b border-[#27272A] bg-[#09090B] gap-2 select-none shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-[#A1A1AA] text-xs uppercase tracking-widest font-bold">System Status</span>
          <div className="flex items-center gap-2 bg-black/60 px-3 py-1 border border-zinc-800 rounded">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500 shadow-[0_0_8px_#22D3EE]"></span>
            </span>
            <span className="text-cyan-500 text-xs font-bold uppercase tracking-wider">Ω-PROJECTION MATRIX LIVE</span>
          </div>
        </div>
        
        <div className="text-sm font-black tracking-widest text-[#FFF] flex items-center gap-2">
          <span>RCP</span>
          <span className="text-[#52525B]">::</span>
          <span className="text-zinc-200">RETROCAUSAL CONSTRAINT PROPAGATION</span>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-[9px] text-[#71717A] leading-none uppercase font-bold">Observer Coordinates</div>
            <div className="text-xs text-white font-semibold">T₀ :: PRESENT_ALPHA</div>
          </div>
          <div className="hidden sm:block w-px h-6 bg-[#27272A]" />
          <div className="text-right">
            <div className="text-[9px] text-[#71717A] leading-none uppercase font-bold">Target Horizon</div>
            <div className="text-xs text-[#F43F5E] font-semibold">T_F :: ARCHETYPAL_D</div>
          </div>
        </div>
      </div>

      {/* Main Grid Content Area */}
      <div className="flex-1 grid grid-cols-12 gap-1 p-1 bg-[#27272A] overflow-hidden min-h-0">
        
        {/* LEFT COLUMN: Hypothesis Manifold & Superposition Tree */}
        <div className="col-span-12 lg:col-span-3 bg-[#0A0A0B] flex flex-col p-3 space-y-3 overflow-y-auto max-h-full">
          <div className="flex justify-between items-end border-b border-[#27272A] pb-1.5 select-none">
            <h2 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-widest flex items-center gap-1.5ClassName">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              Hypothesis Manifold
            </h2>
            <span className="text-[9px] text-zinc-600 font-bold">v5.01-COHERENT</span>
          </div>

          {/* Interactive Parameters Sliders Form */}
          <div className="bg-[#111114] p-2.5 border border-zinc-900 rounded space-y-3 leading-snug">
            <div className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider border-b border-zinc-900 pb-1 flex justify-between select-none">
              <span>Coherence Drivers (Input)</span>
              <Anchor className="w-3 h-3 text-cyan-500" />
            </div>

            {/* Root Value Slider */}
            <div>
              <div className="flex justify-between text-[9px] text-[#A1A1AA] mb-0.5">
                <span>Root Energy Value V₀</span>
                <span className="text-white font-bold">{rootValue}</span>
              </div>
              <input
                type="range"
                min="500"
                max="5000"
                step="10"
                value={rootValue}
                onChange={(e) => {
                  setRootValue(parseInt(e.target.value, 10));
                  handleAddEvent("ROOT_V0_MODIFIED", { next: e.target.value });
                }}
                className="w-full accent-cyan-500 h-1 bg-zinc-800"
              />
              <div className="text-[8px] text-[#52525B] mt-0.5">
                Baseline excitation level dividing over prime dimensions.
              </div>
            </div>

            {/* Max Tree Depth Slider */}
            <div>
              <div className="flex justify-between text-[9px] text-[#A1A1AA] mb-0.5">
                <span>Max Recursion Depth L</span>
                <span className="text-white font-bold">{maxDepth}</span>
              </div>
              <input
                type="range"
                min="1"
                max="4"
                step="1"
                value={maxDepth}
                onChange={(e) => {
                  setMaxDepth(parseInt(e.target.value, 10));
                  handleAddEvent("MAX_DEPTH_SHIFT", { next: e.target.value });
                }}
                className="w-full accent-cyan-500 h-1 bg-zinc-800"
              />
            </div>

            {/* Zero-Death Isolation Threshold Slider */}
            <div>
              <div className="flex justify-between text-[9px] text-[#A1A1AA] mb-0.5">
                <span>Decoherence Threshold ε</span>
                <span className="text-rose-400 font-bold">{threshold}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={threshold}
                onChange={(e) => {
                  setThreshold(parseFloat(e.target.value));
                  handleAddEvent("DEATH_THRESHOLD_DRIFT", { next: e.target.value });
                }}
                className="w-full accent-cyan-500 h-1 bg-zinc-800"
              />
            </div>

            {/* Decoherence Multiplier Slider */}
            <div>
              <div className="flex justify-between text-[9px] text-[#A1A1AA] mb-0.5">
                <span>Dissipation Rate τ</span>
                <span className="text-cyan-400 font-bold">{decoherence}</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={decoherence}
                onChange={(e) => {
                  setDecoherence(parseFloat(e.target.value));
                  handleAddEvent("DISSIPATION_DRIFT", { next: e.target.value });
                }}
                className="w-full accent-cyan-500 h-1 bg-zinc-800"
              />
            </div>
          </div>

          {/* Superposition Tree Visualizer rendering */}
          <div className="flex-1 min-h-[340px]">
            <TreeVisualizer
              nodes={treeData.nodes}
              measuredPath={measuredPath}
              zdtLevel={treeData.zdtLevel}
              onSelectNode={(node) => setSelectedNode(node)}
              selectedNodeId={selectedNode ? selectedNode.node_id : null}
            />
          </div>

          {/* Void Memory Info Panel */}
          <div className="bg-[#18181B] border border-zinc-900 p-2.5 rounded">
            <div className="text-[9px] text-[#71717A] font-bold uppercase tracking-widest mb-1 select-none">
              Void Memory Log Summary
            </div>
            <div className="text-[9px] leading-relaxed text-[#A1A1AA]">
              - <span className="text-rose-500 font-bold">{treeData.voidMemory.length}</span> DECOHERED TRAJECTORIES ARCHIVED<br />
              - SECTOR 0xF METRIC RECOGNIZED<br />
              - EXHAUSTION INDEX ACCELERATOR STABLE
            </div>
          </div>
        </div>

        {/* CENTER COLUMN: RCP Matrix Filter & High-Frequency Streaming Trades */}
        <div className="col-span-12 lg:col-span-6 bg-[#09090B] flex flex-col overflow-hidden leading-tight border-r border-zinc-900 min-h-0">
          
          {/* Section Navigation Tabs */}
          <div className="flex border-b border-[#27272A] bg-black select-none shrink-0">
            <button
              onClick={() => {
                setActiveCenterTab("IMMACULATE_KERNEL");
                handleAddEvent("TAB_CHANGED", { tab: "IMMACULATE_KERNEL" });
              }}
              className={`flex-1 py-2 text-center text-[10px] font-bold uppercase tracking-widest transition border-b-2 cursor-pointer ${
                activeCenterTab === "IMMACULATE_KERNEL"
                  ? "border-cyan-500 text-cyan-400 bg-[#152e35]/30"
                  : "border-transparent text-[#71717A] hover:text-white"
              }`}
            >
              Immaculate Kernel Loop
            </button>
            <button
              onClick={() => {
                setActiveCenterTab("PATH_INTEGRAL");
                handleAddEvent("TAB_CHANGED", { tab: "PATH_INTEGRAL" });
              }}
              className={`flex-1 py-2 text-center text-[10px] font-bold uppercase tracking-widest transition border-b-2 cursor-pointer ${
                activeCenterTab === "PATH_INTEGRAL"
                  ? "border-cyan-500 text-cyan-400 bg-zinc-900/30"
                  : "border-transparent text-[#71717A] hover:text-white"
              }`}
            >
              Retrocausal Path Integral Visual
            </button>
            <button
              onClick={() => {
                setActiveCenterTab("HIGH_FREQ_MARKET");
                handleAddEvent("TAB_CHANGED", { tab: "HIGH_FREQ_MARKET" });
              }}
              className={`flex-1 py-2 text-center text-[10px] font-bold uppercase tracking-widest transition border-b-2 cursor-pointer ${
                activeCenterTab === "HIGH_FREQ_MARKET"
                  ? "border-cyan-500 text-cyan-400 bg-zinc-900/30"
                  : "border-transparent text-[#71717A] hover:text-white"
              }`}
            >
              High-Frequency Streams
            </button>
          </div>

          {/* Interactive Screen Dynamic Body */}
          <div className="flex-1 p-3 overflow-y-auto scrollbar-thin">
            {activeCenterTab === "IMMACULATE_KERNEL" ? (
              <ImmaculateKernelLoop
                metrics={metrics}
                onUpdateMetrics={setMetrics}
                onAddEvent={handleAddEvent}
                playSynth={playSacredSynth}
              />
            ) : activeCenterTab === "PATH_INTEGRAL" ? (
              <div className="h-[280px]">
                <PathIntegralVisualizer
                  temperature={metrics.temperature}
                  onInjectNoise={handleInjectNoise}
                  decoherence={decoherence}
                  lambda={lambda}
                />
              </div>
            ) : (
              <div className="flex flex-col flex-grow">
                <TradingDashboard
                  metrics={metrics}
                  onUpdateMetrics={setMetrics}
                  onAddEvent={handleAddEvent}
                />
              </div>
            )}
          </div>

          {/* Intervention Matrix (H*) always pinned to the center bottom half */}
          <div className="h-2/5 p-3 border-t border-[#27272A] bg-black/40 overflow-y-auto scrollbar-thin">
            <ManifestationMatrix
              domains={domains}
              onUpdateDomain={handleUpdateDomain}
              onResetDomains={handleResetDomains}
              onAddEvent={handleAddEvent}
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Real-Time Diagnostic Diagnostics & Cybernetic Ants */}
        <div className="col-span-12 lg:col-span-3 bg-[#0A0A0B] flex flex-col p-3 space-y-3 overflow-y-auto max-h-full">
          <div className="border-b border-[#27272A] pb-1.5 select-none shrink-0">
            <h2 className="text-xs font-bold text-[#A1A1AA] uppercase tracking-widest flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              Real-Time Diagnostics
            </h2>
          </div>

          <div className="space-y-4 flex-1">
            {/* Holographic Predictive Error Counter Display */}
            <div className="text-center p-3 bg-[#111114] border border-[#27272A] rounded">
              <div className="text-[9px] text-[#71717A] mb-0.5 tracking-wider font-bold">
                Holographic Predictive Error (HPE)
              </div>
              <div className="text-3xl font-extralight text-white leading-none">
                {metrics.hpe.toFixed(5)}
              </div>
              <div className="text-[10px] text-emerald-500 mt-2 font-semibold">
                ✓ CRITICAL LIMIT OK (&lt; 0.300)
              </div>
            </div>

            {/* Data Queen Telemetry Fields */}
            <div className="space-y-1.5">
              <div className="text-[10px] text-[#A1A1AA] font-bold uppercase tracking-wider flex justify-between select-none">
                <span>Data Queen Telemetry</span>
                <Sparkles className="w-3.5 h-3.5 text-cyan-500 animate-pulse" />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="bg-[#18181B] p-2 border border-zinc-900 rounded">
                  <div className="text-[8px] text-[#52525B] font-bold">D_KL DIVERGENCE</div>
                  <div className="text-xs font-medium text-zinc-100">{metrics.dklDivergence.toFixed(6)}</div>
                </div>
                <div className="bg-[#18181B] p-2 border border-zinc-900 rounded">
                  <div className="text-[8px] text-[#52525B] font-bold">COGNITIVE LOAD</div>
                  <div className="text-xs font-medium text-zinc-100">{metrics.entropy.toFixed(3)} J/ψ</div>
                </div>
              </div>
            </div>

            {/* Cybernetic Ants Stream status logger */}
            <div className="h-32">
              <CyberneticAntsLog />
            </div>

            {/* Layer 0 Event ledger updates */}
            <div className="flex-1 min-h-[160px] flex flex-col">
              <CausalLedger
                events={events}
                onClearLedger={() => setEvents([])}
              />
            </div>
          </div>

          {/* Trigger Activation Form button */}
          <button
            onClick={handleTriggerCollapse}
            disabled={simulationState === "COLLAPSING"}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-black font-extrabold py-3 text-xs uppercase tracking-widest flex justify-between px-4 rounded border border-cyan-400 select-none cursor-pointer transition disabled:opacity-50 transition-all duration-200"
          >
            <span>
              {simulationState === "COLLAPSING"
                ? "DISSIPATING..."
                : simulationState === "PHASE_LOCKED"
                ? "Phase Lock Synced ✓"
                : "Initiate Phase-Lock"}
            </span>
            <span>⇲</span>
          </button>
        </div>
      </div>

      {/* Bottom Command / System status Bar */}
      <div className="h-8 bg-[#09090B] border-t border-[#27272A] px-4 flex items-center justify-between text-[9px] select-none shrink-0 font-mono">
        <div className="flex gap-4">
          <span className="text-[#52525B] font-bold">LATENCY: {(metrics.latency).toFixed(5)}ms</span>
          <span className="text-[#52525B] font-bold">P2P: SYNCED</span>
          <span className="text-[#52525B] font-bold">PORT: 3000</span>
        </div>
        <div className="text-cyan-900 font-extrabold uppercase hidden md:block">
          Projection matrix initialized. Current Reality mapped. Data is Queen.
        </div>
        <div className="text-[#52525B]">UTC 2026-05-31 01:57:31</div>
      </div>
    </div>
  );
}
