export const SEVERITY_OPTIONS = [
  { value: 'critical', label: 'Critical', dot: 'bg-rose-500', bar: 'bg-rose-500' },
  { value: 'high', label: 'High', dot: 'bg-orange-500', bar: 'bg-orange-500' },
  { value: 'medium', label: 'Medium', dot: 'bg-amber-500', bar: 'bg-amber-500' },
  { value: 'low', label: 'Low', dot: 'bg-sky-500', bar: 'bg-sky-500' },
];

export const STATUS_OPTIONS = [
  { value: 'open', label: 'Open', bar: 'bg-sky-500' },
  { value: 'investigating', label: 'Investigating', bar: 'bg-amber-500' },
  { value: 'resolved', label: 'Resolved', bar: 'bg-emerald-500' },
  { value: 'closed', label: 'Closed', bar: 'bg-zinc-400 dark:bg-zinc-500' },
];

export const ENVIRONMENT_OPTIONS = [
  { value: 'production', label: 'Production' },
  { value: 'staging', label: 'Staging' },
  { value: 'development', label: 'Development' },
];

export function formatRelativeTime(dateInput) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);

  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateInput) {
  if (!dateInput) return '—';
  return new Date(dateInput).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name = '') {
  const cleaned = name.trim();
  if (!cleaned || cleaned.toLowerCase() === 'unassigned') return '?';
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_TONES = [
  'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
  'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
  'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
];

export function getAvatarTone(name = '') {
  if (!name || name.toLowerCase() === 'unassigned') {
    return 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400';
  }
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_TONES.length;
  }
  return AVATAR_TONES[Math.abs(hash)];
}

