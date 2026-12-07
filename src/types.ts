export type CategoryId = string;

export interface Category {
  id: CategoryId;
  name: string;
  color: string;
}

export interface Transaction {
  id: string;
  type: string;
  store: string;
  storeKey: string;
  amount: number;
  currency: string;
  balance?: number;
  card?: string;
  paymentMethod?: string;
  date: string; // ISO
  raw: string;
  categoryId: CategoryId | null;
  createdAt: string;
}

/** Normalized store name → category id */
export type StoreRules = Record<string, CategoryId>;

export interface AppData {
  transactions: Transaction[];
  categories: Category[];
  storeRules: StoreRules;
  version: 1;
}

export type Tab = 'home' | 'transactions' | 'import' | 'categories';
