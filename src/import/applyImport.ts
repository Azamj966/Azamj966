import type { AppData, Transaction } from '../types';
import {
  parseAlrajhiMessages,
  toTransaction,
  transactionFingerprint,
} from '../parser/alrajhi';

export interface ImportStats {
  added: number;
  duplicates: number;
  skipped: number;
  autoTagged: number;
  scanned?: number;
  source?: string;
}

type PartialTx = Omit<Transaction, 'id' | 'categoryId' | 'createdAt'>;

export function importPartials(
  data: AppData,
  partials: PartialTx[]
): { next: AppData; stats: ImportStats } {
  const existing = new Set(data.transactions.map((t) => transactionFingerprint(t)));
  let added = 0;
  let duplicates = 0;
  const nextTx: Transaction[] = [];

  for (const partial of partials) {
    const fp = transactionFingerprint(partial);
    if (existing.has(fp)) {
      duplicates += 1;
      continue;
    }
    existing.add(fp);
    const categoryId = data.storeRules[partial.storeKey] ?? null;
    nextTx.push(toTransaction(partial, categoryId));
    added += 1;
  }

  const next: AppData = {
    ...data,
    transactions: added > 0 ? [...nextTx, ...data.transactions] : data.transactions,
  };

  return {
    next,
    stats: {
      added,
      duplicates,
      skipped: 0,
      autoTagged: nextTx.filter((t) => t.categoryId).length,
    },
  };
}

export function importMessageBodies(
  data: AppData,
  bodies: string[]
): { next: AppData; stats: ImportStats } {
  const partials: PartialTx[] = [];
  let skipped = 0;

  for (const body of bodies) {
    if (!body.trim()) continue;
    const { transactions, skipped: miss } = parseAlrajhiMessages(body);
    skipped += miss;
    partials.push(...transactions);
  }

  const result = importPartials(data, partials);
  return {
    next: result.next,
    stats: { ...result.stats, skipped: skipped + result.stats.skipped },
  };
}

export function formatImportNote(stats: ImportStats): string {
  if (stats.added === 0 && stats.duplicates === 0) {
    return 'No expense transactions found to import.';
  }
  return (
    `Imported ${stats.added} transaction${stats.added === 1 ? '' : 's'}` +
    (stats.autoTagged
      ? ` · ${stats.autoTagged} auto-categorized from store rules`
      : '') +
    (stats.duplicates
      ? ` · ${stats.duplicates} duplicate${stats.duplicates === 1 ? '' : 's'} skipped`
      : '') +
    (stats.skipped
      ? ` · ${stats.skipped} row${stats.skipped === 1 ? '' : 's'} skipped`
      : '') +
    (stats.scanned != null ? ` · scanned ${stats.scanned}` : '') +
    (stats.source ? ` (${stats.source})` : '') +
    '.'
  );
}
