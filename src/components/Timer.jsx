import { Clock3, Infinity as InfinityIcon } from "lucide-react";
import { formatTime } from "../utils/quizUtils";

export default function Timer({ secondsLeft, totalElapsed, practiceMode, paused }) {
  if (practiceMode) {
    return (
      <div className="flex items-center gap-3 text-xs sm:text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-400">
          <InfinityIcon size={14} /> Practice Mode
        </span>
        <span className="flex items-center gap-1.5 font-medium text-secondary">
          <Clock3 size={15} /> {formatTime(totalElapsed)}
        </span>
      </div>
    );
  }

  const urgent = !paused && secondsLeft <= 5;
  const warning = !paused && !urgent && secondsLeft <= 10;

  return (
    <div className="flex items-center gap-3 text-xs sm:text-sm">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-bold transition ${
          paused
            ? "surface-card border text-muted"
            : urgent
            ? "animate-pulse border-rose-500/50 bg-rose-500/15 text-rose-400"
            : warning
            ? "border-amber-500/50 bg-amber-500/15 text-amber-400"
            : "border-violet-500/35 bg-violet-500/10 text-violet-400"
        }`}
      >
        <Clock3 size={14} />
        {paused ? "Answered" : `${secondsLeft}s left`}
      </span>
      <span className="hidden text-xs font-medium text-muted sm:inline">
        Total {formatTime(totalElapsed)}
      </span>
    </div>
  );
}
