-- Run this once in the Supabase SQL Editor for Elfcode Studio.
-- The server uses the service-role key, which bypasses RLS. Never put that key
-- in browser code or commit it to GitHub.
create table if not exists public.projects (
  id text primary key,
  name text not null default 'Untitled project',
  project jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_updated_at_idx
  on public.projects (updated_at desc);

alter table public.projects enable row level security;
