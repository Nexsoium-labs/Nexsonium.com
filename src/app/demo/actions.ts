// src/app/demo/actions.ts
'use server';

import { demoLeadSchema } from '@/data/schema';
import { demoFormCopy } from '@/data/demo';
import { resolveLeadSink } from '@/lib/leads';

/** Decision D8: a real human filling three steps by hand takes several
 *  seconds; anything faster than this is either a bot or a pre-filled
 *  replay, never a legitimate fast typist. */
const MIN_FILL_MS = 1200;

export interface DemoFormState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Partial<Record<'email' | 'company' | 'workflow', string>>;
}

// NOTE: a 'use server' file may only export async functions — a runtime
// constant like an "initial state" object is NOT allowed here (Next.js
// build error: "A 'use server' file can only export async functions").
// The `DemoFormState` interface above is fine to export (types are erased
// at compile time, not a runtime export); the initial-state VALUE is
// defined locally inside DemoForm.tsx (Task 15) instead.

export async function submitDemoRequest(
  _prevState: DemoFormState,
  formData: FormData,
): Promise<DemoFormState> {
  const raw = {
    email: formData.get('email'),
    company: formData.get('company'),
    workflow: formData.get('workflow'),
    companySize: formData.get('companySize'),
    preferredDay: formData.get('preferredDay'),
    preferredTimeOfDay: formData.get('preferredTimeOfDay'),
    companyWebsite: formData.get('companyWebsite'),
    renderedAt: formData.get('renderedAt'),
  };

  const parsed = demoLeadSchema.safeParse(raw);

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      status: 'error',
      message: demoFormCopy.genericError,
      fieldErrors: {
        email: flattened.email?.[0],
        company: flattened.company?.[0],
        workflow: flattened.workflow?.[0],
      },
    };
  }

  const lead = parsed.data;

  // Decision D8: silent honeypot / time-gate. Bots get the SAME success
  // copy real users get — never a distinguishable response — and nothing
  // is written to any sink.
  const isBot = lead.companyWebsite.length > 0 || Date.now() - lead.renderedAt < MIN_FILL_MS;
  if (isBot) {
    return { status: 'success', message: demoFormCopy.success };
  }

  const sink = resolveLeadSink();
  const result = await sink.submit(lead);

  if (!result.ok) {
    return { status: 'error', message: demoFormCopy.genericError };
  }

  return { status: 'success', message: demoFormCopy.success };
}
