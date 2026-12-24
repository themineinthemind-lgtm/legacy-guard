create table if not exists public.lg_waitlist (
  user_id uuid primary key references auth.users(id) on delete cascade,
  group_size int check (group_size between 5 and 10),
  worry text, current_cover text, band text, organiser text,
  consent boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.lg_admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.lg_ledger (
  id bigint generated always as identity primary key,
  member text not null,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  amount numeric not null check (amount >= 0 and amount <= 1000),
  created_at timestamptz not null default now()
);
alter table public.lg_waitlist enable row level security;
alter table public.lg_admins enable row level security;
alter table public.lg_ledger enable row level security;
create or replace function public.lg_is_admin() returns boolean
  language sql stable security definer set search_path = public as
  $$ select exists (select 1 from public.lg_admins where user_id = auth.uid()) $$;
create policy lg_wl_own_select on public.lg_waitlist for select to authenticated using (user_id = auth.uid());
create policy lg_wl_own_insert on public.lg_waitlist for insert to authenticated with check (user_id = auth.uid() and consent);
create policy lg_wl_own_update on public.lg_waitlist for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and consent);
create policy lg_wl_own_delete on public.lg_waitlist for delete to authenticated using (user_id = auth.uid());
create policy lg_wl_admin_select on public.lg_waitlist for select to authenticated using (public.lg_is_admin());
create policy lg_admins_self on public.lg_admins for select to authenticated using (user_id = auth.uid());
create policy lg_ledger_admin_all on public.lg_ledger for all to authenticated using (public.lg_is_admin()) with check (public.lg_is_admin());
-- After first sign-in, make yourself admin (run once in the SQL editor):
-- insert into public.lg_admins select id from auth.users where email = 'themineinthemind@gmail.com';
