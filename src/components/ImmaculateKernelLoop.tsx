import React, { useState, useEffect, useMemo } from "react";
import { BaseHypothesis, SystemMetrics } from "../types";
import { 
  Play, 
  Pause, 
  SkipForward, 
  RefreshCw, 
  Zap, 
  GitMerge, 
  Activity, 
  Lock,
  Cpu,
  Bookmark,
  Sparkles
} from "lucide-react";

interface ImmaculateKernelLoopProps {
  metrics: SystemMetrics;
  onUpdateMetrics: (updater: (prev: SystemMetrics) => SystemMetrics) => void;
  onAddEvent: (type: string, payload: any) => void;
  playSynth: (freq: number, type?: OscillatorType, duration?: number) => void;
}

// Initial seed hypotheses
const PRESET_HYPOTHESES: BaseHypothesis[] = [
  {
    id: "H-001-A",
    parent_id: null,
    state_hash: "10101111",
    score: 0.82,
    confidence: 0.60,
    entropy: 0.15,
    energy: 8.5,
    age: 0,
  },
  {
    id: "H-002-B",
    parent_id: null,
    state_hash: "11001100",
    score: 0.68,
    confidence: 0.40,
    entropy: 0.35,
    energy: 9.0,
    age: 0,
  },
  {
    id: "H-003-C",
    parent_id: "H-001-A",
    state_hash: "10100111",
    score: 0.75,
    confidence: 0.35,
    entropy: 0.28,
    energy: 5.5,
    age: 1,
  },
  {
    id: "H-004-D",
    parent_id: "H-002-B",
    state_hash: "11010100",
    score: 0.52,
    confidence: 0.50,
    entropy: 0.48,
    energy: 4.8,
    age: 1,
  }
];

