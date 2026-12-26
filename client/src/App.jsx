import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Menu,
  Plus,
  RefreshCw,
} from 'lucide-react';
import {
  addIncidentNote,
  checkApiHealth,
  createIncident,
  deleteIncident,
  fetchIncidentById,
  fetchIncidents,
  fetchIncidentStats,
  updateIncident,
} from './api/incidents.js';
import { ConfirmDialog } from './components/ConfirmDialog.jsx';
import { EmptyState } from './components/EmptyState.jsx';
import { IncidentBoard } from './components/IncidentBoard.jsx';
import { IncidentDrawer } from './components/IncidentDrawer.jsx';
import { IncidentFilters } from './components/IncidentFilters.jsx';
import { IncidentModal } from './components/IncidentModal.jsx';
import { IncidentTable } from './components/IncidentTable.jsx';
import { StatsSkeleton, TableSkeleton } from './components/LoadingSkeleton.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { StatsOverview } from './components/StatsOverview.jsx';
import { ToastContainer } from './components/Toast.jsx';

const INITIAL_FILTERS = {
  search: '',
  status: '',
  severity: '',
  service: '',
  environment: '',
  sort: 'newest',
  page: 1,
};

const TAB_TITLES = {
  overview: {
    heading: 'Overview',
    subtitle: 'Monitor active incidents, severity trends, and team resolution velocity.',
  },
  incidents: {
    heading: 'All Incidents',
    subtitle: 'Search, filter, update, and triage service incidents persisted in MongoDB.',
  },
  board: {
    heading: 'Status Board',
    subtitle: 'Visualize workflow progress across Open, Investigating, Resolved, and Closed.',
  },
};

