import React from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  FlaskConical,
  HelpCircle,
} from "lucide-react";
import { useQelvora } from "../context/QelvoraContext";

export const ProgressPage: React.FC = () => {
  const { user, progress, topics, supabaseConnected } = useQelvora();

  const completedLessons = new Set(progress?.completed_lessons || []);
  const completedExperiments = new Set(progress?.completed_experiments || []);
  const quizScores = progress?.quiz_scores || {};
  const quizEntries = Object.entries(quizScores);
  const quizCorrectCount = quizEntries.filter(([, entry]) => entry.correct).length;
  const attempts = progress?.experiment_attempts || [];
  const activities = progress?.recent_activities || [];

  const recommendedTopics = topics
    .filter((t) => !completedLessons.has(t.id) || !completedExperiments.has(t.id))
    .slice(0, 3);

  const progressPct = progress?.learning_progress ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <section className="quantum-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold uppercase tracking-widest text-cyan-300">
              Student Progress Report
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 border ${
                supabaseConnected
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-amber-400/40 bg-amber-500/10 text-amber-200"
              }`}
            >
              {supabaseConnected ? "Saved in Supabase" : "Saved in SQLite Demo Mode"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {user?.full_name}&apos;s Quantum Learning Progress
          </h1>
          <p className="text-sm text-slate-300">
            Track completed lessons, practical experiments, quiz accuracy, and recommended next topics.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/dashboard" className="quantum-btn-secondary text-sm">
            Back to Dashboard
          </Link>
          <Link to="/lab/superposition" className="quantum-btn-primary text-sm">
            <FlaskConical className="h-4 w-4" />
            <span>Open Quantum Lab</span>
          </Link>
        </div>
      </section>

      {/* Top Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="quantum-card p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Learning Percentage</span>
            <Award className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-bold text-cyan-300">{progressPct}%</div>
          <div className="h-2 w-full rounded-full bg-[#050a1e] overflow-hidden mt-2">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-violet-500"
              style={{ width: `${Math.max(progressPct, 3)}%` }}
            />
          </div>
        </div>

        <div className="quantum-card p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed Lessons</span>
            <BookOpen className="h-4 w-4 text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-white">
            {completedLessons.size} <span className="text-sm text-slate-400">/ {topics.length}</span>
          </div>
          <p className="text-xs text-slate-400">Structured theory modules</p>
        </div>

        <div className="quantum-card p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Experiments Performed</span>
            <FlaskConical className="h-4 w-4 text-violet-400" />
          </div>
          <div className="text-3xl font-bold text-violet-300">{attempts.length}</div>
          <p className="text-xs text-slate-400">
            {completedExperiments.size} / {topics.length} labs verified
          </p>
        </div>

        <div className="quantum-card p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Quiz Performance</span>
            <HelpCircle className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-bold text-emerald-300">
            {quizEntries.length > 0
              ? `${Math.round((quizCorrectCount / quizEntries.length) * 100)}%`
              : "—"}
          </div>
          <p className="text-xs text-slate-400">
            {quizCorrectCount} / {quizEntries.length} quizzes answered correctly
          </p>
        </div>
      </section>

      {/* Lesson & Quiz Breakdown + Recommended Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 quantum-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">12-Lesson &amp; Quiz Mastery</h2>
          <div className="divide-y divide-slate-800">
            {topics.map((t) => {
              const lessonDone = completedLessons.has(t.id);
              const expDone = completedExperiments.has(t.id);
              const qEntry = quizScores[t.id];
              return (
                <div
                  key={t.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-cyan-400 w-6">
                      {String(t.order).padStart(2, "0")}
                    </span>
                    <Link
                      to={`/learn/${t.id}`}
                      className="font-semibold text-white hover:text-cyan-300"
                    >
                      {t.title}
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 border ${
                        lessonDone
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : "border-slate-700 text-slate-400"
                      }`}
                    >
                      {lessonDone ? "Lesson Done" : "Pending"}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 border ${
                        expDone
                          ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-300"
                          : "border-slate-700 text-slate-400"
                      }`}
                    >
                      {expDone ? "Lab Verified" : "Lab Open"}
                    </span>
                    {qEntry && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 border ${
                          qEntry.correct
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                            : "border-amber-500/40 bg-amber-500/10 text-amber-200"
                        }`}
                      >
                        Quiz: {qEntry.correct ? "Passed" : "Reviewed"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="quantum-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-violet-300 font-semibold text-sm">
              <Compass className="h-4 w-4" />
              <span>Recommended Next Topics</span>
            </div>
            <div className="space-y-3">
              {recommendedTopics.map((t) => (
                <Link
                  key={t.id}
                  to={`/learn/${t.id}`}
                  className="flex items-center justify-between rounded-xl border border-cyan-500/20 bg-[#050a1e] p-3.5 hover:border-cyan-400/50 transition"
                >
                  <div>
                    <div className="text-xs font-mono text-cyan-400">Topic {t.order}</div>
                    <div className="text-sm font-semibold text-white">{t.title}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-cyan-300" />
                </Link>
              ))}
              {recommendedTopics.length === 0 && (
                <div className="flex items-center gap-2 text-sm text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>All 12 lessons and experiments completed!</span>
                </div>
              )}
            </div>
          </div>

          <div className="quantum-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
              <Activity className="h-4 w-4" />
              <span>Recent Activities</span>
            </div>
            <div className="space-y-2.5 text-xs">
              {activities.slice(0, 6).map((act, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-800 bg-[#050a1e] px-3.5 py-2.5 text-slate-200"
                >
                  {act.label}
                </div>
              ))}
              {attempts.slice(0, 4).map((att, i) => (
                <div
                  key={`att-${i}`}
                  className="rounded-xl border border-slate-800 bg-[#050a1e] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="text-slate-300">
                    Simulated <strong>{att.topic_title}</strong> ({att.shots} shots)
                  </span>
                  <code className="text-cyan-300 font-mono">{JSON.stringify(att.counts)}</code>
                </div>
              ))}
              {activities.length === 0 && attempts.length === 0 && (
                <p className="text-slate-400">
                  No logged activity yet—complete a lesson quiz or run an experiment in the Practical Lab!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
