// src/lib/supabase/server.ts
//
// Server-only Supabase admin client factory. Per Decision D2, this client
// authenticates with the SERVICE ROLE key (bypasses RLS by Supabase
// design), so the live demo form works regardless of the demo_requests
// table's RLS policy (Task 12) — that policy is a separate, independently
// verified security property of the table (Task 17), not a gate this
// client passes through.
//
// GUARD: `import "server-only"` makes any accidental client-component import
// of this module a BUILD error (boss installed the package + added this guard
// after phase-07). Combined with the call graph (src/app/demo/actions.ts
// 'use server' -> src/lib/leads.ts -> here), SUPABASE_SERVICE_ROLE_KEY can
// never reach the client bundle.
//
// The `@supabase/supabase-js` import is dynamic (inside the function, not a
// top-level import) per the phase-07 contract, so the dependency is only
// pulled into the server action's chunk at the moment a lead is actually
// submitted, not on every cold start of every route on the site.
import "server-only";
import type { SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;

export interface SupabaseAdminConfig {
  url: string;
  serviceRoleKey: string;
}

/** Returns the two required env vars, or null if either is absent — the
 *  caller (src/lib/leads.ts) uses this to decide whether Supabase is
 *  configured at all, without importing supabase-js just to find out. */
export function readSupabaseAdminConfig(): SupabaseAdminConfig | null {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return null;
  return { url, serviceRoleKey };
}

/** Lazily creates (and caches) the admin client. Returns null if env vars
 *  are absent, so callers can fall back to consoleLeadSink without a
 *  thrown exception on every request when Supabase isn't configured yet. */
export async function getSupabaseAdminClient(): Promise<SupabaseClient | null> {
  const config = readSupabaseAdminConfig();
  if (!config) return null;

  if (cachedClient) return cachedClient;

  const { createClient } = await import('@supabase/supabase-js');
  cachedClient = createClient(config.url, config.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedClient;
}
