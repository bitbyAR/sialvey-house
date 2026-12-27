# Sialvey House

A simple household khata (account book) for the family, in English and Urdu.

## What it does

- **One family PIN** (6–8 digits), checked on the server. 30-day sign-in per device. Changing the PIN signs out all other devices.
- **Dashboard**: this month's income, expenses, remaining balance, budget, recent records, comparison with last month.
- **Add Expense / Add Income**: amount, category, description (optional), date, day. Custom categories.
- **Khata History**: month, type and category filters, search, edit, delete with confirmation, monthly totals.
- **Monthly Budget**: per category; stays in force until changed; warns when reached or exceeded.
- **Reports**: totals, category breakdown, month comparison, budget against spending, PDF (via print) and CSV.
- **Old records**: anything dated before the first day of last month triggers a reminder. Nothing is ever deleted automatically.
- **English / اردو** with right-to-left layout, remembered on each device.

## Setup (about 15–20 minutes, all on free plans)

You need [Node.js](https://nodejs.org) 22.18 or newer.

### 1. Database (Supabase)
1. Create a free project at <https://supabase.com>. Pick a region near Pakistan (Mumbai or Singapore).
2. Open **SQL Editor → New query**, paste all of `supabase/schema.sql`, press **Run**.
3. Copy the **Project URL** and the **secret key** (`sb_secret_…`, under Project Settings → API Keys).
   The secret key opens everything: never share it, post it, or commit it to Git.

### 2. Environment variables
Copy `.env.example` to `.env.local` and fill in:

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SECRET_KEY` | secret key |
| `SESSION_SECRET` | long random text (32+ characters) |
| `INITIAL_PIN` | the first family PIN, 6–8 digits |

Do not add `NEXT_PUBLIC_` to any of these; that would send them to the browser.

### 3. Run on your computer
```bash
npm install
npm run dev
```
Open <http://localhost:3000> and enter the PIN.

### 4. Put it online (Vercel, free Hobby plan)
1. Push this folder to a **private** GitHub repository.
2. At <https://vercel.com> choose **Add New → Project** and import it.
3. Add the four environment variables above, then **Deploy**.
4. Open the address Vercel gives you, sign in, and change the PIN in Settings.
   Then you may delete `INITIAL_PIN` from Vercel.

On a phone, use the browser menu → **Add to Home screen** for one-tap opening.

## PIN help
- **Change it:** Settings → Change family PIN.
- **Forgotten:** in the Supabase SQL Editor run `delete from app_settings where key = 'pin_hash';`,
  set a new `INITIAL_PIN` in Vercel and redeploy. Records are not affected.
- **Locked out:** 5 wrong tries block that device for 15 minutes; 40 tries in an hour from anywhere block everyone
  for up to an hour. To clear at once: `delete from pin_attempts;`

## Project structure
```
supabase/schema.sql      tables, security rules, default categories
src/app/(app)/           the seven pages
src/app/login/           PIN screen
src/app/actions.ts       every change to data (checked and validated on the server)
src/app/api/export/      CSV and backup downloads
src/components/          screens and shared interface parts
src/lib/                 dates, money, totals, translations
src/lib/server/          database and PIN code (never sent to the browser)
tests/                   logic tests (npm test)
```

## Security
Row Level Security is on for every table with no policies, so Supabase's public keys cannot read or write anything.
Only the website's server holds the secret key. The PIN is stored as a salted scrypt hash.

## Limitations
- **Supabase free projects pause** after about 7 days with little activity. Open the Supabase dashboard and press
  Resume. Do not rely on the free plan for backups: download **Full backup** from Settings every month.
- **No restore button.** The JSON backup keeps your data safe, but loading it back needs a developer.
- **PDF** uses the phone or computer's own print window ("Save as PDF"), so that Urdu prints correctly.
- **One shared PIN** means the app cannot tell who added or deleted a record.
- **Internet is required**; there is no offline mode.
- Deleting old records also removes them from past reports.
- Custom categories show the name as typed in both languages, and cannot be renamed or removed in the app.
- Editing a past month's budget also affects later months that had no change of their own.
