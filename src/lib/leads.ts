// src/lib/leads.ts
//
// LeadSink: the adapter interface the master plan's architecture requires
// so the demo form degrades gracefully when Supabase isn't configured yet.
// consoleLeadSink is the always-available fallback; supabaseLeadSink is
// live once SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY exist (Task 17's
// checkpoint). resolveLeadSink() is what src/app/demo/actions.ts (and now
// src/app/security/actions.ts) calls — it decides which sink handles a
// given submission AT CALL TIME (not at module load), so a deploy that adds
// the env vars later starts writing to Supabase on its very next request
// with no redeploy-triggered code change.
//
// GENERALIZATION (Security whitepaper gate, migration 0002): the interface
// now carries a SECOND typed submit path, `submitWhitepaper`, alongside the
// original `submit` (demo) method — rather than widening `submit()`'s
// parameter to a `DemoLead | WhitepaperLead` union. This keeps the existing
// demo call site (src/app/demo/actions.ts: `sink.submit(lead)`) completely
// untouched and byte-behavior-identical; only a new method was added, never
// an existing one's signature. Both sinks now also stamp every persisted
// demo row with an explicit `request_type: 'demo'` (matching migration
// 0002's column default of the same value, so the written row is
// unchanged) and write whitepaper rows with `request_type:
// 'whitepaper_request'`.

import type { DemoLead, WhitepaperLead } from '@/data/schema';
import { getSupabaseAdminClient, readSupabaseAdminConfig } from '@/lib/supabase/server';

export interface LeadSubmitResult {
  ok: boolean;
  error?: string;
}

export interface LeadSink {
  submit(lead: DemoLead): Promise<LeadSubmitResult>;
  submitWhitepaper(lead: WhitepaperLead): Promise<LeadSubmitResult>;
}

function toPersistedRecord(lead: DemoLead) {
  return {
    email: lead.email,
    company: lead.company,
    workflow: lead.workflow,
    companySize: lead.companySize,
    preferredDay: lead.preferredDay,
    preferredTimeOfDay: lead.preferredTimeOfDay,
  };
}

export const consoleLeadSink: LeadSink = {
  async submit(lead) {
    // eslint-disable-next-line no-console -- deliberate fallback sink; this
    // IS the persistence mechanism when Supabase isn't configured.
    console.log('[demo-lead:console-fallback]', {
      ...toPersistedRecord(lead),
      requestType: 'demo',
      receivedAt: new Date().toISOString(),
    });
    return { ok: true };
  },

  async submitWhitepaper(lead) {
    // eslint-disable-next-line no-console -- deliberate fallback sink; mirrors
    // the demo console fallback above for the whitepaper-request path.
    console.log('[whitepaper-lead:console-fallback]', {
      email: lead.email,
      requestType: 'whitepaper_request',
      receivedAt: new Date().toISOString(),
    });
    return { ok: true };
  },
};

export const supabaseLeadSink: LeadSink = {
  async submit(lead) {
    try {
      const client = await getSupabaseAdminClient();
      if (!client) {
        console.error('[demo-lead:supabase] resolveLeadSink chose supabase but config read null at call time');
        return { ok: false, error: 'missing-config' };
      }

      const record = toPersistedRecord(lead);
      const { error } = await client.from('demo_requests').insert({
        email: record.email,
        company: record.company,
        workflow: record.workflow,
        company_size: record.companySize,
        preferred_day: record.preferredDay,
        preferred_time_of_day: record.preferredTimeOfDay,
        request_type: 'demo',
      });

      if (error) {
        console.error('[demo-lead:supabase] insert failed', error.message);
        return { ok: false, error: error.message };
      }

      return { ok: true };
    } catch (err) {
      console.error('[demo-lead:supabase] unexpected error', err);
      return { ok: false, error: 'unexpected-error' };
    }
  },

  async submitWhitepaper(lead) {
    try {
      const client = await getSupabaseAdminClient();
      if (!client) {
        console.error('[whitepaper-lead:supabase] resolveLeadSink chose supabase but config read null at call time');
        return { ok: false, error: 'missing-config' };
      }

      // Only these three columns — no company/workflow/etc. (migration
      // 0002 relaxes those to nullable specifically for this row shape).
      const { error } = await client.from('demo_requests').insert({
        email: lead.email,
        request_type: 'whitepaper_request',
        source: 'website-whitepaper-cta',
      });

      if (error) {
        console.error('[whitepaper-lead:supabase] insert failed', error.message);
        return { ok: false, error: error.message };
      }

      return { ok: true };
    } catch (err) {
      console.error('[whitepaper-lead:supabase] unexpected error', err);
      return { ok: false, error: 'unexpected-error' };
    }
  },
};

/** Resolves which sink handles this submission, evaluated fresh on every
 *  call — never cache the result of this function across requests. */
export function resolveLeadSink(): LeadSink {
  return readSupabaseAdminConfig() ? supabaseLeadSink : consoleLeadSink;
}
