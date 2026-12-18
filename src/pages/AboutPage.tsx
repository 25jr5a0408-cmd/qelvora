import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Compass, Cpu, Eye, ShieldCheck, Sparkles } from "lucide-react";

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      {/* Header */}
      <section className="quantum-card p-7 sm:p-10 bg-gradient-to-br from-[#070f2b] via-[#091438] to-[#120d31]">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <img
            src="/qelvora-logo.jpg"
            alt="QELVORA Logo"
            className="h-32 w-48 rounded-2xl border border-cyan-400/40 object-cover shadow-glow shrink-0"
          />
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-300">
              <Sparkles className="h-4 w-4" />
              <span>About QELVORA</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">
              Bridging Quantum Theory and Practical Discovery
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              <strong>QELVORA</strong> is an AI-powered quantum computing education platform
              that bridges the gap between theoretical knowledge and practical implementation—helping
              students move through a complete scientific loop:{" "}
              <span className="text-cyan-300 font-semibold">
                Learn → Code → Execute → Analyze → Understand → Improve
              </span>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="quantum-card p-6 sm:p-7 space-y-3 border-cyan-400/35">
          <div className="flex items-center gap-2.5 text-cyan-300 font-semibold text-sm uppercase tracking-wider">
            <Compass className="h-5 w-5" />
            <span>Our Mission</span>
          </div>
          <p className="text-base text-slate-200 leading-relaxed">
            Make quantum computing more accessible, interactive and understandable for beginners
            and students—through intuitive analogies, hands-on Qiskit experiments, statistical
            result interpretation, and bilingual English &amp; Telugu guidance.
          </p>
        </div>

        <div className="quantum-card p-6 sm:p-7 space-y-3 border-violet-400/35">
          <div className="flex items-center gap-2.5 text-violet-300 font-semibold text-sm uppercase tracking-wider">
            <Eye className="h-5 w-5" />
            <span>Our Vision</span>
          </div>
          <p className="text-base text-slate-200 leading-relaxed">
            Create an interactive learning environment where students can understand, experiment
            with and explore quantum technologies without setup friction or confusing black-box
            outputs.
          </p>
        </div>
      </section>

      {/* Scientific Honesty & Architecture Transparency */}
      <section className="quantum-card p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-white">
          Scientific Accuracy &amp; Transparent Execution
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm text-slate-300">
          <div className="rounded-xl border border-cyan-500/20 bg-[#050a1e] p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-cyan-200">
              <Cpu className="h-4 w-4" />
              <span>Local Classical Simulation via Qiskit Aer</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed">
              QELVORA executes circuits on the backend using IBM Qiskit and Qiskit Aer
              (<code className="text-cyan-300">AerSimulator</code>). It does not claim access to
              physical quantum hardware, and it never fabricates measurement counts.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-[#050a1e] p-4 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-emerald-200">
              <ShieldCheck className="h-4 w-4" />
              <span>Honest Demo &amp; Fallback Modes</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed">
              When Supabase or external LLM API keys are not configured, QELVORA clearly labels
              its SQLite Demo Mode and rule-based Quantum Tutor fallback instead of pretending
              external services are connected.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/learn/intro-quantum-computing" className="quantum-btn-primary text-sm">
            Start Learning Library
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/experiments/superposition" className="quantum-btn-secondary text-sm">
            Explore Superposition Experiment
          </Link>
        </div>
      </section>
    </div>
  );
};
