import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import {
  ENVIRONMENT_OPTIONS,
  SEVERITY_OPTIONS,
  STATUS_OPTIONS,
} from '../utils/formatters.js';

const DEFAULT_FORM = {
  title: '',
  description: '',
  service: '',
  severity: 'medium',
  status: 'open',
  assignee: '',
  environment: 'production',
  tagsText: '',
};

const inputCls = (hasError) =>
  `w-full rounded-xl border px-3.5 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
      : 'border-zinc-200 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800'
  }`;

export function IncidentModal({ open, incident, submitting, onClose, onSubmit }) {
  const isEditing = Boolean(incident);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (incident) {
      setForm({
        title: incident.title || '',
        description: incident.description || '',
        service: incident.service || '',
        severity: incident.severity || 'medium',
        status: incident.status || 'open',
        assignee: incident.assignee === 'Unassigned' ? '' : incident.assignee || '',
        environment: incident.environment || 'production',
        tagsText: Array.isArray(incident.tags) ? incident.tags.join(', ') : '',
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setErrors({});
    setApiError('');
  }, [open, incident]);

  if (!open) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (apiError) setApiError('');
  };

  const validateClient = () => {
    const next = {};
    if (form.title.trim().length < 3) {
      next.title = 'Title must be at least 3 characters.';
    }
    if (form.service.trim().length < 2) {
      next.service = 'Service name must be at least 2 characters.';
    }
    if (form.description.trim().length < 10) {
      next.description = 'Description must be at least 10 characters.';
    }
    const tags = form.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (tags.length > 6) {
      next.tags = 'Maximum 6 tags allowed.';
    } else if (tags.some((t) => t.length > 24)) {
      next.tags = 'Each tag must be 24 characters or fewer.';
    }
    return { next, tags };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { next, tags } = validateClient();
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      service: form.service.trim(),
      severity: form.severity,
      status: form.status,
      assignee: form.assignee.trim() || 'Unassigned',
      environment: form.environment,
      tags,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setErrors(err?.details || {});
      setApiError(err?.message || 'Failed to save incident.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="incident-modal-title"
      aria-describedby="incident-modal-desc"
      onClick={onClose}
    >
      <div
        className="animate-scale-in max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <h2
              id="incident-modal-title"
              className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
            >
              {isEditing ? `Edit ${incident.key}` : 'Create New Incident'}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {isEditing
                ? 'Update incident details and severity classification.'
                : 'Log a production incident, outage, or engineering service task.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          <p id="incident-modal-desc" className="sr-only">
            {isEditing
              ? 'Update the form fields to save changes to this incident.'
              : 'Fill in the required fields to create a new incident.'}
          </p>
          {apiError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {apiError}
            </div>
          )}

          <div>
            <label
              htmlFor="inc-title"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="inc-title"
              type="text"
              autoFocus
              aria-invalid={Boolean(errors.title)}
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="e.g., API Gateway elevated 502 error rate"
              className={inputCls(errors.title)}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="inc-service"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Affected Service <span className="text-rose-500">*</span>
              </label>
              <input
                id="inc-service"
                type="text"
                value={form.service}
                onChange={(e) => updateField('service', e.target.value)}
                placeholder="e.g., Checkout API"
                className={inputCls(errors.service)}
              />
              {errors.service && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.service}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="inc-assignee"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Owner / Assignee
              </label>
              <input
                id="inc-assignee"
                type="text"
                value={form.assignee}
                onChange={(e) => updateField('assignee', e.target.value)}
                placeholder="e.g., Priya Nair"
                className={inputCls(errors.assignee)}
              />
              {errors.assignee && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.assignee}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="inc-severity"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Severity
              </label>
              <select
                id="inc-severity"
                value={form.severity}
                onChange={(e) => updateField('severity', e.target.value)}
                className={inputCls(errors.severity)}
              >
                {SEVERITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="inc-status"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Status
              </label>
              <select
                id="inc-status"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
                className={inputCls(errors.status)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="inc-env"
                className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Environment
              </label>
              <select
                id="inc-env"
                value={form.environment}
                onChange={(e) => updateField('environment', e.target.value)}
                className={inputCls(errors.environment)}
              >
                {ENVIRONMENT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="inc-desc"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Description &amp; Impact <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="inc-desc"
              rows={4}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Summarize symptoms, affected users/regions, and initial observations…"
              className={inputCls(errors.description)}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.description}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="inc-tags"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Tags <span className="font-normal text-zinc-400">(comma-separated, max 6)</span>
            </label>
            <input
              id="inc-tags"
              type="text"
              value={form.tagsText}
              onChange={(e) => updateField('tagsText', e.target.value)}
              placeholder="e.g., latency, kubernetes, database"
              className={inputCls(errors.tags)}
            />
            {errors.tags && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.tags}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              aria-disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

