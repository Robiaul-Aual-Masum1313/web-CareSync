# CareSync web

[CareSync](https://web-caresync.vercel.app/) is a Next.js and TypeScript appointment booking demo for patients, specialists and administrators. The [Express API](https://api-caresync.vercel.app/api/health) runs separately.

## Features

- Patients can filter the directory by condition, department, city and fee, save profiles, book a time, pay through Stripe test Checkout and download PDF invoices.
- Operators can submit credentials, manage slots, review their patient queue, issue consultation notes and track earnings.
- Administrators review applications, manage departments and accounts, and audit appointments and transactions.
- Gemini matches fictional examples to listed departments. Keyword search is labeled when the service is unavailable. Use fictional data only.

## Reviewer access

[Sign in](https://web-caresync.vercel.app/login) with the matching password supplied privately by the project owner. Please use fictional data only.

| Role | Email | Starting point |
| --- | --- | --- |
| Patient | caresync-patient-847c3f65@example.com | [Bookings](https://web-caresync.vercel.app/dashboard/patient?tab=appointments) |
| Doctor / operator | caresync-operator-57e2005f@example.com | [Practice profile](https://web-caresync.vercel.app/dashboard/operator?tab=profile) |
| Administrator | admin@caresync.com | [Applications](https://web-caresync.vercel.app/dashboard/admin?tab=doctors) |

The reviewer operator starts without an approved profile. Submit fictional credentials and a sample certificate for review. Approval publishes the profile and switches the directory from demo listings to approved operators. Add future slots before testing a booking. The [registration page](https://web-caresync.vercel.app/register) also supports separate patient and operator accounts.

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

## Demo walkthrough

1. Start with [Find Specialists](https://web-caresync.vercel.app/specialists). Try the department and fee filters, open a profile, save it, and reserve a time.
2. Use Stripe sandbox Checkout with [Stripe test data](https://docs.stripe.com/testing). Check the confirmed visit and download its PDF from Payment history. Closing Checkout leaves an unpaid booking that can be cancelled.
3. Try a fictional example in AI Health Assistant. Recommendations link to the current directory. The assistant is for educational use only.
4. Review the operator queue and analytics. For administrators, inspect verification requests, accounts, departments, appointments and payment records.

## Deployment

Start the [CareSync API](https://github.com/Robiaul-Aual-Masum1313/api-CareSync) before local testing. On Vercel, set NEXT_PUBLIC_API_URL to https://api-caresync.vercel.app before building. The frontend proxies authentication requests to the API. Keep all provider keys on the backend.
