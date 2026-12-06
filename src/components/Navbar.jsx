import { useState } from "react";
import {
  BarChart3,
  BookOpen,
  Brain,
  Home as HomeIcon,
  Menu,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useQuiz } from "../hooks/useQuiz";
import { useTheme } from "../hooks/useTheme";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: HomeIcon },
  { to: "/explore", label: "Explore & Bookmarks", icon: BookOpen },
  { to: "/history", label: "History & Leaderboard", icon: BarChart3 },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { soundMuted, toggleSound, bookmarks } = useQuiz();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-subtle backdrop-blur-md surface-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-3"
        >
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25">
            <Brain size={21} />
          </span>
          <span>
            <span className="block text-lg font-black tracking-tight text-primary">
              brainstorm<span className="text-violet-400">.</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[.22em] text-muted">
              Think. Play. Learn.
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-violet-500/15 text-violet-400"
                      : "text-secondary hover:bg-violet-500/10 hover:text-primary"
                  }`
                }
              >
                <Icon size={16} />
                <span>{item.label}</span>
                {item.to === "/explore" && bookmarks.length > 0 && (
                  <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-bold text-violet-400">
                    {bookmarks.length}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            title={soundMuted ? "Unmute sound effects" : "Mute sound effects"}
            aria-label={soundMuted ? "Unmute sound effects" : "Mute sound effects"}
            className="surface-inset grid h-9 w-9 place-items-center rounded-xl border text-secondary transition hover:border-violet-400/50 hover:text-primary"
          >
            {soundMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            className="surface-inset grid h-9 w-9 place-items-center rounded-xl border text-secondary transition hover:border-violet-400/50 hover:text-primary"
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="surface-inset grid h-9 w-9 place-items-center rounded-xl border text-secondary transition hover:text-primary md:hidden"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-subtle px-5 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? "bg-violet-500/15 text-violet-400"
                        : "text-secondary hover:text-primary"
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={17} />
                    {item.label}
                  </span>
                  {item.to === "/explore" && bookmarks.length > 0 && (
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-xs font-bold text-violet-400">
                      {bookmarks.length}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
