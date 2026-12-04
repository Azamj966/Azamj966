# 🚀 Quick Start Guide

Get your trip planning app running in 2 minutes!

## For Development

```bash
# 1. Install dependencies
npm install

# 2. Start the app
npm run dev

# 3. Open in browser
# http://localhost:5173
```

## For Your Phone

### Option 1: Deploy to a Server
1. Build the app: `npm run build`
2. Upload the `dist/` folder to any web host
3. Open the URL on your phone
4. Add to home screen

### Option 2: Local Network Access
1. Find your computer's IP address:
   - Mac/Linux: `ifconfig | grep "inet "`
   - Windows: `ipconfig`
2. Start the dev server: `npm run dev`
3. On your phone, open: `http://YOUR-IP:5173`
4. Add to home screen

### Option 3: Use This VM
If this app is running on the cloud VM:
1. The app is already running at: `http://localhost:5173`
2. Access it through the VM's public URL
3. Or deploy to a hosting service

## First Steps

### 1. Add Your First Day
```
Tap "Add Day" → Enter:
- Title: "Day 1 - Arrival"
- Date: "Sunday, Dec 5"
```

### 2. Add a Place
```
Tap the day → "Add Place" → Enter:
- Name: "Montmartre"
- Time: "9:00 AM - 11:00 AM"
- Location: https://maps.google.com/?q=Montmartre,Paris
```

### 3. Add Attractions
```
Tap the place → "Add Attraction" → Enter:
- Name: "La Maison Rose"
- Time: "9:30 AM"
- Location: (specific attraction link)
```

### 4. Add an Expense
```
Switch to Expenses tab → "Add Expense" → Enter:
- Description: "Train to Paris"
- Amount: 45.50
- Currency: €
- Category: Transport
```

### 5. Add a Ticket
```
Switch to Tickets tab → "Add Ticket" → Enter:
- Title: "Train Ticket"
- Description: "Confirmation ABC123"
- Date: "Sunday, Dec 5, 6:30 AM"
```

## Example: Your Paris Trip

Here's how to enter your trip from the notes:

### Day 1 Setup
```
Day: "Day 1 - Paris & Versailles"
Date: "Sunday, Dec 5, 2026"

Places:
1. Train to Paris
   Time: 6:30 AM
   
2. Metro to Versailles
   Time: 12:00 PM
   Location: https://maps.google.com/?q=Versailles+Palace
   
3. Trocadéro
   Time: 7:30 PM
   Location: https://maps.google.com/?q=Trocadero,Paris
   
4. Alexander Bridge
   Time: 8:00 PM
   Location: https://maps.google.com/?q=Pont+Alexandre+III
   
5. L'Entrecôte
   Time: 8:30 PM
   Location: (restaurant link)
   Notes: "Dinner reservation"
   
6. Caveau de la Huchette
   Time: 10:30 PM
   Location: (jazz club link)
```

### Day 2 Setup
```
Day: "Day 2 - Montmartre & Museums"
Date: "Monday, Dec 6, 2026"

Place: Montmartre
Time: 9:00 AM - 11:00 AM
Location: https://maps.google.com/?q=Montmartre,Paris

Attractions:
- La Maison Rose (9:30 AM)
- La Durée (10:00 AM)
- Rue Lepic (10:15 AM)
- Place du Tertre (10:30 AM)
- Sacre Coeur (10:45 AM)
- Coffee spot (11:00 AM)

Place: Louvre Museum
Time: 12:00 PM - 4:00 PM
Location: https://maps.google.com/?q=Louvre+Museum

Place: Tour Eiffel
Time: 5:00 PM
Location: https://maps.google.com/?q=Eiffel+Tower

Place: Carette
Time: 7:00 PM
Location: (cafe link)
```

## Tips for Best Experience

### 🗺️ Getting Location Links
1. Open Google Maps
2. Search for the place
3. Tap "Share" → Copy link
4. Paste in the app

### 💡 Pro Tips
- Add locations before your trip
- Use specific times to stay on schedule
- Track expenses as you go
- Save ticket confirmations immediately
- Use notes for special instructions

### 📱 Installing as App
**iPhone:**
1. Open in Safari
2. Tap share icon (square with arrow)
3. Scroll and tap "Add to Home Screen"
4. Name it "Trip Planner"
5. Tap "Add"

**Android:**
1. Open in Chrome
2. Tap menu (⋮)
3. Tap "Add to Home Screen"
4. Name it "Trip Planner"
5. Tap "Add"

## Troubleshooting

**App won't load?**
- Check if dev server is running
- Try `npm run dev` again
- Clear browser cache

**Data not saving?**
- Check localStorage is enabled
- Try private/incognito mode
- Use a different browser

**Location links not opening?**
- Ensure URLs start with `https://`
- Check internet connection
- Try copying link to browser

**Build fails?**
- Run `npm install` again
- Check Node.js version (need 16+)
- Delete `node_modules` and reinstall

## What's Next?

1. **Customize**: Edit colors, layout in `src/App.tsx`
2. **Add features**: Photo uploads, sharing, etc.
3. **Deploy**: Put it online for access anywhere
4. **Share**: Let friends use it too!

## Need Help?

- 📖 Read [USAGE.md](./USAGE.md) for detailed instructions
- ✨ Check [FEATURES.md](./FEATURES.md) for all features
- 🐛 Found a bug? Open an issue on GitHub

---

**Happy trip planning! ✈️🎉**
