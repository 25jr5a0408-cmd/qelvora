import React from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  Atom,
  BookOpen,
  Bot,
  CheckCircle2,
  Compass,
  FlaskConical,
  GitBranch,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useQelvora } from "../context/QelvoraContext";

export const DashboardPage: React.FC = () => {
  const { user, progress, topics, topicsLoading, supabaseConnected } = useQelvora();

  if (topicsLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-cyan-300">
        Loading Quantum Curriculum...
      </div>
    );
  }

  const completedLessons = new Set(progress?.completed_lessons || []);
  const completedExperiments = new Set(progress?.completed_experiments || []);
  const revisionTopics = new Set(progress?.topics_requiring_revision || []);

  const currentTopic =
    topics.find((t) => t.id === progress?.current_topic) ||
    topics.find((t) => t.id === "superposition") ||
    topics[0];

  const recommendedTopic =
    topics.find((t) => !completedExperiments.has(t.id)) || topics[topics.length - 1];

  const progressPct = progress?.learning_progress ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Welcome Banner + Progress Overview */}
      <section className="quantum-card p-6 sm:p-8 bg-gradient-to-br from-[#091334] via-[#0b163d] to-[#140e34]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-300">
              <Sparkles className="h-4 w-4" />
              <span>Student Learning Dashboard</span>
              {!supabaseConnected && (
                <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-2.5 py-0.5 text-[10px] text-amber-200 normal-case">
                  Demo Mode (SQLite)
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Welcome back, <span className="quantum-gradient-text">{user?.full_name}</span>
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Follow the QELVORA scientific loop: study quantum theory, code real Qiskit circuits,
              execute on Qiskit Aer, and verify results with the QELVORA Quantum Tutor.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {currentTopic && (
              <Link to={`/lab/${currentTopic.id}`} className="quantum-btn-primary text-sm">
                <FlaskConical className="h-4 w-4" />
                <span>Open Quantum Lab</span>
              </Link>
            )}
            <Link to="/tutor" className="quantum-btn-secondary text-sm">
              <Bot className="h-4 w-4" />
              <span>AI Tutor</span>
            </Link>
            <Link to="/progress" className="quantum-btn-secondary text-sm">
              <TrendingUp className="h-4 w-4" />
              <span>Progress Report</span>
            </Link>
          </div>
        </div>

        {/* Progress Bar & Stats */}
        <div className="mt-6 space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="font-medium text-slate-200">Overall Quantum Mastery Progress</span>
            <span className="font-mono font-bold text-cyan-300">{progressPct}%</span>
          </div>
          <div className="h-3 w-full rounded-full bg-[#050a1e] border border-cyan-500/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-500 transition-all duration-500"
              style={{ width: `${Math.max(progressPct, 3)}%` }}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
            <div className="rounded-xl border border-cyan-500/20 bg-[#050a1e]/80 p-3">
              <div className="text-xs text-slate-400">Completed Lessons</div>
              <div className="text-xl font-bold text-white mt-0.5">
                {completedLessons.size}{" "}
                <span className="text-xs text-slate-400">/ {topics.length}</span>
              </div>
            </div>
            <div className="rounded-xl border border-cyan-500/20 bg-[#050a1e]/80 p-3">
              <div className="text-xs text-slate-400">Completed Experiments</div>
              <div className="text-xl font-bold text-cyan-300 mt-0.5">
                {completedExperiments.size}{" "}
                <span className="text-xs text-slate-400">/ {topics.length}</span>
              </div>
            </div>
            <div className="rounded-xl border border-cyan-500/20 bg-[#050a1e]/80 p-3">
              <div className="text-xs text-slate-400">Lab Runs</div>
              <div className="text-xl font-bold text-violet-300 mt-0.5">
                {progress?.experiment_attempts?.length || 0}
              </div>
            </div>
            <div className="rounded-xl border border-cyan-500/20 bg-[#050a1e]/80 p-3">
              <div className="text-xs text-slate-400">Needs Revision</div>
              <div className="text-xl font-bold text-amber-300 mt-0.5">
                {revisionTopics.size}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Continue Learning / Recommended Next / Interactive Experiments */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {currentTopic && (
          <div className="quantum-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  Current Learning Topic
                </span>
                <BookOpen className="h-4 w-4 text-cyan-400" />
              </div>
              <h3 className="text-lg font-bold text-white">
                {currentTopic.order}. {currentTopic.title}
              </h3>
              <p className="text-xs text-slate-300 line-clamp-2">{currentTopic.summary}</p>
            </div>
            <div className="flex gap-2">
              <Link
                to={`/learn/${currentTopic.id}`}
                className="quantum-btn-primary flex-1 text-xs py-2"
              >
                Resume Lesson
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to={`/lab/${currentTopic.id}`} className="quantum-btn-secondary text-xs py-2 px-3">
                Lab
              </Link>
            </div>
          </div>
        )}

        {recommendedTopic && (
          <div className="quantum-card p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                  Recommended Next Topic
                </span>
                <Compass className="h-4 w-4 text-violet-400" />
              </div>
              <h3 className="text-lg font-bold text-white">
                {recommendedTopic.order}. {recommendedTopic.title}
              </h3>
              <p className="text-xs text-slate-300 line-clamp-2">{recommendedTopic.summary}</p>
            </div>
            <Link
              to={`/learn/${recommendedTopic.id}`}
              className="quantum-btn-secondary w-full text-xs py-2"
            >
              Start Recommended Topic
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div className="quantum-card p-5 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Interactive Experiments
              </span>
              <Atom className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="text-xs text-slate-300">
              Launch dedicated hands-on Qiskit Aer experiment simulators:
            </p>
            <div className="space-y-2 pt-1">
              <Link
                to="/experiments/superposition"
                className="flex items-center justify-between rounded-xl border border-cyan-500/25 bg-[#060d24] px-3 py-2 text-xs font-medium text-cyan-200 hover:border-cyan-400"
              >
                <span className="flex items-center gap-1.5">
                  <Atom className="h-3.5 w-3.5" />
                  Explore Quantum Superposition
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/experiments/entanglement"
                className="flex items-center justify-between rounded-xl border border-violet-500/25 bg-[#060d24] px-3 py-2 text-xs font-medium text-violet-200 hover:border-violet-400"
              >
                <span className="flex items-center gap-1.5">
                  <GitBranch className="h-3.5 w-3.5" />
                  Explore Quantum Entanglement
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quantum Learning Library (All 12 Topics) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Quantum Learning Library (12 Lessons)
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Structured lessons with math, analogies, quizzes, and Qiskit Aer labs
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {topics.map((topic) => {
            const lessonDone = completedLessons.has(topic.id);
            const expDone = completedExperiments.has(topic.id);
            const needsRev = revisionTopics.has(topic.id);
            const isCurrent = currentTopic?.id === topic.id;

            return (
              <div
                key={topic.id}
                className={`quantum-card p-5 flex flex-col justify-between space-y-4 ${
                  isCurrent ? "ring-1 ring-cyan-400/60" : ""
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-blue-500/15 border border-blue-400/30 px-2.5 py-0.5 font-mono text-xs text-blue-200">
                      Lesson {String(topic.order).padStart(2, "0")}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {topic.has_priority_lab && (
                        <span className="rounded-full bg-cyan-500/15 border border-cyan-400/40 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-200">
                          Interactive Lab
                        </span>
                      )}
                      {expDone && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Mastered
                        </span>
                      )}
                      {!expDone && lessonDone && (
                        <span className="rounded-full bg-blue-500/15 border border-blue-400/40 px-2 py-0.5 text-[10px] font-semibold text-blue-200">
                          Completed
                        </span>
                      )}
                      {needsRev && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/40 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                          <AlertTriangle className="h-3 w-3" />
                          Revise
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-white leading-snug">{topic.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{topic.summary}</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                    <span>{topic.category}</span>
                    <span>•</span>
                    <span>{topic.difficulty}</span>
                    <span>•</span>
                    <span>~{topic.estimated_minutes} min</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-800">
                  <Link
                    to={`/learn/${topic.id}`}
                    className="quantum-btn-secondary flex-1 text-xs py-2"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Open Lesson</span>
                  </Link>
                  <Link
                    to={`/lab/${topic.id}`}
                    className="quantum-btn-primary flex-1 text-xs py-2"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    <span>Practical Lab</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Experiments */}
      {progress && progress.experiment_attempts.length > 0 && (
        <section className="quantum-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Recent Experiments</h2>
            <Link to="/progress" className="text-xs font-semibold text-cyan-300 hover:underline">
              View Full Progress →
            </Link>
          </div>
          <div className="divide-y divide-slate-800">
            {progress.experiment_attempts.slice(0, 5).map((att, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 gap-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-cyan-200">{att.topic_title}</span>
                  <span className="text-slate-400 ml-2">({att.shots} shots)</span>
                </div>
                <div className="flex items-center gap-3">
                  <code className="rounded bg-[#050a1e] px-2 py-1 text-cyan-300 font-mono">
                    {JSON.stringify(att.counts)}
                  </code>
                  <Link
                    to={`/lab/${att.topic_id}`}
                    className="text-blue-400 hover:text-cyan-300 font-medium"
                  >
                    Open Lab →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
