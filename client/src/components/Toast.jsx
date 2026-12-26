import { CheckCircle2, AlertCircle, X, Info } from 'lucide-react';

const ICONS = {
  success: {
    Icon: CheckCircle2,
    wrap: 'border-emerald-200 bg-white text-emerald-700 dark:border-emerald-500/30 dark:bg-zinc-900 dark:text-emerald-300',
    icon: 'text-emerald-500',
  },
  error: {
    Icon: AlertCircle,
    wrap: 'border-rose-200 bg-white text-rose-700 dark:border-rose-500/30 dark:bg-zinc-900 dark:text-rose-300',
    icon: 'text-rose-500',
  },
  info: {
    Icon: Info,
    wrap: 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200',
    icon: 'text-indigo-500',
  },
};

export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => {
        const { Icon, wrap, icon } = ICONS[toast.type] || ICONS.info;
        return (
          <div
            key={toast.id}
            className={`animate-fade-in-up pointer-events-auto flex items-start gap-3 rounded-xl border px-3.5 py-3 shadow-lg shadow-zinc-900/10 dark:shadow-black/40 ${wrap}`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${icon}`} />
            <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-md p-0.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

