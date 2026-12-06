import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useToast } from "../hooks/useToast";

const STYLES = {
  success: {
    icon: CheckCircle2,
    classes: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  warning: {
    icon: AlertTriangle,
    classes: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
  error: {
    icon: XCircle,
    classes: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  },
  info: {
    icon: Info,
    classes: "border-violet-500/40 bg-violet-500/15 text-violet-300",
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const config = STYLES[toast.type] || STYLES.info;
        const Icon = config.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-up flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md surface-modal ${config.classes}`}
          >
            <Icon size={18} className="shrink-0" />
            <span className="flex-1 text-primary">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-muted transition hover:text-primary"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
