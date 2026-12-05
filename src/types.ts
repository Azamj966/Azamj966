export interface Attraction {
  id: string;
  name: string;
  time: string;
  locationLink?: string;
  notes?: string;
}

export interface Place {
  id: string;
  name: string;
  time: string;
  attractions: Attraction[];
  locationLink?: string;
  notes?: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  date: string;
  placeId?: string;
}

export interface Ticket {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  placeId?: string;
  date: string;
  fileName?: string;
  fileMime?: string;
  hasFile?: boolean;
}

export interface Day {
  id: string;
  date: string;
  title: string;
  places: Place[];
}

export interface Trip {
  id: string;
  name: string;
  destination?: string;
  coverTone?: 'amber' | 'teal' | 'rose' | 'slate';
  days: Day[];
  expenses: Expense[];
  tickets: Ticket[];
  createdAt: string;
  updatedAt: string;
}

export interface AppData {
  trips: Trip[];
  activeTripId: string | null;
  theme: 'dark' | 'light';
}

export type Tab = 'timeline' | 'tickets' | 'expenses';
