import React, { useState } from "react";
import type { CircuitOp } from "../types";

interface CircuitVisualizerProps {
  numQubits: number;
  numClbits: number;
  ops: CircuitOp[];
  asciiDiagram: string;
}

const GATE_COLORS: Record<string, { fill: string; stroke: string; text: string }> = {
  h: { fill: "#0e3a5c", stroke: "#22d3ee", text: "#a5f3fc" },
  x: { fill: "#1e295b", stroke: "#60a5fa", text: "#bfdbfe" },
  y: { fill: "#2e1d59", stroke: "#a78bfa", text: "#ddd6fe" },
  z: { fill: "#3b1b5e", stroke: "#c084fc", text: "#f3e8ff" },
  ry: { fill: "#113f47", stroke: "#2dd4bf", text: "#99f6e4" },
  rx: { fill: "#113f47", stroke: "#2dd4bf", text: "#99f6e4" },
  rz: { fill: "#302059", stroke: "#818cf8", text: "#c7d2fe" },
  measure: { fill: "#162040", stroke: "#f59e0b", text: "#fde68a" },
};

export const CircuitVisualizer: React.FC<CircuitVisualizerProps> = ({
  numQubits,
  numClbits,
  ops,
  asciiDiagram,
}) => {
  const [viewMode, setViewMode] = useState<"svg" | "ascii">("svg");

  const visibleOps = ops.filter((o) => o.name !== "barrier");
  const colWidth = 76;
  const rowHeight = 52;
  const leftPad = 98;
  const topPad = 28;
  const svgWidth = Math.max(420, leftPad + (visibleOps.length + 1) * colWidth + 32);
  const svgHeight = topPad + numQubits * rowHeight + (numClbits > 0 ? 44 : 18);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-cyan-300/80">
          Quantum Circuit Diagram ({numQubits} qubit{numQubits > 1 ? "s" : ""}, {numClbits} clbit
          {numClbits !== 1 ? "s" : ""})
        </span>
        <div className="inline-flex rounded-lg border border-cyan-500/25 bg-[#060c22] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode("svg")}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              viewMode === "svg"
                ? "bg-cyan-500/25 text-cyan-200"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Visual Circuit
          </button>
          <button
            type="button"
            onClick={() => setViewMode("ascii")}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              viewMode === "ascii"
                ? "bg-cyan-500/25 text-cyan-200"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Qiskit Text
          </button>
        </div>
      </div>

      {viewMode === "svg" ? (
        <div className="overflow-x-auto rounded-xl border border-cyan-500/20 bg-[#050a1e] p-3">
          <svg
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="min-w-full"
          >
            {/* Qubit wires */}
            {Array.from({ length: numQubits }).map((_, qIdx) => {
              const y = topPad + qIdx * rowHeight + 16;
              return (
                <g key={`qwire-${qIdx}`}>
                  <text
                    x={16}
                    y={y + 4}
                    fill="#94a3b8"
                    fontSize="13"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    q[{qIdx}] |0⟩
                  </text>
                  <line
                    x1={leftPad - 8}
                    y1={y}
                    x2={svgWidth - 20}
                    y2={y}
                    stroke="#28407a"
                    strokeWidth="2"
                  />
                </g>
              );
            })}

            {/* Classical register double line */}
            {numClbits > 0 && (
              <g>
                <text
                  x={16}
                  y={topPad + numQubits * rowHeight + 22}
                  fill="#f59e0b"
                  fontSize="12"
                  fontFamily="JetBrains Mono, monospace"
                >
                  c[{numClbits}]
                </text>
                <line
                  x1={leftPad - 8}
                  y1={topPad + numQubits * rowHeight + 16}
                  x2={svgWidth - 20}
                  y2={topPad + numQubits * rowHeight + 16}
                  stroke="#64748b"
                  strokeWidth="1.5"
                />
                <line
                  x1={leftPad - 8}
                  y1={topPad + numQubits * rowHeight + 20}
                  x2={svgWidth - 20}
                  y2={topPad + numQubits * rowHeight + 20}
                  stroke="#64748b"
                  strokeWidth="1.5"
                />
              </g>
            )}

            {/* Gates */}
            {visibleOps.map((op, idx) => {
              const x = leftPad + idx * colWidth + 28;
              const name = op.name.toLowerCase();

              if ((name === "cx" || name === "cnot") && op.qubits.length >= 2) {
                const yCtrl = topPad + op.qubits[0] * rowHeight + 16;
                const yTarg = topPad + op.qubits[1] * rowHeight + 16;
                return (
                  <g key={`op-${idx}`}>
                    <line
                      x1={x}
                      y1={yCtrl}
                      x2={x}
                      y2={yTarg}
                      stroke="#22d3ee"
                      strokeWidth="2.5"
                    />
                    <circle cx={x} cy={yCtrl} r="6" fill="#22d3ee" />
                    <circle
                      cx={x}
                      cy={yTarg}
                      r="13"
                      fill="#0a1638"
                      stroke="#38bdf8"
                      strokeWidth="2.2"
                    />
                    <line
                      x1={x - 8}
                      y1={yTarg}
                      x2={x + 8}
                      y2={yTarg}
                      stroke="#bae6fd"
                      strokeWidth="2"
                    />
                    <line
                      x1={x}
                      y1={yTarg - 8}
                      x2={x}
                      y2={yTarg + 8}
                      stroke="#bae6fd"
                      strokeWidth="2"
                    />
                  </g>
                );
              }

              if ((name === "cz" || name === "cp") && op.qubits.length >= 2) {
                const y1 = topPad + op.qubits[0] * rowHeight + 16;
                const y2 = topPad + op.qubits[1] * rowHeight + 16;
                return (
                  <g key={`op-${idx}`}>
                    <line x1={x} y1={y1} x2={x} y2={y2} stroke="#a855f7" strokeWidth="2.5" />
                    <circle cx={x} cy={y1} r="6" fill="#a855f7" />
                    <rect
                      x={x - 18}
                      y={y2 - 15}
                      width="36"
                      height="30"
                      rx="7"
                      fill="#2e1854"
                      stroke="#c084fc"
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y={y2 + 4}
                      textAnchor="middle"
                      fill="#f3e8ff"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {name.toUpperCase()}
                    </text>
                  </g>
                );
              }

              if (name === "swap" && op.qubits.length >= 2) {
                const y1 = topPad + op.qubits[0] * rowHeight + 16;
                const y2 = topPad + op.qubits[1] * rowHeight + 16;
                return (
                  <g key={`op-${idx}`}>
                    <line x1={x} y1={y1} x2={x} y2={y2} stroke="#38bdf8" strokeWidth="2" />
                    {[y1, y2].map((yy, k) => (
                      <g key={k}>
                        <line x1={x - 7} y1={yy - 7} x2={x + 7} y2={yy + 7} stroke="#38bdf8" strokeWidth="2.2" />
                        <line x1={x - 7} y1={yy + 7} x2={x + 7} y2={yy - 7} stroke="#38bdf8" strokeWidth="2.2" />
                      </g>
                    ))}
                  </g>
                );
              }

              if (name === "measure" && op.qubits.length >= 1) {
                const y = topPad + op.qubits[0] * rowHeight + 16;
                const cY = topPad + numQubits * rowHeight + 18;
                const palette = GATE_COLORS.measure;
                return (
                  <g key={`op-${idx}`}>
                    {numClbits > 0 && (
                      <line
                        x1={x}
                        y1={y + 15}
                        x2={x}
                        y2={cY}
                        stroke="#94a3b8"
                        strokeDasharray="3 3"
                        strokeWidth="1.5"
                      />
                    )}
                    <rect
                      x={x - 18}
                      y={y - 16}
                      width="36"
                      height="32"
                      rx="7"
                      fill={palette.fill}
                      stroke={palette.stroke}
                      strokeWidth="2"
                    />
                    <path
                      d={`M ${x - 9} ${y + 5} A 9 9 0 0 1 ${x + 9} ${y + 5}`}
                      fill="none"
                      stroke={palette.text}
                      strokeWidth="1.8"
                    />
                    <line
                      x1={x}
                      y1={y + 5}
                      x2={x + 7}
                      y2={y - 6}
                      stroke={palette.text}
                      strokeWidth="1.8"
                    />
                  </g>
                );
              }

              const y = topPad + (op.qubits[0] ?? 0) * rowHeight + 16;
              const palette = GATE_COLORS[name] || {
                fill: "#172554",
                stroke: "#38bdf8",
                text: "#e0f2fe",
              };
              const shortLabel =
                op.params && op.params.length > 0
                  ? `${name.toUpperCase()}`
                  : op.label.slice(0, 4);

              return (
                <g key={`op-${idx}`}>
                  <rect
                    x={x - 19}
                    y={y - 16}
                    width="38"
                    height="32"
                    rx="8"
                    fill={palette.fill}
                    stroke={palette.stroke}
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fill={palette.text}
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <pre className="overflow-x-auto rounded-xl border border-cyan-500/20 bg-[#050a1e] p-4 font-mono text-xs sm:text-sm text-cyan-200 leading-relaxed">
          {asciiDiagram}
        </pre>
      )}
    </div>
  );
};
