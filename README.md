# Daftar

Management app for Algerian tutoring centres (écoles de soutien): students, groups, attendance, payments, teacher pay. Next.js + Supabase, hosted on Vercel.

## ⚠️ Partial source (work in progress)

This first commit holds the 22 files that could be recovered from the Vercel production deployment of Dec 10. 17 files are still missing and will be added from the full backup (`daftar-source.zip`) in the next commit. **Do not deploy from this repo yet.**

Missing for now:
- `app/(app)/{attendance,dashboard,groups,payments,settings,staff,students,teachers}/page.js`
- `app/globals.css`, `app/login/page.js`, `app/onboarding/page.js`
- `components/PaymentModals.js`, `lib/app.js`, `lib/i18n.js`
- `public/offline.html`, `public/icon-512.png`, `public/icon-maskable-512.png`

## Setup

Copy `.env.example` to `.env.local` and fill in your Supabase project URL and anon key, then:

```
npm install
npm run dev
```
