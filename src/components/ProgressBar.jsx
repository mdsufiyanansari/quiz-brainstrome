export default function ProgressBar({ current, answeredCount, total }) {
  const percent = total ? Math.round((answeredCount / total) * 100) : 0;

  return (
    <div className="mb-6">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-muted">
        <span>
          QUESTION {current} OF {total}
        </span>
        <span>
          {answeredCount}/{total} ANSWERED ({percent}%)
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full surface-inset border">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
