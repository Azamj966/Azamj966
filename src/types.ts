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
  days: Day[];
  expenses: Expense[];
  tickets: Ticket[];
}
