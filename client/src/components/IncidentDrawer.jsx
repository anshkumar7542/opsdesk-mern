import { useState } from 'react';
import {
  Clock,
  Loader2,
  MessageSquare,
  Pencil,
  Send,
  Server,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatDateTime,
  formatRelativeTime,
  STATUS_OPTIONS,
} from '../utils/formatters.js';
import {
  AssigneeAvatar,
  EnvironmentBadge,
  SeverityBadge,
  StatusBadge,
} from './Badge.jsx';

export function IncidentDrawer({
  incident,
  loading,
  updating,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  onAddNote,
}) {
  const [author, setAuthor] = useState('');
  const [message, setMessage] = useState('');
  const [noteError, setNoteError] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);

  if (!incident && !loading) return null;

  const handleNoteSubmit = async (e) => {
    e.preventDefault();
    const resolvedAuthor =
      author.trim() ||
      (incident?.assignee && incident.assignee !== 'Unassigned'
        ? incident.assignee
        : 'Engineer');

    if (message.trim().length < 2) {
      setNoteError('Please enter at least 2 characters for your note.');
      return;
    }

    setNoteError('');
    setSubmittingNote(true);
    try {
      await onAddNote(incident._id, {
        author: resolvedAuthor,
        message: message.trim(),
      });
      setMessage('');
    } catch (err) {
      setNoteError(err?.message || 'Could not add note.');
    } finally {
      setSubmittingNote(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-zinc-950/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Incident details"
    >
      <div
        className="animate-slide-in-right flex h-full w-full max-w-xl flex-col border-l border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            {incident && (
              <>
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {incident.key}
                </span>
                <SeverityBadge
                  severity={incident.severity}
                  pulse={incident.status === 'open' || incident.status === 'investigating'}
                />
              </>
            )}
          </div>

          <div className="flex items-center gap-1">
            {incident && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(incident)}
                  title="Edit incident"
                  className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(incident)}
                  title="Delete incident"
                  className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Content */}
        {loading || !incident ? (
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          </div>
        ) : (
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
            <div>
              <h2 className="text-lg font-semibold leading-snug tracking-tight text-zinc-900 dark:text-zinc-100">
                {incident.title}
              </h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {incident.description}
              </p>
            </div>

            {/* Quick Status Switcher */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Workflow Status
                </span>
                <StatusBadge status={incident.status} />
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {STATUS_OPTIONS.map((opt) => {
                  const active = incident.status === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={updating || active}
                      onClick={() => onStatusChange(incident._id, opt.value)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white text-zinc-600 ring-1 ring-inset ring-zinc-200 hover:bg-zinc-100 hover:text-zinc-900 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-4 rounded-xl border border-zinc-200 p-4 text-xs dark:border-zinc-800">
              <div>
                <p className="text-zinc-400">Service</p>
                <p className="mt-1 flex items-center gap-1.5 font-medium text-zinc-800 dark:text-zinc-200">
                  <Server className="h-3.5 w-3.5 text-zinc-400" />
                  {incident.service}
                </p>
              </div>
              <div>
                <p className="text-zinc-400">Environment</p>
                <div className="mt-1">
                  <EnvironmentBadge environment={incident.environment} />
                </div>
              </div>
              <div>
                <p className="text-zinc-400">Owner</p>
                <div className="mt-1 flex items-center gap-2 font-medium text-zinc-800 dark:text-zinc-200">
                  <AssigneeAvatar name={incident.assignee} />
                  <span>{incident.assignee}</span>
                </div>
              </div>
              <div>
                <p className="text-zinc-400">Created</p>
                <p className="mt-1 flex items-center gap-1.5 font-medium text-zinc-800 dark:text-zinc-200">
                  <Clock className="h-3.5 w-3.5 text-zinc-400" />
                  {formatDateTime(incident.createdAt)}
                </p>
              </div>
              {incident.resolvedAt && (
                <div className="col-span-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <p className="text-zinc-400">Resolved At</p>
                  <p className="mt-0.5 font-medium text-emerald-600 dark:text-emerald-400">
                    {formatDateTime(incident.resolvedAt)}
                  </p>
                </div>
              )}
              {incident.tags?.length > 0 && (
                <div className="col-span-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <p className="mb-1.5 flex items-center gap-1 text-zinc-400">
                    <Tag className="h-3 w-3" /> Tags
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {incident.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Activity & Resolution Timeline */}
            <div>
              <div className="mb-3 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-zinc-400" />
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Activity &amp; Notes
                </h3>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium tabular-nums text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  {incident.notes?.length || 0}
                </span>
              </div>

              <div className="relative space-y-3 border-l border-zinc-200 pl-4 dark:border-zinc-800">
                {[...(incident.notes || [])].reverse().map((note) => (
                  <div key={note._id} className="relative">
                    <span
                      className={`absolute top-1.5 -left-[21px] h-2.5 w-2.5 rounded-full ring-4 ring-white dark:ring-zinc-900 ${
                        note.type === 'status_change'
                          ? 'bg-indigo-500'
                          : note.type === 'system'
                            ? 'bg-zinc-400'
                            : 'bg-emerald-500'
                      }`}
                    />
                    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                          {note.author}
                        </span>
                        <span className="tabular-nums text-zinc-400">
                          {formatRelativeTime(note.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                        {note.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Note Form */}
              <form onSubmit={handleNoteSubmit} className="mt-4 space-y-2.5">
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder={`Your name (default: ${
                    incident.assignee !== 'Unassigned' ? incident.assignee : 'Engineer'
                  })`}
                  className="h-9 w-full rounded-xl border border-zinc-200 bg-white px-3 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (noteError) setNoteError('');
                    }}
                    placeholder="Add investigation update or resolution summary…"
                    className="flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  <button
                    type="submit"
                    disabled={submittingNote}
                    aria-label="Post note"
                    className="inline-flex h-auto items-center justify-center self-end rounded-xl bg-indigo-600 px-3.5 py-2.5 text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {submittingNote ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {noteError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{noteError}</p>
                )}
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

