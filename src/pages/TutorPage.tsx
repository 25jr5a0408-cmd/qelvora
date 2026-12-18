import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Bot, Languages, Send, Sparkles, User } from "lucide-react";
import { api, ApiError } from "../api";
import { useQelvora } from "../context/QelvoraContext";
import type { ChatMessage } from "../types";

const QUICK_QUESTIONS = [
  "What is superposition?",
  "Explain entanglement with an example.",
  "Why does my Hadamard circuit produce different counts?",
  "What does a CNOT gate do?",
  "Explain my experiment in Telugu.",
  "Explain this Qiskit code line by line.",
  "Recommend the next lesson.",
];

function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-[#0b1636] px-1.5 py-0.5 font-mono text-xs text-cyan-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const TutorPage: React.FC = () => {
  const { topics, progress, lastOutputs, getLabState, health } = useQelvora();
  const currentTopic =
    topics.find((t) => t.id === progress?.current_topic) ||
    topics.find((t) => t.id === "superposition") ||
    topics[0];

  const latestOutput = currentTopic ? lastOutputs[currentTopic.id] : undefined;
  const currentLab = currentTopic ? getLabState(currentTopic) : null;

  const [language, setLanguage] = useState<"en" | "te">("en");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I am QELVORA's AI Quantum Tutor. Ask me anything about qubits, gates, superposition, entanglement, Qiskit code, or why your measurement counts look the way they do!",
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    const nextHistory: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const context = {
        topic_id: currentTopic?.id || "superposition",
        topic_title: currentTopic?.title || "Superposition",
        code: latestOutput?.executed_code || currentLab?.code || "",
        shots: latestOutput?.simulation.shots || currentLab?.shots || 1000,
        gates: latestOutput?.simulation.gates || [],
        actual_counts: latestOutput?.simulation.counts || null,
        actual_probabilities: latestOutput?.simulation.probabilities || null,
        expected_distribution: currentTopic?.practical_example.expected_distribution || {},
      };

      const res = await api.chatTutor({
        message: trimmed,
        language,
        context,
        history: nextHistory,
      });
      setNotice(res.notice);
      setMessages((prev) => [...prev, { role: "assistant", content: res.reply }]);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Failed to contact AI Quantum Tutor backend.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 space-y-6">
      <div className="quantum-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <Bot className="h-4 w-4" />
            <span>AI Quantum Tutor Learning Chat</span>
          </div>
          <h1 className="text-2xl font-bold text-white">QELVORA Quantum Tutor</h1>
          <p className="text-xs text-slate-300">
            Context-aware for:{" "}
            <span className="font-semibold text-cyan-200">{currentTopic?.title}</span>
            {latestOutput && (
              <span className="ml-2 font-mono text-violet-300">
                (Latest Aer counts: {JSON.stringify(latestOutput.simulation.counts)})
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/30 bg-[#050a1e] p-1 text-xs">
            <Languages className="h-3.5 w-3.5 text-cyan-300 ml-2 mr-1" />
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                language === "en" ? "bg-cyan-500/25 text-cyan-200" : "text-slate-400"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("te")}
              className={`rounded-lg px-3 py-1 font-semibold transition ${
                language === "te" ? "bg-violet-500/25 text-violet-200" : "text-slate-400"
              }`}
            >
              తెలుగు
            </button>
          </div>
          {currentTopic && (
            <Link to={`/lab/${currentTopic.id}`} className="quantum-btn-secondary text-xs py-2">
              Back to Lab
            </Link>
          )}
        </div>
      </div>

      {/* Honest AI Status Banner */}
      <div
        className={`rounded-xl border px-4 py-3 text-xs flex items-center gap-2 ${
          health?.ai_connected
            ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
            : "border-amber-400/35 bg-amber-500/10 text-amber-200"
        }`}
      >
        <Sparkles className="h-4 w-4 shrink-0" />
        <span>
          {notice ||
            (health?.ai_connected
              ? `Live AI Tutor connected (${health.ai_provider}).`
              : "AI API key is not configured on the backend — honest rule-based quantum tutor responses are active.")}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Suggested Prompts */}
        <aside className="lg:col-span-4 quantum-card p-5 space-y-3 h-fit">
          <h2 className="text-sm font-bold text-white">Suggested Questions</h2>
          <div className="space-y-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                disabled={loading}
                className="w-full rounded-xl border border-cyan-500/20 bg-[#060d24] px-3.5 py-2.5 text-left text-xs text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition"
              >
                {q}
              </button>
            ))}
          </div>
        </aside>

        {/* Chat Thread */}
        <div className="lg:col-span-8 quantum-card flex flex-col h-[540px] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-3 ${
                  msg.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                    msg.role === "user"
                      ? "border-blue-400/40 bg-blue-500/20 text-blue-200"
                      : "border-cyan-400/40 bg-cyan-500/20 text-cyan-200"
                  }`}
                >
                  {msg.role === "user" ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-blue-600/25 border border-blue-400/35 text-white"
                      : "bg-[#060d24] border border-cyan-500/20 text-slate-200"
                  }`}
                >
                  {renderFormattedText(msg.content)}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-cyan-300">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
                <span>AI Quantum Tutor is thinking...</span>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="border-t border-cyan-500/20 bg-[#050a1e] p-3.5 flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                language === "te"
                  ? "క్వాంటం కంప్యూటింగ్ గురించి ప్రశ్న అడగండి..."
                  : "Ask about qubits, Hadamard gate, or your measurement output..."
              }
              className="flex-1 rounded-xl border border-cyan-500/30 bg-[#08102a] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="quantum-btn-primary px-4 py-2.5 text-sm"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
