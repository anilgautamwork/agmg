# Anil + Manish Expense Dashboard

React + TypeScript + Tailwind dashboard for tracking shared purchases, home expenses, loans, and direct transfers between Anil and Manish.

## Features

- Simple login for `anil / anil` and `manish / manish`
- SQLite-backed browser persistence
- Add, edit, delete, filter, and export entries as CSV
- Running settlement logic with rupee formatting
- Mobile responsive dashboard
- Sample seed data on first load

## Local Development

```bash
pnpm install
pnpm dev
```

## Production Build

```bash
pnpm build
pnpm preview
```

## Netlify Deploy

This app is set up as a static SPA for Netlify.

- Build command: `pnpm build`
- Publish directory: `dist`

The app keeps data in a browser SQLite database, so it can be deployed without a separate backend. If you later want shared cloud sync across devices, we can swap the storage layer to Supabase or Postgres.

## Sample Credentials

- Username: `anil`, Password: `anil`
- Username: `manish`, Password: `manish`
