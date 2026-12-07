import { normalizeStoreKey, parseAlrajhiDate } from '../parser/alrajhi';
import type { Transaction } from '../types';

export type SheetPartial = Omit<Transaction, 'id' | 'categoryId' | 'createdAt'>;

type HeaderKey =
  | 'date'
  | 'description'
  | 'debit'
  | 'credit'
  | 'amount'
  | 'balance'
  | 'type'
  | 'merchant'
  | 'store'
  | 'card';

const HEADER_ALIASES: Record<HeaderKey, string[]> = {
  date: ['date', 'transaction date', 'txn date', 'posting date', 'التاريخ', 'تاريخ'],
  description: [
    'description',
    'details',
    'narration',
    'particulars',
    'transaction details',
    'البيان',
    'الوصف',
    'تفاصيل',
  ],
  debit: ['debit', 'withdrawal', 'money out', 'مدين', 'مسحوب', 'خصم'],
  credit: ['credit', 'deposit', 'money in', 'دائن', 'إيداع'],
  amount: ['amount', 'value', 'المبلغ', 'القيمة'],
  balance: ['balance', 'running balance', 'الرصيد'],
  type: ['type', 'transaction type', 'النوع'],
  merchant: ['merchant', 'payee', 'التاجر'],
  store: ['store', 'at', 'location', 'المتجر'],
  card: ['card', 'card number', 'البطاقة'],
};

type XlsxModule = typeof import('xlsx');

function matchHeader(raw: string): HeaderKey | null {
  const h = String(raw ?? '')
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  if (!h) return null;
  for (const [key, aliases] of Object.entries(HEADER_ALIASES) as [HeaderKey, string[]][]) {
    if (aliases.some((a) => h === a || h.includes(a))) return key;
  }
  return null;
}

function parseNumber(raw: unknown): number | undefined {
  if (raw == null || raw === '') return undefined;
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.abs(raw);
  const text = String(raw).replace(/,/g, '');
  const match = text.match(/-?\d+(?:\.\d+)?/);
  if (!match) return undefined;
  const n = Number(match[0]);
  return Number.isFinite(n) ? Math.abs(n) : undefined;
}

function excelDateToIso(XLSX: XlsxModule, value: unknown): string | null {
  if (value == null || value === '') return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) {
      const d = new Date(parsed.y, parsed.m - 1, parsed.d, parsed.H || 12, parsed.M || 0);
      return d.toISOString();
    }
  }
  const text = String(value).trim();
  if (!text) return null;
  if (/^\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}/.test(text)) {
    return parseAlrajhiDate(text.replace(/[.-]/g, '/'));
  }
  const fallback = new Date(text);
  if (!Number.isNaN(fallback.getTime())) return fallback.toISOString();
  return null;
}

const NOISE_PREFIXES = [
  /^pos\s*purchase\s*/i,
  /^purchase\s*/i,
  /^mada\s*(purchase)?\s*/i,
  /^e-?commerce\s*/i,
  /^atm\s*(withdrawal)?\s*/i,
  /^sadad\s*/i,
  /^transfer\s*(to|from)?\s*/i,
  /^card\s*payment\s*/i,
];

