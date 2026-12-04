# 🗺️ Trip Planner - Mobile Travel Organization App

A beautiful, mobile-first web application for comprehensive trip planning. Organize your itinerary with timelines, store tickets, track expenses, and navigate with location links - all in one place!

![Trip Planner Screenshot](/opt/cursor/artifacts/trip-planner-app.png)

## ✨ Features

- **📅 Timeline View**: Organize trips by days → places → attractions
- **🗺️ Location Links**: Add Google Maps links to every place and attraction
- **🎫 Ticket Storage**: Keep all travel confirmations in one place
- **💰 Expense Tracking**: Track spending with automatic totals and categories
- **📱 Mobile-First**: Optimized for phones with touch-friendly interface
- **💾 Offline Support**: Works without internet, data stored locally
- **⚡ Fast & Lightweight**: 192KB build, loads instantly

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Then open `http://localhost:5173` in your browser!

## 📱 Install on Your Phone

1. Open the app in your mobile browser
2. **iPhone**: Tap Share → "Add to Home Screen"
3. **Android**: Tap Menu (⋮) → "Add to Home Screen"
4. Use it like a native app!

## 📖 Documentation

- **[QUICKSTART.md](./QUICKSTART.md)** - Get started in 2 minutes
- **[USAGE.md](./USAGE.md)** - Detailed user guide
- **[FEATURES.md](./FEATURES.md)** - Complete feature list

## 🎯 Perfect For

Your Paris trip planning! Based on your notes:

```
Day 1: Sunday, Dec 5
├── Train to Paris (6:30 AM)
├── Metro to Versailles (12:00 PM)  
├── Trocadéro (7:30 PM)
├── Alexander Bridge (8:00 PM)
├── L'Entrecôte (8:30 PM)
└── Caveau de la Huchette (10:30 PM)

Day 2: Monday, Dec 6
├── Montmartre (9:00 AM - 11:00 AM)
│   ├── La Maison Rose
│   ├── La Durée
│   ├── Rue Lepic
│   ├── Place du Tertre
│   └── Sacre Coeur
├── Louvre Museum
├── Tour Eiffel
└── Carette
```

## 💡 Key Features Explained

### Timeline Organization
Create a hierarchical structure for your trip:
- **Days**: Main sections for each day of travel
- **Places**: Locations you'll visit (with times and map links)
- **Attractions**: Specific spots within each place (with details)

### Location Links
Every place and attraction can have a location link:
- Tap the 🔗 icon to open in maps
- Perfect for Google Maps, Apple Maps, or any location service
- Navigate easily without searching

### Expense Tracking
Keep track of all spending:
- Categories: Transport, Food, Accommodation, Activities, Shopping
- Multiple currencies: €, $, £
- Automatic total calculation
- See where your money goes

### Ticket Storage
Never lose a confirmation:
- Store tickets, bookings, reservations
- Quick access to confirmation numbers
- Organized by date

## 🛠️ Tech Stack

- **React 18** + TypeScript
- **Vite** - Lightning-fast development
- **TailwindCSS** - Beautiful, responsive design
- **Lucide React** - Clean, modern icons
- **LocalStorage** - Offline data persistence

## 📁 Project Structure

```
trip-planner/
├── src/
│   ├── App.tsx          # Main application component
│   ├── types.ts         # TypeScript interfaces
│   ├── storage.ts       # LocalStorage utilities
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles
├── public/              # Static assets
├── QUICKSTART.md        # Quick start guide
├── USAGE.md             # User documentation
├── FEATURES.md          # Feature details
└── package.json         # Dependencies
```

## 🎨 Screenshots

### Timeline View
Expandable days with places and attractions, each with timing and location links.

### Tickets View
All your travel documents and confirmations in one organized list.

### Expenses View
Track spending with categories and automatic totals.

## 🌟 Why This App?

Built specifically for your trip planning needs:
- ✅ **Click on places** to see nested attractions (e.g., Montmartre → La Maison Rose)
- ✅ **Store tickets** for trains, museums, hotels
- ✅ **Track expenses** per category
- ✅ **Add location links** for easy navigation
- ✅ **Timeline organization** keeps everything in order
- ✅ **Mobile-optimized** for use while traveling

## 🔐 Privacy & Data

- **100% Private**: All data stored locally on your device
- **No Server**: No uploads, no tracking, no account needed
- **Offline First**: Works completely without internet
- **Your Data**: You own and control everything

## 📊 Bundle Size

Optimized for fast loading:
- CSS: 12.5 KB (gzipped: 3.2 KB)
- JavaScript: 167 KB (gzipped: 50 KB)
- Total: **~180 KB** compressed

## 🚦 Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Safari iOS 12+
- ✅ Firefox (latest)
- ✅ Samsung Internet

## 🔄 Updates & Roadmap

Future enhancements:
- Photo uploads for tickets
- Cloud sync across devices
- Share trips with friends
- Map view of route
- Offline map caching
- Dark mode
- Export to PDF

## 🤝 Contributing

Feel free to:
- Report bugs
- Suggest features
- Submit pull requests
- Share with friends

## 📄 License

Open source and free to use!

## 🎉 Get Started Now!

```bash
npm install && npm run dev
```

Then start planning your perfect trip! ✈️

---

**Made with ❤️ for seamless travel planning**

[View Pull Request](https://github.com/Azamj966/Azamj966/pull/1) | [Report Issue](https://github.com/Azamj966/Azamj966/issues)
