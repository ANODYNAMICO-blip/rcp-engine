/**
 * Shared Type Declarations for Ω-Projection Matrix
 */

export enum HypothesisState {
  EXPLORING = "EXPLORING",
  DECAYING = "DECAYING",
  SELECTED = "SELECTED",
  ARCHIVED = "ARCHIVED",
}

export enum NodeState {
  SUPERPOSED = "superposed",
  MEASURED = "measured",
  DEAD = "dead",
}

export interface SuperpositionNode {
  node_id: number;
  level: number;
  prime_idx: number;
  value: number;
  alpha: number; // cos(theta)
  beta: number;  // sin(theta)
  state: NodeState;
  parent_id: number | null;
  children: number[];
  prob_alpha: number; // amplitude squared
  prob_beta: number;  // amplitude squared
}

export interface VoidMemoryEntry {
  node_id: number;
  level: number;
  prime: number;
  value: number;
  alpha: number;
  beta: number;
  path: number[];
}

export interface AntLog {
  id: string;
  antId: string;
  type: "success" | "error" | "warn" | "info";
  message: string;
  timestamp: string;
}

export interface ManifestationDomain {
  id: string;
  name: string;
  targetFuture: string;
  hardConstraints: string;
  collapsedIntervention: string;
  energyLoad: string;
  resonanceScore: number;
}

export interface MarketTick {
  timestamp: number;
  tickIndex: number;
  price: number;
  volume: number;
  channel: string;
  latencyMs: number;
  orderRouted: boolean;
  orderSide?: "BUY" | "SELL" | null;
}

export interface SystemMetrics {
  hpe: number; // Holographic Predictive Error
  dklDivergence: number;
  entropy: number;
  latency: number;
  p2pSynced: boolean;
  activeAntCount: number;
  temperature: number;
}

export interface BaseHypothesis {
  id: string;
  parent_id: string | null;
  state_hash: string; // Binary/Hex string representation
  score: number;      // intrinsic evaluation score [0, 1]
  confidence: number; // subjective probability belief index [0, 1]
  entropy: number;    // logical uncertainty/cognitive load [0, inf)
  energy: number;     // active simulation allocation [0, inf)
  age: number;        // lifecycle generations count
  weight?: number;    // dynamic calculated selection weight
}

export interface CausalEvent {
  id: number;
  timestamp: string;
  type: string;
  payload: Record<string, any>;
}
