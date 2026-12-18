import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, Atom, Bot, FlaskConical, Play, Sparkles } from "lucide-react";
import { api } from "../api";
import { CircuitVisualizer } from "../components/CircuitVisualizer";
import { useQelvora } from "../context/QelvoraContext";
import type { SimulationRunResponse } from "../types";

const SHOT_OPTIONS = [100, 500, 1000, 2000];

const SUPERPOSITION_CODE = `from qiskit import QuantumCircuit

qc = QuantumCircuit(1, 1)
qc.h(0)
qc.measure(0, 0)
`;

export const SuperpositionExperimentPage: React.FC = () => {
  const { token, saveSimulationOutput, setProgressDirectly } = useQelvora();
  const [shots, setShots] = useState<number>(1000);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [runs, setRuns] = useState<SimulationRunResponse[]>([]);

  const latest = runs[0] || null;

  const handleExecute = async () => {
    setRunning(true);
    setError(null);
    try {
      const res = await api.runSimulator("superposition", SUPERPOSITION_CODE, shots, token);
      res.executed_code = SUPERPOSITION_CODE;
      setRuns((prev) => [res, ...prev.slice(0, 7)]);
      saveSimulationOutput("superposition", res);
      if (res.progress) {
        setProgressDirectly(res.progress);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to execute superposition circuit on backend.");
    } finally {
      setRunning(false);
    }
  };

  const chartData = useMemo(() => {
    const counts = latest?.simulation.counts || {};
    const probs = latest?.simulation.probabilities || {};
    return ["0", "1"].map((bit) => ({
      state: `|${bit}⟩`,
      actualPct: Number(((probs[bit] ?? 0) * 100).toFixed(2)),
      expectedPct: 50,
      count: counts[bit] ?? 0,
    }));
  }, [latest]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-7">
      {/* Header */}
      <section className="quantum-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-300">
            <Atom className="h-4 w-4" />
            <span>Interactive Experiment A</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-white">
            Explore Quantum Superposition
          </h1>
          <p className="max-w-2xl text-sm text-slate-300 leading-relaxed">
            A single qubit starts in <code>|0⟩</code>. Applying a Hadamard gate (<code>H</code>)
            places it into an equal superposition <code>|+⟩ = (|0⟩ + |1⟩)/√2</code>. When measured,
            each shot randomly collapses to <code>0</code> or <code>1</code> with an ideal 50% / 50%
            probability.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/lab/superposition" className="quantum-btn-secondary text-xs sm:text-sm">
            <FlaskConical className="h-4 w-4" />
            <span>Edit Code in Full Lab</span>
          </Link>
          <Link to="/experiments/entanglement" className="quantum-btn-secondary text-xs sm:text-sm">
            <span>Next: Entanglement</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Controls & Circuit Diagram */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 quantum-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Interactive One-Qubit Circuit</h2>
          <CircuitVisualizer
            numQubits={1}
            numClbits={1}
            ops={
              latest?.simulation.circuit_ops || [
                { name: "h", label: "H", qubits: [0], clbits: [], params: [] },
                { name: "measure", label: "MEASURE", qubits: [0], clbits: [0], params: [] },
              ]
            }
            asciiDiagram={
              latest?.simulation.circuit_diagram_text ||
              "     ┌───┐┌─┐\n  q: ┤ H ├┤M├\n     └───┘└╥┘\nc: 1/══════╩═\n           0 "
            }
          />
          <p className="text-xs text-slate-400">
            Initial state <code>|0⟩</code> → Hadamard gate <code>H</code> → Z-basis Measurement.
          </p>
        </div>

        <div className="lg:col-span-5 quantum-card p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-white">Configure Shots &amp; Execute</h2>
            <p className="text-xs text-slate-300">
              Select the number of measurement shots and run multiple experiments to watch how
              statistical variation shrinks as shots increase.
            </p>
            <div className="grid grid-cols-4 gap-2">
              {SHOT_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setShots(opt)}
                  className={`rounded-xl border py-2.5 font-mono text-sm font-semibold transition ${
                    shots === opt
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200 shadow-glow"
                      : "border-slate-700 bg-[#050a1e] text-slate-300 hover:border-cyan-500/40"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleExecute}
              disabled={running}
              className="quantum-btn-primary w-full py-3 text-sm"
            >
              <Play className="h-4 w-4" />
              <span>{running ? "Simulating on Qiskit Aer..." : `Execute (${shots} Shots)`}</span>
            </button>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                {error}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Results & Comparison */}
      {latest ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 quantum-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-white">
                Actual vs Expected Probability Distribution
              </h2>
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs text-emerald-300">
                Real Qiskit Aer ({latest.simulation.shots} shots)
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="state" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" domain={[0, 100]} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#070e27",
                      borderColor: "#22d3ee",
                      borderRadius: "12px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="actualPct" name="Actual Observed (%)" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expectedPct" name="Expected Ideal (50%)" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="quantum-card p-6 space-y-3">
              <h3 className="text-base font-bold text-white">Measurement Counts</h3>
              <div className="grid grid-cols-2 gap-3 font-mono">
                {chartData.map((row) => (
                  <div
                    key={row.state}
                    className="rounded-xl border border-cyan-500/25 bg-[#050a1e] p-3.5"
                  >
                    <div className="text-xs text-slate-400">Outcome {row.state}</div>
                    <div className="text-2xl font-bold text-cyan-300 mt-1">{row.count}</div>
                    <div className="text-xs text-slate-300">
                      {row.actualPct}% (Ideal: 50%)
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="quantum-card p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <Sparkles className="h-4 w-4" />
                <span>Explanation of Statistical Variation</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {latest.initial_analysis.summary}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Link to="/output/superposition" className="quantum-btn-secondary text-xs py-2">
                  Full Result Analysis
                </Link>
                <Link to="/tutor" className="quantum-btn-primary text-xs py-2">
                  <Bot className="h-3.5 w-3.5" />
                  <span>Ask Quantum Tutor</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="quantum-card p-8 text-center space-y-2">
          <p className="text-sm text-slate-300">
            Click <strong>Execute</strong> above to run the Hadamard circuit on{" "}
            <code>Qiskit AerSimulator</code> and inspect live measurement counts.
          </p>
        </section>
      )}

      {/* Multi-Run Comparison Table */}
      {runs.length > 0 && (
        <section className="quantum-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">
            Compare Multiple Experiment Executions ({runs.length} run{runs.length > 1 ? "s" : ""})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2">Run #</th>
                  <th className="py-2">Shots</th>
                  <th className="py-2">|0⟩ Count (%)</th>
                  <th className="py-2">|1⟩ Count (%)</th>
                  <th className="py-2">Deviation from 50/50</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {runs.map((r, i) => {
                  const c0 = r.simulation.counts["0"] ?? 0;
                  const c1 = r.simulation.counts["1"] ?? 0;
                  const p0 = ((r.simulation.probabilities["0"] ?? 0) * 100).toFixed(1);
                  const p1 = ((r.simulation.probabilities["1"] ?? 0) * 100).toFixed(1);
                  const maxZ = Math.max(
                    ...(r.initial_analysis.statistical_details || []).map((d) => d.z_score),
                    0
                  );
                  return (
                    <tr key={i}>
                      <td className="py-2 text-cyan-300">Run {runs.length - i}</td>
                      <td className="py-2">{r.simulation.shots}</td>
                      <td className="py-2">
                        {c0} ({p0}%)
                      </td>
                      <td className="py-2">
                        {c1} ({p1}%)
                      </td>
                      <td className="py-2 text-emerald-300">{maxZ.toFixed(2)}σ (Normal noise)</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
