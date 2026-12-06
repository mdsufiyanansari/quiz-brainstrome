import { ArrowRight, Clock3, Layers, Shuffle } from "lucide-react";

export default function QuizCard({
  availableCount,
  plannedCount,
  timerSeconds,
  practiceMode,
  order,
  onStart,
}) {
  return (
    <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-subtle pt-6 sm:flex-row sm:items-center">
      <div>
        <p className="text-sm text-secondary">
          <span className="font-bold text-primary">{availableCount}</span> matching questions
          {availableCount > 0 && (
            <>
              {" · "}
              <span className="font-semibold text-violet-400">{plannedCount}</span> in this round
            </>
          )}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="flex items-center gap-1">
            <Clock3 size={13} />
            {practiceMode ? "Practice Mode (No timer)" : `${timerSeconds}s per question`}
          </span>
          <span className="flex items-center gap-1">
            {order === "random" ? <Shuffle size={13} /> : <Layers size={13} />}
            {order === "random" ? "Random order" : "Sequential order"}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onStart}
        disabled={availableCount === 0}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
      >
        Start Quiz <ArrowRight size={17} />
      </button>
    </div>
  );
}
