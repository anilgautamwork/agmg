import { Download, LogOut, Plus, RotateCcw, ShieldUser, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import Login from "@/components/Login";
import EntryFormModal from "@/components/EntryFormModal";
import EntryTable from "@/components/EntryTable";
import Filters from "@/components/Filters";
import SettlementResult from "@/components/SettlementResult";
import SummaryCards from "@/components/SummaryCards";
import { authenticate, getUserDisplayName } from "@/lib/auth";
import { applyFilters, calculateEntryView, createEntrySummary } from "@/lib/calculations";
import { entriesToCsv } from "@/lib/csv";
import { getEntryStore } from "@/lib/db";
import type { AuthSession, EntryRecord, EntryType, FilterState, Person } from "@/types";

const SESSION_KEY = "agmgcal.session";

const defaultFilters: FilterState = {
  type: "all",
  category: "",
  fromDate: "",
  toDate: "",
};

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [store, setStore] = useState<Awaited<ReturnType<typeof getEntryStore>> | null>(null);
  const [dbLoading, setDbLoading] = useState(true);
  const [entries, setEntries] = useState<EntryRecord[]>([]);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeEntry, setActiveEntry] = useState<EntryRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(SESSION_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as AuthSession;
        if (parsed?.username === "anil" || parsed?.username === "manish") {
          setSession(parsed);
        }
      } catch {
        window.localStorage.removeItem(SESSION_KEY);
      }
    }

    setSessionReady(true);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadStore() {
      try {
        const nextStore = await getEntryStore();
        if (!active) {
          return;
        }

        setStore(nextStore);
        await refreshEntries(nextStore);
      } finally {
        if (active) {
          setDbLoading(false);
        }
      }
    }

    loadStore().catch(() => {
      if (active) {
        setDbLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  async function refreshEntries(nextStore = store) {
    if (!nextStore) {
      return;
    }

    const latest = await nextStore.listEntries();
    setEntries(latest);
  }

  async function handleLogin(username: string, password: string) {
    const result = authenticate(username, password);
    if (!result) {
      setAuthError("Invalid username or password.");
      return;
    }

    setAuthError(null);
    setSession(result);
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(result));
  }

  function handleLogout() {
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setModalOpen(false);
    setActiveEntry(null);
  }

  async function handleSave(entry: EntryRecord) {
    if (!store) {
      return;
    }

    setSaving(true);
    try {
      await store.saveEntry(entry);
      await refreshEntries(store);
      setModalOpen(false);
      setActiveEntry(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(entry: EntryRecord) {
    if (!store) {
      return;
    }

    const confirmed = window.confirm(`Delete "${entry.description}"?`);
    if (!confirmed) {
      return;
    }

    setSaving(true);
    try {
      await store.deleteEntry(entry.id);
      await refreshEntries(store);
    } finally {
      setSaving(false);
    }
  }

  async function handleClearAll() {
    if (!store) {
      return;
    }

    const confirmed = window.confirm(
      "Clear all saved entries? This keeps the login but removes every expense row.",
    );
    if (!confirmed) {
      return;
    }

    setSaving(true);
    try {
      await store.clearAll();
      await refreshEntries(store);
    } finally {
      setSaving(false);
    }
  }

  function handleExportCsv() {
    const rows = filteredViews;
    if (rows.length === 0) {
      return;
    }

    const csv = entriesToCsv(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `anil-manish-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const viewEntries = entries.map(calculateEntryView);
  const filteredViews = applyFilters(viewEntries, filters);
  const summary = createEntrySummary(viewEntries);
  const categoryOptions = Array.from(new Set(entries.map((entry) => entry.category).filter(Boolean))).sort(
    (left, right) => left.localeCompare(right),
  );

  const currentUser = session?.username ?? "anil";
  const currentUserLabel = getUserDisplayName(currentUser);

  if (!sessionReady) {
    return (
      <main className="grid min-h-screen place-items-center px-6 text-slate-100">
        <div className="glass-panel rounded-[2rem] px-6 py-8 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-teal-300" />
          <p className="mt-4 text-lg font-semibold">Loading session...</p>
        </div>
      </main>
    );
  }

  if (!session) {
    return <Login onLogin={handleLogin} error={authError} loading={false} />;
  }

  if (dbLoading) {
    return (
      <main className="grid min-h-screen place-items-center px-6 text-slate-100">
        <div className="glass-panel rounded-[2rem] px-6 py-8 text-center">
          <Sparkles className="mx-auto h-8 w-8 animate-pulse text-teal-300" />
          <p className="mt-4 text-lg font-semibold">Preparing your ledger...</p>
          <p className="mt-2 text-sm text-slate-400">Loading the browser SQLite database.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-4 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-5">
        <header className="glass-panel sticky top-4 z-30 rounded-[2rem] px-5 py-4 backdrop-blur-xl">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/20">
                <ShieldUser className="h-6 w-6" />
              </div>
              <div>
                <p className="heading-accent text-xs text-teal-200/80">AGMGCAL</p>
                <h1 className="text-xl font-semibold text-white sm:text-2xl">
                  Anil + Manish expense and settlement dashboard
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Logged in as <span className="font-semibold text-white">{currentUserLabel}</span>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setActiveEntry(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add entry
              </button>
              <button type="button" className="secondary-button" onClick={handleExportCsv}>
                <Download className="h-4 w-4" />
                Export CSV
              </button>
              <button type="button" className="secondary-button" onClick={handleClearAll}>
                <RotateCcw className="h-4 w-4" />
                Clear all
              </button>
              <button type="button" className="secondary-button" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </header>

        <section className="grid gap-5 xl:grid-cols-[1fr_280px]">
          <div className="space-y-5">
            <Filters
              filters={filters}
              onChange={setFilters}
              categoryOptions={categoryOptions}
              entryCount={entries.length}
              visibleCount={filteredViews.length}
            />

            <SummaryCards summary={summary} />

            <EntryTable
              entries={filteredViews}
              onEdit={(entry) => {
                setActiveEntry(entry);
                setModalOpen(true);
              }}
              onDelete={handleDelete}
            />
          </div>

          <aside className="space-y-5">
            <section className="stat-card sticky top-24 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="heading-accent text-xs text-slate-400">DATABASE</p>
                  <h2 className="mt-1 text-xl font-semibold text-white">Local SQLite</h2>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300">
                  {entries.length} entries
                </div>
              </div>

              <div className="space-y-3 text-sm text-slate-300">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Created by default</p>
                  <p className="mt-1 font-semibold text-white">{currentUserLabel}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Filter scope</p>
                  <p className="mt-1 font-semibold text-white">
                    {filteredViews.length} visible / {entries.length} total
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Net settlement</p>
                  <p className="mt-1 font-semibold text-white">{summary.settlementLabel}</p>
                </div>
              </div>
            </section>
          </aside>
        </section>

        <SettlementResult netBalance={summary.netBalance} settlementLabel={summary.settlementLabel} />
      </div>

      <EntryFormModal
        open={modalOpen}
        entry={activeEntry}
        defaultCreatedBy={currentUser}
        onClose={() => {
          setModalOpen(false);
          setActiveEntry(null);
        }}
        onSubmit={handleSave}
        saving={saving}
      />
    </main>
  );
}
