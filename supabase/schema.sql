-- Wishoraa database. Idempotent: safe for a fresh project AND for upgrading an existing one
-- (existing greetings are kept; they become silent greetings). Run in Supabase → SQL Editor.

create table if not exists public.greetings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[A-Za-z0-9]{10}$'),
  sender text not null check (char_length(sender) between 1 and 40),
  receiver text not null check (char_length(receiver) between 1 and 40),
  relationship text not null check (relationship in ('Friend','Family','Romantic','Classmate','Colleague')),
  message text not null check (char_length(message) between 1 and 320),
  template text not null,
  delete_token_hash text not null,
  created_at timestamptz not null default now()
);

-- Music preference (added in v2). Existing rows default to a silent greeting.
alter table public.greetings add column if not exists music_enabled boolean not null default false;
alter table public.greetings add column if not exists music_mode text;
alter table public.greetings add column if not exists music_track_id text;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'greetings_music_consistent') then
    alter table public.greetings add constraint greetings_music_consistent check (
      (music_enabled and music_mode in ('automatic','manual') and music_track_id ~ '^[a-z0-9-]{3,40}$')
      or (not music_enabled and music_mode is null and music_track_id is null)
    );
  end if;
end $$;

-- Tombstones: slug only, no content, so deleted links can show a friendly "deleted" screen.
create table if not exists public.deleted_greetings (
  slug text primary key check (slug ~ '^[A-Za-z0-9]{10}$'),
  deleted_at timestamptz not null default now()
);

-- Reports of inappropriate greetings (reviewed manually in the Supabase dashboard).
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  slug text not null check (slug ~ '^[A-Za-z0-9]{10}$'),
  reason text not null check (reason in ('Offensive or hateful','Harassment or bullying','Spam or scam','Other')),
  details text check (details is null or char_length(details) <= 300),
  created_at timestamptz not null default now()
);

-- Shared rate limiting for serverless (one row per key; no raw IPs stored — keys are hashed).
create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  count integer not null default 0
);

create or replace function public.rate_limit_hit(p_key text, p_max integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_count integer;
begin
  insert into public.rate_limits as r (key, window_start, count) values (p_key, now(), 1)
  on conflict (key) do update set
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end,
    count        = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.count + 1 end
  returning r.count into v_count;
  if random() < 0.01 then delete from public.rate_limits where window_start < now() - interval '1 day'; end if;
  return v_count <= p_max;
end $$;

-- Lock everything: RLS on, no policies, no grants for public roles. Only the server (service role) can access.
alter table public.greetings enable row level security;
alter table public.deleted_greetings enable row level security;
alter table public.reports enable row level security;
alter table public.rate_limits enable row level security;
revoke all on public.greetings, public.deleted_greetings, public.reports, public.rate_limits from anon, authenticated;
revoke all on function public.rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, integer, integer) to service_role;

-- ===== Wishoraa v3: timed reveal + open tracking (idempotent) =====
alter table public.greetings add column if not exists unlock_at timestamptz;
alter table public.greetings add column if not exists view_count integer not null default 0;
alter table public.greetings add column if not exists first_opened_at timestamptz;

-- Counts an open only once the greeting is unlocked. Returns the new count, or null if not found / still locked.
create or replace function public.greeting_opened(p_slug text)
returns integer language plpgsql security definer set search_path = public as $$
declare v integer;
begin
  update public.greetings
     set view_count = view_count + 1, first_opened_at = coalesce(first_opened_at, now())
   where slug = p_slug and (unlock_at is null or unlock_at <= now())
   returning view_count into v;
  return v;
end $$;
revoke all on function public.greeting_opened(text) from public, anon, authenticated;
grant execute on function public.greeting_opened(text) to service_role;
