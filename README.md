# Ledgely

Simple trading journal web app to log trades, track performance statistics, and store chart screenshots or reference links.

## Tech Stack

- Next.js (App Router) & TypeScript
- Tailwind CSS
- Supabase Auth, PostgreSQL (with Row Level Security), and Storage

## Environment Variables

Create a `.env.local` file in the project root with these variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL` (optional, used for password reset redirect URL; defaults to `http://localhost:3000`)

## Database Setup (Supabase)

Run the SQL scripts in the Supabase SQL Editor in order:

1. `supabase/schema.sql` — creates `public.trades` (and `public.trade_reviews`), indexes, RLS policies, and `updated_at` triggers without dropping existing tables.
2. `supabase/trade-attachments.sql` — creates `public.trade_attachments`, its RLS policies (scoped per user and owned `trade_id`), and the private `trade-attachments` Storage bucket policies.

> For older databases missing `user_id`, `risk_percentage`, or `profit_percentage`, `supabase/trades-user-id.sql` is also available (these columns are already covered by `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` in `supabase/schema.sql`).

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm run start` — run the production server
- `npm run lint` — run ESLint
