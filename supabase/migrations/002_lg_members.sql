create table if not exists public.lg_members (
  code text primary key,
  group_code text not null default 'MITM-0001',
  full_name text not null,
  note text,
  status text not null default 'active' check (status in ('active','paused','left')),
  created_at timestamptz not null default now()
);
alter table public.lg_members enable row level security;
create policy lg_members_admin_all on public.lg_members for all to authenticated
  using (public.lg_is_admin()) with check (public.lg_is_admin());

create or replace function public.lg_next_member_code() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if new.code is null or new.code = '' then
    select coalesce(max(substring(code from '[0-9]+$')::int), 0) + 1 into n
      from public.lg_members where group_code = new.group_code;
    new.code := new.group_code || '-M' || lpad(n::text, 2, '0');
  end if;
  return new;
end $$;
create trigger lg_members_code before insert on public.lg_members
  for each row execute function public.lg_next_member_code();
