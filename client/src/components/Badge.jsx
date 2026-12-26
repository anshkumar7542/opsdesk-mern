import { getAvatarTone, getInitials } from '../utils/formatters.js';

const SEVERITY_STYLES = {
  critical: {
    pill: 'bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/25',
    dot: 'bg-rose-500',
    label: 'Critical',
  },
  high: {
    pill: 'bg-orange-50 text-orange-700 ring-orange-200/80 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/25',
    dot: 'bg-orange-500',
    label: 'High',
  },
  medium: {
    pill: 'bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/25',
    dot: 'bg-amber-500',
    label: 'Medium',
  },
  low: {
    pill: 'bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/25',
    dot: 'bg-sky-500',
    label: 'Low',
  },
};

const STATUS_STYLES = {
  open: {
    pill: 'bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/25',
    dot: 'bg-sky-500',
    label: 'Open',
  },
  investigating: {
    pill: 'bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/25',
    dot: 'bg-amber-500',
    label: 'Investigating',
  },
  resolved: {
    pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/25',
    dot: 'bg-emerald-500',
    label: 'Resolved',
  },
  closed: {
    pill: 'bg-zinc-100 text-zinc-600 ring-zinc-200/80 dark:bg-zinc-800 dark:text-zinc-400 dark:ring-zinc-700',
    dot: 'bg-zinc-400',
    label: 'Closed',
  },
};

const ENV_STYLES = {
  production:
    'bg-violet-50 text-violet-700 ring-violet-200/70 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/25',
  staging:
    'bg-cyan-50 text-cyan-700 ring-cyan-200/70 dark:bg-cyan-500/10 dark:text-cyan-300 dark:ring-cyan-500/25',
  development:
    'bg-zinc-100 text-zinc-600 ring-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-400 dark:ring-zinc-700',
};

export function SeverityBadge({ severity = 'medium', pulse = false }) {
  const style = SEVERITY_STYLES[severity] || SEVERITY_STYLES.medium;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style.pill}`}
    >
      <span className="relative flex h-1.5 w-1.5">
        {pulse && severity === 'critical' && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${style.dot}`}
          />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${style.dot}`} />
      </span>
      {style.label}
    </span>
  );
}

export function StatusBadge({ status = 'open' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.open;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

export function EnvironmentBadge({ environment = 'production' }) {
  const cls = ENV_STYLES[environment] || ENV_STYLES.production;
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium capitalize ring-1 ring-inset ${cls}`}
    >
      {environment}
    </span>
  );
}

export function AssigneeAvatar({ name = 'Unassigned', size = 'sm' }) {
  const sizeCls = size === 'sm' ? 'h-6 w-6 text-[10px]' : 'h-7 w-7 text-xs';
  return (
    <span
      title={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${sizeCls} ${getAvatarTone(
        name
      )}`}
    >
      {getInitials(name)}
    </span>
  );
}

