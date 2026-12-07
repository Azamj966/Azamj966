# Masarif

Mobile-first expense tracker for Alrajhi bank SMS. Import transactions in bulk, assign a category once per store, and later messages from that store inherit the category.

## Import options

1. **Excel / CSV (recommended)** — Export transactions from Alrajhi, then **Import → Import Excel / CSV**. Looks for Date, Description, Debit/Amount (English or Arabic headers). Debits become expenses; credits are skipped. Store names are derived from the description for category memory.
2. **SMS backup XML** — Same file picker accepts SMS Backup & Restore exports.
3. **Android inbox reading** — Capacitor Android app: **Read phone inbox**.
4. **Paste** — For a few SMS messages.

Browsers and iOS cannot read SMS. Excel import works everywhere.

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
