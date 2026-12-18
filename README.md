# CareSync web

[CareSync](https://web-caresync.vercel.app/) is a Next.js and TypeScript appointment booking demo for patients, specialists and administrators. The [Express API](https://api-caresync.vercel.app/api/health) runs separately.

## Features

- Patients can filter the directory by condition, department, city and fee, save profiles, book a time, pay through Stripe test Checkout and download PDF invoices.
- Operators can submit credentials, manage slots, review their patient queue, issue consultation notes and track earnings.
- Administrators review applications, manage departments and accounts, and audit appointments and transactions.
- Gemini matches fictional examples to listed departments. Keyword search is labeled when the service is unavailable. Use fictional data only.

## Review access

Register a patient or doctor account at [Register](https://web-caresync.vercel.app/register). Operators need a sample certificate and approval to appear publicly. The admin login is admin@caresync.com. The project owner shares the password privately.

## Local development

Use Node.js 24 and npm. Run these commands in PowerShell from the frontend repository.

```powershell
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm run dev
```

Open http://localhost:3000. Set NEXT_PUBLIC_API_URL to the API origin. Only put public values in NEXT_PUBLIC_ variables.

Run `npm run lint`, `npm run typecheck` and `npm run build` before release. Use `npm start` to serve the production build.

## Design system

Use the semantic utilities in src/app/globals.css so components adapt to both themes. The shell utility centers content and adjusts horizontal padding. Use font-sans for interface text and font-display with italic for short editorial accents.

- Logo and BookingArt live in src/components/brand.
- Button defaults to type="button". Use type="submit" for form actions and provide an accessible name for icon buttons.
- Input accepts native input props. Pair each field with a label, and connect errors with aria-describedby and aria-invalid.
- Card and Badge accept className overrides through cn.
- ThemeToggle follows the system preference until the user chooses a theme. The choice persists under caresync-theme.

The landing page previews the visual system. Booking and search will be connected in later phases.
