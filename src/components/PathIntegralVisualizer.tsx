import React, { useEffect, useState, useRef } from "react";

interface PathIntegralVisualizerProps {
  temperature: number;
  onInjectNoise: () => void;
  decoherence: number;
  lambda: number;
}

interface Particle {
  id: number;
  angle: number;
  radius: number;
  speed: number;
  size: number;
  opacity: number;
}

export const PathIntegralVisualizer: React.FC<PathIntegralVisualizerProps> = ({
  temperature,
  onInjectNoise,
  decoherence,
  lambda,
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const requestRef = useRef<number | null>(null);

  // Initialize random particle vectors propagating backward
  useEffect(() => {
    const initialParticles: Particle[] = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      angle: Math.random() * Math.PI * 2,
      radius: 100 + Math.random() * 80, // Start outside the attractor ring
      speed: 0.8 + Math.random() * 1.5,
      size: 1.5 + Math.random() * 2,
      opacity: 0.3 + Math.random() * 0.7,
    }));
    setParticles(initialParticles);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // Animation Loop: particles move from outside (radius 180) to inside (attractor ring, radius 60)
  const animate = () => {
    setParticles((prevParticles) =>
      prevParticles.map((p) => {
        // Move towards center
        let nextRadius = p.radius - p.speed;
        let nextAngle = p.angle + 0.005; // orbit slightly

        // If particle collapses into center, reset to outer boundary
        if (nextRadius < 50) {
          nextRadius = 140 + Math.random() * 50;
          nextAngle = Math.random() * Math.PI * 2;
        }

        return {
          ...p,
          radius: nextRadius,
          angle: nextAngle,
        };
      })
    );
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <div className="relative h-full flex flex-col border border-[#27272A] p-3 bg-black/40 overflow-hidden font-mono">
      {/* Mesh grid backgrounds */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        <div
          className="h-full w-full"
          style={{
            backgroundImage: "radial-gradient(#22D3EE 0.5px, transparent 0.5px)",
            backgroundSize: "20px 20px",
          }}
        ></div>
      </div>

      <div className="flex justify-between items-center mb-2 z-10 select-none">
        <div className="text-[10px] tracking-widest text-[#52525B] font-bold">
          Ω-RETROCAUSAL_PATH_INTEGRAL_VIEW
        </div>
        <div className="flex gap-4 text-[10px] text-cyan-500/80">
          <span>λ = {lambda.toFixed(3)}</span>
          <span>τ = {decoherence.toFixed(2)}</span>
          <span>T = {temperature.toFixed(1)}K</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center relative">
        <svg
          viewBox="0 0 320 320"
          className="w-full h-full max-h-[290px] select-none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* External Manifold Boundary Ring */}
          <circle
            cx="160"
            cy="160"
            r="120"
            className="stroke-[#27272A]"
            strokeWidth="0.8"
            fill="none"
          />

          {/* Dynamic Ripple Wave representing Lambda constraints */}
          <circle
            cx="160"
            cy="160"
            r="90"
            className="stroke-cyan-500/20"
            strokeWidth="1.5"
            strokeDasharray="4,6"
            fill="none"
          >
            <animate
              attributeName="r"
              values="50;130;50"
              dur="6s"
              repeatCount="indefinite"
            />
          </circle>

          {/* Target Future Boundary Attractor Condensate |D><D| */}
          <g>
            {/* outer glowing aura */}
            <circle
              cx="160"
              cy="160"
              r="55"
              className="fill-cyan-500/5 stroke-cyan-500/25"
              strokeWidth="1"
            />
            {/* dashed constraint limit boundary */}
            <circle
              cx="160"
              cy="160"
              r="38"
              className="stroke-rose-500/40"
              strokeWidth="1.5"
              strokeDasharray="3,3"
              fill="none"
            />
            {/* inner attractor core */}
            <circle
              cx="160"
              cy="160"
              r="22"
              className="fill-cyan-950 stroke-cyan-400"
              strokeWidth="2"
            />
            {/* target density representation center dot */}
            <circle
              cx="160"
              cy="160"
              r="4"
              className="fill-rose-500"
            />
            
            {/* Text center label */}
            <text
              x="160"
              y="160"
              dy="-28"
              fontSize="10"
              fontWeight="bold"
              textAnchor="middle"
              className="fill-cyan-400 tracking-widest font-mono"
            >
              ρ_D
            </text>
            <text
              x="160"
              y="160"
              dy="32"
              fontSize="7"
              textAnchor="middle"
              className="fill-white font-mono opacity-50"
            >
              TARGET CONDENSATE
            </text>
            <text
              x="160"
              y="160"
              dy="41"
              fontSize="6"
              textAnchor="middle"
              className="fill-[#71717A] font-mono"
            >
              VALLEJO_COORD: [38.10N, 122.25W]
            </text>
          </g>

          {/* Retrocausal particles moving inward */}
          {particles.map((p) => {
            const r = p.radius;
            const x = 160 + r * Math.cos(p.angle);
            const y = 160 + r * Math.sin(p.angle);

            return (
              <g key={p.id}>
                {/* Connector strand pointing to the target */}
                <line
                  x1={x}
                  y1={y}
                  x2={160}
                  y2={160}
                  stroke="#22D3EE"
                  strokeWidth="0.4"
                  strokeOpacity={p.opacity * 0.15}
                />
                
                {/* Particle itself */}
                <circle
                  cx={x}
                  cy={y}
                  r={p.size}
                  fill="#22D3EE"
                  opacity={p.opacity}
                  style={{
                    filter: "drop-shadow(0px 0px 4px #22D3EE)",
                  }}
                />
              </g>
            );
          })}
        </svg>

        {/* Noise generator helper overlay */}
        <button
          onClick={onInjectNoise}
          className="absolute bottom-2 right-2 px-2 py-1 bg-[#18181B] hover:bg-cyan-950 hover:text-cyan-400 text-[#71717A] text-[8px] uppercase tracking-wider rounded border border-[#27272A] transition-all cursor-pointer"
        >
          Inject Noise (Vacuum Fluctuation)
        </button>
      </div>

      <div className="mt-1 text-[9px] text-[#A1A1AA] border-t border-[#27272A] pt-1 flex justify-between select-none">
        <span className="text-cyan-600 font-bold">FILTERS FEED: DATA_QUEEN_VALIDATED</span>
        <span>RESOLUTION SENSITIVITY: 99.98%</span>
      </div>
    </div>
  );
};
