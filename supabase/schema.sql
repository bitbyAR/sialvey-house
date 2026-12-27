-- Sialvey House database schema.
-- Run once in Supabase: SQL Editor -> New query -> paste all -> Run.
-- Safe to run again: it never drops tables or deletes records.

create table if not exists public.expense_categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null check (char_length(name_en) between 1 and 40),
  name_ur text not null check (char_length(name_ur) between 1 and 40),
  sort_order int not null default 1000,
  created_at timestamptz not null default now()
);
create unique index if not exists expense_categories_name on public.expense_categories (lower(name_en));

create table if not exists public.income_categories (
  id uuid primary key default gen_random_uuid(),
  name_en text not null check (char_length(name_en) between 1 and 40),
  name_ur text not null check (char_length(name_ur) between 1 and 40),
  sort_order int not null default 1000,
  created_at timestamptz not null default now()
);
create unique index if not exists income_categories_name on public.income_categories (lower(name_en));

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  -- Sent by the form; the unique constraint stops a double tap saving twice.
  client_id uuid not null unique,
  type text not null check (type in ('income', 'expense')),
  amount numeric(14, 2) not null check (amount > 0 and amount <= 1000000000),
  expense_category_id uuid references public.expense_categories (id),
  income_category_id uuid references public.income_categories (id),
  description text not null default '' check (char_length(description) <= 200),
  txn_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (type = 'expense' and expense_category_id is not null and income_category_id is null) or
    (type = 'income' and income_category_id is not null and expense_category_id is null)
  )
);
create index if not exists transactions_date on public.transactions (txn_date desc, created_at desc);

-- One row per category per month in which the budget was changed.
-- A budget stays in force for later months until changed. 0 means "no budget".
create table if not exists public.monthly_budgets (
  category_id uuid not null references public.expense_categories (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  amount numeric(14, 2) not null check (amount >= 0 and amount <= 1000000000),
  updated_at timestamptz not null default now(),
  primary key (category_id, month)
);

create table if not exists public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.pin_attempts (
  id bigint generated always as identity primary key,
  client text not null,
  attempted_at timestamptz not null default now()
);

-- Records a PIN attempt and says whether it may proceed. The lock makes the
-- count reliable even when many guesses arrive at the same moment.
-- Limits: 5 per device in 15 minutes, 40 in total per hour.
create or replace function public.register_pin_attempt(p_client text)
returns boolean
language plpgsql
set search_path = public
as $$
declare
  mine int;
  everyone int;
begin
  perform pg_advisory_xact_lock(hashtext('sialvey_pin_attempts'));
  delete from pin_attempts where attempted_at < now() - interval '1 hour';
  select count(*) into mine from pin_attempts
    where client = p_client and attempted_at > now() - interval '15 minutes';
  select count(*) into everyone from pin_attempts;
  if mine >= 5 or everyone >= 40 then
    return false;
  end if;
  insert into pin_attempts (client) values (p_client);
  return true;
end;
$$;

-- Security: Row Level Security is on for every table and there are NO policies,
-- so the public (anon) and authenticated keys can read and write nothing.
-- Only the website's server, using the secret key, can reach the data.
alter table public.expense_categories enable row level security;
alter table public.income_categories enable row level security;
alter table public.transactions enable row level security;
alter table public.monthly_budgets enable row level security;
alter table public.app_settings enable row level security;
alter table public.pin_attempts enable row level security;

revoke all on public.expense_categories, public.income_categories, public.transactions,
  public.monthly_budgets, public.app_settings, public.pin_attempts from anon, authenticated;
grant select, insert, update, delete on public.expense_categories, public.income_categories,
  public.transactions, public.monthly_budgets, public.app_settings, public.pin_attempts to service_role;
revoke all on function public.register_pin_attempt(text) from public, anon, authenticated;
grant execute on function public.register_pin_attempt(text) to service_role;

insert into public.expense_categories (name_en, name_ur, sort_order) values
  ('Grocery', 'راشن', 1), ('Electricity', 'بجلی', 2), ('Gas', 'گیس', 3),
  ('Water', 'پانی', 4), ('Internet', 'انٹرنیٹ', 5), ('Education', 'تعلیم', 6),
  ('Medical', 'علاج و دوا', 7), ('Transportation', 'آمد و رفت', 8),
  ('Household', 'گھریلو سامان', 9), ('Shopping', 'خریداری', 10),
  ('Personal', 'ذاتی خرچ', 11), ('Staff Salaries', 'ملازمین کی تنخواہیں', 12),
  ('Rent', 'کرایہ', 13), ('Other', 'دیگر', 14)
on conflict do nothing;

insert into public.income_categories (name_en, name_ur, sort_order) values
  ('Salary', 'تنخواہ', 1), ('Business Income', 'کاروباری آمدنی', 2),
  ('Rental Income', 'کرائے کی آمدنی', 3), ('Other Income', 'دیگر آمدنی', 4)
on conflict do nothing;
