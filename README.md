# CareSync – Healthcare Appointment Platform

CareSync helps patients find specialists, compare consultation fees and reserve appointments across Bangladesh. Doctors manage their schedules and consultations in the same web app, while administrators review credentials and oversee bookings.

## 🌐 Live Website

[Visit CareSync](https://web-caresync.vercel.app/) · [Find specialists](https://web-caresync.vercel.app/specialists) · [Sign in](https://web-caresync.vercel.app/login)

## ✨ Key Features

### Patients

- Search by doctor, clinic or condition. Filter by department, city and fee range, then sort by price or rating.
- Save favorite specialists and book in-person or online consultations in Bangladesh time.
- Pay through Stripe Checkout in test mode, track appointment status and download PDF invoices.
- Review consultation notes and prescriptions, then rate completed visits.
- Explore departments with the Gemini assistant using fictional examples. Each suggestion links to matching CareSync profiles.

### Doctors and clinic operators

- Create a professional profile, list conditions treated and submit credentials for review.
- Set consultation hours, fees and visit types. Manage upcoming slots and the patient queue.
- Record attendance, review previous visits with the same patient and issue consultation notes.
- Track appointment volume, earnings and patient ratings.

### Administrators

- Review applications, inspect certificates and approve or revoke verification.
- Manage departments, user roles and suspended accounts.
- Monitor bookings, payment records, revenue and the most frequently booked specialties.

CareSync supports email and Google sign-in, profile photos, responsive layouts and a persistent light or dark theme.

> **Demo use** — Use fictional information and Stripe test cards. Online appointments reserve time without hosting a video call. The assistant helps with directory searches and cannot replace medical advice.

## 🛠️ Technology Stack

| Area | Technologies |
| --- | --- |
| Framework | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui, Lucide React |
| Themes and notifications | next-themes, Sonner |
| Authentication | Better Auth React client, JWT, Google OAuth |
| API integration | Fetch API, Next.js rewrites |
| Hosting | Vercel |

## 📦 Installation Instructions

Use Node.js 24, npm and Git. Start the [CareSync API](https://github.com/Robiaul-Aual-Masum1313/api-CareSync) on port 5000 in a separate terminal.

### 1. Clone the Repository

```bash
git clone https://github.com/Robiaul-Aual-Masum1313/web-CareSync.git
```

### 2. Navigate to the Project Directory

```bash
cd web-CareSync
```

### 3. Install Dependencies

```bash
npm ci
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env.local` in the project root and set the API origin.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Use the origin without a trailing slash or `/api`. Next.js forwards `/api/auth/*` to the backend. Set the backend's `CLIENT_ORIGIN` to `http://localhost:3000` so both applications agree on the frontend URL.

Only the public API URL belongs in this project. Configure database credentials, authentication secrets and provider keys on the backend.

### 5. Run the Development Server

```bash
npm run dev
```

Open [localhost:3000](http://localhost:3000). If the directory is empty, follow the API's seed instructions to add fictional specialists.

## 🚀 Build for Production

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

For the hosted frontend, set `NEXT_PUBLIC_API_URL=https://api-caresync.vercel.app` in Vercel before building. Rebuild after changing this value.

## 🔗 Project Repositories

- [Frontend – Next.js](https://github.com/Robiaul-Aual-Masum1313/web-CareSync)
- [Backend – Express and MongoDB](https://github.com/Robiaul-Aual-Masum1313/api-CareSync)

## 👨‍💻 Project Information

- **Developer** — [@Robiaul-Aual-Masum1313](https://github.com/Robiaul-Aual-Masum1313)
- **Project** — CareSync web application
- **Locale** — Bangladesh · Asia/Dhaka · BDT
