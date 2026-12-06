export default function ResultCard({ icon: Icon, label, value, accent = "default" }) {
  const accentClasses = {
    emerald: "text-emerald-400",
    rose: "text-rose-400",
    amber: "text-amber-400",
    violet: "text-violet-400",
    default: "text-secondary",
  }[accent] || "text-secondary";

  return (
    <div className="surface-card rounded-2xl border p-4 text-left">
      <div className={`mb-2.5 flex items-center gap-2 ${accentClasses}`}>
        <Icon size={16} />
        <span className="text-xs font-semibold">{label}</span>
      </div>
      <p className="text-2xl font-bold text-primary">{value}</p>
    </div>
  );
}