/** Pull a stable merchant/store label from a bank description. */
export function extractStoreFromDescription(description: string): string {
  let text = description.replace(/\s+/g, ' ').trim();
  if (!text) return 'Unknown';

  const atMatch = text.match(/\bAt\s*:\s*(.+)$/i);
  if (atMatch) return atMatch[1].trim().slice(0, 80);

  for (const re of NOISE_PREFIXES) {
    text = text.replace(re, '');
  }

  text = text
    .replace(/\b\d{6,}\b/g, ' ')
    .replace(/\b\d{2}\/\d{2}\/\d{2,4}\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return description.trim().slice(0, 80);
  return text.slice(0, 80);
}

function inferType(description: string, explicit?: string): string {
  if (explicit?.trim()) return explicit.trim();
  const d = description.toLowerCase();
  if (/pos/.test(d)) return 'PoS purchase';
  if (/mada|مدى/.test(d)) return 'mada purchase';
  if (/e-?commerce|online/.test(d)) return 'E-commerce';
  if (/atm|صراف/.test(d)) return 'ATM withdrawal';
  if (/sadad|سداد/.test(d)) return 'SADAD';
  if (/transfer|تحويل/.test(d)) return 'Transfer';
  return 'Purchase';
}

function mapHeaders(row: unknown[]): Partial<Record<HeaderKey, number>> {
  const map: Partial<Record<HeaderKey, number>> = {};
  row.forEach((cell, index) => {
    const key = matchHeader(String(cell ?? ''));
    if (key && map[key] == null) map[key] = index;
  });
  return map;
}

function findHeaderRow(
  rows: unknown[][]
): { headerIndex: number; map: Partial<Record<HeaderKey, number>> } | null {
  const limit = Math.min(rows.length, 30);
  for (let i = 0; i < limit; i++) {
    const map = mapHeaders(rows[i] ?? []);
    const hasDate = map.date != null;
    const hasDesc = map.description != null || map.merchant != null || map.store != null;
    const hasMoney = map.debit != null || map.credit != null || map.amount != null;
    if (hasDate && hasDesc && hasMoney) {
      return { headerIndex: i, map };
    }
  }
  return null;
}

function rowToPartial(
  XLSX: XlsxModule,
  row: unknown[],
  map: Partial<Record<HeaderKey, number>>
): SheetPartial | null {
  const get = (key: HeaderKey) => (map[key] != null ? row[map[key] as number] : undefined);

  const description = String(
    get('description') ?? get('merchant') ?? get('store') ?? ''
  ).trim();
  if (!description) return null;

  if (
    /opening\s+balance|closing\s+balance|رصيد\s*الافتتاح|رصيد\s*الختام/i.test(
      description
    )
  ) {
    return null;
  }

  const debit = parseNumber(get('debit'));
  const credit = parseNumber(get('credit'));
  const plainAmount = parseNumber(get('amount'));

  let amount: number | undefined;
  if (debit && debit > 0) {
    amount = debit;
  } else if (credit && credit > 0 && !debit) {
    return null;
  } else if (plainAmount && plainAmount > 0) {
    amount = plainAmount;
  }

  if (!amount || amount <= 0) return null;

  const dateIso = excelDateToIso(XLSX, get('date'));
  if (!dateIso) return null;

  const storeRaw = String(get('store') ?? get('merchant') ?? '').trim();
  const store = storeRaw || extractStoreFromDescription(description);
  const balance = parseNumber(get('balance'));
  const card = String(get('card') ?? '').replace(/\D/g, '').slice(-4) || undefined;
  const typeHint = String(get('type') ?? '').trim();

  return {
    type: inferType(description, typeHint || undefined),
    store,
    storeKey: normalizeStoreKey(store),
    amount,
    currency: 'SAR',
    balance,
    card,
    date: dateIso,
    raw: description,
  };
}

export interface SpreadsheetParseResult {
  transactions: SheetPartial[];
  skipped: number;
  scanned: number;
  sheetName: string;
}

function parseRows(
  XLSX: XlsxModule,
  rows: unknown[][],
  sheetName: string
): SpreadsheetParseResult {
  const header = findHeaderRow(rows);
  if (!header) {
    return { transactions: [], skipped: rows.length, scanned: rows.length, sheetName };
  }

  const transactions: SheetPartial[] = [];
  let skipped = 0;
  let scanned = 0;

  for (let i = header.headerIndex + 1; i < rows.length; i++) {
    const row = rows[i] ?? [];
    if (!row.some((c) => String(c ?? '').trim())) continue;
    scanned += 1;
    const partial = rowToPartial(XLSX, row, header.map);
    if (partial) transactions.push(partial);
    else skipped += 1;
  }

  return { transactions, skipped, scanned, sheetName };
}

/** Parse .xlsx / .xls / .csv ArrayBuffer into expense rows. */
export async function parseSpreadsheetBuffer(
  buffer: ArrayBuffer
): Promise<SpreadsheetParseResult> {
  const XLSX = await import('xlsx');
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    return { transactions: [], skipped: 0, scanned: 0, sheetName: '' };
  }
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: true,
  }) as unknown[][];
  return parseRows(XLSX, rows, sheetName);
}

export async function parseCsvText(text: string): Promise<SpreadsheetParseResult> {
  const XLSX = await import('xlsx');
  const workbook = XLSX.read(text, { type: 'string', cellDates: true });
  const sheetName = workbook.SheetNames[0] || 'Sheet1';
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: false,
  }) as unknown[][];
  return parseRows(XLSX, rows, sheetName);
}
