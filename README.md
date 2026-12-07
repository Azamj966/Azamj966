# Masarif

Mobile-first expense tracker for Alrajhi bank SMS. Import transactions in bulk, assign a category once per store, and later messages from that store inherit the category.

## Import options

1. **SMS backup file (works now in the browser)** — On Android, use [SMS Backup & Restore](https://play.google.com/store/apps/details?id=com.riteshsahu.SMSBackupRestore), export XML, then **Import → Import SMS backup file**. Masarif keeps Alrajhi messages only.
2. **Android inbox reading** — Build/install the Capacitor Android app. Import shows **Read phone inbox**, asks for SMS permission, and pulls Alrajhi transactions automatically.
3. **Paste** — Still available for a few messages.

Browsers and iOS cannot read SMS. Direct inbox access is Android-only.

## Run (web)

```bash
npm install
npm run dev
```

## Android app

```bash
npm run cap:sync
npm run android:open
```

Then run from Android Studio on a device/emulator. Grant SMS permission when prompted.

## Test

```bash
npm test
```

## Stack

React, TypeScript, Vite, Tailwind, Capacitor (Android SMS). Data stays in `localStorage`.
