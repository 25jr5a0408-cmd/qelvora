import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  FlaskConical,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useQelvora } from "../context/QelvoraContext";

const FAQS = [
  {
    q: "Does QELVORA run on real quantum hardware or a simulator?",
    a: "QELVORA executes quantum circuits on your local/backend classical computer using IBM Qiskit and Qiskit Aer (AerSimulator). We clearly distinguish classical simulation from physical quantum hardware and never fabricate measurement counts.",
  },
  {
    q: "Why do my Superposition counts change slightly every time I run?",
    a: "A Hadamard gate puts a qubit into an equal 50/50 superposition |+⟩. Because quantum measurement follows Born's rule probabilistically, running 1,000 shots naturally produces small statistical fluctuations (e.g., 486 vs 514) rather than exact 500/500.",
  },
  {
    q: "What if I don't have Supabase or Gemini/OpenAI API keys configured?",
    a: "QELVORA runs seamlessly in a clearly labeled Demo Mode using local SQLite for student progress and an honest rule-based Quantum Tutor fallback with both English and Telugu explanations.",
  },
  {
    q: "Is the Python + Qiskit Practical Lab safe to run?",
    a: "Yes. Submitted Python code is statically parsed with an AST validator on the FastAPI backend—blocking file I/O, arbitrary imports, eval/exec, and infinite while loops—and enforcing qubit, gate, and shot caps.",
  },
];

