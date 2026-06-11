import React, { useMemo } from "react";
import { SuperpositionNode, NodeState } from "../types";
import { PRIMES } from "../omega_model";

interface TreeVisualizerProps {
  nodes: Record<number, SuperpositionNode>;
  measuredPath: number[];
  zdtLevel: number | null;
  onSelectNode: (node: SuperpositionNode) => void;
  selectedNodeId: number | null;
}

export const TreeVisualizer: React.FC<TreeVisualizerProps> = ({
  nodes,
  measuredPath,
  zdtLevel,
  onSelectNode,
  selectedNodeId,
}) => {
  // Properly cast coordinates
  const nodeValues = useMemo(() => Object.values(nodes) as SuperpositionNode[], [nodes]);

  // Simple layout calculation
  // Let's compute coordinate positions for all nodes
  const layout = useMemo(() => {
    const coords: Record<number, { x: number; y: number }> = {};
    const levels: Record<number, number[]> = {};

    // Group nodes by level
    nodeValues.forEach((n) => {
      if (!levels[n.level]) {
        levels[n.level] = [];
      }
      levels[n.level].push(n.node_id);
    });

    const maxLevel = Math.max(...nodeValues.map((n) => n.level), 0);
    const height = 400;
    const width = 360;

    // Distribute nodes horizontally at each level
    Object.entries(levels).forEach(([lvlStr, ids]) => {
      const level = parseInt(lvlStr, 10);
      const y = 30 + (level / (maxLevel || 1)) * (height - 80);
      
      const numNodes = ids.length;
      ids.forEach((id, index) => {
        // Space nodes horizontally centered
        const x =
          numNodes === 1
            ? width / 2
            : 30 + (index / (numNodes - 1)) * (width - 60);
        coords[id] = { x, y };
      });
    });

    return coords;
  }, [nodeValues]);

  // Generate connection links
  const links = useMemo(() => {
    const list: Array<{
      id: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      isActive: boolean;
      isDead: boolean;
    }> = [];

    nodeValues.forEach((node) => {
      node.children.forEach((cid) => {
        const child = nodes[cid];
        if (child && layout[node.node_id] && layout[cid]) {
          const p1 = layout[node.node_id];
          const p2 = layout[cid];
          const isActive =
            measuredPath.includes(node.node_id) && measuredPath.includes(cid);
          list.push({
            id: `${node.node_id}-${cid}`,
            x1: p1.x,
            y1: p1.y,
            x2: p2.x,
            y2: p2.y,
            isActive,
            isDead: child.state === NodeState.DEAD,
          });
        }
      });
    });

    return list;
  }, [nodes, nodeValues, layout, measuredPath]);

  // Analytical ZDT level line height
  const zdtY = useMemo(() => {
    if (zdtLevel === null) return null;
    const maxLevel = Math.max(...nodeValues.map((n) => n.level), 0);
    const height = 400;
    const levelRatio = zdtLevel / (maxLevel || 1);
    if (levelRatio > 1.1) return null; // out of bounds
    return 30 + levelRatio * (height - 80);
  }, [zdtLevel, nodeValues]);

  return (
    <div className="flex flex-col h-full bg-[#0A0A0B] border border-[#27272A] p-2 font-mono">
      <div className="flex justify-between items-center px-1 mb-1 border-b border-zinc-800 pb-1">
        <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">Superposition State Tree</span>
        <span className="text-[9px] text-[#52525B]">Born-Rule Measurement Enabled</span>
      </div>

      <div className="relative flex-1 bg-black/60 rounded flex items-center justify-center overflow-hidden">
        <svg
          viewBox="0 0 360 400"
          className="w-full h-full max-h-[380px]"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Grid lines background */}
          <defs>
            <pattern id="tree-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#27272A" strokeWidth="0.5" opacity="0.15" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#tree-grid)" />

          {/* Links (connectors) */}
          {links.map((link) => (
            <line
              key={link.id}
              x1={link.x1}
              y1={link.y1}
              x2={link.x2}
              y2={link.y2}
              stroke={
                link.isActive
                  ? "#22D3EE"
                  : link.isDead
                  ? "#9F1239"
                  : "#27272A"
              }
              strokeWidth={link.isActive ? 2 : 1}
              strokeDasharray={link.isDead ? "2,2" : undefined}
              opacity={link.isDead ? 0.4 : 1}
            />
          ))}

          {/* Analytical ZDT Line */}
          {zdtY !== null && (
            <g>
              <line
                x1={5}
                y1={zdtY}
                x2={355}
                y2={zdtY}
                stroke="#F43F5E"
                strokeWidth="1"
                strokeDasharray="4,4"
                opacity="0.6"
              />
              <text
                x="180"
                y={zdtY - 4}
                className="fill-rose-500 font-bold"
                fontSize="8"
                textAnchor="middle"
                opacity="0.8"
              >
                ZENO-DEATH BOUNDARY [L* ≈ {zdtLevel.toFixed(3)}]
              </text>
            </g>
          )}

          {/* Nodes */}
          {nodeValues.map((node) => {
            const coord = layout[node.node_id];
            if (!coord) return null;

            const isDead = node.state === NodeState.DEAD;
            const isMeasured = measuredPath.includes(node.node_id);
            const isSelected = selectedNodeId === node.node_id;

            // Compute primary colors
            let strokeColor = "#27272A";
            let fillColor = "#0c0c0e";
            let nodeSize = 6;

            if (isDead) {
              strokeColor = "#F43F5E";
              fillColor = "#4c0519";
            } else if (isMeasured) {
              strokeColor = "#22D3EE";
              fillColor = "#083344";
              nodeSize = 7;
            }

            if (isSelected) {
              strokeColor = "#EAB308";
              nodeSize = 8;
            }

            return (
              <g
                key={node.node_id}
                transform={`translate(${coord.x}, ${coord.y})`}
                onClick={() => onSelectNode(node)}
                className="cursor-pointer group"
              >
                {/* Outer Glow / Halo for high activity nodes */}
                {isMeasured && !isDead && (
                  <circle
                    r={nodeSize + 4}
                    fill="none"
                    stroke="#22D3EE"
                    strokeWidth="1"
                    strokeOpacity="0.2"
                    className="animate-ping"
                  />
                )}

                {/* Main Node Body */}
                <circle
                  r={nodeSize}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 2 : 1.5}
                  className="transition-all duration-200 group-hover:scale-125"
                />

                {/* Inner Amplitude Rings representation */}
                {!isDead && (
                  <circle
                    r={nodeSize - 3}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="1"
                    strokeOpacity="0.4"
                  />
                )}

                {/* ID/Prime Tooltip hints on Hover */}
                <text
                  y="-11"
                  className="hidden group-hover:block fill-white font-mono"
                  fontSize="8"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {node.level === 0 ? "V₀" : `÷${PRIMES[node.prime_idx]}`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Node Inspector Pane */}
      <div className="mt-2 bg-black border border-[#27272A] p-2 text-[10px] rounded leading-tight">
        {selectedNodeId !== null && nodes[selectedNodeId] ? (
          <div>
            <div className="flex justify-between text-cyan-400 font-bold uppercase mb-1">
              <span>Node #{selectedNodeId} Inspector</span>
              <span>Level {nodes[selectedNodeId].level}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              <div>
                <span className="text-[#52525B]">Divisor Path: </span>
                <span className="text-white font-bold">
                  {nodes[selectedNodeId].level === 0
                    ? "Root"
                    : `Primes: ${nodes[selectedNodeId].prime_idx + 1}th channel (÷${PRIMES[nodes[selectedNodeId].prime_idx]})`}
                </span>
              </div>
              <div>
                <span className="text-[#52525B]">Current V: </span>
                <span className="text-zinc-200 font-bold">
                  {nodes[selectedNodeId].value.toFixed(5)}
                </span>
              </div>
              <div>
                <span className="text-[#52525B]">|α|² (Born-α): </span>
                <span className="text-emerald-400 font-bold">
                  {nodes[selectedNodeId].prob_alpha.toFixed(4)}
                </span>
              </div>
              <div>
                <span className="text-[#52525B]">|β|² (Born-β): </span>
                <span className="text-pink-400 font-bold">
                  {nodes[selectedNodeId].prob_beta.toFixed(4)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-2 text-[#52525B]">
            TAP ANY WAVE NODE TO ANALYZE AMPLITUDE & PROBABILITY
          </div>
        )}
      </div>
    </div>
  );
};
