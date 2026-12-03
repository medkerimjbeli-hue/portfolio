-- Mohamed Kerim Jbeli portfolio — core schema
create extension if not exists "pgcrypto";

-- ---------- Enums ----------
create type content_status as enum ('draft', 'published', 'archived');
create type project_status as enum ('completed', 'in_development', 'archived', 'pending_verification');
create type experience_kind as enum ('employment', 'volunteering', 'leadership', 'other');
create type achievement_kind as enum ('competition', 'award', 'academic', 'milestone', 'other');
create type message_status as enum ('new', 'read', 'archived');

-- ---------- Admins ----------
-- Authorization source of truth. A Supabase Auth user is NOT an admin unless listed here.
create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table admins enable row level security;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;
revoke all on function is_admin() from public;
grant execute on function is_admin() to anon, authenticated;

create policy "admins read self" on admins for select using (user_id = auth.uid());

create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- ---------- Profiles (owner profile; localized fields are jsonb {"en","fr"}) ----------
create table profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 120),
  headline jsonb not null default '{"en":"","fr":""}',
  intro jsonb not null default '{"en":"","fr":""}',
  biography jsonb not null default '{"en":"","fr":""}',
  objectives jsonb not null default '{"en":"","fr":""}',
  interests jsonb not null default '{"en":"","fr":""}',
  location text,
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  portrait_url text,
  social_links jsonb not null default '[]',
  status content_status not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Projects ----------
create table projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null check (char_length(category) between 1 and 80),
  project_status project_status not null default 'in_development',
  status content_status not null default 'draft',
  featured boolean not null default false,
  sort_order int not null default 0,
  technologies text[] not null default '{}',
  cover_url text,
  gallery text[] not null default '{}',
  website_url text check (website_url is null or website_url ~ '^https?://'),
  github_url text check (github_url is null or github_url ~ '^https?://'),
  started_on date,
  completed_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_public_idx on projects (status, featured, sort_order);

create table project_translations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  locale text not null check (locale in ('en', 'fr')),
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '' check (char_length(summary) <= 600),
  description text not null default '',
  objectives text not null default '',
  challenges text not null default '',
  solutions text not null default '',
  results text not null default '',
  seo_title text check (seo_title is null or char_length(seo_title) <= 70),
  seo_description text check (seo_description is null or char_length(seo_description) <= 170),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, locale)
);
create index project_translations_project_idx on project_translations (project_id);

-- ---------- Experiences ----------
create table experiences (
  id uuid primary key default gen_random_uuid(),
  organization text not null check (char_length(organization) between 1 and 160),
  kind experience_kind not null default 'employment',
  role jsonb not null default '{"en":"","fr":""}',
  description jsonb not null default '{"en":"","fr":""}',
  responsibilities jsonb not null default '{"en":[],"fr":[]}',
  location text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  media_url text,
  link_url text check (link_url is null or link_url ~ '^https?://'),
  status content_status not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);
create index experiences_public_idx on experiences (status, start_date desc);

