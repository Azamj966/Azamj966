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

export function importMessageBodies(
  data: AppData,
  bodies: string[]
): { next: AppData; stats: ImportStats } {
  const existing = new Set(data.transactions.map((t) => transactionFingerprint(t)));
  let added = 0;
  let duplicates = 0;
  let skipped = 0;
  const nextTx: Transaction[] = [];

  for (const body of bodies) {
    if (!body.trim()) continue;
    const { transactions, skipped: miss } = parseAlrajhiMessages(body);
    skipped += miss;
    for (const partial of transactions) {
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
      skipped,
      autoTagged: nextTx.filter((t) => t.categoryId).length,
    },
  };
}

export function formatImportNote(stats: ImportStats): string {
  if (stats.added === 0 && stats.duplicates === 0) {
    return 'No Alrajhi transactions found to import.';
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
      ? ` · ${stats.skipped} block${stats.skipped === 1 ? '' : 's'} skipped`
      : '') +
    (stats.scanned != null ? ` · scanned ${stats.scanned} SMS` : '') +
    (stats.source ? ` (${stats.source})` : '') +
    '.'
  );
}
