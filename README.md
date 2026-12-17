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
