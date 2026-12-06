import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmClasses =
    tone === "danger"
      ? "bg-rose-500 text-white hover:bg-rose-400"
      : "bg-violet-500 text-white hover:bg-violet-400";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="surface-modal animate-fade-up w-full max-w-md rounded-3xl border p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
                tone === "danger"
                  ? "bg-rose-500/15 text-rose-400"
                  : "bg-violet-500/15 text-violet-400"
              }`}
            >
              <AlertTriangle size={20} />
            </span>
            <h2 id="confirm-modal-title" className="text-lg font-bold text-primary">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-muted transition hover:text-primary"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mt-3 text-sm leading-6 text-secondary">{description}</p>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="surface-inset rounded-xl border px-4 py-2.5 text-sm font-semibold text-secondary transition hover:text-primary"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${confirmClasses}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
