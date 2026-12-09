# Claude AI – Pre-Class Discovery

A multi-step intake form that participants fill in before a Claude AI learning session, plus a protected admin dashboard for the instructors.

- **Public form** (`/`): intro → 7 sections / 11 questions → success page
- **Admin dashboard** (`/admin`): summary cards, charts, filters, participant list, individual responses, CSV / Excel export
- **Stack**: Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Supabase (Postgres + Auth)

---

## 1. Quick start (demo mode)

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Supabase keys the app runs in **demo mode**: the form validates and shows the success page but stores nothing, and `/admin` shows generated sample data. In a production build without keys, the submit endpoint refuses with a 503 instead of pretending to save.

## 2. Connect Supabase

1. Create a project at https://supabase.com.
2. **Create the schema**: open *SQL Editor*, paste the contents of `supabase/migrations/20261209000000_init.sql` and run it.
   (With the Supabase CLI: `supabase link` then `supabase db push`.)
3. **Env vars**: copy `.env.example` to `.env.local` and fill in values from *Project Settings → API*:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...   # the anon / publishable key
   ```
   Do **not** use the `service_role` key anywhere. The app doesn't need it.
4. **Lock down sign-ups**: *Authentication → Sign In / Providers → Email*: turn **off** "Allow new users to sign up".
   (Even if someone signed up, they couldn't read data, because only listed admins can. Turning sign-ups off removes the clutter.)
5. **Create an admin**:
   - *Authentication → Users → Add user → Create new user* (email + password, tick "Auto Confirm User").
   - In the SQL editor:
     ```sql
     insert into public.admins (user_id)
     select id from auth.users where email = 'instructor@example.com';
     ```
6. Restart `npm run dev`, then sign in at `/admin/login`.

## 3. Deploy (e.g. Vercel)

Import the repo, add the two `NEXT_PUBLIC_SUPABASE_*` env vars, and deploy. Share the root URL with participants. Admins use `/admin`.

---

## Security model

| Who | participants table | admins table |
|---|---|---|
| Anonymous visitor (anon key) | **INSERT only**: no SELECT/UPDATE/DELETE privileges | none |
| Signed-in non-admin | INSERT; SELECT returns 0 rows (RLS) | own row only |
| Signed-in admin (`public.admins`) | INSERT + SELECT all rows | own row only |

- RLS is enabled on both tables. Reads go through `public.is_admin()`, which runs with the caller's own permissions.
- `submitted_at` is always set by a database trigger, so clients can't backdate it.
- CHECK constraints cap text lengths and array sizes at the database level.
- `/admin/*` is guarded by `src/proxy.ts` (Next 16's renamed middleware), which redirects signed-out users to the login page. RLS is the real enforcement.
- Exports escape cells that start with `= + - @`, so spreadsheet formulas can't be injected through answers.

### Duplicate-submission protection
- Each form session gets a UUID (`crypto.randomUUID()`), saved with the draft in `localStorage`, and it is used as the row's primary key. Re-sends (double click, retry after a timeout) hit the PK, and the API treats this as success, so one session can never create two rows.
- The Submit button locks while a request is in flight.
- After success the device shows the success page on revisit (with a small "Start a new response" link for shared devices).
- There is also a best-effort per-IP rate limit (10 per 10 min per server instance) and a honeypot field.

## Project structure

```
src/
  app/
    page.tsx                 public form (client app)
    api/submit/route.ts      server-side validation (zod) + insert
    admin/page.tsx           dashboard
    admin/login/page.tsx     admin sign-in
  proxy.ts                   /admin auth guard + session refresh
  components/
    form/                    IntroScreen, FormWizard, Fields, SuccessScreen, DiscoveryApp
    admin/                   Dashboard, BarChart, StatCard, ParticipantTable, ResponseDrawer, LoginForm
    ui/                      Button, Logo
  lib/
    questions.ts             single source of truth for sections, questions and options
    schema.ts                zod schema shared by client & server, DB row mapping
    analytics.ts, export.ts  stats, CSV + dependency-free XLSX writer
    sample-data.ts           demo data
    supabase/                browser / server clients, config
supabase/migrations/         SQL schema, RLS, admin function
```

To change a question or option, edit `src/lib/questions.ts`. The form, validation, charts and exports all read from it.

### Data notes
Beyond the requested columns, the table has three nullable columns for "Other" free text: `occupation_other`, `discovery_source_other` and `learning_purposes_other`. The main columns keep the canonical option (e.g. `Other`), which keeps filters and charts clean. Multi-choice answers are stored as `text[]`.

## Scripts
`npm run dev` · `npm run build` · `npm start` · `npm run lint`
