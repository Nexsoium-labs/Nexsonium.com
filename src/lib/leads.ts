// src/lib/leads.ts
//
// LeadSink: the adapter interface the master plan's architecture requires
// so the demo form degrades gracefully when Supabase isn't configured yet.
// consoleLeadSink is the always-available fallback; supabaseLeadSink is
// live once SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY exist (Task 17's
// checkpoint). resolveLeadSink() is what src/app/demo/actions.ts calls —
// it decides which sink handles a given submission AT CALL TIME (not at
// module load), so a deploy that adds the env vars later starts writing to
// Supabase on its very next request with no redeploy-triggered code change.

import type { DemoLead } from '@/data/schema';
import { getSupabaseAdminClient, readSupabaseAdminConfig } from '@/lib/supabase/server';

export interface LeadSubmitResult {
  ok: boolean;
  error?: string;
}

export interface LeadSink {
  submit(lead: DemoLead): Promise<LeadSubmitResult>;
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
};

/** Resolves which sink handles this submission, evaluated fresh on every
 *  call — never cache the result of this function across requests. */
export function resolveLeadSink(): LeadSink {
  return readSupabaseAdminConfig() ? supabaseLeadSink : consoleLeadSink;
}
