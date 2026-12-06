export default function CategoryCard({ item, questionCount, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group rounded-2xl border p-4 text-left transition duration-200 ${
        active
          ? "border-violet-400 bg-violet-500/15 shadow-sm shadow-violet-500/15"
          : "surface-inset hover:border-violet-400/40"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-2xl">{item.icon}</span>
        {typeof questionCount === "number" && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              active
                ? "bg-violet-500/25 text-violet-300"
                : "surface-card border text-muted"
            }`}
          >
            {questionCount} Qs
          </span>
        )}
      </div>
      <span
        className={`mt-3 block text-sm font-bold ${
          active ? "text-violet-300" : "text-primary"
        }`}
      >
        {item.name}
      </span>
      <span className="mt-1 block line-clamp-2 text-xs text-muted">
        {item.description}
      </span>
    </button>
  );
}