export const WelcomePage: React.FC = () => {
  const { user } = useQelvora();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const journeySteps = [
    { label: "Learn", desc: "12 visual lessons with math & analogies" },
    { label: "Code", desc: "Edit Python + Qiskit in Monaco Editor" },
    { label: "Execute", desc: "Run shots on Qiskit AerSimulator" },
    { label: "Analyze", desc: "Compare actual vs expected counts" },
    { label: "Understand", desc: "Bilingual AI Tutor explanations" },
    { label: "Improve", desc: "Quizzes, mastery & revision loop" },
  ];

  const howItWorks = [
    {
      step: "01",
      title: "Study Concepts Visually",
      body: "Read beginner-friendly explanations, Dirac math, real-world analogies, and complete a quick knowledge check.",
    },
    {
      step: "02",
      title: "Experiment with Superposition & Entanglement",
      body: "Use dedicated interactive labs or the full Monaco Qiskit editor with configurable shot counts.",
    },
    {
      step: "03",
      title: "Inspect Real Simulator Statistics",
      body: "View SVG circuit diagrams, measurement histograms, and binomial shot-noise analysis.",
    },
    {
      step: "04",
      title: "Ask QELVORA Quantum Tutor",
      body: "Get context-aware explanations in English or Telugu grounded in your exact circuit and results.",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12 space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-[#070f2b] via-[#091438] to-[#110c2f] p-6 sm:p-10 lg:p-12 shadow-[0_0_50px_rgba(6,182,212,0.14)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-cyan-200">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              <span>QELVORA — Explore Quantum. Build Intelligence.</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
              Explore the Future of{" "}
              <span className="quantum-gradient-text">Quantum Computing</span>
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
              Learn quantum concepts, build circuits, simulate experiments and understand
              results with AI-powered guidance.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to={user ? "/dashboard" : "/learn/intro-quantum-computing"}
                className="quantum-btn-primary px-6 py-3 text-sm sm:text-base"
              >
                <span>Start Learning</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/lab/superposition"
                className="quantum-btn-secondary px-6 py-3 text-sm sm:text-base"
              >
                <FlaskConical className="h-4 w-4" />
                <span>Explore Quantum Lab</span>
              </Link>
            </div>

            <div className="flex flex-wrap gap-4 pt-2 text-xs sm:text-sm text-slate-300">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                Qiskit Aer Classical Simulator
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-violet-400" />
                12 Structured Lessons + Quizzes
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-blue-400" />
                English &amp; Telugu AI Tutor
              </span>
            </div>
          </div>

          {/* Quantum Circuit + Brand Hero Visual */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-cyan-400/35 bg-[#04091b]/95 p-4 shadow-[0_0_36px_rgba(59,130,246,0.22)] space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/qelvora-logo.jpg"
                    alt="QELVORA Official Logo"
                    className="h-10 w-10 rounded-lg border border-cyan-400/40 object-cover"
                  />
                  <div>
                    <div className="text-sm font-bold text-white">Bell State Entanglement</div>
                    <div className="text-[11px] font-mono text-cyan-300">|Φ+⟩ = (|00⟩ + |11⟩)/√2</div>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-mono text-emerald-300">
                  Qiskit Aer
                </span>
              </div>

              {/* Clean SVG Quantum Circuit Illustration */}
              <svg viewBox="0 0 380 120" className="w-full">
                <text x="10" y="42" fill="#94a3b8" fontSize="12" fontFamily="monospace">q0 |0⟩</text>
                <text x="10" y="88" fill="#94a3b8" fontSize="12" fontFamily="monospace">q1 |0⟩</text>
                <line x1="65" y1="38" x2="360" y2="38" stroke="#28407a" strokeWidth="2" />
                <line x1="65" y1="84" x2="360" y2="84" stroke="#28407a" strokeWidth="2" />
                {/* Hadamard */}
                <rect x="95" y="21" width="38" height="34" rx="7" fill="#0e3a5c" stroke="#22d3ee" strokeWidth="2" />
                <text x="114" y="43" textAnchor="middle" fill="#a5f3fc" fontSize="14" fontWeight="bold" fontFamily="monospace">H</text>
                {/* CNOT */}
                <line x1="190" y1="38" x2="190" y2="84" stroke="#38bdf8" strokeWidth="2.5" />
                <circle cx="190" cy="38" r="6" fill="#22d3ee" />
                <circle cx="190" cy="84" r="13" fill="#0a1638" stroke="#8b5cf6" strokeWidth="2.2" />
                <line x1="182" y1="84" x2="198" y2="84" stroke="#ddd6fe" strokeWidth="2" />
                <line x1="190" y1="76" x2="190" y2="92" stroke="#ddd6fe" strokeWidth="2" />
                {/* Measure Boxes */}
                <rect x="270" y="22" width="34" height="32" rx="6" fill="#162040" stroke="#f59e0b" strokeWidth="2" />
                <path d="M 278 44 A 9 9 0 0 1 296 44" fill="none" stroke="#fde68a" strokeWidth="1.8" />
                <line x1="287" y1="44" x2="294" y2="33" stroke="#fde68a" strokeWidth="1.8" />
                <rect x="270" y="68" width="34" height="32" rx="6" fill="#162040" stroke="#f59e0b" strokeWidth="2" />
                <path d="M 278 90 A 9 9 0 0 1 296 90" fill="none" stroke="#fde68a" strokeWidth="1.8" />
                <line x1="287" y1="90" x2="294" y2="79" stroke="#fde68a" strokeWidth="1.8" />
              </svg>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Link
                  to="/experiments/superposition"
                  className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-center text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition"
                >
                  Try Superposition Lab →
                </Link>
                <Link
                  to="/experiments/entanglement"
                  className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-center text-xs font-semibold text-violet-200 hover:bg-violet-500/20 transition"
                >
                  Try Entanglement Lab →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Why Quantum Computing? */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
            Why Quantum Computing?
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Solving Problems Beyond Classical Limits
          </h2>
          <p className="max-w-2xl mx-auto text-sm text-slate-400">
            Quantum computers leverage superposition, entanglement, and interference to model quantum physics and complex search spaces naturally.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="quantum-card p-6 space-y-2.5">
            <Atom className="h-7 w-7 text-cyan-300" />
            <h3 className="text-lg font-bold text-white">Chemistry &amp; Materials</h3>
            <p className="text-sm text-slate-300">
              Model molecular bonds, catalysts, and battery materials at the quantum mechanical level where classical approximations scale poorly.
            </p>
          </div>
          <div className="quantum-card p-6 space-y-2.5">
            <ShieldCheck className="h-7 w-7 text-blue-300" />
            <h3 className="text-lg font-bold text-white">Cryptography &amp; Security</h3>
            <p className="text-sm text-slate-300">
              Understand the principles behind quantum key protocols, Fourier transforms, and the transition to post-quantum cryptography.
            </p>
          </div>
          <div className="quantum-card p-6 space-y-2.5">
            <Cpu className="h-7 w-7 text-violet-300" />
            <h3 className="text-lg font-bold text-white">Next-Gen Engineering Skills</h3>
            <p className="text-sm text-slate-300">
              Move from reading abstract Dirac equations to writing, simulating, and interpreting real Qiskit circuits early in your career.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: The Learning Journey */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
            The Learning Journey
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Learn → Code → Execute → Analyze → Understand → Improve
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {journeySteps.map((step, i) => (
            <div key={step.label} className="quantum-card p-4 text-center space-y-1.5">
              <div className="text-xs font-mono text-cyan-400">0{i + 1}</div>
              <div className="font-bold tracking-wide text-white text-sm">{step.label}</div>
              <div className="text-xs text-slate-400 leading-snug">{step.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Core Features */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
            Core Features
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Everything Connected in One Platform
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Link to="/learn/intro-quantum-computing" className="quantum-card p-6 space-y-2.5 group">
            <BookOpen className="h-6 w-6 text-cyan-300" />
            <h3 className="text-base font-bold text-white group-hover:text-cyan-200">
              12-Lesson Learning Library
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Covers qubits, superposition, entanglement, measurement, Pauli/Hadamard/CNOT gates, circuits, teleportation, and QFT with quizzes.
            </p>
          </Link>

          <Link to="/experiments/superposition" className="quantum-card p-6 space-y-2.5 group">
            <Atom className="h-6 w-6 text-blue-300" />
            <h3 className="text-base font-bold text-white group-hover:text-cyan-200">
              Interactive Superposition Lab
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Execute Hadamard circuits across 100–2,000 shots, compare runs side-by-side, and see why counts fluctuate around 50/50.
            </p>
          </Link>

          <Link to="/experiments/entanglement" className="quantum-card p-6 space-y-2.5 group">
            <GitBranch className="h-6 w-6 text-violet-300" />
            <h3 className="text-base font-bold text-white group-hover:text-cyan-200">
              Interactive Entanglement Lab
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Simulate the two-qubit Bell state (H + CNOT) and inspect correlated '00' and '11' measurement outcomes.
            </p>
          </Link>

          <Link to="/lab/superposition" className="quantum-card p-6 space-y-2.5 group">
            <Code2 className="h-6 w-6 text-emerald-300" />
            <h3 className="text-base font-bold text-white group-hover:text-cyan-200">
              Monaco Python + Qiskit Lab
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Edit Qiskit code with syntax highlighting, ready-to-run presets, and AST-sandboxed FastAPI + Qiskit Aer execution.
            </p>
          </Link>

          <Link to="/analysis" className="quantum-card p-6 space-y-2.5 group">
            <Layers className="h-6 w-6 text-amber-300" />
            <h3 className="text-base font-bold text-white group-hover:text-cyan-200">
              Result Analysis Engine
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Binomial standard error analysis ensures valid quantum shot variance is never falsely flagged as a code failure.
            </p>
          </Link>

          <Link to="/tutor" className="quantum-card p-6 space-y-2.5 group">
            <Bot className="h-6 w-6 text-cyan-300" />
            <h3 className="text-base font-bold text-white group-hover:text-cyan-200">
              QELVORA Quantum Tutor
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Context-aware Q&amp;A and 10-point explanations in English and Telugu, with transparent fallback reporting when offline.
            </p>
          </Link>
        </div>
      </section>

      {/* Section 4: How QELVORA Works */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
            How QELVORA Works
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Four Simple Steps to Quantum Mastery
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {howItWorks.map((item) => (
            <div key={item.step} className="quantum-card p-5 space-y-2">
              <span className="font-mono text-xs font-bold text-cyan-400">STEP {item.step}</span>
              <h3 className="text-base font-bold text-white">{item.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Technology Stack */}
      <section className="quantum-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
              Technology Stack
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Modern Web Frontend Meets Python Quantum Simulation
            </h2>
          </div>
          <Link to="/about" className="text-xs font-semibold text-cyan-300 hover:underline">
            Learn More About QELVORA →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="rounded-xl border border-cyan-500/20 bg-[#050a1e] p-4 space-y-1.5">
            <div className="font-bold text-cyan-300">Frontend UI</div>
            <p className="text-slate-300">React, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons</p>
          </div>
          <div className="rounded-xl border border-blue-500/20 bg-[#050a1e] p-4 space-y-1.5">
            <div className="font-bold text-blue-300">Lab &amp; Charts</div>
            <p className="text-slate-300">Monaco Editor (Python), Recharts histograms, SVG Circuit Diagrams</p>
          </div>
          <div className="rounded-xl border border-violet-500/20 bg-[#050a1e] p-4 space-y-1.5">
            <div className="font-bold text-violet-300">Quantum Backend</div>
            <p className="text-slate-300">Python, FastAPI, Qiskit, Qiskit Aer (AerSimulator), AST Sandbox</p>
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-[#050a1e] p-4 space-y-1.5">
            <div className="font-bold text-emerald-300">Data &amp; AI Tutor</div>
            <p className="text-slate-300">Supabase Auth/DB + SQLite Demo Mode, Gemini/OpenAI + Rule-Based Fallback</p>
          </div>
        </div>
      </section>

      {/* Section 6: Frequently Asked Questions */}
      <section className="space-y-5">
        <div className="text-center space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-cyan-300">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Common Questions</h2>
        </div>

        <div className="mx-auto max-w-3xl space-y-3">
          {FAQS.map((faq, idx) => {
            const open = openFaq === idx;
            return (
              <div key={idx} className="quantum-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left"
                >
                  <span className="text-sm sm:text-base font-semibold text-white">{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-cyan-300 transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <div className="border-t border-slate-800 px-4 sm:px-5 py-3.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
