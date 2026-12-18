import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Bot,
  FlaskConical,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  TrendingUp,
  X,
} from "lucide-react";
import { useQelvora } from "../context/QelvoraContext";

export const Navbar: React.FC = () => {
  const { user, progress, logout, supabaseConnected, health } = useQelvora();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentTopicId = progress?.current_topic || "superposition";

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navItems = [
    { to: "/", match: "/", label: "Home", icon: Home },
    { to: `/learn/${currentTopicId}`, match: "/learn", label: "Learn", icon: BookOpen },
    { to: `/lab/${currentTopicId}`, match: "/lab", label: "Quantum Lab", icon: FlaskConical },
    { to: "/tutor", match: "/tutor", label: "AI Tutor", icon: Bot },
    { to: "/about", match: "/about", label: "About", icon: Info },
    ...(user
      ? [
          { to: "/dashboard", match: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { to: "/progress", match: "/progress", label: "Progress", icon: TrendingUp },
        ]
      : []),
  ];

  const isActive = (match: string) =>
    match === "/" ? location.pathname === "/" : location.pathname.startsWith(match);

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-500/20 bg-[#040817]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-cyan-400/40 shadow-[0_0_16px_rgba(34,211,238,0.25)]">
            <img
              src="/qelvora-logo.jpg"
              alt="QELVORA Logo"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div>
            <span className="block text-base sm:text-lg font-bold tracking-wider quantum-gradient-text">
              QELVORA
            </span>
            <span className="hidden xl:block text-[10px] text-cyan-300/75">
              Explore Quantum. Build Intelligence.
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.match);
            return (
              <Link
                key={item.match}
                to={item.to}
                className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? "bg-cyan-500/15 text-cyan-200 border border-cyan-400/40"
                    : "text-slate-300 hover:bg-white/5 hover:text-cyan-200 border border-transparent"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Status & Auth */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <span
            title={
              supabaseConnected
                ? "Connected to Supabase Auth & Database"
                : "Running in clearly labeled Demo Mode (local SQLite progress)"
            }
            className={`hidden xl:inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium border whitespace-nowrap ${
              supabaseConnected
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-amber-400/40 bg-amber-500/10 text-amber-200"
            }`}
          >
            {supabaseConnected ? "Supabase Live" : "Demo Mode"}
          </span>

          {health && (
            <span
              className={`hidden 2xl:inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium border whitespace-nowrap ${
                health.ai_connected
                  ? "border-violet-400/40 bg-violet-500/15 text-violet-200"
                  : "border-slate-600 bg-slate-800/70 text-slate-300"
              }`}
            >
              {health.ai_connected ? `AI: ${health.ai_provider}` : "Tutor: Fallback"}
            </span>
          )}

          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-700/80">
              <div className="text-right max-w-[130px]">
                <p className="text-xs font-semibold text-white leading-tight truncate">{user.full_name}</p>
                <p className="text-[10px] text-slate-400 leading-tight truncate">{user.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20 transition shrink-0"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth?mode=login"
                className="rounded-xl border border-cyan-500/30 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/10 transition"
              >
                Login
              </Link>
              <Link to="/auth?mode=register" className="quantum-btn-primary text-xs py-2 px-4">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="lg:hidden rounded-xl border border-cyan-500/30 p-2 text-cyan-200"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-cyan-500/20 bg-[#070e27] px-4 py-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.match}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-cyan-500/10"
              >
                <Icon className="h-4 w-4 text-cyan-400" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          {!user ? (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/auth?mode=login"
                onClick={() => setMobileOpen(false)}
                className="quantum-btn-secondary text-xs py-2.5"
              >
                Login
              </Link>
              <Link
                to="/auth?mode=register"
                onClick={() => setMobileOpen(false)}
                className="quantum-btn-primary text-xs py-2.5"
              >
                Get Started
              </Link>
            </div>
          ) : (
            <button
              onClick={() => {
                setMobileOpen(false);
                handleLogout();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout ({user.email})</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
