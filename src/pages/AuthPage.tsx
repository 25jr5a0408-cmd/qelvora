import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Mail, Sparkles, User } from "lucide-react";
import { api, ApiError } from "../api";
import { useQelvora } from "../context/QelvoraContext";

export const AuthPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const [mode, setMode] = useState<"login" | "register">(initialMode);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { user, setSession, supabaseConnected } = useQelvora();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as any)?.from || "/dashboard";

  useEffect(() => {
    const paramMode = searchParams.get("mode");
    if (paramMode === "register" || paramMode === "login") {
      setMode(paramMode);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setSearchParams({ mode: next });
    setError(null);
    setInfoMsg(null);
  };

  const validate = (): string | null => {
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return "Please enter a valid email address.";
    }
    if (password.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    if (mode === "register" && fullName.trim().length < 2) {
      return "Please enter your name (at least 2 characters).";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        const res = await api.register(email.trim(), password, fullName.trim());
        if (res.confirmation_required || !res.access_token) {
          setInfoMsg(
            "Registration created! Please check your email to confirm your Supabase account, then log in."
          );
          switchMode("login");
        } else {
          setSession(
            res.access_token,
            res.user,
            res.progress,
            res.auth_mode,
            res.supabase_connected
          );
          navigate(redirectTo, { replace: true });
        }
      } else {
        const res = await api.login(email.trim(), password);
        setSession(
          res.access_token,
          res.user,
          res.progress,
          res.auth_mode,
          res.supabase_connected
        );
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to reach QELVORA backend server. Make sure FastAPI is running.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoStudent = () => {
    switchMode("login");
    setEmail("student@qelvora.ai");
    setPassword("quantum123");
  };

  return (
    <div className="mx-auto flex min-h-[82vh] max-w-5xl items-center justify-center px-4 py-10">
      <div className="grid w-full grid-cols-1 md:grid-cols-12 overflow-hidden rounded-3xl border border-cyan-500/25 bg-[#08102a] shadow-[0_0_50px_rgba(37,99,235,0.2)]">
        {/* Left Brand Panel */}
        <div className="md:col-span-5 flex flex-col justify-between bg-gradient-to-br from-[#091437] via-[#0e1b4d] to-[#1a1040] p-7 border-b md:border-b-0 md:border-r border-cyan-500/20">
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <img
                src="/qelvora-logo.jpg"
                alt="QELVORA"
                className="h-12 w-12 rounded-xl border border-cyan-400/40 object-cover"
              />
              <div>
                <h2 className="text-xl font-bold quantum-gradient-text">QELVORA</h2>
                <p className="text-xs text-cyan-200/80">Explore Quantum. Build Intelligence.</p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <h1 className="text-2xl font-bold text-white">
                {mode === "register" ? "Create Student Account" : "Student Login"}
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Save your completed quantum lessons, Qiskit Aer experiment attempts, and revision
                progress across sessions.
              </p>
            </div>
          </div>

          {/* Honest Auth Status Banner */}
          <div className="mt-6 rounded-2xl border p-4 text-xs space-y-2 bg-[#050a1e]/80 border-amber-400/35">
            {supabaseConnected ? (
              <div className="flex items-start gap-2 text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Supabase Authentication Connected</p>
                  <p className="text-slate-300 mt-0.5">
                    Your email session and learning progress are stored in Supabase.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 text-amber-200">
                <div className="flex items-start gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
                  <div>
                    <p className="font-semibold">Demo Mode Active (Local Auth &amp; SQLite)</p>
                    <p className="text-slate-300 mt-0.5 leading-relaxed">
                      Supabase credentials are not configured in <code>backend/.env</code>.
                      QELVORA is using local email/password authentication with persistent SQLite
                      progress—never pretending Supabase is connected.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={fillDemoStudent}
                  className="w-full rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition"
                >
                  Use Pre-Seeded Demo Student (student@qelvora.ai)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-7 sm:p-10 space-y-6">
          <div className="flex rounded-xl border border-cyan-500/25 bg-[#050a1e] p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Email Login
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                mode === "register"
                  ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Email Registration
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-sm text-rose-200">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-sm text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === "register" && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Ananya Rao"
                    className="w-full rounded-xl border border-cyan-500/25 bg-[#050a1e] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full rounded-xl border border-cyan-500/25 bg-[#050a1e] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Password (min 6 characters)
              </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-cyan-500/25 bg-[#050a1e] py-2.5 pl-10 pr-11 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-cyan-300 transition"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="quantum-btn-primary w-full py-3 text-sm"
            >
              {submitting
                ? mode === "register"
                  ? "Creating Account..."
                  : "Signing In..."
                : mode === "register"
                ? "Register & Enter Dashboard"
                : "Login to Dashboard"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
