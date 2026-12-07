import type { Transaction } from '../types';

const TYPE_ALIASES: Record<string, string> = {
  'pos purchase': 'PoS purchase',
  'pos': 'PoS purchase',
  'purchase': 'Purchase',
  'e-commerce': 'E-commerce',
  'ecommerce': 'E-commerce',
  'atm withdrawal': 'ATM withdrawal',
  'atm': 'ATM withdrawal',
  'cash withdrawal': 'ATM withdrawal',
  'transfer': 'Transfer',
  'mada': 'mada purchase',
  'mada purchase': 'mada purchase',
};

const BLOCK_SPLIT =
  /(?=(?:^|\n)\s*(?:PoS\s+purchase|Purchase|E-?commerce|ATM(?:\s+withdrawal)?|Cash\s+withdrawal|Transfer|mada(?:\s+purchase)?)\b)/i;

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Collapse whitespace and lowercase for store→category matching */
export function normalizeStoreKey(store: string): string {
  return store
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function parseAmount(raw: string | undefined): { amount: number; currency: string } | null {
  if (!raw) return null;
  const match = raw.replace(/,/g, '').match(/([\d]+(?:\.\d+)?)\s*([A-Za-z]{3})?/);
  if (!match) return null;
  return {
    amount: Number(match[1]),
    currency: (match[2] || 'SAR').toUpperCase(),
  };
}

function parseBalance(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const match = raw.replace(/,/g, '').match(/([\d]+(?:\.\d+)?)/);
  return match ? Number(match[1]) : undefined;
}

/**
 * Alrajhi SMS dates look like `7/12/26 20:13` (D/M/YY HH:mm).
 * Also accepts `07/12/2026` and ISO-ish fragments.
 */
export function parseAlrajhiDate(raw: string | undefined): string {
  if (!raw) return new Date().toISOString();
  const cleaned = raw.trim();

  const dmY = cleaned.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})(?:\s+(\d{1,2}):(\d{2}))?/
  );
  if (dmY) {
    let year = Number(dmY[3]);
    if (year < 100) year += 2000;
    const month = Number(dmY[2]) - 1;
    const day = Number(dmY[1]);
    const hour = dmY[4] ? Number(dmY[4]) : 12;
    const minute = dmY[5] ? Number(dmY[5]) : 0;
    const date = new Date(year, month, day, hour, minute);
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }

  const fallback = new Date(cleaned);
  if (!Number.isNaN(fallback.getTime())) return fallback.toISOString();
  return new Date().toISOString();
}

function firstLineType(block: string): string | null {
  const line = block.trim().split(/\n/)[0]?.trim() ?? '';
  if (!line) return null;
  const key = line.toLowerCase();
  if (TYPE_ALIASES[key]) return TYPE_ALIASES[key];
  for (const [alias, label] of Object.entries(TYPE_ALIASES)) {
    if (key.startsWith(alias)) return label;
  }
  // Accept unknown first-line types that look like transaction headers
  if (/^[A-Za-z][A-Za-z0-9 \-]{2,40}$/.test(line) && !/^(card|at|amount|balance):/i.test(line)) {
    return line;
  }
  return null;
}

function parseCardLine(value: string): { card?: string; paymentMethod?: string } {
  // Card:2997 ;Visa-Apple Pay
  const parts = value.split(';').map((p) => p.trim()).filter(Boolean);
  const cardMatch = parts[0]?.match(/(\d{3,6})/);
  const paymentMethod = parts.slice(1).join('; ').trim() || undefined;
  return {
    card: cardMatch?.[1],
    paymentMethod,
  };
}

function parseBlock(block: string): Omit<Transaction, 'id' | 'categoryId' | 'createdAt'> | null {
  const trimmed = block.trim();
  if (!trimmed) return null;

  const type = firstLineType(trimmed);
  if (!type) return null;

  const lines = trimmed.split(/\n/).map((l) => l.trim()).filter(Boolean);
  const fields: Record<string, string> = {};
  let dateLine: string | undefined;

  for (const line of lines.slice(1)) {
    const labeled = line.match(/^([A-Za-z]+)\s*:\s*(.+)$/);
    if (labeled) {
      fields[labeled[1].toLowerCase()] = labeled[2].trim();
      continue;
    }
    if (/^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(line)) {
      dateLine = line;
    }
  }

  const store = fields.at || fields.merchant || fields.location || 'Unknown';
  const amountInfo = parseAmount(fields.amount);
  if (!amountInfo) return null;

  const cardInfo = fields.card ? parseCardLine(fields.card) : {};

  return {
    type,
    store: store.trim(),
    storeKey: normalizeStoreKey(store),
    amount: amountInfo.amount,
    currency: amountInfo.currency,
    balance: parseBalance(fields.balance),
    card: cardInfo.card,
    paymentMethod: cardInfo.paymentMethod,
    date: parseAlrajhiDate(dateLine),
    raw: trimmed,
  };
}

export interface ParseResult {
  transactions: Omit<Transaction, 'id' | 'categoryId' | 'createdAt'>[];
  skipped: number;
}

/**
 * Split pasted SMS dump into Alrajhi transaction blocks and parse each.
 * Blocks are separated by blank lines or a new transaction type header.
 */
export function parseAlrajhiMessages(text: string): ParseResult {
  const normalized = text.replace(/\r\n/g, '\n').trim();
  if (!normalized) return { transactions: [], skipped: 0 };

  let chunks = normalized
    .split(/\n\s*\n+/)
    .map((c) => c.trim())
    .filter(Boolean);

  // If the user pasted a continuous dump without blank lines, split on type headers
  if (chunks.length === 1 && BLOCK_SPLIT.test(normalized)) {
    chunks = normalized
      .split(BLOCK_SPLIT)
      .map((c) => c.trim())
      .filter(Boolean);
  }

  const transactions: ParseResult['transactions'] = [];
  let skipped = 0;

  for (const chunk of chunks) {
    const parsed = parseBlock(chunk);
    if (parsed) transactions.push(parsed);
    else skipped += 1;
  }

  return { transactions, skipped };
}

export function toTransaction(
  partial: Omit<Transaction, 'id' | 'categoryId' | 'createdAt'>,
  categoryId: string | null
): Transaction {
  return {
    ...partial,
    id: uid(),
    categoryId,
    createdAt: new Date().toISOString(),
  };
}

/** Fingerprint to avoid importing the same SMS twice */
export function transactionFingerprint(
  t: Pick<Transaction, 'storeKey' | 'amount' | 'date' | 'type' | 'card'>
): string {
  return [t.type, t.storeKey, t.amount.toFixed(2), t.date, t.card ?? ''].join('|');
}
