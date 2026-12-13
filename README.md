# LeadLoop: AI Business Growth and Marketing Automation

Captures enquiries, scores leads (logistic regression), drafts follow-ups and campaigns (Google Gemini) and shows a business dashboard.

Live: https://leadloop-pied.vercel.app

## Run it
1. `npm install`
2. Run this SQL in Supabase:
```sql
create table leads (id uuid primary key default gen_random_uuid(), name text not null, email text not null unique, course text, message text, source text, stage text default 'new', score int, score_reasons jsonb, timeline text, budget_ok boolean, wants_demo boolean, created_at timestamptz default now());
create table activities (id uuid primary key default gen_random_uuid(), lead_id uuid references leads(id) on delete cascade, type text, content text, status text default 'draft', created_at timestamptz default now());
create table marketing_items (id uuid primary key default gen_random_uuid(), kind text, title text, body text, scheduled_for date, created_at timestamptz default now());
alter table leads enable row level security;
alter table activities enable row level security;
alter table marketing_items enable row level security;
grant all on leads, activities, marketing_items to service_role;
```
3. Copy `.env.example` to `.env.local` and add your values.
4. `npm run dev`