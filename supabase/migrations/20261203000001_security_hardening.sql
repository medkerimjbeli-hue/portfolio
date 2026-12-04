-- Security hardening + About-page content fields.
--
-- 1. Contact messages: remove the direct anon INSERT policy. With it, anyone holding the
--    public anon key could POST to the REST API and bypass the server-side honeypot,
--    timing check and rate limit (and forge ip_hash). Submissions now go through a
--    SECURITY DEFINER function that validates and rate-limits inside the database.
-- 2. recent_message_count is no longer callable by clients.
-- 3. Login attempts are tracked in the database so the lockout is shared by every
--    serverless instance instead of living in one process's memory.
-- 4. New localized profile fields for the About page.

-- ---------- 1 & 2: contact submissions ----------
drop policy if exists "public submit message" on contact_messages;
revoke execute on function recent_message_count(text, int) from anon, authenticated;

create or replace function submit_contact_message(
  p_name text,
  p_email text,
  p_subject text,
  p_message text,
  p_locale text,
  p_ip_hash text
) returns text
language plpgsql volatile security definer set search_path = public as $$
declare
  v_recent int;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then
    return 'invalid';
  end if;
  -- Per-IP limit (5/hour) and a global flood guard (200/hour).
  select count(*) into v_recent from contact_messages
    where ip_hash = p_ip_hash and created_at > now() - interval '1 hour';
  if v_recent >= 5 then
    return 'rate_limited';
  end if;
  if (select count(*) from contact_messages where created_at > now() - interval '1 hour') >= 200 then
    return 'rate_limited';
  end if;
  -- Column CHECK constraints validate lengths/format; surface violations as 'invalid'.
  begin
    insert into contact_messages (name, email, subject, message, locale, ip_hash, status)
    values (btrim(p_name), btrim(p_email), btrim(p_subject), btrim(p_message),
            coalesce(nullif(p_locale, ''), 'en'), p_ip_hash, 'new');
  exception when check_violation or not_null_violation then
    return 'invalid';
  end;
  return 'ok';
end;
$$;
revoke all on function submit_contact_message(text, text, text, text, text, text) from public;
grant execute on function submit_contact_message(text, text, text, text, text, text) to anon, authenticated;

-- ---------- 3: shared login throttling ----------
create table login_attempts (
  id bigint generated always as identity primary key,
  key_hash text not null check (key_hash ~ '^[a-f0-9]{64}$'),
  succeeded boolean not null default false,
  created_at timestamptz not null default now()
);
create index login_attempts_key_idx on login_attempts (key_hash, created_at desc);
alter table login_attempts enable row level security;
-- No policies: clients can never read or write this table directly.

-- Returns true when the key (hashed email or IP) is currently locked out.
create or replace function login_is_locked(p_key_hash text, p_max int default 5, p_minutes int default 15)
returns boolean language sql stable security definer set search_path = public as $$
  select count(*) >= p_max from login_attempts
  where key_hash = p_key_hash and not succeeded
    and created_at > now() - make_interval(mins => p_minutes)
    and created_at > coalesce((select max(created_at) from login_attempts
                               where key_hash = p_key_hash and succeeded), '-infinity');
$$;

create or replace function record_login_attempt(p_key_hash text, p_succeeded boolean)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if p_key_hash !~ '^[a-f0-9]{64}$' then return; end if;
  insert into login_attempts (key_hash, succeeded) values (p_key_hash, p_succeeded);
  delete from login_attempts where created_at < now() - interval '1 day';
end;
$$;
revoke all on function login_is_locked(text, int, int) from public;
revoke all on function record_login_attempt(text, boolean) from public;
grant execute on function login_is_locked(text, int, int) to anon, authenticated;
grant execute on function record_login_attempt(text, boolean) to anon, authenticated;

-- ---------- 4: About page fields ----------
alter table profiles
  add column if not exists journey jsonb not null default '{"en":"","fr":""}',
  add column if not exists cybersecurity jsonb not null default '{"en":"","fr":""}',
  add column if not exists entrepreneurship jsonb not null default '{"en":"","fr":""}';

update profiles set
  journey = '{"en":"[PLACEHOLDER] Your development journey — how you started and what you have built since.","fr":"[À COMPLÉTER] Votre parcours de développeur."}',
  cybersecurity = '{"en":"[PLACEHOLDER] Your cybersecurity interests and what you are exploring.","fr":"[À COMPLÉTER] Vos centres d''intérêt en cybersécurité."}',
  entrepreneurship = '{"en":"[PLACEHOLDER] Your entrepreneurial initiatives and approach.","fr":"[À COMPLÉTER] Vos initiatives entrepreneuriales."}'
where journey = '{"en":"","fr":""}';

-- Admins table: make the "no self-grant" rule explicit even if someone adds a policy later.
revoke insert, update, delete on admins from anon, authenticated;
