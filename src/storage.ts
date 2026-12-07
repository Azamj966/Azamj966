import type { AppData, Category } from './types';

const STORAGE_KEY = 'masarif-v1';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & drinks', color: '#2F6F4E' },
  { id: 'groceries', name: 'Groceries', color: '#3D8B6E' },
  { id: 'transport', name: 'Transport', color: '#1F4E79' },
  { id: 'shopping', name: 'Shopping', color: '#8B5E3C' },
  { id: 'bills', name: 'Bills & utilities', color: '#6B4C9A' },
  { id: 'health', name: 'Health', color: '#B85C38' },
  { id: 'entertainment', name: 'Entertainment', color: '#2C6E8A' },
  { id: 'other', name: 'Other', color: '#5C6B63' },
];

export function createEmptyData(): AppData {
  return {
    version: 1,
    transactions: [],
    categories: DEFAULT_CATEGORIES,
    storeRules: {},
  };
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyData();
    const parsed = JSON.parse(raw) as AppData;
    if (parsed.version !== 1 || !Array.isArray(parsed.transactions)) {
      return createEmptyData();
    }
    return {
      version: 1,
      transactions: parsed.transactions ?? [],
      categories:
        parsed.categories?.length > 0 ? parsed.categories : DEFAULT_CATEGORIES,
      storeRules: parsed.storeRules ?? {},
    };
  } catch {
    return createEmptyData();
  }
}

export function saveAppData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