-- ---------- Achievements ----------
create table achievements (
  id uuid primary key default gen_random_uuid(),
  kind achievement_kind not null default 'award',
  title jsonb not null default '{"en":"","fr":""}',
  description jsonb not null default '{"en":"","fr":""}',
  issuer text,
  achieved_on date,
  evidence_url text,
  image_url text,
  status content_status not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index achievements_public_idx on achievements (status, achieved_on desc);

-- ---------- Education ----------
create table education (
  id uuid primary key default gen_random_uuid(),
  institution text not null check (char_length(institution) between 1 and 160),
  degree jsonb not null default '{"en":"","fr":""}',
  field jsonb not null default '{"en":"","fr":""}',
  description jsonb not null default '{"en":"","fr":""}',
  start_date date,
  end_date date,
  is_current boolean not null default false,
  status content_status not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Skills ----------
create table skills (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  category text not null check (category in ('development', 'cybersecurity', 'entrepreneurship', 'leadership', 'tools', 'other')),
  level smallint check (level is null or level between 1 and 5),
  status content_status not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (name, category)
);

-- ---------- Certifications ----------
create table certifications (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null default '{"en":"","fr":""}',
  issuer text not null check (char_length(issuer) between 1 and 160),
  issued_on date,
  expires_on date,
  credential_id text,
  credential_url text check (credential_url is null or credential_url ~ '^https?://'),
  image_url text,
  status content_status not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Contact messages ----------
create table contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  subject text not null check (char_length(subject) between 2 and 150),
  message text not null check (char_length(message) between 10 and 5000),
  locale text not null default 'en' check (locale in ('en', 'fr')),
  ip_hash text,
  status message_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index contact_messages_status_idx on contact_messages (status, created_at desc);
create index contact_messages_ip_idx on contact_messages (ip_hash, created_at desc);

-- ---------- Media ----------
create table media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  url text not null,
  folder text not null default 'general' check (folder ~ '^[a-z0-9-]{1,40}$'),
  alt jsonb not null default '{"en":"","fr":""}',
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif')),
  size_bytes int not null check (size_bytes > 0 and size_bytes <= 5242880),
  width int,
  height int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index media_folder_idx on media (folder, created_at desc);

-- ---------- Site settings (key/value) ----------
create table site_settings (
  key text primary key check (key ~ '^[a-z0-9_]{1,60}$'),
  value jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- updated_at triggers ----------
do $$ declare t text; begin
  foreach t in array array['profiles','projects','project_translations','experiences','achievements','education','skills','certifications','contact_messages','media','site_settings'] loop
    execute format('create trigger %I before update on %I for each row execute function set_updated_at()', t || '_updated_at', t);
  end loop;
end $$;

-- ---------- Row Level Security: content tables ----------
do $$ declare t text; begin
  foreach t in array array['profiles','projects','experiences','achievements','education','skills','certifications'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "public read published" on %I for select using (status = %L or is_admin())', t, 'published');
    execute format('create policy "admin insert" on %I for insert with check (is_admin())', t);
    execute format('create policy "admin update" on %I for update using (is_admin()) with check (is_admin())', t);
    execute format('create policy "admin delete" on %I for delete using (is_admin())', t);
  end loop;
end $$;

alter table project_translations enable row level security;
create policy "public read published translations" on project_translations for select using (
  is_admin() or exists (select 1 from projects p where p.id = project_id and p.status = 'published')
);
create policy "admin write translations" on project_translations for all using (is_admin()) with check (is_admin());

alter table media enable row level security;
create policy "public read media" on media for select using (true);
create policy "admin write media" on media for all using (is_admin()) with check (is_admin());

alter table site_settings enable row level security;
create policy "public read settings" on site_settings for select using (true);
create policy "admin write settings" on site_settings for all using (is_admin()) with check (is_admin());

-- Visitors may insert only a fresh 'new' message and can never read messages.
alter table contact_messages enable row level security;
create policy "public submit message" on contact_messages for insert to anon, authenticated
  with check (status = 'new');
create policy "admin read messages" on contact_messages for select using (is_admin());
create policy "admin update messages" on contact_messages for update using (is_admin()) with check (is_admin());
create policy "admin delete messages" on contact_messages for delete using (is_admin());

-- Rate-limit helper callable by anon without exposing any rows.
create or replace function recent_message_count(p_ip_hash text, p_minutes int default 60)
returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from contact_messages
  where ip_hash = p_ip_hash and created_at > now() - make_interval(mins => p_minutes);
$$;
revoke all on function recent_message_count(text, int) from public;
grant execute on function recent_message_count(text, int) to anon, authenticated;

-- ---------- Storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif','image/gif'])
on conflict (id) do nothing;

create policy "public read media bucket" on storage.objects for select using (bucket_id = 'media');
create policy "admin upload media bucket" on storage.objects for insert to authenticated with check (bucket_id = 'media' and is_admin());
create policy "admin update media bucket" on storage.objects for update to authenticated using (bucket_id = 'media' and is_admin());
create policy "admin delete media bucket" on storage.objects for delete to authenticated using (bucket_id = 'media' and is_admin());
