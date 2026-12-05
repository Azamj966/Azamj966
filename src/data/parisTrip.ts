import { Trip } from '../types';

const now = new Date().toISOString();

export function createParisTrip(): Trip {
  return {
    id: 'paris-' + Date.now().toString(),
    name: 'Paris Escape',
    destination: 'Frankfurt → Paris',
    coverTone: 'amber',
    createdAt: now,
    updatedAt: now,
    tickets: [
      {
        id: 't1',
        title: 'Flight to Frankfurt',
        description: 'Thursday evening departure — upload boarding pass PDF',
        date: 'Thursday 10:00 PM',
      },
      {
        id: 't2',
        title: 'Train to Paris',
        description: 'Sunday morning train — upload ticket PDF',
        date: 'Sunday 6:30 AM',
      },
    ],
    expenses: [],
    days: [
      {
        id: 'd0',
        title: 'Thursday — Flight out',
        date: 'Thursday',
        places: [
          {
            id: 'p0',
            name: 'Flight to Frankfurt',
            time: '10:00 PM',
            attractions: [],
            notes: 'Evening departure',
            locationLink: 'https://maps.google.com/?q=Frankfurt+Airport',
          },
        ],
      },
      {
        id: 'd1',
        title: 'Day 1 — Arrival & Night Lights',
        date: 'Sunday',
        places: [
          {
            id: 'p1',
            name: 'Train to Paris',
            time: '6:30 AM',
            attractions: [],
            notes: 'Departure',
            locationLink: 'https://maps.google.com/?q=Paris+Gare',
          },
          {
            id: 'p2',
            name: 'Metro to Versailles',
            time: '12:00 PM',
            attractions: [],
            locationLink: 'https://maps.google.com/?q=Palace+of+Versailles',
          },
          {
            id: 'p3',
            name: 'Leave Versailles',
            time: '6:30 PM',
            attractions: [],
            locationLink: 'https://maps.google.com/?q=Palace+of+Versailles',
          },
          {
            id: 'p4',
            name: 'Trocadéro',
            time: '7:30 PM',
            attractions: [],
            notes: 'Eiffel Tower views',
            locationLink: 'https://maps.google.com/?q=Trocadero+Paris',
          },
          {
            id: 'p5',
            name: 'Pont Alexandre III',
            time: '8:00 PM',
            attractions: [],
            locationLink: 'https://maps.google.com/?q=Pont+Alexandre+III',
          },
          {
            id: 'p6',
            name: "L'Entrecôte",
            time: '8:30 PM',
            attractions: [],
            notes: 'Dinner — aw she tane',
            locationLink: 'https://maps.google.com/?q=L%27Entrec%C3%B4te+Paris',
          },
          {
            id: 'p7',
            name: 'Caveau de la Huchette',
            time: '10:30 PM',
            attractions: [],
            notes: 'Jazz cellar',
            locationLink: 'https://maps.google.com/?q=Caveau+de+la+Huchette',
          },
        ],
      },
      {
        id: 'd2',
        title: 'Day 2 — Montmartre to Night Cruise',
        date: 'Monday',
        places: [
          {
            id: 'p8',
            name: 'Montmartre',
            time: '9:00 AM – 11:00 AM',
            locationLink: 'https://maps.google.com/?q=Montmartre+Paris',
            attractions: [
              {
                id: 'a1',
                name: 'La Maison Rose',
                time: '9:15 AM',
                locationLink: 'https://maps.google.com/?q=La+Maison+Rose+Montmartre',
              },
              {
                id: 'a2',
                name: 'Ladurée',
                time: '9:40 AM',
                locationLink: 'https://maps.google.com/?q=Laduree+Montmartre',
              },
              {
                id: 'a3',
                name: 'Rue Lepic',
                time: '10:00 AM',
                locationLink: 'https://maps.google.com/?q=Rue+Lepic+Paris',
              },
              {
                id: 'a4',
                name: 'Place du Tertre',
                time: '10:20 AM',
                locationLink: 'https://maps.google.com/?q=Place+du+Tertre',
              },
              {
                id: 'a5',
                name: 'Sacré-Cœur',
                time: '10:40 AM',
                notes: 'Optional — check queue',
                locationLink: 'https://maps.google.com/?q=Sacre+Coeur+Paris',
              },
              {
                id: 'a6',
                name: 'Coffee spot',
                time: '11:00 AM',
              },
            ],
          },
          {
            id: 'p9',
            name: 'Louvre',
            time: 'Afternoon',
            attractions: [],
            locationLink: 'https://maps.google.com/?q=Louvre+Museum',
          },
          {
            id: 'p10',
            name: 'Café Marly',
            time: 'After Louvre',
            attractions: [],
            notes: 'Coffee / break by the Louvre',
            locationLink: 'https://maps.google.com/?q=Cafe+Marly+Paris',
          },
          {
            id: 'p11',
            name: 'Arc de Triomphe',
            time: 'Late afternoon',
            attractions: [],
            locationLink: 'https://maps.google.com/?q=Arc+de+Triomphe',
          },
          {
            id: 'p12',
            name: 'Champs-Élysées',
            time: 'Walk',
            attractions: [],
            locationLink: 'https://maps.google.com/?q=Champs-Elysees',
          },
          {
            id: 'p13',
            name: 'Tour Eiffel',
            time: 'Evening',
            attractions: [],
            locationLink: 'https://maps.google.com/?q=Eiffel+Tower',
          },
          {
            id: 'p14',
            name: 'Carette Trocadéro',
            time: 'Before cruise',
            attractions: [],
            locationLink: 'https://maps.google.com/?q=Carette+Trocadero',
          },
          {
            id: 'p15',
            name: 'River Cruise',
            time: 'Night',
            attractions: [],
            notes: 'Seine cruise',
            locationLink: 'https://maps.google.com/?q=Seine+River+Cruise+Paris',
          },
        ],
      },
    ],
  };
}

export function createEmptyTrip(name: string, destination?: string): Trip {
  const stamp = new Date().toISOString();
  const tones: Trip['coverTone'][] = ['amber', 'teal', 'rose', 'slate'];
  return {
    id: Date.now().toString(),
    name: name.trim() || 'Untitled Trip',
    destination: destination?.trim() || undefined,
    coverTone: tones[Math.floor(Math.random() * tones.length)],
    days: [],
    expenses: [],
    tickets: [],
    createdAt: stamp,
    updatedAt: stamp,
  };
}
