import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  Bot,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Layers,
  Lightbulb,
  Sigma,
  Target,
} from "lucide-react";
import { TopicDiagram } from "../components/TopicDiagram";
import { useQelvora } from "../context/QelvoraContext";

export const LessonPage: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const { topics, progress, user, updateProgress } = useQelvora();
  const navigate = useNavigate();

  const currentIndex = topics.findIndex((t) => t.id === topicId);
  const topic = currentIndex >= 0 ? topics[currentIndex] : topics[0];

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [markingDone, setMarkingDone] = useState(false);

  useEffect(() => {
    if (!topic) return;
    const savedQuiz = progress?.quiz_scores?.[topic.id];
    if (savedQuiz) {
      setSelectedOption(savedQuiz.selected_index);
      setQuizSubmitted(true);
    } else {
      setSelectedOption(null);
      setQuizSubmitted(false);
    }

    if (user && progress && progress.current_topic !== topic.id) {
      updateProgress({ current_topic: topic.id }).catch(() => {});
    }
  }, [topic?.id]);

  if (!topic) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-center text-slate-300">
        Loading Quantum Learning Library...
      </div>
    );
  }

  const prevTopic = currentIndex > 0 ? topics[currentIndex - 1] : null;
  const nextTopic =
    currentIndex >= 0 && currentIndex < topics.length - 1 ? topics[currentIndex + 1] : null;
  const isCompleted = progress?.completed_lessons?.includes(topic.id);

  const handleMarkCompleted = async () => {
    if (!user) {
      navigate("/auth?mode=login", { state: { from: `/learn/${topic.id}` } });
      return;
    }
    setMarkingDone(true);
    try {
      await updateProgress({
        current_topic: topic.id,
        mark_lesson_complete: topic.id,
      });
    } finally {
      setMarkingDone(false);
    }
  };

  const handleStartLab = async () => {
    if (user) {
      try {
        await updateProgress({
          current_topic: topic.id,
          mark_lesson_complete: topic.id,
        });
      } catch {
        // continue navigation
      }
    }
    navigate(`/lab/${topic.id}`);
  };

  const handleSubmitQuiz = async () => {
    if (selectedOption === null) return;
    setQuizSubmitted(true);
    const isCorrect = selectedOption === topic.quiz.correct_index;
    if (user) {
      try {
        await updateProgress({
          quiz_topic_id: topic.id,
          quiz_selected_index: selectedOption,
          quiz_correct: isCorrect,
        });
      } catch {
        // keep UI feedback
      }
    }
  };

  const specialExperimentPath =
    topic.id === "superposition"
      ? "/experiments/superposition"
      : topic.id === "quantum-entanglement"
      ? "/experiments/entanglement"
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Topic Stepper */}
        <aside className="lg:col-span-3 space-y-3">
          <div className="quantum-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                12-Lesson Library
              </span>
              <Link
                to={user ? "/dashboard" : "/"}
                className="text-xs text-slate-400 hover:text-cyan-300"
              >
                {user ? "Dashboard" : "Home"}
              </Link>
            </div>
            <div className="space-y-1 max-h-[68vh] overflow-y-auto pr-1">
              {topics.map((t) => {
                const active = t.id === topic.id;
                const done = progress?.completed_lessons?.includes(t.id);
                return (
                  <Link
                    key={t.id}
                    to={`/learn/${t.id}`}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition ${
                      active
                        ? "bg-gradient-to-r from-blue-600/30 to-cyan-500/20 border border-cyan-400/50 text-white font-semibold"
                        : "text-slate-300 hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <span className="truncate">
                      {t.order}. {t.short_title}
                    </span>
                    {done && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Lesson Content */}
        <section className="lg:col-span-9 space-y-6">
          {/* Header */}
          <div className="quantum-card p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-cyan-500/15 border border-cyan-400/40 px-3 py-1 font-mono text-xs text-cyan-200">
                  Lesson {topic.order} of {topics.length}
                </span>
                <span className="rounded-lg bg-violet-500/15 border border-violet-400/35 px-3 py-1 text-xs text-violet-200">
                  {topic.category}
                </span>
                <span className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-slate-300">
                  {topic.difficulty} • ~{topic.estimated_minutes} min
                </span>
              </div>

              <button
                type="button"
                onClick={handleMarkCompleted}
                disabled={markingDone || Boolean(isCompleted)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold border transition ${
                  isCompleted
                    ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300 cursor-default"
                    : "border-cyan-400/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {isCompleted
                    ? "Lesson Completed"
                    : markingDone
                    ? "Saving..."
                    : user
                    ? "Mark as Completed"
                    : "Login to Save Completion"}
                </span>
              </button>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white">{topic.title}</h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {topic.introduction}
            </p>

            {specialExperimentPath && (
              <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-cyan-100">
                  <Atom className="h-5 w-5 shrink-0 text-cyan-300" />
                  <span>
                    This core concept includes a dedicated interactive experiment simulator!
                  </span>
                </div>
                <Link to={specialExperimentPath} className="quantum-btn-primary text-xs py-2 shrink-0">
                  <span>Open Interactive Experiment</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Learning Objectives & Simple Explanation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="quantum-card p-6 space-y-3">
              <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm uppercase tracking-wider">
                <Target className="h-4 w-4" />
                <span>Learning Objectives</span>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-200">
                {topic.learning_objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-400" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="quantum-card p-6 space-y-3">
              <div className="flex items-center gap-2 text-violet-300 font-semibold text-sm uppercase tracking-wider">
                <BookOpen className="h-4 w-4" />
                <span>Simple Explanation</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {topic.beginner_explanation}
              </p>
            </div>
          </div>

          {/* Mathematical Representation & Real-World Analogy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="quantum-card p-6 space-y-3">
              <div className="flex items-center gap-2 text-blue-300 font-semibold text-sm uppercase tracking-wider">
                <Sigma className="h-4 w-4" />
                <span>Mathematical Representation</span>
              </div>
              <div className="rounded-xl border border-blue-500/25 bg-[#050a1e] p-4 font-mono text-sm text-cyan-200 leading-relaxed">
                {topic.math_representation}
              </div>
            </div>

            <div className="quantum-card p-6 space-y-3">
              <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm uppercase tracking-wider">
                <Lightbulb className="h-4 w-4" />
                <span>Real-World Analogy</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {topic.real_world_analogy}
              </p>
            </div>
          </div>

          {/* Important Definitions */}
          <div className="quantum-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-blue-300 font-semibold text-sm uppercase tracking-wider">
              <Layers className="h-4 w-4" />
              <span>Important Definitions</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topic.important_definitions.map((defItem, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-cyan-500/20 bg-[#060d24] p-4 space-y-1.5"
                >
                  <h4 className="font-semibold text-cyan-200 text-sm">{defItem.term}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{defItem.definition}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Visual Illustration */}
          <TopicDiagram diagram={topic.diagram} />

          {/* Step-by-Step Theory */}
          <div className="quantum-card p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Step-by-Step Theory</h3>
            <div className="space-y-3">
              {topic.step_by_step_theory.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-blue-500/20 bg-[#060d24] px-4 py-3 text-sm text-slate-200"
                >
                  {step}
                </div>
              ))}
            </div>
          </div>

          {/* Python / Qiskit Code Example & Expected Output */}
          <div className="quantum-card p-6 space-y-4 border-cyan-400/35">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  Python / Qiskit Example
                </span>
                <h3 className="text-lg font-bold text-white">
                  {topic.practical_example.experiment_name}
                </h3>
              </div>
              <button onClick={handleStartLab} className="quantum-btn-primary text-sm">
                <FlaskConical className="h-4 w-4" />
                <span>Start Practical Lab</span>
              </button>
            </div>

            <p className="text-sm text-slate-300">{topic.practical_example.description}</p>

            <pre className="overflow-x-auto rounded-xl border border-cyan-500/20 bg-[#04091a] p-4 font-mono text-xs sm:text-sm text-cyan-200">
              {topic.practical_example.starter_code}
            </pre>

            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm">
              <span className="font-semibold text-emerald-300">Expected Output: </span>
              <span className="text-slate-200">{topic.expected_output}</span>
            </div>
          </div>

          {/* Short Knowledge Quiz */}
          {topic.quiz && (
            <div className="quantum-card p-6 space-y-4 border-violet-400/35">
              <div className="flex items-center gap-2 text-violet-300 font-semibold text-sm uppercase tracking-wider">
                <HelpCircle className="h-4 w-4" />
                <span>Short Knowledge Check</span>
              </div>
              <p className="text-base font-semibold text-white">{topic.quiz.question}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {topic.quiz.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  const isRight = idx === topic.quiz.correct_index;
                  let style = "border-slate-700 bg-[#060d24] text-slate-200 hover:border-cyan-400/60";
                  if (quizSubmitted) {
                    if (isRight) {
                      style = "border-emerald-400 bg-emerald-500/15 text-emerald-200";
                    } else if (isSelected) {
                      style = "border-rose-400 bg-rose-500/15 text-rose-200";
                    }
                  } else if (isSelected) {
                    style = "border-cyan-400 bg-cyan-500/15 text-cyan-100";
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedOption(idx);
                        setQuizSubmitted(false);
                      }}
                      className={`rounded-xl border p-3 text-left text-xs sm:text-sm transition ${style}`}
                    >
                      <span className="font-mono font-bold mr-2">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={selectedOption === null}
                  onClick={handleSubmitQuiz}
                  className="quantum-btn-primary text-xs py-2"
                >
                  Check Answer
                </button>
                {quizSubmitted && (
                  <span
                    className={`text-xs font-semibold ${
                      selectedOption === topic.quiz.correct_index
                        ? "text-emerald-300"
                        : "text-amber-300"
                    }`}
                  >
                    {selectedOption === topic.quiz.correct_index
                      ? "Correct!"
                      : "Review the explanation below:"}
                  </span>
                )}
              </div>

              {quizSubmitted && (
                <div className="rounded-xl border border-cyan-500/25 bg-[#050a1e] p-3.5 text-xs sm:text-sm text-slate-200">
                  {topic.quiz.explanation}
                </div>
              )}
            </div>
          )}

          {/* Footer Nav */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex gap-2">
              {prevTopic && (
                <Link
                  to={`/learn/${prevTopic.id}`}
                  className="quantum-btn-secondary text-xs py-2"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{prevTopic.short_title}</span>
                </Link>
              )}
              {nextTopic && (
                <Link
                  to={`/learn/${nextTopic.id}`}
                  className="quantum-btn-secondary text-xs py-2"
                >
                  <span>Next: {nextTopic.short_title}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            <div className="flex gap-2">
              <Link to="/tutor" className="quantum-btn-secondary text-xs py-2">
                <Bot className="h-3.5 w-3.5" />
                <span>Ask AI Tutor</span>
              </Link>
              <button onClick={handleStartLab} className="quantum-btn-primary text-xs py-2">
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Start Practical Lab</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
