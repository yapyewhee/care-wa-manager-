-- CARE WA MANAGER - run in a dedicated Supabase project or a reviewed isolated schema.
-- This creates owner-scoped tables for later cloud-sync integration. The current UI still uses browser storage.
create extension if not exists pgcrypto;

create table if not exists public.wa_accounts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  phone_e164 text,
  connection_status text not null default 'needs_check'
    check (connection_status in ('normal', 'needs_check', 'offline')),
  last_checked_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wa_maintenance_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid references public.wa_accounts(id) on delete set null,
  account_name text not null,
  details text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.wa_daily_checklist (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  checklist_date date not null default current_date,
  item_key text not null,
  completed boolean not null default false,
  unique(owner_id, checklist_date, item_key)
);

create index if not exists wa_accounts_owner_idx on public.wa_accounts(owner_id);
create index if not exists wa_logs_owner_created_idx on public.wa_maintenance_logs(owner_id, created_at desc);
create index if not exists wa_checklist_owner_date_idx on public.wa_daily_checklist(owner_id, checklist_date);

alter table public.wa_accounts enable row level security;
alter table public.wa_maintenance_logs enable row level security;
alter table public.wa_daily_checklist enable row level security;

drop policy if exists "owner manages wa_accounts" on public.wa_accounts;
create policy "owner manages wa_accounts" on public.wa_accounts
  for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "owner manages wa_maintenance_logs" on public.wa_maintenance_logs;
create policy "owner manages wa_maintenance_logs" on public.wa_maintenance_logs
  for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "owner manages wa_daily_checklist" on public.wa_daily_checklist;
create policy "owner manages wa_daily_checklist" on public.wa_daily_checklist
  for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
