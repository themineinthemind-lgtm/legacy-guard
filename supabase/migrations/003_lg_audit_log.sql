create table if not exists public.lg_audit_log (
  id bigint generated always as identity primary key,
  user_id uuid, action text not null,
  created_at timestamptz not null default now(),
  prev_hash text not null, hash text not null
);
alter table public.lg_audit_log enable row level security;
create policy lg_audit_admin_select on public.lg_audit_log for select to authenticated using (public.lg_is_admin());
