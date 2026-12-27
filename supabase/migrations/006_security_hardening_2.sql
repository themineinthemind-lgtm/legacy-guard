-- Applied live 27 Dec 2026. Least privilege + input limits.
revoke all on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
revoke insert, update, delete on public.lg_audit_log from authenticated;
revoke insert, update, delete on public.lg_admins from authenticated;
revoke update, delete on public.lg_bank_changes from authenticated;
revoke all on function public.lg_admin_chain(), public.lg_bank_request_chain(), public.lg_ledger_chain(),
  public.lg_member_status_chain(), public.lg_next_member_code(), public.lg_waitlist_chain(), public.lg_audit_immutable()
  from public, anon, authenticated;
revoke all on function public.lg_is_admin() from public, anon;
grant execute on function public.lg_is_admin() to authenticated;
alter function public.lg_audit_immutable() set search_path = public;
alter table public.lg_waitlist
  add constraint lg_wl_len check (coalesce(length(worry),0) <= 500 and coalesce(length(current_cover),0) <= 200 and coalesce(length(organiser),0) <= 200) not valid,
  add constraint lg_wl_band check (band is null or band in ('Under R75','R75 to R100','R101 to R150','R151 to R250','Over R250','Not sure yet')) not valid;
alter table public.lg_members add constraint lg_members_len check (length(full_name) between 1 and 80 and coalesce(length(note),0) <= 120) not valid;
alter table public.lg_ledger add constraint lg_ledger_member_fk foreign key (member) references public.lg_members(code) on delete restrict not valid;
