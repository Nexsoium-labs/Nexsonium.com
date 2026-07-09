// src/app/security/actions.ts
'use server';

import { whitepaperLeadSchema } from '@/data/schema';
import { WHITEPAPER_FORM_COPY } from '@/data/security';
import { resolveLeadSink } from '@/lib/leads';

/** Decision D8 (mirrored from src/app/demo/actions.ts): a real human filling
 *  a single email field by hand still takes a beat; anything faster than
 *  this is either a bot or a pre-filled replay, never a legitimate fast
 *  typist. */
const MIN_FILL_MS = 1200;

export interface WhitepaperFormState {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Partial<Record<'email', string>>;
}

// NOTE: a 'use server' file may only export async functions — a runtime
// constant like an "initial state" object is NOT allowed here (Next.js
// build error: "A 'use server' file can only export async functions").
// The `WhitepaperFormState` interface above is fine to export (types are
// erased at compile time, not a runtime export); the initial-state VALUE is
// defined locally inside WhitepaperCTA.tsx instead — same convention as
// src/app/demo/actions.ts / DemoForm.tsx.

export async function submitWhitepaperRequest(
  _prevState: WhitepaperFormState,
  formData: FormData,
): Promise<WhitepaperFormState> {
  const raw = {
    email: formData.get('email'),
    companyWebsite: formData.get('companyWebsite'),
    renderedAt: formData.get('renderedAt'),
  };

  const parsed = whitepaperLeadSchema.safeParse(raw);

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      status: 'error',
      message: WHITEPAPER_FORM_COPY.genericError,
      fieldErrors: {
        email: flattened.email?.[0],
      },
    };
  }

  const lead = parsed.data;

  // Decision D8: silent honeypot / time-gate, identical mechanics to the
  // demo action — bots get the SAME success copy real users get, never a
  // distinguishable response, and nothing is written to any sink.
  const isBot = lead.companyWebsite.length > 0 || Date.now() - lead.renderedAt < MIN_FILL_MS;
  if (isBot) {
    return { status: 'success', message: WHITEPAPER_FORM_COPY.success };
  }

  const sink = resolveLeadSink();
  const result = await sink.submitWhitepaper(lead);

  if (!result.ok) {
    return { status: 'error', message: WHITEPAPER_FORM_COPY.genericError };
  }

  return { status: 'success', message: WHITEPAPER_FORM_COPY.success };
}