export const ImmaculateKernelLoop: React.FC<ImmaculateKernelLoopProps> = ({
  metrics,
  onUpdateMetrics,
  onAddEvent,
  playSynth,
}) => {
  // State variables
  const [hypotheses, setHypotheses] = useState<BaseHypothesis[]>(PRESET_HYPOTHESES);
  const [archived, setArchived] = useState<BaseHypothesis[]>([]);
  const [cycleIndex, setCycleIndex] = useState(1);
  const [currentStep, setCurrentStep] = useState<"STATE" | "GENERATE" | "EVALUATE" | "RESONATE" | "SELECT" | "PERSIST">("STATE");
  const [autoRun, setAutoRun] = useState(false);
  const [couplingCoefficient, setCouplingCoefficient] = useState(0.15);
  const [decayRate, setDecayRate] = useState(0.12);
  const [selectionPolicy, setSelectionPolicy] = useState<"ARGMAX" | "SOFTMAX">("SOFTMAX");
  const [temperature, setTemperature] = useState(1.0);
  const [selectedHypothesisId, setSelectedHypothesisId] = useState<string | null>(null);

  // Math helper: Similarity between two hypotheses based on hash and heritage
  const calculateSimilarity = (h1: BaseHypothesis, h2: BaseHypothesis): number => {
    // Hamming distance of state hashes
    const hash1 = h1.state_hash;
    const hash2 = h2.state_hash;
    const maxLen = Math.max(hash1.length, hash2.length, 1);
    
    // Pad with zeros to align lengths
    const h1Padded = hash1.padEnd(maxLen, "0");
    const h2Padded = hash2.padEnd(maxLen, "0");

    let matches = 0;
    for (let i = 0; i < maxLen; i++) {
      if (h1Padded[i] === h2Padded[i]) {
        matches++;
      }
    }
    const hashSimilarity = matches / maxLen;

    // Heritage Ancestry score
    let ancestryScore = 0;
    if (h1.parent_id === h2.parent_id && h1.parent_id !== null) {
      ancestryScore = 0.8; // Siblings
    } else if (h1.id === h2.parent_id || h2.id === h1.parent_id) {
      ancestryScore = 0.5; // Parent-Child
    } else if (h1.parent_id === null && h2.parent_id === null) {
      ancestryScore = 0.2; // Co-Roots
    }

    // Weight combination: 60% hash similarity, 40% lineage structure
    return 0.6 * hashSimilarity + 0.4 * ancestryScore;
  };

  // Math helper: Calculate selection utility weight for a hypothesis
  // U(H) = (Score * Confidence * Energy) / (1 + Entropy)
  const calculateWeight = (h: BaseHypothesis): number => {
    const numerator = h.score * h.confidence * h.energy;
    const denominator = 1.0 + h.entropy;
    return numerator / denominator;
  };

  // Memoized selection weights and probabilities
  const selectionWeights = useMemo(() => {
    const weights: Record<string, number> = {};
    hypotheses.forEach((h) => {
      weights[h.id] = calculateWeight(h);
    });
    return weights;
  }, [hypotheses]);

  const selectionProbabilities = useMemo(() => {
    const probs: Record<string, number> = {};
    const ids = hypotheses.map((h) => h.id);
    if (ids.length === 0) return probs;

    const weights = ids.map((id) => selectionWeights[id] || 0);

    if (selectionPolicy === "ARGMAX") {
      const maxWeight = Math.max(...weights, 0);
      ids.forEach((id) => {
        probs[id] = (selectionWeights[id] === maxWeight && maxWeight > 0) ? 1.0 : 0.0;
      });
      // Handle duplicates by partitioning
      const matchedCount = ids.filter((id) => probs[id] === 1.0).length;
      if (matchedCount > 1) {
        ids.forEach((id) => {
          if (probs[id] === 1.0) probs[id] = 1.0 / matchedCount;
        });
      }
    } else {
      // Softmax Sampling weights scaled by Temperature
      const scaledWeights = weights.map((w) => w / Math.max(temperature, 0.01));
      const maxScaled = Math.max(...scaledWeights);
      const exps = scaledWeights.map((sw) => Math.exp(sw - maxScaled)); // prevent mathematical overflow
      const sumExps = exps.reduce((a, b) => a + b, 0);

      ids.forEach((id, idx) => {
        probs[id] = sumExps > 0 ? exps[idx] / sumExps : 1.0 / ids.length;
      });
    }
    return probs;
  }, [hypotheses, selectionWeights, selectionPolicy, temperature]);

  // Execute a single step in the Immaculate Kernel Loop
  const stepForward = () => {
    let nextStep: typeof currentStep = "STATE";

    switch (currentStep) {
      case "STATE":
        nextStep = "GENERATE";
        handleGeneratePhase();
        break;
      case "GENERATE":
        nextStep = "EVALUATE";
        handleEvaluatePhase();
        break;
      case "EVALUATE":
        nextStep = "RESONATE";
        handleResonatePhase();
        break;
      case "RESONATE":
        nextStep = "SELECT";
        handleSelectPhase();
        break;
      case "SELECT":
        nextStep = "PERSIST";
        handlePersistPhase();
        break;
      case "PERSIST":
        nextStep = "STATE";
        handleDecayAndCyclePhase();
        break;
    }

    setCurrentStep(nextStep);
  };

  // Phase 1: Generation
  const handleGeneratePhase = () => {
    playSynth(440, "sine", 0.15);
    
    // Choose a random parent to branch from
    if (hypotheses.length === 0) {
      setHypotheses([PRESET_HYPOTHESES[0]]);
      return;
    }

    const parent = hypotheses[Math.floor(Math.random() * hypotheses.length)];
    
    // Mutate state hash (toggle one random bit matching binary logic)
    const originalHash = parent.state_hash;
    const bitToToggle = Math.floor(Math.random() * originalHash.length);
    const split = originalHash.split("");
    split[bitToToggle] = split[bitToToggle] === "1" ? "0" : "1";
    const nextHash = split.join("");

    const newHyp: BaseHypothesis = {
      id: `H-00${hypotheses.length + archived.length + 1}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
      parent_id: parent.id,
      state_hash: nextHash,
      score: Math.min(1.0, Math.max(0.1, parent.score + (Math.random() - 0.4) * 0.2)),
      confidence: 0.20, // Low initial confidence until evaluation and resonance reinforce
      entropy: Math.min(1.0, parent.entropy + 0.1),
      energy: Number((parent.energy * 0.5).toFixed(2)), // Splits energy from parent
      age: 0,
    };

    // Deduct split energy from parent
    setHypotheses((prev) => 
      prev.map((h) => h.id === parent.id ? { ...h, energy: Number((h.energy * 0.5).toFixed(2)) } : h).concat(newHyp)
    );

    onAddEvent("IMMAC_KERNEL_GENERATE", {
      child_id: newHyp.id,
      parent_id: newHyp.parent_id,
      state_hash: nextHash,
      parent_residue_energy: (parent.energy * 0.5).toFixed(2)
    });
  };

  // Phase 2: Evaluation
  const handleEvaluatePhase = () => {
    playSynth(659.25, "square", 0.12);
    
    // Mutate internal evaluations slightly based on environmental drift (stochastic noise)
    setHypotheses((prev) =>
      prev.map((h) => {
        const delta = (Math.random() - 0.5) * 0.08;
        return {
          ...h,
          score: Math.min(1.0, Math.max(0.05, Number((h.score + delta).toFixed(3)))),
          entropy: Math.min(1.5, Math.max(0.01, Number((h.entropy + (Math.random() - 0.5) * 0.05).toFixed(3))))
        };
      })
    );

    onAddEvent("IMMAC_KERNEL_EVALUATE", {
      active_hypotheses: hypotheses.map((h) => ({ id: h.id, score: h.score }))
    });
  };

  // Phase 3: Resonance
  const handleResonatePhase = () => {
    playSynth(880, "triangle", 0.2);

    const resonanceMatrix: Record<string, number> = {};

    setHypotheses((prev) => {
      const updated = prev.map((target) => {
        let resonanceSum = 0;
        prev.forEach((peer) => {
          if (peer.id === target.id) return;
          const similarity = calculateSimilarity(target, peer);
          // Feedback weight incorporates peer's belief amplitude and allocation energy
          resonanceSum += similarity * peer.confidence * peer.energy;
        });

        const updatedConfidence = Math.min(1.0, Math.max(0.0, target.confidence + couplingCoefficient * resonanceSum));
        resonanceMatrix[target.id] = Number(updatedConfidence.toFixed(4));
        return {
          ...target,
          confidence: Number(updatedConfidence.toFixed(4)),
        };
      });

      return updated;
    });

    onAddEvent("IMMAC_KERNEL_RESONATE", {
      coupling_constant: couplingCoefficient,
      confidence_outcomes: resonanceMatrix,
    });
  };

  // Phase 4: Selection
  const handleSelectPhase = () => {
    playSynth(554.37, "sine", 0.3);

    // Probability sampling according to calculated probabilities
    const rand = Math.random();
    let sum = 0;
    let chosenId = hypotheses[0]?.id || null;

    for (let i = 0; i < hypotheses.length; i++) {
      const h = hypotheses[i];
      sum += selectionProbabilities[h.id] || 0;
      if (rand <= sum) {
        chosenId = h.id;
        break;
      }
    }

    if (chosenId) {
      setSelectedHypothesisId(chosenId);
      
      // Inject supplementary energy into selected hypothesis (reinforcement)
      setHypotheses((prev) =>
        prev.map((h) => h.id === chosenId ? { ...h, energy: Number((h.energy + 2.0).toFixed(2)) } : h)
      );

      onAddEvent("IMMAC_KERNEL_SELECT", {
        selected_id: chosenId,
        probability: (selectionProbabilities[chosenId] || 0).toFixed(4),
        utility_weight: (selectionWeights[chosenId] || 0).toFixed(4),
      });
    }
  };

  // Phase 5: Persist Ledger Event Commit
  const handlePersistPhase = () => {
    playSynth(1046.5, "sine", 0.15); // Layer 0 High C

    onAddEvent("IMMAC_KERNEL_PERSIST", {
      cycle_index: cycleIndex,
      active_count: hypotheses.length,
      selected_id: selectedHypothesisId,
      manifold_hashes: hypotheses.map((h) => h.state_hash),
    });
  };

  // Transition: Decay Field dissipation and step generation count
  const handleDecayAndCyclePhase = () => {
    playSynth(220, "sawtooth", 0.25);

    const prunes: BaseHypothesis[] = [];
    const survivors: BaseHypothesis[] = [];

    hypotheses.forEach((h) => {
      // Energy decay equation: E' = E * (1 - lambda) - constant
      const nextEnergy = Number((h.energy * (1.0 - decayRate) - 0.05).toFixed(2));
      const updatedHyp = {
        ...h,
        energy: nextEnergy,
        age: h.age + 1,
      };

      if (nextEnergy <= 0.6) {
        // Collapsed & decohered into Void Memory!
        prunes.push(updatedHyp);
      } else {
        survivors.push(updatedHyp);
      }
    });

    setHypotheses(survivors);
    if (prunes.length > 0) {
      setArchived((prev) => [...prev, ...prunes].slice(-30)); // limit archive sizes
    }

    setCycleIndex((prev) => prev + 1);
    setSelectedHypothesisId(null);

    // Evolve global diagnostics
    onUpdateMetrics((prev) => ({
      ...prev,
      hpe: Math.max(0.005, prev.hpe + (Math.random() - 0.5) * 0.005),
      entropy: Math.max(0.1, prev.entropy + (Math.random() - 0.5) * 0.1),
    }));

    onAddEvent("IMMAC_KERNEL_DECAY", {
      dissipated_rate: decayRate,
      survivors: survivors.length,
      pruned: prunes.map((p) => p.id),
    });
  };

  // Reset Manifold
  const resetManifold = () => {
    playSynth(330, "sine", 0.4);
    setHypotheses(PRESET_HYPOTHESES);
    setArchived([]);
    setCycleIndex(1);
    setCurrentStep("STATE");
    setAutoRun(false);
    setSelectedHypothesisId(null);
    onAddEvent("IMMAC_KERNEL_RESET", { preset_size: PRESET_HYPOTHESES.length });
  };

  // Auto-running loop tick handler
  useEffect(() => {
    if (!autoRun) return;
    const interval = setInterval(() => {
      stepForward();
    }, 1800);
    return () => clearInterval(interval);
  }, [autoRun, currentStep, hypotheses]);

  return (
    <div className="flex flex-col space-y-1.5 p-1 text-[#D4D4D8] font-mono select-none">
      
      {/* Control Strip */}
      <div className="bg-[#09090B] p-2 border border-[#27272A] rounded flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-[#A1A1AA] text-[10px] font-bold uppercase tracking-wider">Immaculate Cycle Block</span>
          <div className="bg-[#18181B] px-2 py-0.5 rounded text-cyan-400 text-xs font-bold border border-zinc-800">
            CYCLE #{cycleIndex}
          </div>
          <div className="text-[10px] bg-black/60 px-2 py-0.5 rounded border border-zinc-900 border-l-2 border-rose-500 uppercase flex items-center gap-1.5 text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            STEP: <span className="text-white font-bold">{currentStep}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setAutoRun(!autoRun)}
            className={`px-3 py-1 text-[9px] uppercase font-bold text-black rounded flex items-center gap-1 cursor-pointer transition-colors ${
              autoRun ? "bg-amber-400 hover:bg-amber-300" : "bg-cyan-500 hover:bg-cyan-400"
            }`}
          >
            {autoRun ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
            {autoRun ? "PAUSE_LOOP" : "RUN_LOOP_AUTO"}
          </button>
          
          <button
            onClick={stepForward}
            disabled={autoRun}
            className="px-2.5 py-1 text-[9px] bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 border border-zinc-700 uppercase font-bold text-zinc-100 flex items-center gap-1 rounded transition cursor-pointer"
          >
            <SkipForward className="w-2.5 h-2.5" />
            STEP_ONE
          </button>

          <button
            onClick={resetManifold}
            className="px-2.5 py-1 text-[9px] bg-rose-950 hover:bg-rose-900 text-rose-300 uppercase font-bold border border-rose-900 rounded cursor-pointer transition"
          >
            <RefreshCw className="w-2.5 h-2.5" />
            RESET
          </button>
        </div>
      </div>

      {/* Grid: Left: Manifold Table, Right: Mathematical Matrices */}
      <div className="grid grid-cols-12 gap-1.5">
        
        {/* Left 7 Columns: Hypothesis Manifold Tracker */}
        <div className="col-span-12 lg:col-span-8 bg-[#0A0A0B] border border-[#27272A] p-3 flex flex-col space-y-2 rounded">
          <div className="flex justify-between items-center border-b border-zinc-900 pb-1">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-cyan-500 animate-pulse" />
              Active Hypothesis Manifold State-space
            </span>
            <span className="text-[8px] text-[#52525B]">PERSISTENT ON IMMUTABLE EVENT LEDGER</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] leading-snug">
              <thead>
                <tr className="border-b border-zinc-800 text-[9px] text-[#52525B] uppercase font-semibold">
                  <th className="py-1">ID</th>
                  <th>Parent</th>
                  <th>State Hash</th>
                  <th className="text-right">Score</th>
                  <th className="text-right">Confidence</th>
                  <th className="text-right">Entropy</th>
                  <th className="text-right">Energy</th>
                  <th className="text-right">Age</th>
                  <th className="text-right pr-2">U(H) Weight</th>
                </tr>
              </thead>
              <tbody>
                {hypotheses.map((h) => {
                  const isSelectedForPhase = selectedHypothesisId === h.id;
                  const uWeight = selectionWeights[h.id] || 0;
                  const prob = selectionProbabilities[h.id] || 0;

                  return (
                    <tr
                      key={h.id}
                      className={`border-b border-zinc-900/50 hover:bg-zinc-900/40 transition-colors ${
                        isSelectedForPhase ? "bg-cyan-950/20 text-cyan-300 border-l-2 border-cyan-400" : ""
                      }`}
                    >
                      <td className="py-2.5 font-bold">{h.id}</td>
                      <td className="text-zinc-500">{h.parent_id || "Root"}</td>
                      <td className="font-mono bg-black/40 px-1 py-0.5 rounded text-[10px] text-neutral-300 w-16 text-center">
                        {h.state_hash}
                      </td>
                      <td className="text-right font-medium text-emerald-400">{(h.score).toFixed(3)}</td>
                      <td className="text-right text-cyan-400">{(h.confidence).toFixed(3)}</td>
                      <td className="text-right text-zinc-400">{(h.entropy).toFixed(3)}</td>
                      <td className="text-right font-semibold text-rose-400">{(h.energy).toFixed(2)}</td>
                      <td className="text-right text-zinc-500">{h.age}</td>
                      <td className="text-right pr-2 font-black text-amber-300">
                        {uWeight.toFixed(4)}{" "}
                        <span className="text-[8px] text-zinc-500">({(prob * 100).toFixed(1)}%)</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Equation box overlay */}
          <div className="bg-[#111114] border border-zinc-900 p-2 rounded text-[10px] leading-normal select-none">
            <span className="text-[#71717A] uppercase font-bold">Selection Engine Weighting Metric: </span>
            <code className="text-yellow-400 font-bold bg-black/40 px-2 py-0.5 rounded font-mono border border-zinc-800">
              Utility Weight = (Score × Confidence × Energy) / (1 + Entropy)
            </code>
            <p className="text-[8px] text-zinc-500 mt-1">
              Maintains balanced search: high-score hypotheses with verified confidence and high energy are preferred, penalized by informational entropy.
            </p>
          </div>
        </div>

        {/* Right 4 Columns: Interactive Parameters & Live Resonance Heatmap */}
        <div className="col-span-12 lg:col-span-4 bg-[#0A0A0B] border border-[#27272A] p-3 flex flex-col space-y-3 rounded select-none">
          
          {/* Quick Engine Policy Controls */}
          <div className="space-y-1.5 border-b border-zinc-900 pb-2">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest block mb-1">
              Engine Policy settings
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <div>
                <label className="text-[#52525B] uppercase block text-[8px] mb-0.5">Selection Selector</label>
                <select
                  value={selectionPolicy}
                  onChange={(e) => setSelectionPolicy(e.target.value as any)}
                  className="w-full bg-[#18181B] text-white border border-zinc-800 rounded p-1 font-mono focus:outline-none"
                >
                  <option value="SOFTMAX">SOFTMAX_SAMPLING</option>
                  <option value="ARGMAX">ARGMAX</option>
                </select>
              </div>
              <div>
                <label className="text-[#52525B] uppercase block text-[8px] mb-0.5">Temperature (T)</label>
                <input
                  type="number"
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full bg-[#18181B] text-white border border-zinc-800 rounded p-1 font-mono focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[10px] mt-1.5">
              <div>
                <label className="text-[#52525B] uppercase block text-[8px] mb-0.5">Resonance coupling</label>
                <input
                  type="range"
                  min="0.01"
                  max="0.50"
                  step="0.01"
                  value={couplingCoefficient}
                  onChange={(e) => setCouplingCoefficient(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 h-1 bg-zinc-800"
                />
              </div>
              <div>
                <label className="text-[#52525B] uppercase block text-[8px] mb-0.5">Energy Decay (λ)</label>
                <input
                  type="range"
                  min="0.01"
                  max="0.40"
                  step="0.01"
                  value={decayRate}
                  onChange={(e) => setDecayRate(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 h-1 bg-zinc-800"
                />
              </div>
            </div>
          </div>

          {/* Resonance Matrix calculations (Similarity Grid) */}
          <div className="flex-1 flex flex-col space-y-1.5">
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest flex items-center gap-1">
              <GitMerge className="w-3.5 h-3.5 text-cyan-400" />
              Resonance Engine Matrix
            </span>

            {hypotheses.length > 1 ? (
              <div className="flex-1 bg-black/40 border border-zinc-900 rounded p-2 flex flex-col justify-between">
                <div className="grid gap-1">
                  {/* Heat matrix rows */}
                  <div className="grid grid-cols-5 text-[8px] text-[#52525B] text-center font-bold pb-1 select-none">
                    <div className="text-left font-normal">SIMILARITY</div>
                    {hypotheses.slice(0, 4).map((h) => (
                      <div key={h.id}>{h.id}</div>
                    ))}
                  </div>

                  {hypotheses.slice(0, 4).map((hRow) => (
                    <div key={hRow.id} className="grid grid-cols-5 text-[9px] items-center text-center">
                      <div className="text-left font-bold text-zinc-400">{hRow.id}</div>
                      {hypotheses.slice(0, 4).map((hCol) => {
                        const isSelf = hRow.id === hCol.id;
                        const sim = calculateSimilarity(hRow, hCol);
                        let cellBg = "bg-zinc-900/60";
                        if (isSelf) cellBg = "bg-cyan-500/10 text-cyan-300";
                        else if (sim > 0.70) cellBg = "bg-emerald-950 text-emerald-400 border border-emerald-900/40";
                        else if (sim > 0.40) cellBg = "bg-zinc-800 text-zinc-200";

                        return (
                          <div
                            key={hCol.id}
                            className={`p-1.5 text-[8px] rounded font-semibold ${cellBg}`}
                            title={`Similarity ${hRow.id} <=> ${hCol.id} is ${(sim * 100).toFixed(0)}%`}
                          >
                            {sim.toFixed(2)}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>

                <div className="text-[8px] text-zinc-500 leading-normal border-t border-zinc-900 pt-1.5 mt-1 select-none">
                  Feedback equations link hypothesis resonance. Confidence values propagate dynamically through similarity paths.
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-zinc-600 text-[10px]">
                GENERATE MULTIPLE SYSTEM HYPOTHESES TO MAP INTERACTION MATRICES
              </div>
            )}
          </div>

          {/* Void memory archive summary count */}
          <div className="bg-[#18181B] border border-zinc-900 p-2.5 rounded text-[10px] leading-snug">
            <div className="text-[#71717A] font-bold uppercase tracking-widest text-[8px] mb-1">
              Archived Void Memory Bank
            </div>
            {archived.length > 0 ? (
              <div className="space-y-1 max-h-16 overflow-y-auto">
                {archived.slice(-3).reverse().map((ar) => (
                  <div key={ar.id} className="flex justify-between text-zinc-400 text-[9px]">
                    <span className="font-bold text-rose-500/80">{ar.id} [ZENO COLLAPSE]</span>
                    <span>State: {ar.state_hash}</span>
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-[#52525B] text-[9px] italic">No hypotheses have decayed under ε threshold yet.</span>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
