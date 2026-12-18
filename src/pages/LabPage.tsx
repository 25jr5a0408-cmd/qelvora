import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Eraser,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { api, ApiError } from "../api";
import { CircuitVisualizer } from "../components/CircuitVisualizer";
import { useQelvora } from "../context/QelvoraContext";
import type { SimulationRunResponse } from "../types";

const SHOT_PRESETS = [100, 500, 1000, 2000, 4000];

export const LabPage: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const {
    topics,
    labPresets,
    token,
    getLabState,
    setLabState,
    resetLabState,
    saveSimulationOutput,
    setProgressDirectly,
    lastOutputs,
  } = useQelvora();
  const navigate = useNavigate();

  const topic =
    topics.find((t) => t.id === topicId) ||
    topics.find((t) => t.id === "superposition") ||
    topics[0];

  const [code, setCode] = useState("");
  const [shots, setShots] = useState(1000);
  const [running, setRunning] = useState(false);
  const [statusText, setStatusText] = useState<string>("Ready to execute on Qiskit Aer");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [monacoReady, setMonacoReady] = useState(false);
  const [inlineOutput, setInlineOutput] = useState<SimulationRunResponse | null>(null);

  useEffect(() => {
    if (!topic) return;
    const saved = getLabState(topic);
    setCode(saved.code);
    setShots(saved.shots);
    setErrorMsg(null);
    setStatusText("Ready to execute on Qiskit Aer");
    setInlineOutput(lastOutputs[topic.id] || null);
  }, [topic?.id]);

  if (!topic) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-slate-300">
        Loading Practical Quantum Lab...
      </div>
    );
  }

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    setLabState(topic.id, { code: newCode, shots });
  };

  const handleShotsChange = (newShots: number) => {
    const clamped = Math.max(1, Math.min(10000, Number.isFinite(newShots) ? newShots : 1000));
    setShots(clamped);
    setLabState(topic.id, { code, shots: clamped });
  };

  const handleReset = () => {
    resetLabState(topic);
    setCode(topic.practical_example.starter_code);
    setShots(topic.practical_example.default_shots);
    setErrorMsg(null);
    setStatusText("Code reset to starter template.");
  };

  const handleClearOutput = () => {
    setInlineOutput(null);
    setErrorMsg(null);
    setStatusText("Output cleared. Ready to run circuit.");
  };

  const handleLoadPreset = (presetTopicId: string, presetCode: string) => {
    setErrorMsg(null);
    if (presetTopicId !== topic.id) {
      setLabState(presetTopicId, { code: presetCode, shots });
      navigate(`/lab/${presetTopicId}`);
    } else {
      handleCodeChange(presetCode);
    }
  };

  const handleRunCircuit = async () => {
    setErrorMsg(null);
    setRunning(true);
    setStatusText("Validating AST & executing quantum circuit on Qiskit AerSimulator...");
    setLabState(topic.id, { code, shots });

    try {
      const res = await api.runSimulator(topic.id, code, shots, token);
      res.executed_code = code;
      saveSimulationOutput(topic.id, res);
      setInlineOutput(res);
      if (res.progress) {
        setProgressDirectly(res.progress);
      }
      setStatusText(`Executed ${res.simulation.shots} shots on Qiskit Aer successfully!`);
    } catch (err) {
      setStatusText("Execution failed — inspect error details below.");
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg("Failed to reach QELVORA backend simulator. Make sure FastAPI is running.");
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Top Bar */}
      <div className="quantum-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/learn/${topic.id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Lesson
            </Link>
            <span className="text-slate-600">•</span>
            <span className="rounded-md bg-cyan-500/15 border border-cyan-400/35 px-2 py-0.5 font-mono text-xs text-cyan-200">
              Practical Python + Qiskit Lab
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            {topic.practical_example.experiment_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {topic.practical_example.description}
          </p>
        </div>

        {/* Topic Quick Switcher */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select Lab Experiment"
            value={topic.id}
            onChange={(e) => navigate(`/lab/${e.target.value}`)}
            className="rounded-xl border border-cyan-500/30 bg-[#050a1e] px-3 py-2 text-xs font-medium text-slate-100 focus:border-cyan-400 focus:outline-none"
          >
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.order}. {t.title}
              </option>
            ))}
          </select>

          {inlineOutput && (
            <button
              type="button"
              onClick={() => navigate(`/output/${topic.id}`)}
              className="quantum-btn-primary text-xs py-2 px-3.5"
            >
              <span>Open Full Result Analysis</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Ready-to-Use Example Presets */}
      {labPresets.length > 0 && (
        <div className="quantum-card p-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-2">
            Ready-to-Use Examples:
          </span>
          {labPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLoadPreset(preset.topic_id, preset.code)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                topic.id === preset.topic_id
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                  : "border-slate-700 bg-[#050a1e] text-slate-300 hover:border-cyan-500/40"
              }`}
              title={preset.description}
            >
              {preset.title}
            </button>
          ))}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Monaco Code Editor */}
        <div className="lg:col-span-8 quantum-card overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/20 bg-[#060c22] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-200">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
              <span>quantum_circuit.py</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-400">Qiskit + Qiskit Aer</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleClearOutput}
                className="quantum-btn-secondary text-xs py-1.5 px-3"
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>Clear Output</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="quantum-btn-secondary text-xs py-1.5 px-3"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Code</span>
              </button>
              <button
                type="button"
                onClick={handleRunCircuit}
                disabled={running}
                className="quantum-btn-primary text-xs py-1.5 px-4"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{running ? "Executing on Aer..." : "Run Code"}</span>
              </button>
            </div>
          </div>

          <div className="relative min-h-[380px] bg-[#040817]">
            <Editor
              height="400px"
              defaultLanguage="python"
              theme="vs-dark"
              value={code}
              onMount={() => setMonacoReady(true)}
              onChange={(val) => handleCodeChange(val ?? "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "JetBrains Mono, Fira Code, monospace",
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 14, bottom: 14 },
              }}
            />
            {!monacoReady && (
              <textarea
                aria-label="Qiskit Python Code Editor"
                value={code}
                onChange={(e) => handleCodeChange(e.target.value)}
                className="absolute inset-0 h-full w-full resize-none bg-[#050a1e] p-4 font-mono text-sm text-cyan-100 focus:outline-none"
              />
            )}
          </div>

          {/* Execution Status & Errors */}
          <div className="border-t border-cyan-500/20 bg-[#060c22] px-4 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Cpu
                  className={`h-4 w-4 ${running ? "animate-spin text-cyan-400" : "text-cyan-400"}`}
                />
                <span>
                  <strong className="text-slate-100">Status:</strong> {statusText}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-300/90">
                <ShieldCheck className="h-4 w-4" />
                <span>AST-Validated Controlled Sandbox</span>
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs sm:text-sm text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Circuit Validation / Execution Error</p>
                  <p className="font-mono text-xs">{errorMsg}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Shots Config & Expected Behavior */}
        <div className="lg:col-span-4 space-y-5">
          <div className="quantum-card p-5 space-y-4">
            <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
              <Sliders className="h-4 w-4" />
              <span>Measurement Shots Configuration</span>
            </div>

            <div className="space-y-2">
              <label className="flex items-center justify-between text-xs text-slate-300">
                <span>Number of Shots (1 – 10,000)</span>
                <span className="font-mono font-bold text-cyan-300">{shots}</span>
              </label>
              <input
                type="number"
                min={1}
                max={10000}
                value={shots}
                onChange={(e) => handleShotsChange(parseInt(e.target.value, 10))}
                className="w-full rounded-xl border border-cyan-500/30 bg-[#050a1e] px-3 py-2 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SHOT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleShotsChange(preset)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-mono border transition ${
                      shots === preset
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : "border-slate-700 bg-[#050a1e] text-slate-400 hover:text-white"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="quantum-card p-5 space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
              <CheckCircle2 className="h-4 w-4" />
              <span>Expected Experiment Behavior</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {topic.practical_example.expected_summary}
            </p>
            <div className="rounded-xl border border-cyan-500/20 bg-[#050a1e] p-3 space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Expected Ideal Distribution
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(topic.practical_example.expected_distribution).map(
                  ([state, prob]) => (
                    <span
                      key={state}
                      className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-xs text-cyan-200"
                    >
                      |{state}⟩: {(prob * 100).toFixed(0)}%
                    </span>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="quantum-card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-white">Experiment Notes</h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {topic.practical_example.key_learning_points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <Link to="/tutor" className="quantum-btn-secondary w-full text-xs py-2 mt-2">
              <Bot className="h-3.5 w-3.5" />
              <span>Ask QELVORA Quantum Tutor</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Inline Output & Circuit Viewer Panel */}
      {inlineOutput && (
        <section className="quantum-card p-6 space-y-5 border-cyan-400/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Live Output Panel — {inlineOutput.simulation.simulator} ({inlineOutput.simulation.shots} shots)
              </span>
              <h2 className="text-lg font-bold text-white">
                Circuit Diagram &amp; Measurement Counts
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/output/${topic.id}`)}
              className="quantum-btn-primary text-xs sm:text-sm"
            >
              <span>Open Full Result Analysis &amp; AI Explanation</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7">
              <CircuitVisualizer
                numQubits={inlineOutput.simulation.num_qubits}
                numClbits={inlineOutput.simulation.num_clbits}
                ops={inlineOutput.simulation.circuit_ops}
                asciiDiagram={inlineOutput.simulation.circuit_diagram_text}
              />
            </div>

            <div className="lg:col-span-5 rounded-xl border border-cyan-500/20 bg-[#050a1e] p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Measurement Counts
              </div>
              <div className="space-y-2 font-mono text-xs">
                {Object.entries(inlineOutput.simulation.counts).map(([bits, count]) => {
                  const pct = ((inlineOutput.simulation.probabilities[bits] ?? 0) * 100).toFixed(1);
                  return (
                    <div key={bits} className="space-y-1">
                      <div className="flex justify-between text-slate-200">
                        <span>|{bits}⟩</span>
                        <span>
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 to-violet-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-slate-300 pt-1">{inlineOutput.initial_analysis.headline}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
