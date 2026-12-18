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
import { ArrowRight, Bot, FlaskConical, GitBranch, Play, Sparkles } from "lucide-react";
import { api } from "../api";
import { CircuitVisualizer } from "../components/CircuitVisualizer";
import { useQelvora } from "../context/QelvoraContext";
import type { AiExplainResponse, SimulationRunResponse } from "../types";

const SHOT_OPTIONS = [100, 500, 1000, 2000];

const BELL_CODE = `from qiskit import QuantumCircuit

qc = QuantumCircuit(2, 2)
qc.h(0)
qc.cx(0, 1)
qc.measure([0, 1], [0, 1])
`;

export const EntanglementExperimentPage: React.FC = () => {
  const { token, saveSimulationOutput, setProgressDirectly } = useQelvora();
  const [shots, setShots] = useState<number>(1000);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationRunResponse | null>(null);
  const [explain, setExplain] = useState<AiExplainResponse | null>(null);
  const [explaining, setExplaining] = useState(false);

  const handleExecute = async () => {
    setRunning(true);
    setError(null);
    setExplain(null);
    try {
      const res = await api.runSimulator("quantum-entanglement", BELL_CODE, shots, token);
      res.executed_code = BELL_CODE;
      setResult(res);
      saveSimulationOutput("quantum-entanglement", res);
      if (res.progress) {
        setProgressDirectly(res.progress);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to execute Bell state circuit on backend.");
    } finally {
      setRunning(false);
    }
  };

  const handleExplain = async () => {
    if (!result) return;
    setExplaining(true);
    try {
      const exp = await api.explainResult({
        topic_id: "quantum-entanglement",
        topic_title: "Quantum Entanglement",
        code: BELL_CODE,
        gates: result.simulation.gates,
        circuit_ops: result.simulation.circuit_ops,
        num_qubits: 2,
        shots: result.simulation.shots,
        expected_distribution: { "00": 0.5, "11": 0.5 },
        actual_counts: result.simulation.counts,
        actual_probabilities: result.simulation.probabilities,
        theoretical_circuit_probabilities: result.simulation.theoretical_circuit_probabilities,
        language: "both",
      });
      setExplain(exp);
    } finally {
      setExplaining(false);
    }
  };

  const chartData = useMemo(() => {
    const counts = result?.simulation.counts || {};
    const probs = result?.simulation.probabilities || {};
    const expectedMap: Record<string, number> = { "00": 50, "01": 0, "10": 0, "11": 50 };
    return ["00", "01", "10", "11"].map((bits) => ({
      state: `|${bits}⟩`,
      actualPct: Number(((probs[bits] ?? 0) * 100).toFixed(2)),
      expectedPct: expectedMap[bits],
      count: counts[bits] ?? 0,
    }));
  }, [result]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-7">
      {/* Header */}
      <section className="quantum-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-violet-300">
            <GitBranch className="h-4 w-4" />
            <span>Interactive Experiment B — Bell State |Φ+⟩</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-white">
            Explore Quantum Entanglement
          </h1>
          <p className="max-w-2xl text-sm text-slate-300 leading-relaxed">
            Initialize two qubits in <code>|00⟩</code>, apply Hadamard <code>H(0)</code>, apply{" "}
            <code>CNOT(0, 1)</code>, and measure both qubits. The qubits enter the entangled Bell
            state <code>(|00⟩ + |11⟩)/√2</code> so outcomes always match (<code>00</code> or{" "}
            <code>11</code>).
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link to="/lab/quantum-entanglement" className="quantum-btn-secondary text-xs sm:text-sm">
            <FlaskConical className="h-4 w-4" />
            <span>Edit Code in Full Lab</span>
          </Link>
          <Link to="/experiments/superposition" className="quantum-btn-secondary text-xs sm:text-sm">
            <span>Compare: Superposition</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Circuit & Execution Controls */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 quantum-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white">Two-Qubit Bell State Circuit</h2>
          <CircuitVisualizer
            numQubits={2}
            numClbits={2}
            ops={
              result?.simulation.circuit_ops || [
                { name: "h", label: "H", qubits: [0], clbits: [], params: [] },
                { name: "cx", label: "CX", qubits: [0, 1], clbits: [], params: [] },
                { name: "measure", label: "MEASURE", qubits: [0], clbits: [0], params: [] },
                { name: "measure", label: "MEASURE", qubits: [1], clbits: [1], params: [] },
              ]
            }
            asciiDiagram={
              result?.simulation.circuit_diagram_text ||
              "     ┌───┐     ┌─┐   \nq_0: ┤ H ├──■──┤M├───\n     └───┘┌─┴─┐└╥┘┌─┐\nq_1: ─────┤ X ├─╫─┤M├\n          └───┘ ║ └╥┘\nc: 2/═══════════╩══╩═\n                0  1 "
            }
          />
          <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-300 font-mono">
            <li className="rounded-lg bg-[#050a1e] p-2">1. Init |00⟩</li>
            <li className="rounded-lg bg-[#050a1e] p-2">2. H on q0</li>
            <li className="rounded-lg bg-[#050a1e] p-2">3. CNOT(0, 1)</li>
            <li className="rounded-lg bg-[#050a1e] p-2">4. Measure both</li>
          </ol>
        </div>

        <div className="lg:col-span-5 quantum-card p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-white">Configure Shots &amp; Execute</h2>
            <p className="text-xs text-slate-300">
              Expected ideal probabilities: <code>00</code> ~50%, <code>11</code> ~50%,{" "}
              <code>01</code> ~0%, <code>10</code> ~0%.
            </p>
            <div className="grid grid-cols-4 gap-2">
              {SHOT_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setShots(opt)}
                  className={`rounded-xl border py-2.5 font-mono text-sm font-semibold transition ${
                    shots === opt
                      ? "border-violet-400 bg-violet-500/20 text-violet-200"
                      : "border-slate-700 bg-[#050a1e] text-slate-300 hover:border-violet-500/40"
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
              <span>{running ? "Simulating Bell State..." : `Execute Bell Circuit (${shots} Shots)`}</span>
            </button>
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                {error}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Measurement Results */}
      {result && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 quantum-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-white">
                Bell State Outcomes: Actual vs Expected (%)
              </h2>
              <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs text-emerald-300">
                Qiskit Aer ({result.simulation.shots} shots)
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
                      borderColor: "#8b5cf6",
                      borderRadius: "12px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="actualPct" name="Actual Observed (%)" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expectedPct" name="Expected Ideal (%)" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="quantum-card p-6 space-y-3">
              <h3 className="text-base font-bold text-white">Correlated Measurement Counts</h3>
              <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                {chartData.map((row) => (
                  <div key={row.state} className="rounded-xl border border-violet-500/25 bg-[#050a1e] p-3">
                    <div className="text-slate-400">{row.state}</div>
                    <div className="text-xl font-bold text-cyan-300 mt-0.5">{row.count}</div>
                    <div className="text-slate-300">
                      {row.actualPct}% (Ideal: {row.expectedPct}%)
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="quantum-card p-6 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
                <Sparkles className="h-4 w-4" />
                <span>Why Outcomes Are Correlated</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {result.initial_analysis.summary}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleExplain}
                  disabled={explaining}
                  className="quantum-btn-primary text-xs py-2"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>{explaining ? "Explaining..." : "Explain with Quantum Tutor"}</span>
                </button>
                <Link to="/output/quantum-entanglement" className="quantum-btn-secondary text-xs py-2">
                  Full Result Analysis
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {explain && (
        <section className="quantum-card p-6 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-cyan-300">{explain.notice}</span>
            <span className="font-mono uppercase text-slate-400">{explain.provider}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {explain.english.slice(0, 6).map((item, i) => (
              <div key={i} className="rounded-xl border border-cyan-500/20 bg-[#050a1e] p-3.5 space-y-1">
                <div className="text-xs font-bold text-cyan-200">{item.question}</div>
                <div className="text-xs text-slate-300 leading-relaxed">{item.answer}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Superposition vs Entanglement Comparison */}
      <section className="quantum-card p-6 sm:p-8 space-y-4 border-cyan-400/30">
        <h2 className="text-xl font-bold text-white">Superposition vs. Entanglement</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
          <div className="rounded-xl border border-cyan-500/25 bg-[#050a1e] p-5 space-y-2">
            <h3 className="font-bold text-cyan-300">Superposition (Single or Independent Qubits)</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              A single qubit exists in a linear combination <code>α|0⟩ + β|1⟩</code>. Two unentangled
              qubits in superposition (<code>|+⟩ ⊗ |+⟩</code>) produce all four outcomes{" "}
              <code>00, 01, 10, 11</code> independently (~25% each).
            </p>
          </div>
          <div className="rounded-xl border border-violet-500/25 bg-[#050a1e] p-5 space-y-2">
            <h3 className="font-bold text-violet-300">Entanglement (Joint Multi-Qubit State)</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              In <code>(|00⟩ + |11⟩)/√2</code>, neither qubit has an independent state. Note that the
              popular &ldquo;connected cards&rdquo; analogy is simplified: entanglement is a quantum
              correlation in a joint state—it does <strong>not</strong> enable faster-than-light or
              instant communication.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
