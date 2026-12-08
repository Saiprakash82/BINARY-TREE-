import type { NodePosition, ParentLink, SimStep } from '../simulator/types';

interface TreeCanvasProps {
  step: SimStep;
  root: string;
  parents: Record<string, ParentLink>;
  positions: Record<string, NodePosition>;
  nodeCount: number;
}

export function TreeCanvas({
  step,
  root,
  parents,
  positions,
  nodeCount,
}: TreeCanvasProps) {
  const radius = nodeCount > 9 ? 15 : nodeCount > 7 ? 17 : 20;
  const fontSize = nodeCount > 9 ? 13 : 15;
  const createdSet = new Set(step.created);
  const visitedSet = new Set(step.vis);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#080D18]">
        <svg
          viewBox="0 0 640 364"
          role="img"
          aria-label="Binary tree visualization"
          className="block h-auto w-full select-none"
        >
          <defs>
            <pattern
              id="tree-grid-dots"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="12" cy="12" r="0.9" fill="#1E293B" />
            </pattern>
          </defs>

          <rect width="640" height="364" fill="url(#tree-grid-dots)" />

          {/* Edges */}
          {step.created.map((char) => {
            const link = parents[char];
            if (!link || !createdSet.has(link.p)) return null;
            const from = positions[link.p];
            const to = positions[char];
            if (!from || !to) return null;

            const isHot = step.active === char;
            const isVisitedEdge = visitedSet.has(char) && step.ph !== 1;
            const strokeColor = isHot
              ? '#F59E0B'
              : isVisitedEdge
                ? '#15803D'
                : '#475569';

            const midX = (from.x + to.x) / 2 + (link.side === 'L' ? -11 : 11);
            const midY = (from.y + to.y) / 2 - 2;

            return (
              <g key={`edge-${link.p}-${char}`}>
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={strokeColor}
                  strokeWidth={isHot ? 2.6 : 1.9}
                  strokeLinecap="round"
                  className="transition-colors duration-200"
                />
                <text
                  x={midX}
                  y={midY}
                  fill={link.side === 'L' ? '#38BDF8' : '#C084FC'}
                  fontSize="11"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="font-mono"
                >
                  {link.side}
                </text>
              </g>
            );
          })}

          {/* Root indicator */}
          {createdSet.has(root) && positions[root] && (
            <g>
              <text
                x={positions[root].x}
                y={positions[root].y - radius - 10}
                fill="#94A3B8"
                fontSize="11"
                fontWeight="600"
                textAnchor="middle"
                className="font-mono"
              >
                root
              </text>
            </g>
          )}

          {/* Nodes */}
          {step.created.map((char) => {
            const pos = positions[char];
            if (!pos) return null;

            const isActive = step.active === char;
            const isVisited = visitedSet.has(char);

            let fill = '#131D31';
            let stroke = '#38BDF8';
            let textFill = '#F1F5F9';

            if (isVisited) {
              fill = '#22C55E';
              stroke = '#4ADE80';
              textFill = '#052E16';
            }
            if (isActive) {
              fill = '#F59E0B';
              stroke = '#FCD34D';
              textFill = '#1C1917';
            }

            return (
              <g
                key={`node-${char}`}
                className="transition-opacity duration-200"
              >
                {isActive && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={radius + 6}
                    fill="none"
                    stroke="#F59E0B"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={radius}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="2.4"
                  className="transition-colors duration-200"
                />
                <text
                  x={pos.x}
                  y={pos.y}
                  fill={textFill}
                  fontSize={fontSize}
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="font-mono"
                >
                  {char}
                </text>
              </g>
            );
          })}

          {/* Empty state before first node allocation */}
          {step.created.length === 0 && (
            <g>
              <text
                x="320"
                y="174"
                fill="#94A3B8"
                fontSize="14"
                fontWeight="500"
                textAnchor="middle"
              >
                Tree is empty — nodes appear as buildTree allocates them
              </text>
              <text
                x="320"
                y="198"
                fill="#64748B"
                fontSize="12"
                textAnchor="middle"
              >
                Press Next or Play to begin stepping through Phase 1
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Dual-coded visual legend (no pills) */}
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 px-1 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 rounded-full border-2 border-sky-400 bg-[#131D31]"
            />
            <span>Allocated</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 rounded-full border-2 border-amber-300 bg-amber-500"
            />
            <span>Active node</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 rounded-full border-2 border-emerald-400 bg-emerald-500"
            />
            <span>Printed</span>
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-sky-400">L = left child</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className="text-purple-400">R = right child</span>
        </div>
      </div>
    </div>
  );
}
