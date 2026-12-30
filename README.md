# Joint Account

A shared finance and joint account web application built for transparency between account holders. Administrators manage accounts, members, balances, and announcements, while members get a clean view of balances, transactions, receipts, and account alerts—on desktop and mobile as an installable PWA.

## Features

- **Shared Accounts & Wallets** — Create and switch between multiple joint accounts with real-time computed balances and per-account history.
- **Role-Based Access Control** — Separate experiences for **administrators** (full account, member, and ledger management) and **members** (clear read-only visibility into activity and receipts).
- **Transaction Ledger & Receipts** — Browse, record, edit, and review credits and debits with dedicated transaction detail views and printable/downloadable receipts.
- **Admin Portal** — Dedicated console at `/admin` to provision accounts, onboard and manage clients, adjust balances, audit transaction logs, and broadcast targeted announcements.
- **Notifications & Web Push (PWA)** — Service-worker-backed web push notifications targeting all users, a specific joint account, or an individual user, paired with an in-app notification center.
- **Modern Responsive Experience** — Mobile-first navigation, desktop layout, and light/dark theme support via `next-themes`.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router), [React 19](https://react.dev/) |
| Language | [TypeScript 5](https://www.typescriptlang.org/) |
| Styling & UI | [Tailwind CSS 4](https://tailwindcss.com/), [Lucide Icons](https://lucide.dev/), [Framer Motion](https://www.framer.com/motion/), [next-themes](https://github.com/pacocoursey/next-themes) |
| Backend & Auth | [Supabase](https://supabase.com/) (Auth, PostgreSQL, Row Level Security, `@supabase/ssr`) |
| Push Notifications | [web-push](https://github.com/web-push-libs/web-push) + Service Worker (`public/sw.js`) |
| Receipts | [jsPDF](https://github.com/parallax/jsPDF) & [html2canvas](https://html2canvas.hertzen.com/) |

## Project Structure

```text
├── public/                     # PWA manifest, service worker, and static assets
├── src/
│   ├── app/
│   │   ├── admin/              # Admin console (dashboard, accounts, users, alerts)
│   │   ├── api/push/           # Web push subscribe & send routes
│   │   ├── dashboard/          # Member portal (accounts, activity, receipts, settings)
│   │   ├── login/              # Authentication flow
│   │   ├── onboarding/         # First-run onboarding
│   │   └── actions.ts          # Server Actions (invites, roles, announcements)
│   ├── components/             # Shared UI, navigation, balance card, theme & notifications
│   ├── lib/                    # Shared formatting and utility helpers
│   └── utils/supabase/         # Server and browser Supabase clients
└── supabase/                   # SQL schema and migration scripts
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- A [Supabase](https://supabase.com/) project

### 1. Install dependencies

```bash
git clone https://github.com/francisnaga/jointaccount.git
cd jointaccount
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key

NEXT_PUBLIC_SUPPORT_TELEGRAM_URL=https://t.me/your_support_handle
```

> Generate VAPID keys for web push with `npx web-push generate-keys`. Never expose `SUPABASE_SERVICE_ROLE_KEY` or `VAPID_PRIVATE_KEY` to the client.

### 3. Set up the database

Run the SQL scripts in your Supabase Dashboard SQL Editor in order:

1. `supabase/schema.sql` — Core tables and Row Level Security policies
2. `supabase/fix_recursion.sql` — RLS policy recursion fix
3. `supabase/notifications_setup.sql` (or `setup-db.sql`) — `notifications` and `push_subscriptions` tables

Additional migration scripts (`supabase/migrate_emails.sql`, `supabase/MIGRATION_PHASE_20.sql`) are available if upgrading an existing database.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Deployment

Deploy on [Vercel](https://vercel.com/) by importing `francisnaga/jointaccount`, adding the environment variables listed above in Project Settings, and triggering a deploy.

> Note: Installing the app as a PWA and receiving Web Push notifications requires HTTPS (provided automatically on Vercel).
