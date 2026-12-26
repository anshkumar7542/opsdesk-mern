import { ArrowLeft, ArrowRight, MessageSquare } from 'lucide-react';
import { formatRelativeTime, STATUS_OPTIONS } from '../utils/formatters.js';
import { AssigneeAvatar, EnvironmentBadge, SeverityBadge } from './Badge.jsx';

export function IncidentBoard({ incidents, onSelect, onMoveStatus, updatingId }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
      {STATUS_OPTIONS.map((column, colIndex) => {
        const items = incidents.filter((item) => item.status === column.value);
        const prevStatus = colIndex > 0 ? STATUS_OPTIONS[colIndex - 1] : null;
        const nextStatus =
          colIndex < STATUS_OPTIONS.length - 1 ? STATUS_OPTIONS[colIndex + 1] : null;

        return (
          <section
            key={column.value}
            className="flex min-h-[280px] flex-col rounded-2xl border border-zinc-200 bg-zinc-100/60 p-3 dark:border-zinc-800 dark:bg-zinc-900/60"
          >
            {/* Column Header */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${column.bar}`} />
                <h3 className="text-xs font-semibold tracking-wide text-zinc-800 uppercase dark:text-zinc-200">
                  {column.label}
                </h3>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold tabular-nums text-zinc-600 shadow-xs dark:bg-zinc-800 dark:text-zinc-300">
                {items.length}
              </span>
            </div>

            {/* Column Cards */}
            <div className="flex flex-1 flex-col gap-2.5">
              {items.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-zinc-300/80 px-3 py-8 text-center text-xs text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
                  No {column.label.toLowerCase()} incidents
                </div>
              ) : (
                items.map((item) => (
                  <article
                    key={item._id}
                    onClick={() => onSelect(item._id)}
                    className="group cursor-pointer rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-indigo-500/50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {item.key}
                      </span>
                      <SeverityBadge
                        severity={item.severity}
                        pulse={column.value === 'open' || column.value === 'investigating'}
                      />
                    </div>

                    <h4 className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-zinc-900 group-hover:text-indigo-700 dark:text-zinc-100 dark:group-hover:text-indigo-300">
                      {item.title}
                    </h4>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {item.service}
                      </span>
                      <EnvironmentBadge environment={item.environment} />
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
                      <div className="flex items-center gap-2">
                        <AssigneeAvatar name={item.assignee} />
                        <span className="text-[11px] tabular-nums text-zinc-400">
                          {formatRelativeTime(item.updatedAt)}
                        </span>
                        {item.notes?.length > 1 && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] text-zinc-400">
                            <MessageSquare className="h-3 w-3" />
                            {item.notes.length}
                          </span>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {prevStatus && (
                          <button
                            type="button"
                            disabled={updatingId === item._id}
                            onClick={() => onMoveStatus(item._id, prevStatus.value)}
                            title={`Move to ${prevStatus.label}`}
                            aria-label={`Move ${item.key} to ${prevStatus.label}`}
                            className="rounded-md border border-zinc-200 p-1 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                          >
                            <ArrowLeft className="h-3 w-3" />
                          </button>
                        )}
                        {nextStatus && (
                          <button
                            type="button"
                            disabled={updatingId === item._id}
                            onClick={() => onMoveStatus(item._id, nextStatus.value)}
                            title={`Move to ${nextStatus.label}`}
                            aria-label={`Move ${item.key} to ${nextStatus.label}`}
                            className="rounded-md border border-zinc-200 p-1 text-zinc-500 transition-colors hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-indigo-500/20 dark:hover:text-indigo-300"
                          >
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

