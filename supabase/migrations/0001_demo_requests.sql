-- supabase/migrations/0001_demo_requests.sql
-- Phase 07: live demo-lead capture table. Insert-only for the anon role;
-- read access is service_role-only (bypasses RLS), used by nothing in this
-- app except the Supabase dashboard / an operator's SQL client.
--
-- AUTHORED AS A FILE ONLY — not run against any live project by this
-- worker. There are no Supabase credentials yet (Task 17 checkpoint,
-- deferred). Apply this manually via the Supabase Studio SQL Editor once
-- the user provides a project.

create extension if not exists pgcrypto;

create table if not exists public.demo_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  company text not null,
  workflow text not null,
  company_size text,
  preferred_day text,
  preferred_time_of_day text,
  source text not null default 'website-demo-form'
);

comment on table public.demo_requests is
  'Phase-07 demo lead capture. Insert-only for anon via RLS + explicit GRANT; no SELECT/UPDATE/DELETE grant to anon or authenticated. Read access is service_role only (bypasses RLS) — used by the Supabase dashboard / an operator SQL client, never by app code.';

alter table public.demo_requests enable row level security;

create policy "anon_can_insert_demo_requests"
  on public.demo_requests
  for insert
  to anon
  with check (true);

-- Defense-in-depth: explicitly strip any default grant before granting
-- back only what anon needs. Do not add a select/update/delete grant here.
revoke all on public.demo_requests from anon, authenticated;
grant insert on public.demo_requests to anon;
