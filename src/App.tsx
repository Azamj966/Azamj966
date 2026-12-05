import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  DollarSign,
  ExternalLink,
  FileText,
  MapPin,
  Moon,
  Pencil,
  Plus,
  Sun,
  Ticket as TicketIcon,
  Trash2,
  X,
} from 'lucide-react';
import { Attraction, Day, Expense, Place, Tab, Ticket, Trip } from './types';
import { loadAppData, saveAppData } from './storage';
import { createEmptyTrip, createParisTrip } from './data/parisTrip';
import { isSafeLocationUrl, sanitizeLocationUrl } from './utils/url';
import { deleteTicketFile, openTicketFile, saveTicketFile } from './ticketFiles';

type View = 'home' | 'trip';

const toneGradients: Record<NonNullable<Trip['coverTone']>, string> = {
  amber: 'from-amber-500/30 via-orange-400/10 to-transparent',
  teal: 'from-teal-400/30 via-cyan-500/10 to-transparent',
  rose: 'from-rose-400/30 via-fuchsia-500/10 to-transparent',
  slate: 'from-slate-300/25 via-blue-400/10 to-transparent',
};

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export default function App() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [view, setView] = useState<View>('home');
  const [tab, setTab] = useState<Tab>('timeline');
  const [ready, setReady] = useState(false);

  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());
  const [expandedPlaces, setExpandedPlaces] = useState<Set<string>>(new Set());

  const [showNewTrip, setShowNewTrip] = useState(false);
  const [showAddDay, setShowAddDay] = useState(false);
  const [editingDay, setEditingDay] = useState<Day | null>(null);
  const [showAddPlace, setShowAddPlace] = useState<string | null>(null);
  const [editingPlace, setEditingPlace] = useState<{ dayId: string; place: Place } | null>(null);
  const [showAddAttraction, setShowAddAttraction] = useState<string | null>(null);
  const [editingAttraction, setEditingAttraction] = useState<{
    dayId: string;
    placeId: string;
    attraction: Attraction;
  } | null>(null);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddTicket, setShowAddTicket] = useState(false);

  useEffect(() => {
    const data = loadAppData();
    setTrips(data.trips);
    setActiveTripId(data.activeTripId);
    setTheme(data.theme);
    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#07090d' : '#f3efe7'
    );
  }, [theme]);

  useEffect(() => {
    if (!ready) return;
    saveAppData({ trips, activeTripId, theme });
  }, [trips, activeTripId, theme, ready]);

  const activeTrip = useMemo(
    () => trips.find((t) => t.id === activeTripId) ?? null,
    [trips, activeTripId]
  );

  const updateTrip = (tripId: string, updater: (trip: Trip) => Trip) => {
    setTrips((prev) =>
      prev.map((trip) =>
        trip.id === tripId
          ? { ...updater(trip), updatedAt: new Date().toISOString() }
          : trip
      )
    );
  };

  const openTrip = (id: string) => {
    setActiveTripId(id);
    setView('trip');
    setTab('timeline');
    const trip = trips.find((t) => t.id === id);
    if (trip) {
      setExpandedDays(new Set(trip.days.map((d) => d.id)));
      setExpandedPlaces(
        new Set(
          trip.days.flatMap((d) =>
            d.places.filter((p) => p.attractions.length > 0).map((p) => p.id)
          )
        )
      );
    }
  };

  const addTrip = (name: string, destination: string, useParisSample: boolean) => {
    const trip = useParisSample ? createParisTrip() : createEmptyTrip(name, destination);
    if (!useParisSample) {
      trip.name = name.trim() || 'Untitled Trip';
      trip.destination = destination.trim() || undefined;
    } else if (name.trim()) {
      trip.name = name.trim();
    }
    setTrips((prev) => [trip, ...prev]);
    setActiveTripId(trip.id);
    setShowNewTrip(false);
    setView('trip');
    setExpandedDays(new Set(trip.days.map((d) => d.id)));
    setExpandedPlaces(
      new Set(
        trip.days.flatMap((d) =>
          d.places.filter((p) => p.attractions.length > 0).map((p) => p.id)
        )
      )
    );
  };

  const deleteTrip = (id: string) => {
    if (!confirm('Delete this trip?')) return;
    setTrips((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (activeTripId === id) {
        setActiveTripId(next[0]?.id ?? null);
        setView('home');
      }
      return next;
    });
  };

  const addDay = (title: string, date: string) => {
    if (!activeTrip) return;
    const day: Day = { id: uid(), title, date, places: [] };
    updateTrip(activeTrip.id, (t) => ({ ...t, days: [...t.days, day] }));
    setExpandedDays((prev) => new Set(prev).add(day.id));
    setShowAddDay(false);
  };

  const addPlace = (dayId: string, name: string, time: string, locationLink?: string, notes?: string) => {
    if (!activeTrip) return;
    const place: Place = {
      id: uid(),
      name,
      time,
      notes,
      locationLink: sanitizeLocationUrl(locationLink),
      attractions: [],
    };
    updateTrip(activeTrip.id, (t) => ({
      ...t,
      days: t.days.map((d) => (d.id === dayId ? { ...d, places: [...d.places, place] } : d)),
    }));
    setExpandedPlaces((prev) => new Set(prev).add(place.id));
    setShowAddPlace(null);
  };

  const addAttraction = (
    dayId: string,
    placeId: string,
    name: string,
    time: string,
    locationLink?: string,
    notes?: string
  ) => {
    if (!activeTrip) return;
    const attraction: Attraction = {
      id: uid(),
      name,
      time,
      notes,
      locationLink: sanitizeLocationUrl(locationLink),
    };
    updateTrip(activeTrip.id, (t) => ({
      ...t,
      days: t.days.map((d) =>
        d.id !== dayId
          ? d
          : {
              ...d,
              places: d.places.map((p) =>
                p.id === placeId ? { ...p, attractions: [...p.attractions, attraction] } : p
              ),
            }
      ),
    }));
    setShowAddAttraction(null);
  };

  const addExpense = (
    description: string,
    amount: number,
    currency: string,
    category: string,
    date: string
  ) => {
    if (!activeTrip) return;
    const expense: Expense = { id: uid(), description, amount, currency, category, date };
    updateTrip(activeTrip.id, (t) => ({ ...t, expenses: [...t.expenses, expense] }));
    setShowAddExpense(false);
  };

  const addTicket = async (
    title: string,
    description: string,
    date: string,
    file?: File | null
  ) => {
    if (!activeTrip) return;
    const id = uid();
    try {
      if (file) await saveTicketFile(id, file);
      const ticket: Ticket = {
        id,
        title,
        description,
        date,
        fileName: file?.name,
        fileMime: file?.type || undefined,
        hasFile: Boolean(file),
      };
      updateTrip(activeTrip.id, (t) => ({ ...t, tickets: [...t.tickets, ticket] }));
      setShowAddTicket(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not save ticket file');
    }
  };

  const updateDay = (dayId: string, title: string, date: string) => {
    if (!activeTrip) return;
    updateTrip(activeTrip.id, (t) => ({
      ...t,
      days: t.days.map((d) => (d.id === dayId ? { ...d, title, date } : d)),
    }));
    setEditingDay(null);
  };

  const updatePlace = (
    dayId: string,
    placeId: string,
    name: string,
    time: string,
    locationLink?: string,
    notes?: string
  ) => {
    if (!activeTrip) return;
    updateTrip(activeTrip.id, (t) => ({
      ...t,
      days: t.days.map((d) =>
        d.id === dayId
          ? {
              ...d,
              places: d.places.map((p) =>
                p.id === placeId
                  ? {
                      ...p,
                      name,
                      time,
                      notes,
                      locationLink: sanitizeLocationUrl(locationLink),
                    }
                  : p
              ),
            }
          : d
      ),
    }));
    setEditingPlace(null);
  };

  const updateAttraction = (
    dayId: string,
    placeId: string,
    attractionId: string,
    name: string,
    time: string,
    locationLink?: string,
    notes?: string
  ) => {
    if (!activeTrip) return;
    updateTrip(activeTrip.id, (t) => ({
      ...t,
      days: t.days.map((d) =>
        d.id !== dayId
          ? d
          : {
              ...d,
              places: d.places.map((p) =>
                p.id !== placeId
                  ? p
                  : {
                      ...p,
                      attractions: p.attractions.map((a) =>
                        a.id === attractionId
                          ? {
                              ...a,
                              name,
                              time,
                              notes,
                              locationLink: sanitizeLocationUrl(locationLink),
                            }
                          : a
                      ),
                    }
              ),
            }
      ),
    }));
    setEditingAttraction(null);
  };

  const deleteDay = (dayId: string) => {
    if (!activeTrip || !confirm('Delete this day?')) return;
    updateTrip(activeTrip.id, (t) => ({ ...t, days: t.days.filter((d) => d.id !== dayId) }));
  };

  const deletePlace = (dayId: string, placeId: string) => {
    if (!activeTrip || !confirm('Delete this place?')) return;
    updateTrip(activeTrip.id, (t) => ({
      ...t,
      days: t.days.map((d) =>
        d.id === dayId ? { ...d, places: d.places.filter((p) => p.id !== placeId) } : d
      ),
    }));
  };

  const deleteAttraction = (dayId: string, placeId: string, attractionId: string) => {
    if (!activeTrip || !confirm('Delete this stop?')) return;
    updateTrip(activeTrip.id, (t) => ({
      ...t,
      days: t.days.map((d) =>
        d.id !== dayId
          ? d
          : {
              ...d,
              places: d.places.map((p) =>
                p.id === placeId
                  ? { ...p, attractions: p.attractions.filter((a) => a.id !== attractionId) }
                  : p
              ),
            }
      ),
    }));
  };

  const deleteExpense = (id: string) => {
    if (!activeTrip || !confirm('Delete this expense?')) return;
    updateTrip(activeTrip.id, (t) => ({ ...t, expenses: t.expenses.filter((e) => e.id !== id) }));
  };

  const deleteTicket = async (id: string) => {
    if (!activeTrip || !confirm('Delete this ticket?')) return;
    try {
      await deleteTicketFile(id);
    } catch {
      // ignore missing file store entries
    }
    updateTrip(activeTrip.id, (t) => ({ ...t, tickets: t.tickets.filter((x) => x.id !== id) }));
  };

  const viewTicketFile = async (ticket: Ticket) => {
    try {
      await openTicketFile(ticket.id, ticket.fileName);
    } catch {
      alert('No PDF found for this ticket. Add one when creating a ticket.');
    }
  };

  const attachTicketFile = async (ticketId: string, file: File) => {
    if (!activeTrip) return;
    try {
      await saveTicketFile(ticketId, file);
      updateTrip(activeTrip.id, (t) => ({
        ...t,
        tickets: t.tickets.map((ticket) =>
          ticket.id === ticketId
            ? {
                ...ticket,
                fileName: file.name,
                fileMime: file.type || undefined,
                hasFile: true,
              }
            : ticket
        ),
      }));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Could not upload file');
    }
  };

  const toggleDay = (id: string) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePlace = (id: string) => {
    setExpandedPlaces((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--muted)]">
        Opening Voyage…
      </div>
    );
  }

  if (view === 'home') {
    return (
      <div className="min-h-screen pb-10">
        <header className="px-5 pt-10 pb-6 animate-rise">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] tracking-[0.28em] uppercase text-[var(--accent)] mb-3">
                Voyage
              </p>
              <h1 className="display text-4xl leading-none text-[var(--text)] max-w-[12ch]">
                Plan every stop.
              </h1>
              <p className="mt-3 text-sm text-[var(--muted)] max-w-[28ch]">
                Timelines, tickets, and spend — for every trip you take.
              </p>
            </div>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="mt-1 rounded-full border border-[var(--line)] p-3 text-[var(--muted)] hover:text-[var(--text)] transition"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        <section className="px-5 stagger space-y-3">
          {trips.map((trip) => {
            const stops = trip.days.reduce((n, d) => n + d.places.length, 0);
            return (
              <button
                key={trip.id}
                onClick={() => openTrip(trip.id)}
                className={`relative w-full overflow-hidden rounded-3xl surface text-left p-5 shadow-[var(--shadow)] transition hover:scale-[1.01] active:scale-[0.99]`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${toneGradients[trip.coverTone || 'amber']}`}
                />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="display text-2xl">{trip.name}</h2>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {trip.destination || 'No destination yet'}
                      </p>
                    </div>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTrip(trip.id);
                      }}
                      className="rounded-full p-2 text-[var(--muted)] hover:text-[var(--danger)] hover:bg-black/10"
                      role="button"
                      aria-label="Delete trip"
                    >
                      <Trash2 size={16} />
                    </span>
                  </div>
                  <div className="mt-5 flex gap-4 text-xs text-[var(--muted)]">
                    <span>{trip.days.length} days</span>
                    <span>{stops} places</span>
                    <span>
                      {trip.tickets.length} ticket{trip.tickets.length === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          <button
            onClick={() => setShowNewTrip(true)}
            className="w-full rounded-3xl border border-dashed border-[var(--accent)]/50 px-5 py-5 text-[var(--accent)] flex items-center justify-center gap-2 hover:bg-[var(--accent-soft)] transition"
          >
            <Plus size={18} />
            New trip
          </button>
        </section>

        {showNewTrip && (
          <NewTripModal onClose={() => setShowNewTrip(false)} onAdd={addTrip} />
        )}
      </div>
    );
  }

  if (!activeTrip) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-[var(--muted)]">No trip selected.</p>
        <button
          onClick={() => setView('home')}
          className="rounded-2xl bg-[var(--accent)] text-[#1a1208] px-5 py-3 font-semibold"
        >
          Back to trips
        </button>
      </div>
    );
  }

  const totalExpenses = activeTrip.expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="min-h-screen pb-28">
      <header className="sticky top-0 z-20 px-4 pt-4 pb-3 bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-xl border-b border-[var(--line)]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setView('home')}
            className="rounded-full border border-[var(--line)] p-2.5 text-[var(--muted)] hover:text-[var(--text)]"
            aria-label="Back to trips"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] tracking-[0.22em] uppercase text-[var(--accent)]">Voyage</p>
            <h1 className="display text-xl truncate">{activeTrip.name}</h1>
          </div>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="rounded-full border border-[var(--line)] p-2.5 text-[var(--muted)]"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        <nav className="mt-4 flex gap-1 rounded-2xl bg-[var(--bg-soft)] p-1">
          {(
            [
              { id: 'timeline', label: 'Timeline', icon: Calendar },
              { id: 'tickets', label: 'Tickets', icon: TicketIcon },
              { id: 'expenses', label: 'Spend', icon: DollarSign },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex-1 rounded-xl py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition ${
                tab === id
                  ? 'bg-[var(--bg-elevated)] text-[var(--text)] shadow-sm'
                  : 'text-[var(--muted)]'
              }`}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="px-4 pt-5 animate-fade">
        {tab === 'timeline' && (
          <div className="space-y-4">
            {activeTrip.destination && (
              <p className="text-sm text-[var(--muted)] px-1 flex items-center gap-2">
                <span className="glow-dot inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                {activeTrip.destination}
              </p>
            )}

            {activeTrip.days.map((day) => {
              const open = expandedDays.has(day.id);
              return (
                <section key={day.id} className="rounded-3xl surface overflow-hidden">
                  <button
                    onClick={() => toggleDay(day.id)}
                    className="w-full px-4 py-4 flex items-center gap-3 text-left"
                  >
                    {open ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    <div className="flex-1 min-w-0">
                      <h2 className="display text-lg">{day.title}</h2>
                      <p className="text-xs text-[var(--muted)] mt-0.5">{day.date}</p>
                    </div>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingDay(day);
                      }}
                      className="p-2 rounded-full text-[var(--muted)] hover:text-[var(--accent)]"
                      role="button"
                      aria-label="Edit day"
                    >
                      <Pencil size={14} />
                    </span>
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteDay(day.id);
                      }}
                      className="p-2 rounded-full text-[var(--muted)] hover:text-[var(--danger)]"
                      role="button"
                      aria-label="Delete day"
                    >
                      <Trash2 size={14} />
                    </span>
                  </button>

                  {open && (
                    <div className="px-4 pb-4 timeline-rail space-y-3">
                      {day.places.map((place) => {
                        const placeOpen = expandedPlaces.has(place.id);
                        return (
                          <div key={place.id} className="ml-1 pl-6 relative">
                            <span className="absolute left-[7px] top-4 h-2.5 w-2.5 rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]" />
                            <div className="rounded-2xl bg-[var(--bg-soft)]/70 border border-[var(--line)] overflow-hidden">
                              <button
                                onClick={() => togglePlace(place.id)}
                                className="w-full px-3.5 py-3 flex items-start gap-2 text-left"
                              >
                                <MapPin size={16} className="mt-0.5 text-[var(--accent)] shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium text-sm">{place.name}</div>
                                  <div className="text-[11px] text-[var(--muted)] mt-1 flex items-center gap-1">
                                    <Clock size={11} />
                                    {place.time}
                                  </div>
                                  {place.notes && (
                                    <p className="text-[11px] text-[var(--muted)] mt-1 italic">
                                      {place.notes}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center gap-1">
                                  {place.locationLink && isSafeLocationUrl(place.locationLink) && (
                                    <a
                                      href={place.locationLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="p-1.5 rounded-full hover:bg-black/10 text-[var(--teal)]"
                                    >
                                      <ExternalLink size={14} />
                                    </a>
                                  )}
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingPlace({ dayId: day.id, place });
                                    }}
                                    className="p-1.5 rounded-full text-[var(--muted)] hover:text-[var(--accent)]"
                                    role="button"
                                    aria-label="Edit place"
                                  >
                                    <Pencil size={13} />
                                  </span>
                                  <span
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deletePlace(day.id, place.id);
                                    }}
                                    className="p-1.5 rounded-full text-[var(--muted)] hover:text-[var(--danger)]"
                                    role="button"
                                    aria-label="Delete place"
                                  >
                                    <Trash2 size={13} />
                                  </span>
                                </div>
                              </button>

                              {placeOpen && (
                                <div className="px-3.5 pb-3 space-y-2 border-t border-[var(--line)] pt-2">
                                  {place.attractions.map((attraction) => (
                                    <div
                                      key={attraction.id}
                                      className="pl-3 border-l border-[var(--accent)]/40 flex items-start justify-between gap-2"
                                    >
                                      <div>
                                        <div className="text-sm">{attraction.name}</div>
                                        <div className="text-[11px] text-[var(--muted)] mt-0.5 flex items-center gap-1">
                                          <Clock size={10} />
                                          {attraction.time}
                                        </div>
                                        {attraction.notes && (
                                          <p className="text-[11px] text-[var(--muted)] italic mt-0.5">
                                            {attraction.notes}
                                          </p>
                                        )}
                                        {attraction.locationLink &&
                                          isSafeLocationUrl(attraction.locationLink) && (
                                            <a
                                              href={attraction.locationLink}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="text-[11px] text-[var(--teal)] inline-flex items-center gap-1 mt-1"
                                            >
                                              <ExternalLink size={10} />
                                              Open map
                                            </a>
                                          )}
                                      </div>
                                      <div className="flex items-center gap-0.5">
                                        <button
                                          onClick={() =>
                                            setEditingAttraction({
                                              dayId: day.id,
                                              placeId: place.id,
                                              attraction,
                                            })
                                          }
                                          className="p-1 text-[var(--muted)] hover:text-[var(--accent)]"
                                          aria-label="Edit stop"
                                        >
                                          <Pencil size={12} />
                                        </button>
                                        <button
                                          onClick={() =>
                                            deleteAttraction(day.id, place.id, attraction.id)
                                          }
                                          className="p-1 text-[var(--muted)] hover:text-[var(--danger)]"
                                          aria-label="Delete stop"
                                        >
                                          <Trash2 size={12} />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                  <button
                                    onClick={() => setShowAddAttraction(place.id)}
                                    className="w-full text-xs text-[var(--accent)] py-2 rounded-xl hover:bg-[var(--accent-soft)] flex items-center justify-center gap-1"
                                  >
                                    <Plus size={14} />
                                    Add stop in {place.name}
                                  </button>
                                </div>
                              )}

                              {!placeOpen && place.attractions.length > 0 && (
                                <div className="px-3.5 pb-3 text-[11px] text-[var(--muted)]">
                                  {place.attractions.length} stops inside — tap to expand
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      <button
                        onClick={() => setShowAddPlace(day.id)}
                        className="ml-6 w-[calc(100%-1.5rem)] py-2.5 text-sm text-[var(--accent)] border border-dashed border-[var(--accent)]/40 rounded-2xl flex items-center justify-center gap-1 hover:bg-[var(--accent-soft)]"
                      >
                        <Plus size={15} />
                        Add place
                      </button>
                    </div>
                  )}
                </section>
              );
            })}

            <button
              onClick={() => setShowAddDay(true)}
              className="w-full py-3.5 rounded-2xl bg-[var(--accent)] text-[#1a1208] font-semibold flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(232,165,75,0.25)]"
            >
              <Plus size={18} />
              Add day
            </button>
          </div>
        )}

        {tab === 'tickets' && (
          <div className="space-y-3">
            {activeTrip.tickets.length === 0 && (
              <EmptyState
                title="No tickets yet"
                body="Upload boarding passes and train PDFs, then open them offline."
              />
            )}
            {activeTrip.tickets.map((ticket) => (
              <article key={ticket.id} className="rounded-3xl surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-medium">{ticket.title}</h3>
                    {ticket.description && (
                      <p className="text-sm text-[var(--muted)] mt-1">{ticket.description}</p>
                    )}
                    <p className="text-xs text-[var(--accent)] mt-2">{ticket.date}</p>
                    {ticket.hasFile ? (
                      <button
                        onClick={() => viewTicketFile(ticket)}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--teal)]"
                      >
                        <FileText size={14} />
                        Open {ticket.fileName || 'PDF'}
                      </button>
                    ) : (
                      <label className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--accent)] cursor-pointer">
                        <FileText size={14} />
                        Upload PDF
                        <input
                          type="file"
                          accept="application/pdf,image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void attachTicketFile(ticket.id, file);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    )}
                  </div>
                  <button
                    onClick={() => void deleteTicket(ticket.id)}
                    className="p-2 text-[var(--muted)] hover:text-[var(--danger)]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
            <button
              onClick={() => setShowAddTicket(true)}
              className="w-full py-3.5 rounded-2xl bg-[var(--accent)] text-[#1a1208] font-semibold flex items-center justify-center gap-2"
            >
              <Plus size={18} />
              Add ticket
            </button>
          </div>
        )}

        {tab === 'expenses' && (
          <div className="space-y-3">
            <div className="rounded-3xl surface p-5 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/20 to-transparent" />
              <div className="relative">
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Total spend</p>
                <p className="display text-4xl mt-2">€{totalExpenses.toFixed(2)}</p>
              </div>
            </div>
            {activeTrip.expenses.map((expense) => (
              <article key={expense.id} className="rounded-3xl surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium">{expense.description}</h3>
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-lg font-semibold text-[var(--accent)]">
                        {expense.currency}
                        {expense.amount.toFixed(2)}
                      </span>
                      <span className="text-[10px] uppercase tracking-wide px-2 py-1 rounded-full bg-[var(--bg-soft)] text-[var(--muted)]">
                        {expense.category}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-2">{expense.date}</p>
                  </div>
                  <button
                    onClick={() => deleteExpense(expense.id)}
                    className="p-2 text-[var(--muted)] hover:text-[var(--danger)]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
            <button
              onClick={() => setShowAddExpense(true)}
              className="w-full py-3.5 rounded-2xl bg-[var(--accent)] text-[#1a1208] font-semibold flex items-center justify-center gap-2"
            >
              <Plus size={18} />
              Add expense
            </button>
          </div>
        )}
      </main>

      {showAddDay && <FormModal title="Add day" onClose={() => setShowAddDay(false)}>
        <DayForm onSubmit={addDay} onCancel={() => setShowAddDay(false)} />
      </FormModal>}

      {editingDay && (
        <FormModal title="Edit day" onClose={() => setEditingDay(null)}>
          <DayForm
            initial={{ title: editingDay.title, date: editingDay.date }}
            onSubmit={(title, date) => updateDay(editingDay.id, title, date)}
            onCancel={() => setEditingDay(null)}
          />
        </FormModal>
      )}

      {showAddPlace && (
        <FormModal title="Add place" onClose={() => setShowAddPlace(null)}>
          <PlaceForm
            onSubmit={(name, time, link, notes) =>
              addPlace(showAddPlace, name, time, link, notes)
            }
            onCancel={() => setShowAddPlace(null)}
          />
        </FormModal>
      )}

      {editingPlace && (
        <FormModal title="Edit place" onClose={() => setEditingPlace(null)}>
          <PlaceForm
            initial={editingPlace.place}
            onSubmit={(name, time, link, notes) =>
              updatePlace(editingPlace.dayId, editingPlace.place.id, name, time, link, notes)
            }
            onCancel={() => setEditingPlace(null)}
          />
        </FormModal>
      )}

      {showAddAttraction && (
        <FormModal title="Add stop" onClose={() => setShowAddAttraction(null)}>
          <AttractionForm
            onSubmit={(name, time, link, notes) => {
              const dayId = activeTrip.days.find((d) =>
                d.places.some((p) => p.id === showAddAttraction)
              )?.id;
              if (dayId) addAttraction(dayId, showAddAttraction, name, time, link, notes);
            }}
            onCancel={() => setShowAddAttraction(null)}
          />
        </FormModal>
      )}

      {editingAttraction && (
        <FormModal title="Edit stop" onClose={() => setEditingAttraction(null)}>
          <AttractionForm
            initial={editingAttraction.attraction}
            onSubmit={(name, time, link, notes) =>
              updateAttraction(
                editingAttraction.dayId,
                editingAttraction.placeId,
                editingAttraction.attraction.id,
                name,
                time,
                link,
                notes
              )
            }
            onCancel={() => setEditingAttraction(null)}
          />
        </FormModal>
      )}

      {showAddExpense && (
        <FormModal title="Add expense" onClose={() => setShowAddExpense(false)}>
          <ExpenseForm onSubmit={addExpense} onCancel={() => setShowAddExpense(false)} />
        </FormModal>
      )}

      {showAddTicket && (
        <FormModal title="Add ticket" onClose={() => setShowAddTicket(false)}>
          <TicketForm onSubmit={addTicket} onCancel={() => setShowAddTicket(false)} />
        </FormModal>
      )}
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-[var(--line)] px-5 py-10 text-center">
      <h3 className="display text-xl">{title}</h3>
      <p className="text-sm text-[var(--muted)] mt-2">{body}</p>
    </div>
  );
}

function FormModal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button className="absolute inset-0" aria-label="Close" onClick={onClose} />
      <div className="relative w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl surface p-5 max-h-[90vh] overflow-y-auto animate-rise">
        <div className="flex items-center justify-between mb-4">
          <h2 className="display text-2xl">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--bg-soft)]">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  'w-full rounded-2xl border border-[var(--line)] bg-[var(--bg-soft)] px-3.5 py-3 text-[var(--text)] outline-none focus:border-[var(--accent)]';

function FormActions({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="flex gap-2 pt-2">
      <button
        type="button"
        onClick={onCancel}
        className="flex-1 rounded-2xl border border-[var(--line)] py-3"
      >
        Cancel
      </button>
      <button
        type="submit"
        className="flex-1 rounded-2xl bg-[var(--accent)] text-[#1a1208] font-semibold py-3"
      >
        Save
      </button>
    </div>
  );
}

function NewTripModal({
  onClose,
  onAdd,
}: {
  onClose: () => void;
  onAdd: (name: string, destination: string, useParisSample: boolean) => void;
}) {
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');

  const submit = (e: FormEvent, useParisSample = false) => {
    e.preventDefault();
    onAdd(name || (useParisSample ? 'Paris Escape' : 'Untitled Trip'), destination, useParisSample);
  };

  return (
    <FormModal title="New trip" onClose={onClose}>
      <form onSubmit={(e) => submit(e, false)} className="space-y-4">
        <Field label="Trip name">
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Weekend in Rome"
          />
        </Field>
        <Field label="Destination">
          <input
            className={inputClass}
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Rome, Italy"
          />
        </Field>
        <FormActions onCancel={onClose} />
        <button
          type="button"
          onClick={(e) => submit(e, true)}
          className="w-full rounded-2xl border border-[var(--accent)]/40 py-3 text-sm text-[var(--accent)]"
        >
          Start from Paris sample itinerary
        </button>
      </form>
    </FormModal>
  );
}

function DayForm({
  onSubmit,
  onCancel,
  initial,
}: {
  onSubmit: (title: string, date: string) => void;
  onCancel: () => void;
  initial?: { title: string; date: string };
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (title && date) onSubmit(title, date);
      }}
    >
      <Field label="Title">
        <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Day 1" required />
      </Field>
      <Field label="Date label">
        <input className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} placeholder="Sunday" required />
      </Field>
      <FormActions onCancel={onCancel} />
    </form>
  );
}

function PlaceForm({
  onSubmit,
  onCancel,
  initial,
}: {
  onSubmit: (name: string, time: string, locationLink?: string, notes?: string) => void;
  onCancel: () => void;
  initial?: Pick<Place, 'name' | 'time' | 'locationLink' | 'notes'>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [time, setTime] = useState(initial?.time ?? '');
  const [locationLink, setLocationLink] = useState(initial?.locationLink ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [linkError, setLinkError] = useState('');

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (locationLink && !isSafeLocationUrl(locationLink)) {
          setLinkError('Use an http(s) or maps link');
          return;
        }
        if (name && time) onSubmit(name, time, locationLink || undefined, notes || undefined);
      }}
    >
      <Field label="Name">
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Montmartre" required />
      </Field>
      <Field label="Time">
        <input className={inputClass} value={time} onChange={(e) => setTime(e.target.value)} placeholder="9:00 AM – 11:00 AM" required />
      </Field>
      <Field label="Location link">
        <input
          className={inputClass}
          value={locationLink}
          onChange={(e) => {
            setLocationLink(e.target.value);
            setLinkError('');
          }}
          placeholder="https://maps.google.com/..."
          inputMode="url"
        />
        {linkError && <p className="text-xs text-[var(--danger)]">{linkError}</p>}
      </Field>
      <Field label="Notes">
        <textarea className={inputClass} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" />
      </Field>
      <FormActions onCancel={onCancel} />
    </form>
  );
}

function AttractionForm({
  onSubmit,
  onCancel,
  initial,
}: {
  onSubmit: (name: string, time: string, locationLink?: string, notes?: string) => void;
  onCancel: () => void;
  initial?: Pick<Attraction, 'name' | 'time' | 'locationLink' | 'notes'>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [time, setTime] = useState(initial?.time ?? '');
  const [locationLink, setLocationLink] = useState(initial?.locationLink ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [linkError, setLinkError] = useState('');

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (locationLink && !isSafeLocationUrl(locationLink)) {
          setLinkError('Use an http(s) or maps link');
          return;
        }
        if (name && time) onSubmit(name, time, locationLink || undefined, notes || undefined);
      }}
    >
      <Field label="Name">
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="La Maison Rose" required />
      </Field>
      <Field label="Time">
        <input className={inputClass} value={time} onChange={(e) => setTime(e.target.value)} placeholder="9:30 AM" required />
      </Field>
      <Field label="Location link">
        <input
          className={inputClass}
          value={locationLink}
          onChange={(e) => {
            setLocationLink(e.target.value);
            setLinkError('');
          }}
          placeholder="https://maps.google.com/..."
          inputMode="url"
        />
        {linkError && <p className="text-xs text-[var(--danger)]">{linkError}</p>}
      </Field>
      <Field label="Notes">
        <textarea className={inputClass} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      <FormActions onCancel={onCancel} />
    </form>
  );
}

function ExpenseForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (description: string, amount: number, currency: string, category: string, date: string) => void;
  onCancel: () => void;
}) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('€');
  const [category, setCategory] = useState('Transport');
  const [date, setDate] = useState('');

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (description && amount && date) {
          onSubmit(description, parseFloat(amount), currency, category, date);
        }
      }}
    >
      <Field label="Description">
        <input className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} required />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Amount">
          <input className={inputClass} type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </Field>
        <Field label="Currency">
          <select className={inputClass} value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <option>€</option>
            <option>$</option>
            <option>£</option>
          </select>
        </Field>
      </div>
      <Field label="Category">
        <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Transport</option>
          <option>Food</option>
          <option>Accommodation</option>
          <option>Activities</option>
          <option>Shopping</option>
          <option>Other</option>
        </select>
      </Field>
      <Field label="Date">
        <input className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} required />
      </Field>
      <FormActions onCancel={onCancel} />
    </form>
  );
}

function TicketForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (title: string, description: string, date: string, file?: File | null) => void | Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!title || !date || saving) return;
        setSaving(true);
        try {
          await onSubmit(title, description, date, file);
        } finally {
          setSaving(false);
        }
      }}
    >
      <Field label="Title">
        <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
      </Field>
      <Field label="Details">
        <textarea className={inputClass} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <Field label="Date">
        <input className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} required />
      </Field>
      <Field label="Ticket PDF">
        <input
          className={inputClass}
          type="file"
          accept="application/pdf,image/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        <p className="text-[11px] text-[var(--muted)]">
          PDF or image, up to 4 MB. Stored on this device.
        </p>
        {file && (
          <p className="text-xs text-[var(--teal)] flex items-center gap-1">
            <FileText size={12} />
            {file.name}
          </p>
        )}
      </Field>
      <div className="flex gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-2xl border border-[var(--line)] py-3"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-1 rounded-2xl bg-[var(--accent)] text-[#1a1208] font-semibold py-3 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}
