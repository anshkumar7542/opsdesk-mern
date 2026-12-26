import {
  Activity,
  AlertOctagon,
  ArrowUpRight,
  CheckCircle2,
  Flame,
  Layers,
} from 'lucide-react';
import {
  formatRelativeTime,
  SEVERITY_OPTIONS,
  STATUS_OPTIONS,
} from '../utils/formatters.js';
import { AssigneeAvatar, EnvironmentBadge, SeverityBadge, StatusBadge } from './Badge.jsx';

function KpiCard({ title, value, subtitle, icon: Icon, tone }) {
  const toneClasses = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400',
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  };

  return (
    <div className="group rounded-2xl border border-zinc-200 bg-white p-5 transition-all hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-100">
            {value}
          </p>
        </div>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${toneClasses[tone]}`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>
      <p className="mt-2.5 text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
    </div>
  );
}

export function StatsOverview({
  stats,
  onSelectIncident,
  onQuickFilter,
  showDetails = false,
}) {
  if (!stats) return null;

  const total = stats.total || 0;

  return (
    <div className="space-y-5">
      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Incidents"
          value={stats.total}
          subtitle={`${stats.services.length} affected service${stats.services.length === 1 ? '' : 's'}`}
          icon={Layers}
          tone="indigo"
        />
        <KpiCard
          title="Active Queue"
          value={stats.active}
          subtitle={`${stats.byStatus.open} open · ${stats.byStatus.investigating} investigating`}
          icon={Activity}
          tone="sky"
        />
        <KpiCard
          title="Critical Active"
          value={stats.criticalActive}
          subtitle={
            stats.criticalActive > 0
              ? 'Requires immediate attention'
              : 'No critical outages active'
          }
          icon={AlertOctagon}
          tone="rose"
        />
        <KpiCard
          title="Resolved Rate"
          value={`${stats.resolutionRate}%`}
          subtitle={`${stats.resolved} of ${stats.total} resolved or closed`}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {showDetails && (
        <div className="grid gap-5 lg:grid-cols-5">
          {/* Breakdown Panel */}
          <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Status Distribution
                </h3>
                <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                  {total} total
                </span>
              </div>
              <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                {STATUS_OPTIONS.map((status) => {
                  const count = stats.byStatus[status.value] || 0;
                  const pct = total > 0 ? (count / total) * 100 : 0;
                  if (pct === 0) return null;
                  return (
                    <div
                      key={status.value}
                      style={{ width: `${pct}%` }}
                      title={`${status.label}: ${count}`}
                      className={`${status.bar} transition-all duration-500`}
                    />
                  );
                })}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status.value}
                    type="button"
                    onClick={() => onQuickFilter({ status: status.value })}
                    className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
                  >
                    <span className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                      <span className={`h-2 w-2 rounded-full ${status.bar}`} />
                      {status.label}
                    </span>
                    <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                      {stats.byStatus[status.value] || 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Severity Breakdown
              </h3>
              <div className="mt-3 space-y-2.5">
                {SEVERITY_OPTIONS.map((sev) => {
                  const count = stats.bySeverity[sev.value] || 0;
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <button
                      key={sev.value}
                      type="button"
                      onClick={() => onQuickFilter({ severity: sev.value })}
                      className="block w-full rounded-lg p-1 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-medium text-zinc-700 dark:text-zinc-300">
                          <span className={`h-2 w-2 rounded-full ${sev.dot}`} />
                          {sev.label}
                        </span>
                        <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${sev.bar}`}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Priority Queue Panel */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 lg:col-span-3 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-rose-500" />
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Active High &amp; Critical Priority
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onQuickFilter({ severity: 'critical', status: '' })}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
              >
                View queue
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {stats.recentCritical.length === 0 ? (
              <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 py-10 text-center dark:border-zinc-800">
                <CheckCircle2 className="h-7 w-7 text-emerald-500" />
                <p className="mt-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  All clear
                </p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  No open critical or high severity incidents right now.
                </p>
              </div>
            ) : (
              <div className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800">
                {stats.recentCritical.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => onSelectIncident(item._id)}
                    className="flex w-full items-start justify-between gap-4 py-3.5 text-left transition-colors hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 -mx-2 px-2 rounded-xl"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          {item.key}
                        </span>
                        <SeverityBadge severity={item.severity} pulse />
                        <EnvironmentBadge environment={item.environment} />
                      </div>
                      <p className="mt-1 truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {item.title}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                        <span>{item.service}</span>
                        <span>·</span>
                        <span>{formatRelativeTime(item.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <StatusBadge status={item.status} />
                      <div className="flex items-center gap-1.5">
                        <AssigneeAvatar name={item.assignee} />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

