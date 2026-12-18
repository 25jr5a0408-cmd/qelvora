import React from "react";

interface TopicDiagramProps {
  diagram: Record<string, any>;
}

export const TopicDiagram: React.FC<TopicDiagramProps> = ({ diagram }) => {
  if (!diagram) return null;
  const { type, title } = diagram;

  return (
    <div className="rounded-2xl border border-cyan-500/25 bg-[#070f28] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
          Visual Diagram — {title}
        </h4>
      </div>

      {type === "comparison_pillars" && Array.isArray(diagram.nodes) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {diagram.nodes.map((node: any, idx: number) => (
            <div
              key={idx}
              className="rounded-xl border border-blue-500/30 bg-[#0b173a] p-3.5 text-center"
            >
              <div className="text-xs font-mono text-cyan-400 mb-1">0{idx + 1}</div>
              <div className="font-semibold text-white text-sm">{node.label}</div>
              <div className="text-xs text-slate-300 mt-1">{node.detail}</div>
            </div>
          ))}
        </div>
      )}

      {type === "bloch_comparison" && Array.isArray(diagram.states) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {diagram.states.map((st: any, idx: number) => (
            <div
              key={idx}
              className="rounded-xl border border-violet-500/30 bg-[#0b1639] p-4 flex flex-col items-center text-center"
            >
              <div className="h-14 w-14 rounded-full border-2 border-cyan-400/60 bg-gradient-to-br from-blue-600/30 to-violet-600/30 flex items-center justify-center font-mono text-lg font-bold text-cyan-200 shadow-glow mb-2">
                {st.name}
              </div>
              <div className="font-mono text-xs text-violet-300">{st.vector}</div>
              <div className="text-xs text-slate-300 mt-1">{st.pole}</div>
            </div>
          ))}
        </div>
      )}

      {(type === "circuit_and_bars" || type === "biased_probabilities") && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-xl border border-cyan-500/20 bg-[#050a1e] p-4">
            <div className="text-xs text-slate-400 mb-2">Circuit Flow</div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
              {(diagram.circuit_steps || ["|0⟩", `Ry(${diagram.angle || "θ"})`, "Measure Z"]).map(
                (step: string, i: number, arr: string[]) => (
                  <React.Fragment key={i}>
                    <span className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-cyan-200">
                      {step}
                    </span>
                    {i < arr.length - 1 && <span className="text-cyan-500">→</span>}
                  </React.Fragment>
                )
              )}
            </div>
          </div>
          <div className="space-y-2.5">
            {Object.entries(diagram.probabilities || {}).map(([state, pct]) => (
              <div key={state} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-200">{state}</span>
                  <span className="text-cyan-300">{String(pct)}%</span>
                </div>
                <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"
                    style={{ width: `${Number(pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {type === "gate_matrix_cards" && Array.isArray(diagram.gates) && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {diagram.gates.map((g: any, idx: number) => (
            <div
              key={idx}
              className="rounded-xl border border-cyan-400/30 bg-[#0b173b] p-3.5 text-center"
            >
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500/25 to-violet-500/25 border border-cyan-400/50 font-mono font-bold text-cyan-200">
                {g.symbol}
              </div>
              <div className="text-xs font-semibold text-white">{g.name}</div>
              <div className="text-xs font-mono text-violet-300 mt-1">{g.action}</div>
            </div>
          ))}
        </div>
      )}

      {type === "bell_circuit" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <pre className="rounded-xl border border-cyan-500/25 bg-[#050a1e] p-4 font-mono text-sm text-cyan-200 leading-7">
            {(diagram.wires || []).join("\n")}
          </pre>
          <div className="space-y-2">
            {Object.entries(diagram.probabilities || {}).map(([state, pct]) => (
              <div key={state} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-200">{state}</span>
                  <span className="text-cyan-300">{String(pct)}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-500"
                    style={{ width: `${Number(pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(type === "interference_flow" ||
        type === "entanglement_link" ||
        type === "protocol_flow" ||
        type === "algorithm_blocks" ||
        type === "amplitude_amplification" ||
        type === "qft_circuit") && (
        <div className="flex flex-wrap items-center gap-2.5">
          {(
            diagram.steps ||
            diagram.stages ||
            diagram.blocks ||
            diagram.qubits ||
            []
          ).map((item: string, idx: number, arr: string[]) => (
            <React.Fragment key={idx}>
              <div className="rounded-xl border border-cyan-400/35 bg-[#0c1942] px-3.5 py-2.5 text-xs sm:text-sm font-mono text-cyan-100">
                {item}
              </div>
              {idx < arr.length - 1 && (
                <span className="text-cyan-400 font-bold">→</span>
              )}
            </React.Fragment>
          ))}
          {Array.isArray(diagram.outcomes) && (
            <div className="w-full mt-2 flex gap-3">
              {diagram.outcomes.map((o: string, i: number) => (
                <span
                  key={i}
                  className="rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-xs font-mono text-violet-200"
                >
                  Outcome: {o}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
