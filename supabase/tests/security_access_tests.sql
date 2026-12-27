-- Run in the Supabase SQL editor. Each block ends by raising an exception so nothing is kept.
-- Expected: every line says denied / blocked / rows=0 (never "ALLOWED(!)").
do $$
declare res text := ''; n int; uid uuid := gen_random_uuid();
begin
  set local role anon;
  begin perform 1 from public.lg_waitlist limit 1; res := res || 'anon waitlist: ALLOWED(!) | '; exception when insufficient_privilege then res := res || 'anon waitlist: denied | '; end;
  begin perform 1 from public.lg_ledger limit 1; res := res || 'anon ledger: ALLOWED(!) | '; exception when insufficient_privilege then res := res || 'anon ledger: denied | '; end;
  begin perform 1 from public.lg_audit_log limit 1; res := res || 'anon audit: ALLOWED(!) | '; exception when insufficient_privilege then res := res || 'anon audit: denied | '; end;
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role','authenticated','aal','aal1')::text, true);
  set local role authenticated;
  select count(*) into n from public.lg_members;  res := res || 'member sees members rows='||n||' | ';
  select count(*) into n from public.lg_ledger;   res := res || 'member sees ledger rows='||n||' | ';
  select count(*) into n from public.lg_waitlist; res := res || 'member sees waitlist rows='||n||' | ';
  select count(*) into n from public.lg_audit_log;res := res || 'member sees audit rows='||n||' | ';
  begin insert into public.lg_admins(user_id) values (uid); res := res || 'self-promote: ALLOWED(!) | '; exception when others then res := res || 'self-promote: blocked | '; end;
  begin insert into public.lg_members(full_name) values ('x'); res := res || 'member add: ALLOWED(!) | '; exception when others then res := res || 'member add: blocked | '; end;
  begin insert into public.lg_ledger(member,month,amount) values ('x','2026-12',1); res := res || 'ledger add: ALLOWED(!) | '; exception when others then res := res || 'ledger add: blocked | '; end;
  begin insert into public.lg_bank_changes(description) values ('change payout bank'); res := res || 'bank request: ALLOWED(!) | '; exception when others then res := res || 'bank request: blocked | '; end;
  begin perform public.lg_decide_bank_change(1, true, 'phone call'); res := res || 'bank approve: ALLOWED(!) | '; exception when others then res := res || 'bank approve: blocked | '; end;
  begin delete from public.lg_audit_log; res := res || 'audit delete: ALLOWED(!) | '; exception when others then res := res || 'audit delete: blocked | '; end;
  begin truncate public.lg_ledger; res := res || 'truncate: ALLOWED(!) | '; exception when others then res := res || 'truncate: blocked | '; end;
  reset role;
  raise exception 'RESULT: %', res;
end $$;
