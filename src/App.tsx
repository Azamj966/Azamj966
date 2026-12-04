import { useState, useEffect } from 'react';
import { Plus, Calendar, Ticket as TicketIcon, DollarSign, MapPin, Clock, ExternalLink, ChevronRight, ChevronDown, Edit2, Trash2 } from 'lucide-react';
import { Trip, Day, Place, Attraction, Expense, Ticket } from './types';
import { saveTrip, loadTrip } from './storage';

function App() {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [activeTab, setActiveTab] = useState<'timeline' | 'tickets' | 'expenses'>('timeline');
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());
  const [expandedPlaces, setExpandedPlaces] = useState<Set<string>>(new Set());
  const [showAddDay, setShowAddDay] = useState(false);
  const [showAddPlace, setShowAddPlace] = useState<string | null>(null);
  const [showAddAttraction, setShowAddAttraction] = useState<string | null>(null);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddTicket, setShowAddTicket] = useState(false);

  useEffect(() => {
    const savedTrip = loadTrip();
    if (savedTrip) {
      setTrip(savedTrip);
    } else {
      const newTrip: Trip = {
        id: '1',
        name: 'Paris Trip',
        days: [],
        expenses: [],
        tickets: []
      };
      setTrip(newTrip);
      saveTrip(newTrip);
    }
  }, []);

  useEffect(() => {
    if (trip) {
      saveTrip(trip);
    }
  }, [trip]);

  const addDay = (title: string, date: string) => {
    if (!trip) return;
    const newDay: Day = {
      id: Date.now().toString(),
      date,
      title,
      places: []
    };
    setTrip({ ...trip, days: [...trip.days, newDay] });
    setShowAddDay(false);
  };

  const addPlace = (dayId: string, name: string, time: string, locationLink?: string) => {
    if (!trip) return;
    const newPlace: Place = {
      id: Date.now().toString(),
      name,
      time,
      attractions: [],
      locationLink
    };
    const updatedDays = trip.days.map(day => {
      if (day.id === dayId) {
        return { ...day, places: [...day.places, newPlace] };
      }
      return day;
    });
    setTrip({ ...trip, days: updatedDays });
    setShowAddPlace(null);
  };

  const addAttraction = (dayId: string, placeId: string, name: string, time: string, locationLink?: string, notes?: string) => {
    if (!trip) return;
    const newAttraction: Attraction = {
      id: Date.now().toString(),
      name,
      time,
      locationLink,
      notes
    };
    const updatedDays = trip.days.map(day => {
      if (day.id === dayId) {
        const updatedPlaces = day.places.map(place => {
          if (place.id === placeId) {
            return { ...place, attractions: [...place.attractions, newAttraction] };
          }
          return place;
        });
        return { ...day, places: updatedPlaces };
      }
      return day;
    });
    setTrip({ ...trip, days: updatedDays });
    setShowAddAttraction(null);
  };

  const addExpense = (description: string, amount: number, currency: string, category: string, date: string) => {
    if (!trip) return;
    const newExpense: Expense = {
      id: Date.now().toString(),
      description,
      amount,
      currency,
      category,
      date
    };
    setTrip({ ...trip, expenses: [...trip.expenses, newExpense] });
    setShowAddExpense(false);
  };

  const addTicket = (title: string, description: string, date: string) => {
    if (!trip) return;
    const newTicket: Ticket = {
      id: Date.now().toString(),
      title,
      description,
      date
    };
    setTrip({ ...trip, tickets: [...trip.tickets, newTicket] });
    setShowAddTicket(false);
  };

  const toggleDay = (dayId: string) => {
    const newExpanded = new Set(expandedDays);
    if (newExpanded.has(dayId)) {
      newExpanded.delete(dayId);
    } else {
      newExpanded.add(dayId);
    }
    setExpandedDays(newExpanded);
  };

  const togglePlace = (placeId: string) => {
    const newExpanded = new Set(expandedPlaces);
    if (newExpanded.has(placeId)) {
      newExpanded.delete(placeId);
    } else {
      newExpanded.add(placeId);
    }
    setExpandedPlaces(newExpanded);
  };

  const deleteDay = (dayId: string) => {
    if (!trip || !confirm('Delete this day?')) return;
    setTrip({ ...trip, days: trip.days.filter(d => d.id !== dayId) });
  };

  const deletePlace = (dayId: string, placeId: string) => {
    if (!trip || !confirm('Delete this place?')) return;
    const updatedDays = trip.days.map(day => {
      if (day.id === dayId) {
        return { ...day, places: day.places.filter(p => p.id !== placeId) };
      }
      return day;
    });
    setTrip({ ...trip, days: updatedDays });
  };

  const deleteAttraction = (dayId: string, placeId: string, attractionId: string) => {
    if (!trip || !confirm('Delete this attraction?')) return;
    const updatedDays = trip.days.map(day => {
      if (day.id === dayId) {
        const updatedPlaces = day.places.map(place => {
          if (place.id === placeId) {
            return { ...place, attractions: place.attractions.filter(a => a.id !== attractionId) };
          }
          return place;
        });
        return { ...day, places: updatedPlaces };
      }
      return day;
    });
    setTrip({ ...trip, days: updatedDays });
  };

  const deleteExpense = (expenseId: string) => {
    if (!trip || !confirm('Delete this expense?')) return;
    setTrip({ ...trip, expenses: trip.expenses.filter(e => e.id !== expenseId) });
  };

  const deleteTicket = (ticketId: string) => {
    if (!trip || !confirm('Delete this ticket?')) return;
    setTrip({ ...trip, tickets: trip.tickets.filter(t => t.id !== ticketId) });
  };

  const totalExpenses = trip?.expenses.reduce((sum, exp) => sum + exp.amount, 0) || 0;

  if (!trip) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 pb-20">
      <header className="bg-indigo-600 text-white px-4 py-4 shadow-lg sticky top-0 z-10">
        <h1 className="text-2xl font-bold">{trip.name}</h1>
      </header>

      <nav className="bg-white border-b sticky top-[64px] z-10 shadow-sm">
        <div className="flex">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex-1 py-3 px-4 text-sm font-medium flex items-center justify-center gap-2 ${
              activeTab === 'timeline' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-600'
            }`}
          >
            <Calendar size={18} />
            Timeline
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`flex-1 py-3 px-4 text-sm font-medium flex items-center justify-center gap-2 ${
              activeTab === 'tickets' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-600'
            }`}
          >
            <TicketIcon size={18} />
            Tickets
          </button>
          <button
            onClick={() => setActiveTab('expenses')}
            className={`flex-1 py-3 px-4 text-sm font-medium flex items-center justify-center gap-2 ${
              activeTab === 'expenses' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-600'
            }`}
          >
            <DollarSign size={18} />
            Expenses
          </button>
        </div>
      </nav>

      <main className="p-4">
        {activeTab === 'timeline' && (
          <div className="space-y-4">
            {trip.days.map((day) => (
              <div key={day.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                <button
                  onClick={() => toggleDay(day.id)}
                  className="w-full px-4 py-3 flex items-center justify-between bg-indigo-50 hover:bg-indigo-100 transition"
                >
                  <div className="flex items-center gap-3">
                    {expandedDays.has(day.id) ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                    <div className="text-left">
                      <div className="font-semibold text-gray-800">{day.title}</div>
                      <div className="text-sm text-gray-600">{day.date}</div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteDay(day.id);
                    }}
                    className="p-2 hover:bg-red-100 rounded-full transition"
                  >
                    <Trash2 size={16} className="text-red-600" />
                  </button>
                </button>

                {expandedDays.has(day.id) && (
                  <div className="p-4 space-y-3">
                    {day.places.map((place) => (
                      <div key={place.id} className="border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => togglePlace(place.id)}
                          className="w-full px-3 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition"
                        >
                          <div className="flex items-center gap-2 flex-1">
                            {expandedPlaces.has(place.id) ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                            <MapPin size={18} className="text-indigo-600" />
                            <div className="text-left flex-1">
                              <div className="font-medium text-gray-800">{place.name}</div>
                              <div className="text-xs text-gray-600 flex items-center gap-1">
                                <Clock size={12} />
                                {place.time}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {place.locationLink && (
                              <a
                                href={place.locationLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-1 hover:bg-indigo-100 rounded transition"
                              >
                                <ExternalLink size={16} className="text-indigo-600" />
                              </a>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deletePlace(day.id, place.id);
                              }}
                              className="p-1 hover:bg-red-100 rounded transition"
                            >
                              <Trash2 size={14} className="text-red-600" />
                            </button>
                          </div>
                        </button>

                        {expandedPlaces.has(place.id) && (
                          <div className="p-3 bg-white space-y-2">
                            {place.attractions.map((attraction) => (
                              <div key={attraction.id} className="pl-6 py-2 border-l-2 border-indigo-200 flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="font-medium text-sm text-gray-700">{attraction.name}</div>
                                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                    <Clock size={10} />
                                    {attraction.time}
                                  </div>
                                  {attraction.notes && (
                                    <div className="text-xs text-gray-600 mt-1 italic">{attraction.notes}</div>
                                  )}
                                  {attraction.locationLink && (
                                    <a
                                      href={attraction.locationLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs text-indigo-600 hover:underline flex items-center gap-1 mt-1"
                                    >
                                      <ExternalLink size={10} />
                                      Location
                                    </a>
                                  )}
                                </div>
                                <button
                                  onClick={() => deleteAttraction(day.id, place.id, attraction.id)}
                                  className="p-1 hover:bg-red-100 rounded transition ml-2"
                                >
                                  <Trash2 size={12} className="text-red-600" />
                                </button>
                              </div>
                            ))}
                            <button
                              onClick={() => setShowAddAttraction(place.id)}
                              className="w-full mt-2 py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded transition flex items-center justify-center gap-1"
                            >
                              <Plus size={16} />
                              Add Attraction
                            </button>
                          </div>
                        )}
                      </div>
                    ))}

                    <button
                      onClick={() => setShowAddPlace(day.id)}
                      className="w-full py-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition flex items-center justify-center gap-1 border border-dashed border-indigo-300"
                    >
                      <Plus size={16} />
                      Add Place
                    </button>
                  </div>
                )}
              </div>
            ))}

            <button
              onClick={() => setShowAddDay(true)}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition flex items-center justify-center gap-2 font-medium"
            >
              <Plus size={20} />
              Add Day
            </button>
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="space-y-4">
            {trip.tickets.map((ticket) => (
              <div key={ticket.id} className="bg-white rounded-lg shadow-md p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{ticket.title}</h3>
                    {ticket.description && (
                      <p className="text-sm text-gray-600 mt-1">{ticket.description}</p>
                    )}
                    <div className="text-xs text-gray-500 mt-2">{ticket.date}</div>
                  </div>
                  <button
                    onClick={() => deleteTicket(ticket.id)}
                    className="p-2 hover:bg-red-100 rounded transition"
                  >
                    <Trash2 size={16} className="text-red-600" />
                  </button>
                </div>
              </div>
            ))}

            <button
              onClick={() => setShowAddTicket(true)}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition flex items-center justify-center gap-2 font-medium"
            >
              <Plus size={20} />
              Add Ticket
            </button>
          </div>
        )}

        {activeTab === 'expenses' && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="text-center">
                <div className="text-sm text-gray-600">Total Expenses</div>
                <div className="text-3xl font-bold text-indigo-600 mt-1">
                  €{totalExpenses.toFixed(2)}
                </div>
              </div>
            </div>

            {trip.expenses.map((expense) => (
              <div key={expense.id} className="bg-white rounded-lg shadow-md p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{expense.description}</h3>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-lg font-bold text-indigo-600">
                        {expense.currency}{expense.amount.toFixed(2)}
                      </span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">{expense.category}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">{expense.date}</div>
                  </div>
                  <button
                    onClick={() => deleteExpense(expense.id)}
                    className="p-2 hover:bg-red-100 rounded transition"
                  >
                    <Trash2 size={16} className="text-red-600" />
                  </button>
                </div>
              </div>
            ))}

            <button
              onClick={() => setShowAddExpense(true)}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition flex items-center justify-center gap-2 font-medium"
            >
              <Plus size={20} />
              Add Expense
            </button>
          </div>
        )}
      </main>

      {showAddDay && (
        <AddDayModal
          onAdd={addDay}
          onClose={() => setShowAddDay(false)}
        />
      )}

      {showAddPlace && (
        <AddPlaceModal
          onAdd={(name, time, locationLink) => addPlace(showAddPlace, name, time, locationLink)}
          onClose={() => setShowAddPlace(null)}
        />
      )}

      {showAddAttraction && (
        <AddAttractionModal
          onAdd={(name, time, locationLink, notes) => {
            const dayId = trip.days.find(d => d.places.some(p => p.id === showAddAttraction))?.id;
            if (dayId) addAttraction(dayId, showAddAttraction, name, time, locationLink, notes);
          }}
          onClose={() => setShowAddAttraction(null)}
        />
      )}

      {showAddExpense && (
        <AddExpenseModal
          onAdd={addExpense}
          onClose={() => setShowAddExpense(false)}
        />
      )}

      {showAddTicket && (
        <AddTicketModal
          onAdd={addTicket}
          onClose={() => setShowAddTicket(false)}
        />
      )}
    </div>
  );
}

function AddDayModal({ onAdd, onClose }: { onAdd: (title: string, date: string) => void; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && date) {
      onAdd(title, date);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Add Day</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., Day 1"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., Sunday, Dec 5"
              required
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddPlaceModal({ onAdd, onClose }: { onAdd: (name: string, time: string, locationLink?: string) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const [locationLink, setLocationLink] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && time) {
      onAdd(name, time, locationLink || undefined);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Add Place</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., Montmartre"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., 9:00 AM - 11:00 AM"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location Link</label>
            <input
              type="url"
              value={locationLink}
              onChange={(e) => setLocationLink(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., https://maps.google.com/..."
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddAttractionModal({ onAdd, onClose }: { onAdd: (name: string, time: string, locationLink?: string, notes?: string) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const [locationLink, setLocationLink] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && time) {
      onAdd(name, time, locationLink || undefined, notes || undefined);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Add Attraction</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., La Maison Rose"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
            <input
              type="text"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., 9:30 AM"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location Link</label>
            <input
              type="url"
              value={locationLink}
              onChange={(e) => setLocationLink(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., https://maps.google.com/..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Optional notes..."
              rows={3}
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddExpenseModal({ onAdd, onClose }: { onAdd: (description: string, amount: number, currency: string, category: string, date: string) => void; onClose: () => void }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('€');
  const [category, setCategory] = useState('Transport');
  const [date, setDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description && amount && date) {
      onAdd(description, parseFloat(amount), currency, category, date);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Add Expense</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., Train to Paris"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0.00"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option>€</option>
                <option>$</option>
                <option>£</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option>Transport</option>
              <option>Food</option>
              <option>Accommodation</option>
              <option>Activities</option>
              <option>Shopping</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., Sunday, Dec 5"
              required
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddTicketModal({ onAdd, onClose }: { onAdd: (title: string, description: string, date: string) => void; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && date) {
      onAdd(title, description, date);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Add Ticket</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., Train Ticket to Paris"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Ticket details, confirmation number, etc."
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="text"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="e.g., Sunday, Dec 5"
              required
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
