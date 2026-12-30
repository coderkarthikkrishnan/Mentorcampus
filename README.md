# MentorCampus

> Connecting college students and campus chapters with verified industry leaders for live 1:1 mentorship, architecture diagnostics, and career direction.

Built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Express 5**, **Server-Sent Events (SSE)**, and a dual-provider backend (**SQLite** locally out of the box, **Cloud Firestore** ready when connected).

---

## ✨ Features

### Public Experience
- **Unified Full-Bleed Editorial Hero**: Edge-grounded custom illustration, live mentor trust strip, single focused CTA, smooth mouse parallax, and responsive mobile layout.
- **Double Counter-Scrolling Partner Marquee**: Showcases real mentor organizations.
- **Curated Session Formats Bento**: Interactive format selector, spotlight mentor avatar rail, tilted session brief, and searchable mentorship path card.
- **Live Mentors & Testimonials**: Real-time updates synced via SSE (`/api/public/events`), plus hover-to-expand FAQ and rolling count-up metrics (`500+`, `10K+`, `100%`).
- **Apple Liquid Glass Navigation**: Translucent floating pill navbar with scroll-spy sliding lens; automatically swaps `Log in` / `Join Free` for the active role pill (`Admin` or `Student`) when signed in.

### Verification-Gated Onboarding & Session Booking
- **Student & Mentor Onboarding Wizards**: 3-step flows submitted directly to the backend (`POST /api/public/applications`).
- **Verification-Only Credentials**: Login credentials (`username` + `password`) are **never** self-issued on form submit — **MentorCampus issues them inside the Admin Console only after verification is approved**.
- **Directory & Mentor Profile**: Browse verified mentors publicly; booking 1:1 sessions unlocks after student verification/sign-in and includes **IST-accurate `.ics` calendar export**.
- **Username + Password Sign-In**: Unified `#/signin` portal with Student, Mentor, and Admin role switcher.

### Light Bento Admin Console (`#/admin`)
- **3-Column Floating Workspace**: Slim left icon rail (`76px` desktop, collapsible drawer on mobile), top floating search & action bar, left applications queue, center spotlight verification card, and right utility widgets (**Sessions**, **Tracks**, **Tasks**).
- **One-Click Verification & Credential Issuance**: Approve applicants, log internal notes inline, issue & copy `username` + `password` credentials.
- **Full CRUD Management**: Mentors (private contact/company fields kept strictly off public endpoints), Applications, Sessions, Curated Session Formats, Testimonials, Site Settings, and JSON/CSV exports.

---

## 🎨 Design System

- **Palette**: Strictly **Black** (`#090D12`), **Blue** (`#0969DA` / `#EFF6FF`), and **White** (`#FFFFFF`) on airy light surfaces (`#F5F7FB`–`#EDF4FC`).
- **Typography**: `Wix Madefor Display` (headings), `Instrument Sans` (body), `Source Code Pro` (monospaced counters/credentials).
- **Chrome**: Rounded `24px–30px` cards with soft hairline borders, `rounded-full` pill buttons, `AppleSelect` frosted dropdowns, and `apple-toolbar` glass headers.

---

## 🏗️ Architecture

```mermaid
flowchart LR
  UI["React 19 + Vite SPA"] -->|"REST + Cookie Auth"| API["Express 5 API"]
  UI <-->|"SSE /api/public/events"| RT["Realtime Hub"]
  API --> RT
  API --> Repo["Repository Layer (DB_PROVIDER)"]
  Repo -->|"default / local"| SQLite["SQLite (node:sqlite)"]
  Repo -->|"cloud / production"| FS["Cloud Firestore (firebase-admin)"]
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 22+** (required for built-in `node:sqlite`)
- **npm 10+**

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (optional for local SQLite)
Copy `.env.example` to `.env` if you want to customize the port, seeded admin credentials, or Firebase settings:
```bash
cp .env.example .env
```

### 3. Run Development Servers
Starts both the Express API (`:4000`) and Vite frontend (`:5173`) concurrently:
```bash
npm run dev
```

### 4. Typecheck & Production Build
```bash
npm run typecheck
npm run build
npm start
```

---

## 🔐 Authentication & Credentials

### Default Local Admin Account
Seeded automatically into `server/data/mentorcampus.db` when the `admins` table is empty (override with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env`):

| Field | Default |
| --- | --- |
| **Username** | `admin` *(or `admin@mentorcampus.in`)* |
| **Password** | `admin123` |

> **Security Note**: Always set a strong `SEED_ADMIN_PASSWORD` and `COOKIE_SECURE=true` before deploying to production.

### Student & Mentor Accounts
1. User submits **Student Onboarding** (`#/student-onboarding`) or **Mentor Onboarding** (`#/mentor-onboarding`).
2. Admin opens **Admin Console → Overview / Applications**, reviews the submission, and clicks **Approve**.
3. Admin clicks **Issue Credentials** to generate a `username` and temporary `password` and copies them to share with the verified user.
4. User signs in at **`#/signin`** using **Username + Password**.

