import { useToastStore } from "@/stores/toastStore";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none"
    >
      {toasts.map((toast) => {
        const icons = {
          success: <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />,
          error: <AlertCircle className="h-5 w-5 text-rose-700 shrink-0" />,
          warning: <AlertCircle className="h-5 w-5 text-amber-700 shrink-0" />,
          info: <Info className="h-5 w-5 text-terracotta shrink-0" />,
        };

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto bg-white border border-border p-4 shadow-dropdown rounded-sm flex items-start justify-between gap-3 animate-in slide-in-from-bottom-5 duration-200"
          >
            <div className="flex items-start gap-3">
              {icons[toast.type]}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                  {toast.title}
                </h4>
                {toast.description && (
                  <p className="text-xs text-stone-muted mt-1 leading-relaxed">
                    {toast.description}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-stone-muted hover:text-charcoal p-1"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
