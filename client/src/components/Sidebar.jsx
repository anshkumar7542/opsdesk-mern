import {
  LayoutDashboard,
  ListChecks,
  KanbanSquare,
  Moon,
  Sun,
  Plus,
  Activity,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'incidents', label: 'Incidents', icon: ListChecks },
  { id: 'board', label: 'Status Board', icon: KanbanSquare },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  stats,
  apiStatus,
  onNewIncident,
  mobileOpen,
  onCloseMobile,
}) {
  const sidebarBody = (
    <div className="flex h-full flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-500/30">
            <Activity className="h-4.5 w-4.5" strokeWidth={2.3} />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              OpsDesk
            </p>
            <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Incident Tracker
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 lg:hidden dark:hover:bg-zinc-800"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Action */}
      <div className="px-4 pb-3">
        <button
          type="button"
          onClick={() => {
            onNewIncident();
            onCloseMobile();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-medium text-white shadow-sm shadow-indigo-500/25 transition-all hover:bg-indigo-700 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          New Incident
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Primary navigation">
        <p className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
          Workspace
        </p>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectTab(id);
                onCloseMobile();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {label}
              </span>
              {id === 'incidents' && stats?.active > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isActive
                      ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200'
                      : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {stats.active}
                </span>
              )}
            </button>
          );
        })}

        {/* Compact Status Summary */}
        {stats && (
          <div className="mt-6 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <p className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
              Live Queue
            </p>
            <div className="mt-2.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  Critical active
                </span>
                <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  {stats.criticalActive}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Resolution rate
                </span>
                <span className="font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                  {stats.resolutionRate}%
                </span>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Footer: API health + theme toggle */}
      <div className="space-y-2 border-t border-zinc-200 p-4 dark:border-zinc-800">
        <div className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 text-xs dark:bg-zinc-950/70">
          <span className="flex items-center gap-2 font-medium text-zinc-600 dark:text-zinc-400">
            <span
              className={`h-2 w-2 rounded-full ${
                apiStatus === 'connected'
                  ? 'bg-emerald-500'
                  : apiStatus === 'checking'
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-rose-500'
              }`}
            />
            {apiStatus === 'connected'
              ? 'MongoDB live'
              : apiStatus === 'checking'
                ? 'Checking API…'
                : 'API offline'}
          </span>
          <span className="font-mono text-[10px] text-zinc-400">v1.0</span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </span>
          <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            {theme === 'dark' ? 'Dark' : 'Light'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile slide-in sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{sidebarBody}</aside>
        </div>
      )}
    </>
  );
}