export default function App() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('opsdesk-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'light';
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [apiStatus, setApiStatus] = useState('checking');
  const [stats, setStats] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [searchInput, setSearchInput] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [submittingForm, setSubmittingForm] = useState(false);

  const [selectedIncident, setSelectedIncident] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toasts, setToasts] = useState([]);
  const searchInputRef = useRef(null);

  const pushToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Apply theme class to root element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('opsdesk-theme', theme);
  }, [theme]);

  // Debounce search input into query filters
  useEffect(() => {
    const handle = window.setTimeout(() => {
      setFilters((prev) => {
        if (prev.search === searchInput) return prev;
        return { ...prev, search: searchInput, page: 1 };
      });
    }, 260);
    return () => window.clearTimeout(handle);
  }, [searchInput]);

  // Keyboard shortcuts: Ctrl/Cmd+K for search, Escape to close overlays
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activeTab === 'overview') {
          setActiveTab('incidents');
          window.setTimeout(() => searchInputRef.current?.focus(), 60);
        } else {
          searchInputRef.current?.focus();
        }
      } else if (e.key === 'Escape') {
        if (deleteTarget) setDeleteTarget(null);
        else if (modalOpen) setModalOpen(false);
        else if (selectedIncident) setSelectedIncident(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, deleteTarget, modalOpen, selectedIncident]);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');

      const limit = activeTab === 'board' ? 100 : activeTab === 'overview' ? 8 : 10;
      const queryParams = {
        ...filters,
        status: activeTab === 'board' ? '' : filters.status,
        page: activeTab === 'board' ? 1 : filters.page,
        limit,
      };

      try {
        const [healthRes, statsRes, listRes] = await Promise.all([
          checkApiHealth(),
          fetchIncidentStats(),
          fetchIncidents(queryParams),
        ]);
        setApiStatus(healthRes.database === 'connected' ? 'connected' : 'offline');
        setStats(statsRes.data);
        setIncidents(listRes.data);
        setPagination(listRes.pagination);
      } catch (err) {
        setApiStatus('offline');
        setError(err?.message || 'Unable to load incidents from the backend API.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [activeTab, filters]
  );

  useEffect(() => {
    loadData({ silent: Boolean(stats) });
  }, [loadData]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOpenCreate = () => {
    setEditingIncident(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (incident) => {
    setEditingIncident(incident);
    setModalOpen(true);
  };

  const handleSubmitForm = async (payload) => {
    setSubmittingForm(true);
    try {
      if (editingIncident) {
        const res = await updateIncident(editingIncident._id, payload);
        pushToast(`Updated ${res.data.key}`);
        if (selectedIncident?._id === res.data._id) {
          setSelectedIncident(res.data);
        }
      } else {
        const res = await createIncident(payload);
        pushToast(`Created ${res.data.key}`);
      }
      setModalOpen(false);
      setEditingIncident(null);
      await loadData({ silent: true });
    } finally {
      setSubmittingForm(false);
    }
  };

  const handleSelectIncident = async (id) => {
    setDrawerLoading(true);
    try {
      const res = await fetchIncidentById(id);
      setSelectedIncident(res.data);
    } catch (err) {
      pushToast(err?.message || 'Failed to load incident details.', 'error');
    } finally {
      setDrawerLoading(false);
    }
  };

  const handleQuickStatusChange = async (id, nextStatus) => {
    setUpdatingId(id);
    try {
      const res = await updateIncident(id, { status: nextStatus });
      pushToast(`${res.data.key} moved to ${nextStatus}`);
      if (selectedIncident?._id === id) {
        setSelectedIncident(res.data);
      }
      await loadData({ silent: true });
    } catch (err) {
      pushToast(err?.message || 'Failed to update status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAddNote = async (id, payload) => {
    const res = await addIncidentNote(id, payload);
    setSelectedIncident(res.data);
    pushToast('Note added to timeline');
    await loadData({ silent: true });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteIncident(deleteTarget._id);
      pushToast(`Deleted ${res.data.key}`);
      if (selectedIncident?._id === deleteTarget._id) {
        setSelectedIncident(null);
      }
      setDeleteTarget(null);
      await loadData({ silent: true });
    } catch (err) {
      pushToast(err?.message || 'Failed to delete incident.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleFilterChange = (partial) => {
    setFilters((prev) => ({
      ...prev,
      ...partial,
      page: partial.page ?? 1,
    }));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setFilters(INITIAL_FILTERS);
  };

  const handleQuickFilterFromStats = (partial) => {
    setFilters((prev) => ({
      ...INITIAL_FILTERS,
      ...partial,
      sort: prev.sort,
    }));
    setSearchInput('');
    setActiveTab('incidents');
  };

  const hasFilters =
    Boolean(searchInput.trim()) ||
    Boolean(filters.status) ||
    Boolean(filters.severity) ||
    Boolean(filters.service) ||
    Boolean(filters.environment);

  const pageMeta = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'incidents') {
            setFilters((prev) => ({ ...prev, page: 1 }));
          }
        }}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        stats={stats}
        apiStatus={apiStatus}
        onNewIncident={handleOpenCreate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-zinc-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-zinc-800/80 dark:bg-zinc-950/85">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {pageMeta.heading}
              </h1>
              <p className="hidden truncate text-xs text-zinc-500 sm:block dark:text-zinc-400">
                {pageMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadData({ silent: true })}
              disabled={refreshing}
              title="Refresh data"
              aria-label="Refresh incidents"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-sm font-medium text-white shadow-sm shadow-indigo-500/20 transition-colors hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Incident</span>
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4.5 w-4.5 shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => loadData()}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="space-y-6">
              {activeTab === 'overview' && <StatsSkeleton />}
              <TableSkeleton rows={6} />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-fade-in-up">
                  <StatsOverview
                    stats={stats}
                    showDetails
                    onSelectIncident={handleSelectIncident}
                    onQuickFilter={handleQuickFilterFromStats}
                  />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        Recent Incidents
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('incidents')}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                      >
                        Manage all →
                      </button>
                    </div>
                    {incidents.length === 0 ? (
                      <EmptyState
                        hasFilters={false}
                        onCreate={handleOpenCreate}
                        title="No incidents yet"
                        description="Create your first incident or run the seed script to populate sample DevOps records."
                      />
                    ) : (
                      <IncidentTable
                        incidents={incidents}
                        pagination={null}
                        onPageChange={() => {}}
                        onSelect={handleSelectIncident}
                        onQuickStatusChange={handleQuickStatusChange}
                        onEdit={handleOpenEdit}
                        onDelete={setDeleteTarget}
                        updatingId={updatingId}
                      />
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'incidents' && (
                <div className="space-y-4 animate-fade-in-up">
                  <IncidentFilters
                    searchInput={searchInput}
                    onSearchChange={setSearchInput}
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onReset={handleResetFilters}
                    services={stats?.services || []}
                    searchRef={searchInputRef}
                  />

                  {incidents.length === 0 ? (
                    <EmptyState
                      hasFilters={hasFilters}
                      onClearFilters={handleResetFilters}
                      onCreate={handleOpenCreate}
                    />
                  ) : (
                    <IncidentTable
                      incidents={incidents}
                      pagination={pagination}
                      onPageChange={(page) => handleFilterChange({ page })}
                      onSelect={handleSelectIncident}
                      onQuickStatusChange={handleQuickStatusChange}
                      onEdit={handleOpenEdit}
                      onDelete={setDeleteTarget}
                      updatingId={updatingId}
                    />
                  )}
                </div>
              )}

              {activeTab === 'board' && (
                <div className="space-y-4 animate-fade-in-up">
                  <IncidentFilters
                    searchInput={searchInput}
                    onSearchChange={setSearchInput}
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onReset={handleResetFilters}
                    services={stats?.services || []}
                    searchRef={searchInputRef}
                    hideStatus
                  />

                  <IncidentBoard
                    incidents={incidents}
                    onSelect={handleSelectIncident}
                    onMoveStatus={handleQuickStatusChange}
                    updatingId={updatingId}
                  />
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals & Slide-overs */}
      <IncidentModal
        open={modalOpen}
        incident={editingIncident}
        submitting={submittingForm}
        onClose={() => {
          setModalOpen(false);
          setEditingIncident(null);
        }}
        onSubmit={handleSubmitForm}
      />

      <IncidentDrawer
        incident={selectedIncident}
        loading={drawerLoading}
        updating={updatingId === selectedIncident?._id}
        onClose={() => setSelectedIncident(null)}
        onEdit={(inc) => {
          setEditingIncident(inc);
          setModalOpen(true);
        }}
        onDelete={setDeleteTarget}
        onStatusChange={handleQuickStatusChange}
        onAddNote={handleAddNote}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.key || 'incident'}?`}
        description={`"${deleteTarget?.title || ''}" and its full timeline history will be permanently removed from MongoDB.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

