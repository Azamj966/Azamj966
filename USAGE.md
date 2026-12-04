# Trip Planner App - User Guide

## 🎯 Overview

This mobile-first trip planning app helps you organize your entire trip with:
- Timeline-based day planning
- Nested attractions within places
- Location links for navigation
- Ticket storage
- Expense tracking

## 📱 Getting Started

### Running Locally
```bash
npm install
npm run dev
```
The app will be available at `http://localhost:5173`

### Installing on Your Phone

1. Open the app URL in your phone's browser
2. **iPhone**: Tap the Share button → "Add to Home Screen"
3. **Android**: Tap the menu (⋮) → "Add to Home Screen"
4. The app will now work like a native app!

## 🗓️ Using the Timeline

### Add a Day
1. Tap "**Add Day**" button
2. Enter:
   - **Title**: e.g., "Day 1 - Paris Arrival"
   - **Date**: e.g., "Sunday, Dec 5"
3. Tap "**Add**"

### Add a Place to a Day
1. Tap on a day to expand it
2. Tap "**Add Place**"
3. Enter:
   - **Name**: e.g., "Montmartre"
   - **Time**: e.g., "9:00 AM - 11:00 AM"
   - **Location Link**: Paste Google Maps link (optional)
4. Tap "**Add**"

### Add Attractions to a Place
1. Tap on a place to expand it
2. Tap "**Add Attraction**"
3. Enter:
   - **Name**: e.g., "La Maison Rose"
   - **Time**: e.g., "9:30 AM"
   - **Location Link**: Specific attraction location (optional)
   - **Notes**: Any additional details (optional)
4. Tap "**Add**"

**Example Structure:**
```
Day 1 - Sunday, Dec 5
└── Montmartre (9:00 AM - 11:00 AM) 🔗
    ├── La Maison Rose (9:30 AM) 🔗
    ├── La Duree (10:00 AM) 🔗
    ├── Rue Lepic (10:30 AM) 🔗
    └── Sacre Coeur (11:00 AM) 🔗
```

## 🎫 Managing Tickets

1. Switch to the "**Tickets**" tab
2. Tap "**Add Ticket**"
3. Enter:
   - **Title**: e.g., "Train Ticket to Paris"
   - **Description**: Confirmation numbers, booking details
   - **Date**: When you'll use it
4. Tap "**Add**"

**Use for:**
- Train tickets
- Museum entries
- Tour bookings
- Hotel confirmations
- Flight tickets

## 💰 Tracking Expenses

1. Switch to the "**Expenses**" tab
2. View your total at the top
3. Tap "**Add Expense**"
4. Enter:
   - **Description**: e.g., "Train to Paris"
   - **Amount**: 45.50
   - **Currency**: € (EUR), $ (USD), £ (GBP)
   - **Category**: Transport, Food, Accommodation, Activities, Shopping, Other
   - **Date**: When the expense occurred
5. Tap "**Add**"

**Categories:**
- 🚆 Transport (trains, metro, taxis)
- 🍽️ Food (restaurants, cafes)
- 🏨 Accommodation (hotels, airbnb)
- 🎭 Activities (tours, museums, shows)
- 🛍️ Shopping (souvenirs, clothes)
- 📌 Other (miscellaneous)

## 🔗 Using Location Links

### Getting Location Links

**Google Maps:**
1. Open Google Maps on your phone
2. Find your location
3. Tap "Share" → Copy link
4. Paste into the app

**Direct URL Format:**
```
https://maps.google.com/?q=Montmartre,Paris
https://goo.gl/maps/abc123 (shortened)
https://www.google.com/maps/@48.8606,2.3376,15z
```

### Benefits
- **Tap the 🔗 icon** to open location directly in maps
- Navigate between places easily
- Share exact locations with travel companions
- No confusion about where to go

## 📋 Sample Trip Setup

Here's how to set up your Paris trip based on your notes:

### Day 1 - Sunday, Dec 5
```
Train to Paris (6:30 AM)
└── Notes: Departure from home

Metro to Versailles (12:00 PM)
└── Location: Versailles Palace

Trocadéro (7:30 PM)
└── Location: Trocadéro Gardens
└── Notes: Great Eiffel Tower view

Alexander Bridge (8:00 PM)
└── Location: Pont Alexandre III

L'Entrecôte (8:30 PM)
└── Location: Restaurant
└── Notes: Dinner reservation

Caveau de la Huchette (10:30 PM)
└── Location: Jazz club
└── Notes: Check hours
```

### Day 2 - Monday, Dec 6
```
Montmartre (9:00 AM - 11:00 AM)
├── La Maison Rose
├── La Durée
├── Rue Lepic
├── Place du Tertre
├── Sacre Coeur
└── Coffee spot

Louvre Museum (12:00 PM - 4:00 PM)
└── Location: Louvre Museum

Tour Eiffel (5:00 PM)
└── Location: Eiffel Tower

Carette (7:00 PM)
└── Location: Café/Tea room
```

## 💾 Data Storage

- **Automatic Saving**: All data saves automatically
- **Offline Access**: Works without internet
- **Local Storage**: Data stays on your device
- **Privacy**: No server uploads, fully private

## ⚙️ Tips & Tricks

1. **Organize chronologically**: Add days and places in order
2. **Be specific with times**: Helps keep you on schedule
3. **Add location links early**: Easier to navigate when you're there
4. **Track expenses daily**: Don't forget smaller purchases
5. **Save tickets immediately**: Don't lose confirmation numbers
6. **Use notes for details**: Dress codes, reservation names, etc.

## 🗑️ Deleting Items

- **Delete Day**: Tap trash icon (🗑️) on day header
- **Delete Place**: Tap trash icon on place
- **Delete Attraction**: Tap trash icon on attraction
- **Delete Expense**: Tap trash icon on expense card
- **Delete Ticket**: Tap trash icon on ticket card

**Note:** Deleting is permanent! A confirmation will appear.

## 🎨 Interface Overview

### Color Code
- 🔵 **Indigo**: Primary actions and highlights
- 🟢 **Green**: Success states
- 🔴 **Red**: Delete actions
- ⚫ **Gray**: Secondary information

### Icons
- 📅 Calendar: Timeline tab
- 🎫 Ticket: Tickets tab
- 💵 Dollar: Expenses tab
- 📍 Map pin: Places
- 🕐 Clock: Times
- 🔗 External link: Location links
- ✏️ Edit: Modify items
- 🗑️ Trash: Delete items
- ➕ Plus: Add new items

## 📱 Mobile Optimization

- **Touch-friendly**: Large tap targets
- **Expandable sections**: Tap to collapse/expand
- **Smooth scrolling**: Easy navigation
- **No pinch-zoom**: Text sized perfectly
- **Dark mode support**: Coming soon!

## 🚀 Future Enhancements

Ideas for future updates:
- Photo uploads for tickets
- Map view of all locations
- Share trip with friends
- Export to PDF
- Packing list
- Weather integration
- Currency conversion

## ❓ Troubleshooting

**Data not saving?**
- Check localStorage is enabled in browser
- Try refreshing the page

**Location link not opening?**
- Ensure link starts with https://
- Check internet connection

**App looks wrong?**
- Clear browser cache
- Try different browser
- Check phone orientation

## 📞 Support

Need help? Found a bug? Have suggestions?
Create an issue on GitHub or contact the developer.

---

**Enjoy your trip planning! ✈️🗺️**
