# Daftar — دفتر

Management app for Algerian tutoring centres (écoles de soutien): students, groups, attendance, monthly payments with receipts, teacher pay, and staff roles (owner, receptionist, teacher). French and Arabic. Installable on a phone's home screen (PWA, with an offline screen).

- **Stack:** Next.js (App Router) + Supabase (Postgres, Auth, row-level security), hosted on Vercel.
- **Environment variables:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the publishable key). Copy `.env.example` to `.env.local` and fill them in.
- **Database:** schema and security policies live in the Supabase project `daftar` (migrations `daftar_core`, `same_centre_guards`, `move_helpers_private`).

This code matches the production deployment of Dec 10, 2026 file for file.

**Deploys:** the repo is linked to the Vercel project `daftar`. Every push to `main` goes live on production automatically.

```bash
npm install
npm run dev
```
