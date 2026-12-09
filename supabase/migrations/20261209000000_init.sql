-- Claude AI – Pre-Class Discovery: schema, security and admin access.
-- Run in the Supabase SQL editor (or `supabase db push`).

-- ---------------------------------------------------------------------------
-- participants: one row per form submission
-- ---------------------------------------------------------------------------
create table if not exists public.participants (
  id                      uuid primary key default gen_random_uuid(),
  nickname                text not null check (char_length(btrim(nickname)) between 1 and 80),
  occupation              text not null check (char_length(occupation) <= 60),
  occupation_other        text check (char_length(occupation_other) <= 120),
  discovery_source        text not null check (char_length(discovery_source) <= 60),
  discovery_source_other  text check (char_length(discovery_source_other) <= 120),
  claude_experience       text not null check (char_length(claude_experience) <= 80),
  ai_tools_used           text[] not null check (cardinality(ai_tools_used) between 1 and 10),
  ai_usage_frequency      text not null check (char_length(ai_usage_frequency) <= 40),
  learning_purposes       text[] not null check (cardinality(learning_purposes) between 1 and 12),
  learning_purposes_other text check (char_length(learning_purposes_other) <= 200),
  learning_goal           text not null check (char_length(btrim(learning_goal)) between 1 and 1500),
  current_challenge       text not null check (char_length(current_challenge) <= 100),
  class_expectations      text[] not null check (cardinality(class_expectations) between 1 and 10),
  additional_questions    text check (char_length(additional_questions) <= 1500),
  submitted_at            timestamptz not null default now()
);

create index if not exists participants_submitted_at_idx on public.participants (submitted_at desc);
create index if not exists participants_occupation_idx on public.participants (occupation);
create index if not exists participants_experience_idx on public.participants (claude_experience);

-- The server clock is the only source of truth for submitted_at.
create or replace function public.participants_set_submitted_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.submitted_at := now();
  return new;
end $$;

drop trigger if exists participants_submitted_at on public.participants;
create trigger participants_submitted_at
  before insert on public.participants
  for each row execute function public.participants_set_submitted_at();

-- ---------------------------------------------------------------------------
-- admins: which auth users may read submissions
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security invoker
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Runs as the caller: the admins policy below lets a user see only their own row.
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.participants enable row level security;
alter table public.admins enable row level security;

-- Table privileges: participants can only INSERT; reads are for authenticated admins.
revoke all on public.participants from anon, authenticated;
grant insert on public.participants to anon, authenticated;
grant select on public.participants to authenticated;

revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

drop policy if exists "Anyone can submit the form" on public.participants;
create policy "Anyone can submit the form"
  on public.participants for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can read submissions" on public.participants;
create policy "Admins can read submissions"
  on public.participants for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can see their own admin row" on public.admins;
create policy "Admins can see their own admin row"
  on public.admins for select
  to authenticated
  using (user_id = auth.uid());

-- No UPDATE / DELETE policies: submissions are immutable through the API.
-- Manage data from the Supabase dashboard if you ever need to remove a row.
