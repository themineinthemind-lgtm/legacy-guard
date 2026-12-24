# Legacy Guard 0.01
MITM Legacy Guard, Phase 1 (recording only). Not insurance. No promised returns.

Stack: Vite, React, Supabase Auth (Google + email link), Vercel.

## Setup
1. Copy `.env.example` to `.env.local` (values are public publishable keys).
2. Run `supabase/migrations/001_legacy_guard.sql` in the Supabase SQL editor.
3. Supabase > Authentication > Providers > Google: add your OAuth client ID and secret. Add the Vercel URL to Authentication > URL Configuration.
4. After first sign-in, run the commented `insert into public.lg_admins` line to make yourself admin.
5. `npm install && npm run dev`
