import React, { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  FlaskConical,
  Languages,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { api, ApiError } from "../api";
import { CircuitVisualizer } from "../components/CircuitVisualizer";
import { useQelvora } from "../context/QelvoraContext";
import type { AiExplainResponse, AnalysisResult } from "../types";

export const OutputPage: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const {
    topics,
    token,
    lastOutputs,
    getLabState,
    setProgressDirectly,
  } = useQelvora();
  const navigate = useNavigate();

  const topicIndex = topics.findIndex((t) => t.id === topicId);
  const topic =
    topicIndex >= 0
      ? topics[topicIndex]
      : topics.find((t) => t.id === "superposition") || topics[0];
  const nextTopic =
    topicIndex >= 0 && topicIndex < topics.length - 1 ? topics[topicIndex + 1] : null;

  const output = topic ? lastOutputs[topic.id] : undefined;

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(
    output?.initial_analysis || null
  );
  const [userChoice, setUserChoice] = useState<"matches" | "different" | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const [aiExplain, setAiExplain] = useState<AiExplainResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [language, setLanguage] = useState<"en" | "te" | "both">("en");

  const analysisRef = useRef<HTMLDivElement>(null);
  const aiRef = useRef<HTMLDivElement>(null);

  const chartData = useMemo(() => {
    if (!output) return [];
    const exp = output.expected_distribution || {};
    const act = output.simulation.probabilities || {};
    const counts = output.simulation.counts || {};
    const states = Array.from(new Set([...Object.keys(exp), ...Object.keys(act)])).sort();
    return states.map((state) => ({
      state: `|${state}⟩`,
      rawState: state,
      actualPct: Number(((act[state] ?? 0) * 100).toFixed(2)),
      expectedPct: Number(((exp[state] ?? 0) * 100).toFixed(2)),
      count: counts[state] ?? 0,
    }));
  }, [output]);

  if (!topic) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-center text-slate-300">
        Loading experiment output...
      </div>
    );
  }

  if (!output) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-5">
        <div className="quantum-card p-8 space-y-4">
          <h1 className="text-2xl font-bold text-white">No Simulator Output Yet</h1>
          <p className="text-sm text-slate-300">
            Run the quantum circuit for <strong>{topic.title}</strong> in the Practical Lab first
            to inspect real Qiskit Aer measurement counts and AI explanations.
          </p>
          <Link to={`/lab/${topic.id}`} className="quantum-btn-primary">
            <FlaskConical className="h-4 w-4" />
            <span>Open Practical Lab</span>
          </Link>
        </div>
      </div>
    );
  }

  const sim = output.simulation;
  const executedCode = output.executed_code || getLabState(topic).code;

  const handleAnalyzeChoice = async (choice: "matches" | "different") => {
    setUserChoice(choice);
    setAnalyzing(true);
    try {
      const res = await api.analyzeResult(
        {
          topic_id: topic.id,
          shots: sim.shots,
          counts: sim.counts,
          probabilities: sim.probabilities,
          gates: sim.gates,
          circuit_ops: sim.circuit_ops,
          num_qubits: sim.num_qubits,
          theoretical_circuit_probabilities: sim.theoretical_circuit_probabilities,
          user_choice: choice,
        },
        token
      );
      setAnalysis(res.analysis);
      if (res.progress) {
        setProgressDirectly(res.progress);
      }
      if (choice === "different") {
        // Also fetch AI explanation automatically for deeper troubleshooting
        handleAskAi("different");
      }
    } catch {
      // keep existing initial analysis
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAskAi = async (claimOverride?: string) => {
    setAiLoading(true);
    setAiError(null);
    setTimeout(() => aiRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);

    try {
      const res = await api.explainResult({
        topic_id: topic.id,
        topic_title: topic.title,
        code: executedCode,
        gates: sim.gates,
        circuit_ops: sim.circuit_ops,
        num_qubits: sim.num_qubits,
        shots: sim.shots,
        expected_distribution: output.expected_distribution,
        actual_counts: sim.counts,
        actual_probabilities: sim.probabilities,
        theoretical_circuit_probabilities: sim.theoretical_circuit_probabilities,
        user_claim: claimOverride || userChoice || undefined,
        language: "both",
      });
      setAiExplain(res);
    } catch (err) {
      if (err instanceof ApiError) {
        setAiError(err.message);
      } else {
        setAiError("Could not retrieve AI explanation from backend.");
      }
    } finally {
      setAiLoading(false);
    }
  };

  const currentAnalysis = analysis || output.initial_analysis;

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 space-y-7">
      {/* Header + Action Buttons */}
      <section className="quantum-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-0.5 font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Status: {sim.status.toUpperCase()} ({sim.simulator})
            </span>
            <span className="rounded-full bg-cyan-500/15 border border-cyan-400/35 px-2.5 py-0.5 font-mono text-cyan-200">
              Shots: {sim.shots}
            </span>
            <span className="rounded-full bg-violet-500/15 border border-violet-400/35 px-2.5 py-0.5 font-mono text-violet-200">
              Depth: {sim.depth}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Output: {output.experiment_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Topic: {topic.title} — Real quantum simulation results from Qiskit Aer
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`/lab/${topic.id}`)}
            className="quantum-btn-secondary text-xs sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Lab</span>
          </button>

          <button
            type="button"
            onClick={() => handleAskAi()}
            className="quantum-btn-primary text-xs sm:text-sm"
          >
            <Bot className="h-4 w-4" />
            <span>Ask AI to Explain</span>
          </button>

          <button
            type="button"
            onClick={() =>
              analysisRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="quantum-btn-secondary text-xs sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>Analyze My Result</span>
          </button>
        </div>
      </section>

      {/* Executed Circuit Diagram & Executed Code */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 quantum-card p-5 space-y-4">
          <CircuitVisualizer
            numQubits={sim.num_qubits}
            numClbits={sim.num_clbits}
            ops={sim.circuit_ops}
            asciiDiagram={sim.circuit_diagram_text}
          />
        </div>

        <div className="lg:col-span-5 quantum-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Executed Qiskit Code
            </span>
            <span className="text-xs font-mono text-slate-400">
              Gates: {sim.gates.join(", ") || "none"}
            </span>
          </div>
          <pre className="max-h-64 overflow-auto rounded-xl border border-cyan-500/20 bg-[#050a1e] p-3.5 font-mono text-xs text-cyan-100 leading-relaxed">
            {executedCode}
          </pre>
        </div>
      </section>

      {/* Measurement Counts, Probability Distribution & Interactive Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recharts BarChart */}
        <div className="lg:col-span-7 quantum-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-white">
              Probability Distribution: Actual vs Expected (%)
            </h2>
            <span className="text-xs text-slate-400">Interactive Chart</span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="state" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} unit="%" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#070e27",
                    borderColor: "#22d3ee",
                    borderRadius: "12px",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="actualPct"
                  name="Actual Observed (%)"
                  fill="#22d3ee"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="expectedPct"
                  name="Expected Ideal (%)"
                  fill="#8b5cf6"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Counts & Expected vs Actual Summary */}
        <div className="lg:col-span-5 space-y-5">
          <div className="quantum-card p-5 space-y-3">
            <h2 className="text-base font-bold text-white">
              Actual Measurement Counts ({sim.shots} shots)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2">Bitstring</th>
                    <th className="py-2">Counts</th>
                    <th className="py-2">Actual Prob</th>
                    <th className="py-2">Expected Prob</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono">
                  {chartData.map((row) => (
                    <tr key={row.rawState} className="text-slate-200">
                      <td className="py-2 font-bold text-cyan-300">{row.state}</td>
                      <td className="py-2">{row.count}</td>
                      <td className="py-2">{row.actualPct}%</td>
                      <td className="py-2 text-violet-300">{row.expectedPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="quantum-card p-5 space-y-3">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                Expected Result
              </span>
              <p className="text-xs sm:text-sm text-slate-200">{output.expected_summary}</p>
            </div>
            <div className="border-t border-slate-800 pt-3 space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Actual Result
              </span>
              <p className="text-xs sm:text-sm text-slate-200">
                Qiskit Aer recorded{" "}
                <code className="font-mono text-cyan-200">{JSON.stringify(sim.counts)}</code>{" "}
                across {sim.shots} shots.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Expected vs Actual Result Analysis (Option A / Option B) */}
      <section ref={analysisRef} className="quantum-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Expected vs Actual Result Analysis
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Compare Your Observation with Quantum Theory
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Select how your observed counts compare to what you expected. Statistical shot variance
              is evaluated automatically.
            </p>
          </div>
        </div>

        {/* Two Required Student Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            disabled={analyzing}
            onClick={() => handleAnalyzeChoice("matches")}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
              userChoice === "matches"
                ? "border-emerald-400 bg-emerald-500/15 shadow-[0_0_24px_rgba(16,185,129,0.2)]"
                : "border-cyan-500/30 bg-[#060d24] hover:border-emerald-400/60"
            }`}
          >
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Option A
              </div>
              <div className="text-sm sm:text-base font-bold text-white">
                My result matches my expectation
              </div>
            </div>
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
          </button>

          <button
            type="button"
            disabled={analyzing}
            onClick={() => handleAnalyzeChoice("different")}
            className={`flex items-center justify-between rounded-2xl border p-4 text-left transition ${
              userChoice === "different"
                ? "border-amber-400 bg-amber-500/15 shadow-[0_0_24px_rgba(245,158,11,0.2)]"
                : "border-cyan-500/30 bg-[#060d24] hover:border-amber-400/60"
            }`}
          >
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Option B
              </div>
              <div className="text-sm sm:text-base font-bold text-white">
                My result is different from what I expected
              </div>
            </div>
            <AlertTriangle className="h-6 w-6 shrink-0 text-amber-400" />
          </button>
        </div>

        {/* Analysis Feedback Card */}
        {currentAnalysis && (
          <div
            className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
              currentAnalysis.is_consistent_with_expected
                ? "border-emerald-500/35 bg-emerald-500/5"
                : "border-amber-500/35 bg-amber-500/5"
            }`}
          >
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-white">{currentAnalysis.headline}</h3>
              <p className="text-sm text-slate-200 leading-relaxed">{currentAnalysis.summary}</p>
            </div>

            {/* Statistical Breakdown */}
            {currentAnalysis.statistical_details?.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#050a1e] p-3">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-1.5">State</th>
                      <th className="py-1.5">Expected</th>
                      <th className="py-1.5">Actual</th>
                      <th className="py-1.5">Std Error (σ)</th>
                      <th className="py-1.5">Deviation (z)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-200">
                    {currentAnalysis.statistical_details.map((d) => (
                      <tr key={d.state}>
                        <td className="py-1.5 text-cyan-300">|{d.state}⟩</td>
                        <td className="py-1.5">
                          {(d.expected_probability * 100).toFixed(1)}% ({d.expected_count})
                        </td>
                        <td className="py-1.5">
                          {(d.actual_probability * 100).toFixed(1)}% ({d.actual_count})
                        </td>
                        <td className="py-1.5">±{(d.std_error * 100).toFixed(2)}%</td>
                        <td className="py-1.5">{d.z_score}σ</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Possible Reasons / Mistakes / Learning Points */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentAnalysis.possible_reasons?.length > 0 && (
                <div className="rounded-xl border border-cyan-500/20 bg-[#060d24] p-4 space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    Statistical &amp; Circuit Explanation
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {currentAnalysis.possible_reasons.map((r, i) => (
                      <li key={i}>• {r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-xl border border-violet-500/20 bg-[#060d24] p-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                  Key Learning Points
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {currentAnalysis.key_learning_points.map((pt, i) => (
                    <li key={i}>• {pt}</li>
                  ))}
                </ul>
              </div>
            </div>

            {userChoice === "different" && (
              <div className="rounded-xl border border-blue-500/25 bg-[#060d24] p-4 text-xs text-slate-200">
                <strong className="text-blue-300">Theory Refresher: </strong>
                {currentAnalysis.theory_refresher}
              </div>
            )}

            {/* Navigation Actions after Option A or Option B */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(`/lab/${topic.id}`)}
                className="quantum-btn-secondary text-xs sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Retry Experiment / Back to Lab</span>
              </button>

              <Link
                to={`/learn/${topic.id}`}
                className="quantum-btn-secondary text-xs sm:text-sm"
              >
                <BookOpen className="h-4 w-4" />
                <span>Review Concept</span>
              </Link>

              {nextTopic && (
                <Link
                  to={`/learn/${nextTopic.id}`}
                  className="quantum-btn-primary text-xs sm:text-sm"
                >
                  <span>Next Topic: {nextTopic.short_title}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        )}
      </section>

      {/* AI Quantum Tutor 10-Point Explanation Panel */}
      <section ref={aiRef} className="quantum-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-cyan-300 text-xs font-semibold uppercase tracking-wider">
              <Bot className="h-4 w-4" />
              <span>AI Quantum Tutor — 10-Point Deep Explanation</span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Understand Every Gate, Measurement &amp; Outcome
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/30 bg-[#050a1e] p-1 text-xs">
              <Languages className="h-3.5 w-3.5 text-cyan-300 ml-2 mr-1" />
              {(["en", "te", "both"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    language === lang
                      ? "bg-cyan-500/25 text-cyan-200"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {lang === "en" ? "English" : lang === "te" ? "తెలుగు" : "Both"}
                </button>
              ))}
            </div>

            {!aiExplain && (
              <button
                type="button"
                onClick={() => handleAskAi()}
                disabled={aiLoading}
                className="quantum-btn-primary text-xs py-2"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{aiLoading ? "Generating..." : "Generate Explanation"}</span>
              </button>
            )}
          </div>
        </div>

        {aiLoading && (
          <div className="flex items-center gap-3 rounded-xl border border-cyan-500/25 bg-[#050a1e] p-5 text-sm text-cyan-200">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
            <span>Analyzing circuit gates, shots, and probability distribution...</span>
          </div>
        )}

        {aiError && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
            {aiError}
          </div>
        )}

        {aiExplain && (
          <div className="space-y-5">
            {/* Honest AI Connection Status Banner */}
            <div
              className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
                aiExplain.ai_connected
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                  : "border-amber-400/35 bg-amber-500/10 text-amber-200"
              }`}
            >
              <span>{aiExplain.notice}</span>
              <span className="font-mono uppercase shrink-0">{aiExplain.provider}</span>
            </div>

            {(language === "en" || language === "both") && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300">
                  English Explanation
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aiExplain.english.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-cyan-500/20 bg-[#060d24] p-4 space-y-1.5"
                    >
                      <h4 className="text-xs sm:text-sm font-bold text-cyan-200">
                        {item.question}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(language === "te" || language === "both") && aiExplain.telugu && (
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-violet-300">
                  తెలుగు వివరణ (Telugu Explanation)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {aiExplain.telugu.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-violet-500/25 bg-[#080d28] p-4 space-y-1.5"
                    >
                      <h4 className="text-xs sm:text-sm font-bold text-violet-200">
                        {item.question}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
