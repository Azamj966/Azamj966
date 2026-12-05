import { AppData, Trip } from './types';
import { createParisTrip } from './data/parisTrip';

const STORAGE_KEY = 'voyage-planner-v3';
const PREV_KEYS = ['voyage-planner-v2', 'trip-planner-data'];

function defaultData(): AppData {
  const paris = createParisTrip();
  return {
    trips: [paris],
    activeTripId: paris.id,
    theme: 'dark',
  };
}

function normalizeTrip(trip: Trip): Trip {
  return {
    ...trip,
    createdAt: trip.createdAt || new Date().toISOString(),
    updatedAt: trip.updatedAt || new Date().toISOString(),
    coverTone: trip.coverTone || 'amber',
    tickets: (trip.tickets || []).map((t) => ({
      ...t,
      hasFile: Boolean(t.hasFile || t.fileName),
    })),
  };
}

function refreshParisSchedule(trip: Trip): Trip {
  const sample = createParisTrip();
  const hasFrankfurt = trip.days.some((d) =>
    d.places.some((p) => p.name.toLowerCase().includes('frankfurt'))
  );
  if (trip.name === 'Paris Escape' && !hasFrankfurt) {
    return {
      ...trip,
      destination: sample.destination,
      days: sample.days,
      updatedAt: new Date().toISOString(),
    };
  }
  return trip;
}

function parseStored(raw: string): AppData | null {
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.trips)) {
      return {
        trips: parsed.trips.map((t: Trip) => refreshParisSchedule(normalizeTrip(t))),
        activeTripId: parsed.activeTripId ?? parsed.trips[0]?.id ?? null,
        theme: parsed.theme === 'light' ? 'light' : 'dark',
      };
    }
    if (parsed?.id && parsed?.days) {
      const trip = refreshParisSchedule(normalizeTrip(parsed as Trip));
      return { trips: [trip], activeTripId: trip.id, theme: 'dark' };
    }
  } catch {
    return null;
  }
  return null;
}

export function loadAppData(): AppData {
  const current = localStorage.getItem(STORAGE_KEY);
  if (current) {
    const parsed = parseStored(current);
    if (parsed) return parsed;
  }

  for (const key of PREV_KEYS) {
    const legacy = localStorage.getItem(key);
    if (!legacy) continue;
    const migrated = parseStored(legacy);
    if (migrated) {
      saveAppData(migrated);
      return migrated;
    }
  }

  const fresh = defaultData();
  saveAppData(fresh);
  return fresh;
}

export function saveAppData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
