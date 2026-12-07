import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import {
  extractStoreFromDescription,
  parseCsvText,
  parseSpreadsheetBuffer,
} from './spreadsheet';

describe('extractStoreFromDescription', () => {
  it('strips PoS purchase prefixes', () => {
    expect(extractStoreFromDescription('PoS purchase Centrepoi Riyadh')).toBe(
      'Centrepoi Riyadh'
    );
  });

  it('reads At: merchant', () => {
    expect(extractStoreFromDescription('Something At: Jarir Bookstore')).toBe(
      'Jarir Bookstore'
    );
  });
});

describe('parseCsvText', () => {
  it('imports debit rows and skips credits', async () => {
    const csv = [
      'Date,Description,Debit,Credit,Balance',
      '07/12/2026,PoS purchase Centrepoi,68,,42.28',
      '08/12/2026,Salary transfer,,5000,5042.28',
      '08/12/2026,mada Jarir Bookstore,199,,4843.28',
    ].join('\n');

    const result = await parseCsvText(csv);
    expect(result.transactions).toHaveLength(2);
    expect(result.transactions[0]).toMatchObject({
      store: 'Centrepoi',
      amount: 68,
      currency: 'SAR',
    });
    expect(result.transactions[1].store.toLowerCase()).toContain('jarir');
    expect(result.transactions[1].amount).toBe(199);
  });

  it('supports Arabic headers', async () => {
    const csv = [
      'التاريخ,البيان,مدين,دائن,الرصيد',
      '07/12/2026,شراء مدى البقالة,45,,100',
    ].join('\n');
    const result = await parseCsvText(csv);
    expect(result.transactions).toHaveLength(1);
    expect(result.transactions[0].amount).toBe(45);
  });
});

describe('parseSpreadsheetBuffer', () => {
  it('reads an xlsx workbook', async () => {
    const rows = [
      ['Date', 'Description', 'Debit', 'Credit', 'Balance'],
      ['07/12/2026', 'PoS purchase Centrepoi', 68, '', 42.28],
      ['08/12/2026', 'Opening balance', '', '', 100],
    ];
    const sheet = XLSX.utils.aoa_to_sheet(rows);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, 'Transactions');
    const buffer = XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;

    const result = await parseSpreadsheetBuffer(buffer);
    expect(result.transactions).toHaveLength(1);
    expect(result.transactions[0].amount).toBe(68);
    expect(result.sheetName).toBe('Transactions');
  });
});
