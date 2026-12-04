import { AppData, Trip } from './types';
import { createParisTrip } from './data/parisTrip';

const STORAGE_KEY = 'voyage-planner-v2';
const LEGACY_KEY = 'trip-planner-data';

function defaultData(): AppData {
  const paris = createParisTrip();
  return {
    trips: [paris],
    activeTripId: paris.id,
    theme: 'dark',
  };
}

function migrateLegacy(): AppData | null {
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (!legacy) return null;
  try {
    const trip = JSON.parse(legacy) as Trip;
    if (!trip?.id) return null;
    const migrated: Trip = {
      ...trip,
      createdAt: trip.createdAt || new Date().toISOString(),
      updatedAt: trip.updatedAt || new Date().toISOString(),
      coverTone: trip.coverTone || 'amber',
    };
    return {
      trips: [migrated],
      activeTripId: migrated.id,
      theme: 'dark',
    };
  } catch {
    return null;
  }
}

export function loadAppData(): AppData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as AppData;
      if (Array.isArray(parsed.trips)) {
        return {
          trips: parsed.trips,
          activeTripId: parsed.activeTripId ?? parsed.trips[0]?.id ?? null,
          theme: parsed.theme === 'light' ? 'light' : 'dark',
        };
      }
    } catch {
      // fall through
    }
  }

  const migrated = migrateLegacy();
  if (migrated) {
    saveAppData(migrated);
    return migrated;
  }

  const fresh = defaultData();
  saveAppData(fresh);
  return fresh;
}

export function saveAppData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
