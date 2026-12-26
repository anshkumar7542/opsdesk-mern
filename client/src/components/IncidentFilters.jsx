import { Search, X, RotateCcw } from 'lucide-react';
import {
  ENVIRONMENT_OPTIONS,
  SEVERITY_OPTIONS,
  STATUS_OPTIONS,
} from '../utils/formatters.js';

const selectClass =
  'h-9 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-700 outline-none transition-colors hover:border-zinc-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700';

export function IncidentFilters({
  searchInput,
  onSearchChange,
  filters,
  onFilterChange,
  onReset,
  services = [],
  searchRef,
  hideStatus = false,
}) {
  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    Boolean(filters.status) ||
    Boolean(filters.severity) ||
    Boolean(filters.service) ||
    Boolean(filters.environment);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {/* Search */}
      <div className="relative min-w-[220px] flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          ref={searchRef}
          type="text"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search key, title, service, owner…"
          aria-label="Search incidents"
          className="h-9 w-full rounded-lg border border-zinc-200 bg-white pr-14 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition-colors hover:border-zinc-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:hover:border-zinc-700"
        />
        {searchInput ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline-block dark:border-zinc-700 dark:bg-zinc-800">
            Ctrl K
          </kbd>
        )}
      </div>

      {/* Filters */}
      {!hideStatus && (
        <select
          value={filters.status}
          onChange={(e) => onFilterChange({ status: e.target.value })}
          aria-label="Filter by status"
          className={selectClass}
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      <select
        value={filters.severity}
        onChange={(e) => onFilterChange({ severity: e.target.value })}
        aria-label="Filter by severity"
        className={selectClass}
      >
        <option value="">All Severities</option>
        {SEVERITY_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        value={filters.environment}
        onChange={(e) => onFilterChange({ environment: e.target.value })}
        aria-label="Filter by environment"
        className={selectClass}
      >
        <option value="">All Envs</option>
        {ENVIRONMENT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {services.length > 0 && (
        <select
          value={filters.service}
          onChange={(e) => onFilterChange({ service: e.target.value })}
          aria-label="Filter by service"
          className={selectClass}
        >
          <option value="">All Services</option>
          {services.map((svc) => (
            <option key={svc.name} value={svc.name}>
              {svc.name} ({svc.count})
            </option>
          ))}
        </select>
      )}

      <select
        value={filters.sort}
        onChange={(e) => onFilterChange({ sort: e.target.value })}
        aria-label="Sort incidents"
        className={selectClass}
      >
        <option value="newest">Sort: Newest</option>
        <option value="severity">Sort: Severity</option>
        <option value="updated">Sort: Updated</option>
        <option value="oldest">Sort: Oldest</option>
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      )}
    </div>
  );
}

