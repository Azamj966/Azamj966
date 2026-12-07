import { describe, expect, it } from 'vitest';
import {
  normalizeStoreKey,
  parseAlrajhiDate,
  parseAlrajhiMessages,
  transactionFingerprint,
} from './alrajhi';

const SAMPLE = `PoS purchase
Card:2997 ;Visa-Apple Pay
At: Centrepoi
Amount:68 SAR
Balance: 42.28 SAR
7/12/26 20:13`;

const SAMPLE_TWO = `PoS purchase
Card:2997 ;Visa-Apple Pay
At: Centrepoi
Amount:68 SAR
Balance: 42.28 SAR
7/12/26 20:13

PoS purchase
Card:2997 ;Visa-Apple Pay
At: Starbucks
Amount:24.5 SAR
Balance: 17.78 SAR
7/12/26 21:02`;

describe('parseAlrajhiMessages', () => {
  it('parses a single PoS purchase SMS', () => {
    const { transactions, skipped } = parseAlrajhiMessages(SAMPLE);
    expect(skipped).toBe(0);
    expect(transactions).toHaveLength(1);
    expect(transactions[0]).toMatchObject({
      type: 'PoS purchase',
      store: 'Centrepoi',
      storeKey: 'centrepoi',
      amount: 68,
      currency: 'SAR',
      balance: 42.28,
      card: '2997',
      paymentMethod: 'Visa-Apple Pay',
    });
  });

  it('parses multiple messages separated by blank lines', () => {
    const { transactions } = parseAlrajhiMessages(SAMPLE_TWO);
    expect(transactions).toHaveLength(2);
    expect(transactions[1].store).toBe('Starbucks');
    expect(transactions[1].amount).toBe(24.5);
  });

  it('parses continuous dump without blank lines', () => {
    const dump = `${SAMPLE}\nPoS purchase\nCard:1234 ;mada\nAt: Jarir\nAmount:199 SAR\n8/12/26 10:00`;
    const { transactions } = parseAlrajhiMessages(dump);
    expect(transactions.length).toBeGreaterThanOrEqual(2);
    expect(transactions.some((t) => t.store === 'Jarir')).toBe(true);
  });
});

describe('normalizeStoreKey', () => {
  it('normalizes casing and spaces', () => {
    expect(normalizeStoreKey('  Centre  Poi ')).toBe('centre poi');
  });
});

describe('parseAlrajhiDate', () => {
  it('parses D/M/YY HH:mm as local date', () => {
    const iso = parseAlrajhiDate('7/12/26 20:13');
    const d = new Date(iso);
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(11); // December
    expect(d.getDate()).toBe(7);
    expect(d.getHours()).toBe(20);
    expect(d.getMinutes()).toBe(13);
  });
});

describe('transactionFingerprint', () => {
  it('is stable for identical fields', () => {
    const a = {
      type: 'PoS purchase',
      storeKey: 'centrepoi',
      amount: 68,
      date: '2026-12-07T17:13:00.000Z',
      card: '2997',
    };
    expect(transactionFingerprint(a)).toBe(transactionFingerprint({ ...a }));
  });
});
