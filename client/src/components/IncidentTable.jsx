import { ChevronLeft, ChevronRight, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { formatRelativeTime, STATUS_OPTIONS } from '../utils/formatters.js';
import { AssigneeAvatar, EnvironmentBadge, SeverityBadge } from './Badge.jsx';

export function IncidentTable({
  incidents,
  pagination,
  onPageChange,
  onSelect,
  onQuickStatusChange,
  onEdit,
  onDelete,
  updatingId,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-zinc-200 text-left dark:divide-zinc-800">
          <thead>
            <tr className="bg-zinc-50/80 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:bg-zinc-950/60 dark:text-zinc-400">
              <th className="py-3 pl-5 pr-3">Incident</th>
              <th className="px-3 py-3">Service</th>
              <th className="px-3 py-3">Severity</th>
              <th className="px-3 py-3">Status</th>
              <th className="hidden px-3 py-3 md:table-cell">Owner</th>
              <th className="hidden px-3 py-3 sm:table-cell">Updated</th>
              <th className="py-3 pl-3 pr-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {incidents.map((item) => (
              <tr
                key={item._id}
                onClick={() => onSelect(item._id)}
                className="group cursor-pointer transition-colors hover:bg-indigo-50/40 dark:hover:bg-zinc-800/50"
              >
                <td className="max-w-md py-3.5 pl-5 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {item.key}
                    </span>
                    <EnvironmentBadge environment={item.environment} />
                    {item.notes?.length > 1 && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] text-zinc-400">
                        <MessageSquare className="h-3 w-3" />
                        {item.notes.length}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-sm font-medium text-zinc-900 group-hover:text-indigo-700 dark:text-zinc-100 dark:group-hover:text-indigo-300">
                    {item.title}
                  </p>
                </td>

                <td className="whitespace-nowrap px-3 py-3.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {item.service}
                </td>

                <td className="whitespace-nowrap px-3 py-3.5">
                  <SeverityBadge
                    severity={item.severity}
                    pulse={item.status === 'open' || item.status === 'investigating'}
                  />
                </td>

                <td
                  className="whitespace-nowrap px-3 py-3.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <select
                    value={item.status}
                    disabled={updatingId === item._id}
                    onChange={(e) => onQuickStatusChange(item._id, e.target.value)}
                    aria-label={`Change status for ${item.key}`}
                    className="h-7 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-medium text-zinc-700 outline-none transition-colors hover:border-zinc-300 focus:border-indigo-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="hidden whitespace-nowrap px-3 py-3.5 md:table-cell">
                  <div className="flex items-center gap-2">
                    <AssigneeAvatar name={item.assignee} />
                    <span className="max-w-[110px] truncate text-xs text-zinc-600 dark:text-zinc-400">
                      {item.assignee}
                    </span>
                  </div>
                </td>

                <td className="hidden whitespace-nowrap px-3 py-3.5 text-xs tabular-nums text-zinc-500 sm:table-cell dark:text-zinc-400">
                  {formatRelativeTime(item.updatedAt)}
                </td>

                <td
                  className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="inline-flex items-center gap-1 opacity-75 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => onEdit(item)}
                      title="Edit incident"
                      aria-label={`Edit ${item.key}`}
                      className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item)}
                      title="Delete incident"
                      aria-label={`Delete ${item.key}`}
                      className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && pagination.total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/50 px-5 py-3 text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-400">
          <p className="tabular-nums">
            Showing{' '}
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {(pagination.page - 1) * pagination.limit + 1}
            </span>
            –
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {pagination.total}
            </span>{' '}
            incident{pagination.total === 1 ? '' : 's'}
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!pagination.hasPrev}
              onClick={() => onPageChange(pagination.page - 1)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <span className="px-2 tabular-nums">
              Page {pagination.page} / {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={!pagination.hasNext}
              onClick={() => onPageChange(pagination.page + 1)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