---

## 🔥 Connecting Firebase (Cloud Firestore)

The repository already includes `firebase.json`, `firestore.rules`, `server/repositories/firestoreRepo.ts`, and `server/scripts/seedFirestore.ts`.

When you are ready to switch from local SQLite to Cloud Firestore:
1. Set `DB_PROVIDER=firestore` (or leave `auto`) in `.env`.
2. Provide one of:
   - `FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json`
   - `FIREBASE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'`
   - `FIREBASE_PROJECT_ID=your-project-id` (with Application Default Credentials)
3. Seed Firestore with initial mentors, formats, testimonials, and owner admin:
   ```bash
   npm run seed:firestore
   ```

---

## 📡 API Overview

| Method & Path | Access | Description |
| --- | --- | --- |
| `GET /api/health` | Public | Server status & connected SSE client count |
| `GET /api/public/events` | Public | SSE stream broadcasting live `public` / `admin` updates |
| `GET /api/public/bootstrap` | Public | Public mentors (omits company/email/phone/address), formats, testimonials, settings |
| `POST /api/public/applications` | Public | Rate-limited (`10/10 min`) + honeypot-protected onboarding intake |
| `POST /api/admin/login` | Public | Admin login (`username` or `email` + `password`), sets HttpOnly session cookie |
| `POST /api/admin/logout` | Admin | Clears session cookie and deletes session record |
| `GET /api/admin/me` | Public | Current admin auth status |
| `/api/admin/*` | Admin | Full CRUD for mentors, applications, sessions, formats, testimonials, settings & admins |

---

## 📁 Project Structure

```text
MentorCampus/
├── public/
│   ├── images/                     # Hero illustration & public assets
│   └── Mentor Campus Handshake Logo.png
├── server/
│   ├── repositories/
│   │   ├── firestoreRepo.ts        # Cloud Firestore implementation
│   │   ├── sqliteRepo.ts           # Local SQLite implementation
│   │   └── types.ts                # Shared repository interface
│   ├── routes/
│   │   ├── admin.ts                # Protected Admin CRUD routes
│   │   ├── auth.ts                 # Username/email login & session routes
│   │   └── public.ts               # Public bootstrap, SSE & intake routes
│   ├── scripts/seedFirestore.ts    # One-time Firestore seeder
│   ├── auth.ts                     # Cookie session helpers
│   ├── db.ts                       # SQLite schema & default seed
│   ├── index.ts                    # Express server entrypoint
│   ├── password.ts                 # Password hashing & verification
│   ├── realtime.ts                 # SSE hub
│   ├── repository.ts               # Provider selector (auto/sqlite/firestore)
│   └── seedData.ts                 # Seed mentors, formats, testimonials, settings
├── src/
│   ├── components/
│   │   ├── AdminPanel.tsx          # Light 3-column bento Admin Console
│   │   ├── AppleSelect.tsx         # Frosted Apple-style dropdown
│   │   ├── CountUp.tsx             # Scroll-replay count-up metric component
│   │   ├── DirectorySpacePage.tsx  # Searchable mentor directory & booking gate
│   │   ├── LandingPage.tsx         # Public landing page
│   │   ├── MentorOnboardingPage.tsx
│   │   ├── MentorProfilePage.tsx   # Mentor detail, slot booking & .ics export
│   │   ├── OnboardingGateModal.tsx # Verification gate modal
│   │   ├── Parallax.tsx / Reveal.tsx
│   │   ├── SignInPage.tsx          # Username + password portal
│   │   ├── StitchShell.tsx         # Apple Liquid Glass navbar & footer
│   │   ├── StudentDashboardPage.tsx
│   │   ├── StudentOnboardingPage.tsx
│   │   ├── studentSession.ts       # Client session, credentials & .ics helper
│   │   └── trackUtils.ts           # Route types, track badges & partner list
│   ├── api.ts                      # Typed API client
│   ├── App.tsx                     # Hash router, lazy routes & SSE sync
│   ├── index.css                   # Theme tokens, glass effects & animations
│   ├── main.tsx
│   └── types.ts
├── .env.example
├── firebase.json
├── firestore.rules
├── index.html                      # Fonts, SEO meta, Open Graph & JSON-LD
├── package.json
└── vite.config.ts
```

---

## 📜 Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run API and Vite client concurrently |
| `npm run dev:client` | Run Vite dev server only |
| `npm run dev:server` | Run Express API with hot reload (`tsx watch`) |
| `npm run typecheck` | Type-check both client and server TypeScript configs |
| `npm run build` | Build production client (`dist/`) and server (`dist-server/`) |
| `npm run build:client` | Build frontend only |
| `npm run build:server` | Compile backend only |
| `npm start` | Start compiled production server (`dist-server/index.js`) |
| `npm run seed:firestore` | Seed Cloud Firestore with initial data |
