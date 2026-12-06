import { useState } from "react";
import { Award, Clock3, RotateCcw, Trash2, Trophy } from "lucide-react";
import categories from "../data/categories.json";
import { useQuiz } from "../hooks/useQuiz";
import { formatTime } from "../utils/quizUtils";
import ConfirmModal from "../components/ConfirmModal";

export default function History() {
  const {
    history,
    leaderboard,
    clearHistory,
    resetProgress,
  } = useQuiz();

  const [selectedBoardCategory, setSelectedBoardCategory] = useState("all");
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const boardEntries = leaderboard[selectedBoardCategory] || [];

  return (
    <main className="mx-auto max-w-6xl px-5 pb-14 pt-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.22em] text-violet-400">
            <Trophy size={14} /> Records & Activity
          </p>
          <h1 className="mt-2 text-3xl font-black text-primary sm:text-4xl">
            Quiz History & Leaderboard
          </h1>
          <p className="mt-1.5 text-sm text-secondary">
            Review past attempts, inspect category-wise top runs, or manage your saved data.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={() => setConfirmClearOpen(true)}
            className="surface-card flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold text-secondary transition hover:border-amber-400/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            <Trash2 size={15} /> Clear History
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="surface-card flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold text-rose-400 transition hover:border-rose-400/60 sm:text-sm"
          >
            <RotateCcw size={15} /> Reset Progress
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Local Category Leaderboard */}
        <section className="surface-card rounded-[1.75rem] border p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
              <Award size={19} className="text-amber-400" />
              Category Leaderboard
            </h2>

            <select
              value={selectedBoardCategory}
              onChange={(e) => setSelectedBoardCategory(e.target.value)}
              aria-label="Select leaderboard category"
              className="surface-inset rounded-xl border px-3 py-2 text-xs font-semibold text-primary focus:border-violet-400 focus:outline-none sm:text-sm"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {boardEntries.length === 0 ? (
            <div className="surface-inset mt-5 rounded-2xl border p-8 text-center">
              <Trophy size={28} className="mx-auto text-muted" />
              <p className="mt-3 text-sm font-semibold text-primary">No records yet</p>
              <p className="mt-1 text-xs text-muted">
                Complete a quiz in this category to claim the top spot on your local leaderboard.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-2.5">
              {boardEntries.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="surface-inset flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-black ${
                        idx === 0
                          ? "bg-amber-400/20 text-amber-400"
                          : idx === 1
                          ? "bg-zinc-400/20 text-zinc-300"
                          : "surface-card border text-muted"
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-primary">
                        {entry.score}/{entry.total} ({entry.percentage}%)
                      </p>
                      <p className="text-xs text-muted">
                        {entry.difficulty} · {formatTime(entry.timeTaken)} ·{" "}
                        {new Date(entry.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-violet-400">
                    {entry.mode}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Full Quiz History */}
        <section className="surface-card rounded-[1.75rem] border p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
            <Clock3 size={19} className="text-violet-400" />
            All Attempted Quizzes ({history.length})
          </h2>

          {history.length === 0 ? (
            <div className="surface-inset mt-5 rounded-2xl border p-8 text-center">
              <Clock3 size={28} className="mx-auto text-muted" />
              <p className="mt-3 text-sm font-semibold text-primary">History is empty</p>
              <p className="mt-1 text-xs text-muted">
                Your completed quizzes will appear here with scores, accuracy, and timing.
              </p>
            </div>
          ) : (
            <div className="mt-5 max-h-[28rem] space-y-2.5 overflow-y-auto pr-1">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="surface-inset flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-primary">
                      {item.category === "all" ? "All Topics" : item.category}
                      <span className="ml-2 rounded-md bg-violet-500/15 px-1.5 py-0.5 text-[11px] font-medium text-violet-400">
                        {item.difficulty}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {new Date(item.completedAt).toLocaleString()} ·{" "}
                      {formatTime(item.timeTaken)} · Skipped: {item.skippedQuestions}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-primary">
                      {item.correctAnswers}/{item.totalQuestions}
                    </p>
                    <p
                      className={`text-xs font-semibold ${
                        item.percentage >= 75
                          ? "text-emerald-400"
                          : item.percentage >= 50
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    >
                      {item.percentage}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear quiz history?"
        description="This removes your quiz attempt history and category leaderboard entries, while keeping your personal best score and bookmarks."
        confirmLabel="Clear History"
        tone="danger"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          setConfirmClearOpen(false);
          clearHistory();
        }}
      />

      <ConfirmModal
        open={confirmResetOpen}
        title="Reset all progress?"
        description="This permanently clears your quiz history, personal best score, category leaderboard, daily challenge status, and saved bookmarks."
        confirmLabel="Reset Everything"
        tone="danger"
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          setConfirmResetOpen(false);
          resetProgress();
        }}
      />
    </main>
  );
}
