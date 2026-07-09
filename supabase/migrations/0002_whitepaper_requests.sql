-- supabase/migrations/0002_whitepaper_requests.sql
-- Security-page whitepaper-request-flow task: the /security page's
-- whitepaper CTA is now a gated single-field (email-only) request form —
-- see design/decisions/ADR-005-whitepaper-gated-asset.md — not a
-- `/whitepaper.pdf` download link. This migration generalizes
-- public.demo_requests (0001) so it can also hold whitepaper-request rows,
-- which have no company or workflow.
--
-- AUTHORED AS A FILE ONLY — not run against any live project by this
-- worker. There are no Supabase credentials yet (same convention as
-- 0001's header note). Apply this manually via the Supabase Studio SQL
-- Editor once the user provides a project — apply AFTER 0001, in
-- filename order.

-- Discriminator column: distinguishes a demo request from a whitepaper
-- request in the same table. Defaults to 'demo' so every row the existing
-- (pre-migration) demo-form insert writes — which never sets this column
-- explicitly at the DB level before this migration — is still correctly
-- attributed with zero backfill required.
alter table public.demo_requests
  add column if not exists request_type text not null default 'demo';

-- A whitepaper request is a single work-email field — it has no company
-- and no workflow. Relax both columns from NOT NULL so a
-- request_type = 'whitepaper_request' row can insert cleanly with both
-- left null. The demo path is unaffected: demoLeadSchema (src/data/schema.ts)
-- still requires both fields client/server-side before any demo row is ever
-- submitted, so this is a schema relaxation for the new lead kind, not a
-- behavior change for the existing demo flow.
alter table public.demo_requests alter column company drop not null;
alter table public.demo_requests alter column workflow drop not null;

comment on column public.demo_requests.request_type is
  'Discriminates demo_requests rows: ''demo'' (the 3-step demo-request form; company + workflow required) vs ''whitepaper_request'' (the Security-page gated whitepaper form; email only). Defaults to ''demo'' for backward compatibility with pre-migration inserts.';

-- RLS: no change needed, and no new policy is added. The existing
-- "anon_can_insert_demo_requests" policy (0001) is an unconditional
-- `for insert ... with check (true)`, so it already covers
-- whitepaper_request rows — request_type has a column default and both
-- newly-nullable columns accept null, so the existing anon INSERT grant
-- (0001) remains sufficient on its own. Do not add a select/update/delete
-- grant here.
