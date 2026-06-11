import { NodeState, SuperpositionNode, VoidMemoryEntry } from "./types";

export const PRIMES: number[] = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

export interface TreeData {
  nodes: Record<number, SuperpositionNode>;
  voidMemory: VoidMemoryEntry[];
  zdtLevel: number | null;
}

/**
 * Calculates continuous ZDT boundary analytically
 * V₀ / ∏ p_k < ε
 */
export function calculateAnalyticalZDTLevel(rootValue: number, threshold: number): number | null {
  let prod = 1.0;
  for (let i = 0; i < PRIMES.length; i++) {
    prod *= PRIMES[i];
    if (rootValue / prod < threshold) {
      const prevProd = prod / PRIMES[i];
      const ratio = Math.log(rootValue / threshold) / Math.log(prod);
      return ratio * (i + 1);
    }
  }
  return null;
}

/**
 * Build N-ary Superposition Tree
 */
export function buildSuperpositionTree(
  rootValue: number,
  maxDepth: number,
  threshold: number,
  decoherence: number
): TreeData {
  const nodes: Record<number, SuperpositionNode> = {};
  const voidMemory: VoidMemoryEntry[] = [];
  let nextId = 0;

  function buildNode(
    parentId: number | null,
    level: number,
    primeIdx: number,
    value: number,
    path: number[]
  ): number {
    const nodeId = nextId++;
    
    // θ_L = π/4 * (1 + τ * L/L_max * (-1)^channel)
    const sign = primeIdx % 2 === 0 ? 1 : -1;
    const theta = (Math.PI / 4) * (1 + decoherence * (level / Math.max(maxDepth, 1)) * sign);
    const alpha = Math.cos(theta);
    const beta = Math.sin(theta);
    
    const probAlpha = alpha * alpha;
    const probBeta = beta * beta;

    const isDead = value < threshold;
    const state = isDead ? NodeState.DEAD : NodeState.SUPERPOSED;

    const node: SuperpositionNode = {
      node_id: nodeId,
      level,
      prime_idx: primeIdx,
      value,
      alpha,
      beta,
      state,
      parent_id: parentId,
      children: [],
      prob_alpha: probAlpha,
      prob_beta: probBeta,
    };

    nodes[nodeId] = node;
    const currentPath = [...path, nodeId];

    if (isDead) {
      voidMemory.push({
        node_id: nodeId,
        level,
        prime: PRIMES[primeIdx] || 2,
        value,
        alpha,
        beta,
        path: currentPath,
      });
    } else if (level < maxDepth) {
      const branchingFactor = PRIMES[level] || 2;
      for (let k = 0; k < branchingFactor; k++) {
        // Enforce safety limits to prevent infinite expansion / memory crashes
        if (nextId > 800) break; 
        
        const childVal = value / (PRIMES[k] || 2);
        const childId = buildNode(nodeId, level + 1, k, childVal, currentPath);
        node.children.push(childId);
      }
    }

    return nodeId;
  }

  buildNode(null, 0, 0, rootValue, []);

  const zdtLevel = calculateAnalyticalZDTLevel(rootValue, threshold);

  return {
    nodes,
    voidMemory,
    zdtLevel,
  };
}

/**
 * Perform Born-rule measurement path collapse
 */
export function measurePath(
  nodes: Record<number, SuperpositionNode>,
  startId: number = 0
): number[] {
  const path: number[] = [startId];
  let current = nodes[startId];

  while (current && current.children.length > 0) {
    const children = current.children.map((cid) => nodes[cid]).filter(Boolean);
    const live = children.filter((c) => c.state !== NodeState.DEAD);

    if (live.length === 0) {
      // All child threads are dead under ZDT constraint
      break;
    }

    // Born-rule weights: P_k = |α_k|^2 / ∑|α_j|^2
    const weights = live.map((c) => c.prob_alpha);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const rand = Math.random() * (totalWeight || 1);
    
    let sum = 0;
    let chosen = live[0];
    
    for (let i = 0; i < live.length; i++) {
      sum += weights[i];
      if (rand <= sum) {
        chosen = live[i];
        break;
      }
    }

    if (chosen) {
      path.push(chosen.node_id);
      current = chosen;
    } else {
      break;
    }
  }

  return path;
}
