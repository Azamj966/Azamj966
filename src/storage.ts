import { Trip } from './types';

const STORAGE_KEY = 'trip-planner-data';

export const saveTrip = (trip: Trip): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trip));
};

export const loadTrip = (): Trip | null => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

export const clearTrip = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};
