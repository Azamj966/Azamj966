import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  FileUp,
  Home,
  List,
  Plus,
  Smartphone,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { AppData, Category, Tab, Transaction } from './types';
import { loadAppData, saveAppData } from './storage';
import { formatImportNote, importMessageBodies, importPartials } from './import/applyImport';
import { extractMessageBodies } from './import/smsBackup';
import { parseCsvText, parseSpreadsheetBuffer } from './import/spreadsheet';
import { canReadDeviceSms, readAlrajhiFromDevice } from './sms/deviceInbox';
import { formatSar, formatWhen, isSameMonth } from './utils/format';

const SAMPLE_SMS = `PoS purchase
Card:2997 ;Visa-Apple Pay
At: Centrepoi
Amount:68 SAR
Balance: 42.28 SAR
7/12/26 20:13`;

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [tab, setTab] = useState<Tab>('home');
  const [importText, setImportText] = useState('');
  const [importNote, setImportNote] = useState<string | null>(null);
  const [importBusy, setImportBusy] = useState(false);
  const [deviceSmsAvailable] = useState(() => canReadDeviceSms());
  const [pickingFor, setPickingFor] = useState<Transaction | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  useEffect(() => {
    setData(loadAppData());
  }, []);

  useEffect(() => {
    if (data) saveAppData(data);
  }, [data]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    data?.categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [data?.categories]);

  const monthTx = useMemo(() => {
    if (!data) return [];
    return data.transactions
      .filter((t) => isSameMonth(t.date))
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [data]);

  const uncategorized = useMemo(
    () => data?.transactions.filter((t) => !t.categoryId) ?? [],
    [data]
  );

  const monthTotal = useMemo(
    () => monthTx.reduce((sum, t) => sum + t.amount, 0),
    [monthTx]
  );

  const byCategory = useMemo(() => {
    const rows = new Map<string, number>();
    for (const t of monthTx) {
      const key = t.categoryId ?? 'uncategorized';
      rows.set(key, (rows.get(key) ?? 0) + t.amount);
    }
    return [...rows.entries()]
      .map(([id, total]) => ({
        id,
        total,
        label: id === 'uncategorized' ? 'Uncategorized' : categoryMap.get(id)?.name ?? id,
        color: id === 'uncategorized' ? '#5C6B63' : categoryMap.get(id)?.color ?? '#5C6B63',
      }))
      .sort((a, b) => b.total - a.total);
  }, [monthTx, categoryMap]);

  const filteredTx = useMemo(() => {
    if (!data) return [];
    let list = [...data.transactions];
    if (filterCategory === 'uncategorized') list = list.filter((t) => !t.categoryId);
    else if (filterCategory !== 'all') list = list.filter((t) => t.categoryId === filterCategory);
    return list.sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [data, filterCategory]);

  function update(mutator: (prev: AppData) => AppData) {
    setData((prev) => (prev ? mutator(prev) : prev));
  }

  function assignCategory(tx: Transaction, categoryId: string) {
    update((prev) => {
      const storeRules = {
        ...prev.storeRules,
        [tx.storeKey]: categoryId,
      };
      const transactions = prev.transactions.map((t) => {
        if (t.id === tx.id) return { ...t, categoryId };
        // Same store (and still uncategorized or previously same rule) follows the new rule
        if (t.storeKey === tx.storeKey) return { ...t, categoryId };
        return t;
      });
      return { ...prev, storeRules, transactions };
    });
    setPickingFor(null);
  }

  function finishImport(
    result: ReturnType<typeof importPartials>,
    meta?: { scanned?: number; source?: string; skippedExtra?: number }
  ) {
    setData(result.next);
    setImportNote(
      formatImportNote({
        ...result.stats,
        skipped: result.stats.skipped + (meta?.skippedExtra ?? 0),
        scanned: meta?.scanned,
        source: meta?.source,
      })
    );
    setImportText('');
    if (result.stats.added > 0) setTab('transactions');
  }

  function applyBodies(
    bodies: string[],
    meta?: { scanned?: number; source?: string }
  ) {
    if (!data) return;
    if (bodies.length === 0) {
      setImportNote('No expense transactions found to import.');
      return;
    }
    finishImport(importMessageBodies(data, bodies), meta);
  }

  function handleImport() {
    if (!data) return;
    const extracted = extractMessageBodies(importText);
    applyBodies(extracted.bodies, {
      scanned: extracted.scanned,
      source: extracted.source === 'xml' ? 'SMS backup file' : 'paste',
    });
  }

  function isSpreadsheetFile(file: File): boolean {
    const name = file.name.toLowerCase();
    return (
      name.endsWith('.xlsx') ||
      name.endsWith('.xls') ||
      name.endsWith('.csv') ||
      file.type.includes('sheet') ||
      file.type === 'text/csv'
    );
  }

  async function handleImportFile(file: File) {
    setImportBusy(true);
    setImportNote(null);
    try {
      if (!data) return;

      if (isSpreadsheetFile(file)) {
        const result = file.name.toLowerCase().endsWith('.csv')
          ? await parseCsvText(await file.text())
          : await parseSpreadsheetBuffer(await file.arrayBuffer());

        if (result.transactions.length === 0) {
          setImportNote(
            'No expense rows found. Use a sheet with Date, Description, and Debit/Amount columns.'
          );
          return;
        }

        finishImport(importPartials(data, result.transactions), {
          scanned: result.scanned,
          skippedExtra: result.skipped,
          source: `Excel/CSV · ${file.name}`,
        });
        return;
      }

      const text = await file.text();
      const extracted = extractMessageBodies(text);
      if (extracted.source !== 'xml') {
        applyBodies(extracted.bodies, { source: file.name });
      } else {
        applyBodies(extracted.bodies, {
          scanned: extracted.scanned,
          source: 'SMS backup XML',
        });
      }
    } catch {
      setImportNote(
        'Could not read that file. Try an Excel (.xlsx), CSV, or SMS Backup XML export.'
      );
    } finally {
      setImportBusy(false);
    }
  }

  async function handleReadDeviceSms() {
    setImportBusy(true);
    setImportNote(null);
    try {
      const { messages, permission } = await readAlrajhiFromDevice({ maxCount: 3000 });
      if (permission !== 'granted') {
        setImportNote('SMS permission was denied. Allow SMS access to import Alrajhi messages.');
        return;
      }
      applyBodies(
        messages.map((m) => m.body),
        { scanned: messages.length, source: 'phone inbox' }
      );
    } catch (err) {
      setImportNote(
        err instanceof Error
          ? err.message
          : 'Could not read SMS from this device.'
      );
    } finally {
      setImportBusy(false);
    }
  }

  function addCategory(e: FormEvent) {
    e.preventDefault();
    const name = newCategoryName.trim();
    if (!name || !data) return;
    const colors = ['#2F6F4E', '#1F4E79', '#8B5E3C', '#B85C38', '#2C6E8A', '#6B4C9A'];
    const color = colors[data.categories.length % colors.length];
    update((prev) => ({
      ...prev,
      categories: [...prev.categories, { id: uid(), name, color }],
    }));
    setNewCategoryName('');
  }

  function deleteCategory(id: string) {
    update((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
      storeRules: Object.fromEntries(
        Object.entries(prev.storeRules).filter(([, cat]) => cat !== id)
      ),
      transactions: prev.transactions.map((t) =>
        t.categoryId === id ? { ...t, categoryId: null } : t
      ),
    }));
  }

  function deleteTransaction(id: string) {
    update((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  }

  if (!data) {
    return (
      <div className="app-shell flex items-center justify-center text-muted">
        Loading…
      </div>
    );
  }

  return (
    <div className="app-shell">
      {tab === 'home' && (
        <HomeView
          monthTotal={monthTotal}
          byCategory={byCategory}
          uncategorizedCount={uncategorized.length}
          recent={monthTx.slice(0, 5)}
          categoryMap={categoryMap}
          onOpenImport={() => setTab('import')}
          onCategorize={setPickingFor}
          onSeeAll={() => setTab('transactions')}
        />
      )}

      {tab === 'transactions' && (
        <TransactionsView
          transactions={filteredTx}
          categoryMap={categoryMap}
          filterCategory={filterCategory}
          categories={data.categories}
          onFilter={setFilterCategory}
          onCategorize={setPickingFor}
          onDelete={deleteTransaction}
        />
      )}

      {tab === 'import' && (
        <ImportView
          text={importText}
          note={importNote}
          busy={importBusy}
          deviceSmsAvailable={deviceSmsAvailable}
          onChange={setImportText}
          onImport={handleImport}
          onImportFile={handleImportFile}
          onReadDevice={handleReadDeviceSms}
          onUseSample={() => {
            setImportText(SAMPLE_SMS);
            setImportNote(null);
          }}
          storeRuleCount={Object.keys(data.storeRules).length}
        />
      )}

      {tab === 'categories' && (
        <CategoriesView
          categories={data.categories}
          storeRules={data.storeRules}
          transactions={data.transactions}
          newName={newCategoryName}
          onNewName={setNewCategoryName}
          onAdd={addCategory}
          onDelete={deleteCategory}
        />
      )}

      <nav className="nav-dock grid grid-cols-4 gap-1 p-2" aria-label="Main">
        {(
          [
            ['home', Home, 'Home'],
            ['transactions', List, 'List'],
            ['import', Upload, 'Import'],
            ['categories', Tag, 'Tags'],
          ] as const
        ).map(([id, Icon, label]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-semibold transition ${
                active ? 'bg-white/12 text-brass' : 'text-mist/70'
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2.4 : 2} />
              {label}
            </button>
          );
        })}
      </nav>

      {pickingFor && (
        <CategoryPicker
          transaction={pickingFor}
          categories={data.categories}
          suggestedId={data.storeRules[pickingFor.storeKey] ?? null}
          onPick={(id) => assignCategory(pickingFor, id)}
          onClose={() => setPickingFor(null)}
        />
      )}
    </div>
  );
}

function HomeView({
  monthTotal,
  byCategory,
  uncategorizedCount,
  recent,
  categoryMap,
  onOpenImport,
  onCategorize,
  onSeeAll,
}: {
  monthTotal: number;
  byCategory: { id: string; total: number; label: string; color: string }[];
  uncategorizedCount: number;
  recent: Transaction[];
  categoryMap: Map<string, Category>;
  onOpenImport: () => void;
  onCategorize: (t: Transaction) => void;
  onSeeAll: () => void;
}) {
  const monthLabel = new Date().toLocaleString('en-GB', { month: 'long', year: 'numeric' });

  return (
    <div className="px-4 pt-4">
      <header className="hero-band relative overflow-hidden rounded-[1.75rem] px-5 pb-6 pt-5 fade-up">
        <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-brass/20 pulse-soft" />
        <p className="brand text-3xl font-extrabold tracking-tight text-white">Masarif</p>
        <p className="mt-2 max-w-[18rem] text-sm leading-relaxed text-mist/85">
          Alrajhi SMS in, expenses sorted by store.
        </p>
        <div className="mt-6">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-brass">{monthLabel}</p>
          <p className="mt-1 font-display text-4xl font-bold text-white">{formatSar(monthTotal)}</p>
        </div>
        <button
          type="button"
          onClick={onOpenImport}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-brass px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-[#d4b56a]"
        >
          <Upload size={16} />
          Import SMS
        </button>
      </header>

      {uncategorizedCount > 0 && (
        <button
          type="button"
          onClick={onSeeAll}
          className="panel mt-4 flex w-full items-center justify-between px-4 py-3 text-left fade-up-delay"
        >
          <div>
            <p className="text-sm font-semibold text-ink">{uncategorizedCount} need a category</p>
            <p className="text-xs text-muted">Assign once — same store stays tagged</p>
          </div>
          <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-mist">Review</span>
        </button>
      )}

      <section className="mt-5 fade-up-delay">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-lg font-bold">This month</h2>
        </div>
        {byCategory.length === 0 ? (
          <div className="panel px-4 py-8 text-center text-sm text-muted">
            No transactions yet. Paste Alrajhi SMS on Import.
          </div>
        ) : (
          <div className="space-y-2">
            {byCategory.map((row) => {
              const pct = monthTotal > 0 ? Math.round((row.total / monthTotal) * 100) : 0;
              return (
                <div key={row.id} className="panel px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: row.color }}
                      />
                      <span className="truncate text-sm font-semibold">{row.label}</span>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {formatSar(row.total)}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, background: row.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-6 mb-2">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent</h2>
          <button type="button" onClick={onSeeAll} className="text-sm font-semibold text-leaf">
            See all
          </button>
        </div>
        <div className="space-y-2">
          {recent.length === 0 && (
            <p className="panel px-4 py-6 text-center text-sm text-muted">Nothing this month yet.</p>
          )}
          {recent.map((t) => (
            <TransactionRow
              key={t.id}
              tx={t}
              category={t.categoryId ? categoryMap.get(t.categoryId) : undefined}
              onCategorize={() => onCategorize(t)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function TransactionsView({
  transactions,
  categoryMap,
  filterCategory,
  categories,
  onFilter,
  onCategorize,
  onDelete,
}: {
  transactions: Transaction[];
  categoryMap: Map<string, Category>;
  filterCategory: string;
  categories: Category[];
  onFilter: (id: string) => void;
  onCategorize: (t: Transaction) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="px-4 pt-5">
      <h1 className="brand text-2xl font-extrabold">Transactions</h1>
      <p className="mt-1 text-sm text-muted">Tap a row to set or change its category.</p>

      <div className="mt-4 flex gap-2 overflow-x-auto scroll-hide pb-1">
        {[
          { id: 'all', name: 'All' },
          { id: 'uncategorized', name: 'Uncategorized' },
          ...categories,
        ].map((c) => {
          const active = filterCategory === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onFilter(c.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active ? 'bg-ink text-mist' : 'bg-white/70 text-ink border border-[var(--line)]'
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-2">
        {transactions.length === 0 && (
          <p className="panel px-4 py-8 text-center text-sm text-muted">No matching transactions.</p>
        )}
        {transactions.map((t) => (
          <div key={t.id} className="relative">
            <TransactionRow
              tx={t}
              category={t.categoryId ? categoryMap.get(t.categoryId) : undefined}
              onCategorize={() => onCategorize(t)}
            />
            <button
              type="button"
              aria-label="Delete transaction"
              onClick={() => onDelete(t.id)}
              className="absolute right-3 top-3 rounded-full p-1.5 text-muted/70 hover:bg-mist hover:text-danger"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ImportView({
  text,
  note,
  busy,
  deviceSmsAvailable,
  onChange,
  onImport,
  onImportFile,
  onReadDevice,
  onUseSample,
  storeRuleCount,
}: {
  text: string;
  note: string | null;
  busy: boolean;
  deviceSmsAvailable: boolean;
  onChange: (v: string) => void;
  onImport: () => void;
  onImportFile: (file: File) => void;
  onReadDevice: () => void;
  onUseSample: () => void;
  storeRuleCount: number;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onImportFile(file);
    e.target.value = '';
  }

  return (
    <div className="px-4 pt-5">
      <h1 className="brand text-2xl font-extrabold">Import</h1>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        Best for many transactions: upload your Alrajhi Excel/CSV export. Store rules (
        {storeRuleCount}) apply automatically.
      </p>

      <div className="mt-4 space-y-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="flex w-full items-center gap-3 rounded-2xl bg-ink px-4 py-3.5 text-left text-mist disabled:opacity-60"
        >
          <FileUp size={18} className="shrink-0 text-brass" />
          <span>
            <span className="block text-sm font-semibold">Import Excel / CSV</span>
            <span className="block text-xs text-mist/70">
              Alrajhi statement export — Date, Description, Debit columns
            </span>
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv,.xml,text/xml,application/xml,.txt,text/plain"
          className="hidden"
          onChange={onFileChange}
        />

        {deviceSmsAvailable ? (
          <button
            type="button"
            disabled={busy}
            onClick={onReadDevice}
            className="flex w-full items-center gap-3 rounded-2xl border border-[var(--line)] bg-white/80 px-4 py-3.5 text-left disabled:opacity-60"
          >
            <Smartphone size={18} className="shrink-0 text-leaf" />
            <span>
              <span className="block text-sm font-semibold text-ink">Read phone inbox</span>
              <span className="block text-xs text-muted">
                Android SMS permission — imports Alrajhi messages
              </span>
            </span>
          </button>
        ) : (
          <div className="panel px-4 py-3 text-xs leading-relaxed text-muted">
            Excel works on iPhone and Android. SMS inbox reading is Android-app only; you can also
            upload an SMS Backup XML with the same file picker.
          </div>
        )}
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
        Or paste SMS
      </p>
      <textarea
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Paste messages like:\n\n${SAMPLE_SMS}`}
        className="mt-2 min-h-[180px] w-full resize-y rounded-2xl border border-[var(--line)] bg-white/80 px-4 py-3 text-sm leading-relaxed outline-none ring-brass/40 focus:ring-2"
        spellCheck={false}
      />

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onImport}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-mist disabled:opacity-60"
        >
          <Check size={16} />
          Parse & import
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onUseSample}
          className="rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 text-sm font-semibold text-ink disabled:opacity-60"
        >
          Sample
        </button>
      </div>

      {note && (
        <p className="mt-3 rounded-2xl bg-mist px-4 py-3 text-sm font-medium text-ink">{note}</p>
      )}
    </div>
  );
}

function CategoriesView({
  categories,
  storeRules,
  transactions,
  newName,
  onNewName,
  onAdd,
  onDelete,
}: {
  categories: Category[];
  storeRules: Record<string, string>;
  transactions: Transaction[];
  newName: string;
  onNewName: (v: string) => void;
  onAdd: (e: FormEvent) => void;
  onDelete: (id: string) => void;
}) {
  const storesByCategory = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const [store, catId] of Object.entries(storeRules)) {
      const list = map.get(catId) ?? [];
      list.push(store);
      map.set(catId, list);
    }
    return map;
  }, [storeRules]);

  return (
    <div className="px-4 pt-5">
      <h1 className="brand text-2xl font-extrabold">Categories</h1>
      <p className="mt-1 text-sm text-muted">
        Assigning a category to a store remembers it for every future SMS from that place.
      </p>

      <form onSubmit={onAdd} className="mt-4 flex gap-2">
        <input
          value={newName}
          onChange={(e) => onNewName(e.target.value)}
          placeholder="New category name"
          className="flex-1 rounded-2xl border border-[var(--line)] bg-white/80 px-4 py-3 text-sm outline-none ring-brass/40 focus:ring-2"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-mist"
        >
          <Plus size={16} />
          Add
        </button>
      </form>

      <div className="mt-4 space-y-2">
        {categories.map((c) => {
          const stores = storesByCategory.get(c.id) ?? [];
          const count = transactions.filter((t) => t.categoryId === c.id).length;
          return (
            <div key={c.id} className="panel px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                    <p className="font-semibold">{c.name}</p>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {count} transaction{count === 1 ? '' : 's'}
                    {stores.length > 0
                      ? ` · ${stores.length} store rule${stores.length === 1 ? '' : 's'}`
                      : ''}
                  </p>
                  {stores.length > 0 && (
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {stores.slice(0, 6).join(' · ')}
                      {stores.length > 6 ? ` · +${stores.length - 6}` : ''}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${c.name}`}
                  onClick={() => onDelete(c.id)}
                  className="rounded-full p-2 text-muted hover:bg-mist hover:text-danger"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TransactionRow({
  tx,
  category,
  onCategorize,
}: {
  tx: Transaction;
  category?: Category;
  onCategorize: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onCategorize}
      className="panel flex w-full items-start gap-3 px-4 py-3 pr-10 text-left transition hover:bg-white/90"
    >
      <span
        className="mt-1 h-9 w-9 shrink-0 rounded-xl"
        style={{ background: category?.color ? `${category.color}22` : '#5C6B6322' }}
      >
        <span
          className="flex h-full w-full items-center justify-center text-xs font-bold"
          style={{ color: category?.color ?? '#5C6B63' }}
        >
          {tx.store.slice(0, 1).toUpperCase()}
        </span>
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold">{tx.store}</p>
            <p className="mt-0.5 text-xs text-muted">
              {tx.type}
              {tx.paymentMethod ? ` · ${tx.paymentMethod}` : ''}
            </p>
          </div>
          <p className="shrink-0 font-semibold tabular-nums">{formatSar(tx.amount, tx.currency)}</p>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              category ? 'text-ink' : 'bg-brass/20 text-brass-deep'
            }`}
            style={category ? { background: `${category.color}24`, color: category.color } : undefined}
          >
            {category?.name ?? 'Set category'}
          </span>
          <span className="text-[11px] text-muted">{formatWhen(tx.date)}</span>
        </div>
      </div>
    </button>
  );
}

function CategoryPicker({
  transaction,
  categories,
  suggestedId,
  onPick,
  onClose,
}: {
  transaction: Transaction;
  categories: Category[];
  suggestedId: string | null;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <>
      <button type="button" className="sheet-backdrop" aria-label="Close" onClick={onClose} />
      <div className="sheet overflow-hidden" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Categorize</p>
            <p className="mt-0.5 font-display text-lg font-bold">{transaction.store}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-mist p-2 text-ink"
            aria-label="Close picker"
          >
            <X size={16} />
          </button>
        </div>
        <p className="px-5 pt-3 text-sm text-muted">
          {formatSar(transaction.amount, transaction.currency)} · {formatWhen(transaction.date)}.
          Choosing a category applies it to every transaction at this store.
        </p>
        <div className="mt-3 max-h-[50dvh] space-y-1 overflow-y-auto px-3 pb-5">
          {categories.map((c) => {
            const selected = transaction.categoryId === c.id;
            const suggested = suggestedId === c.id && !selected;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onPick(c.id)}
                className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition ${
                  selected ? 'bg-ink text-mist' : 'hover:bg-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ background: c.color }} />
                  <span className="font-semibold">{c.name}</span>
                </span>
                {selected && <Check size={16} />}
                {suggested && (
                  <span className="text-[11px] font-semibold text-leaf">Remembered</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
