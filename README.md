# CareSync web

Next.js App Router frontend for specialist search and appointment booking. Phase 1 provides the starter page, TypeScript, Tailwind CSS v4 and shadcn/ui configuration.

## Local development

Use Node.js 24 and npm. Run these commands in PowerShell from the frontend repository.

```powershell
npm ci
Copy-Item .env.example .env.local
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
