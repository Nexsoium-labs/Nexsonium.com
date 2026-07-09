// src/components/sections/security/WhitepaperCTA.tsx
//
// ADR-005: the whitepaper is a gated asset. This used to be a dead
// `<a href="/whitepaper.pdf">` (no PDF was ever authored); it's now an
// inline single-field (work email) request form wired to
// src/app/security/actions.ts, reusing the demo form's honeypot/time-gate
// mechanics (Decision D8) — see src/components/sections/demo/DemoForm.tsx.

'use client';

import { useActionState, useRef } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import {
  WHITEPAPER_CTA_BUTTON,
  WHITEPAPER_CTA_LABEL,
  WHITEPAPER_FORM_COPY,
} from '@/data/security';
import { submitWhitepaperRequest, type WhitepaperFormState } from '@/app/security/actions';

const ERROR_COLOR = '#C97361';

// Defined locally, not imported from actions.ts — a 'use server' file may
// only export async functions (see the identical note in DemoForm.tsx /
// src/app/demo/actions.ts).
const initialWhitepaperFormState: WhitepaperFormState = { status: 'idle' };

const fieldClass =
  'w-full border border-hairline bg-ink-1 px-4 py-3.5 text-[15px] text-paper outline-none transition-colors duration-150 placeholder:text-paper-faint focus:border-hairline-strong focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2';

const primaryButtonClass =
  'inline-flex items-center justify-center whitespace-nowrap rounded-sm bg-paper px-8 py-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-150 hover:bg-aurum hover:text-ink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-paper disabled:hover:text-ink-on-paper';

export function WhitepaperCTA() {
  const [state, formAction, isPending] = useActionState(
    submitWhitepaperRequest,
    initialWhitepaperFormState,
  );
  const renderedAtRef = useRef(Date.now());

  return (
    <section
      data-screen-label="Whitepaper CTA"
      className="relative overflow-hidden px-8 pb-40 pt-35 text-center max-md:pb-24 max-md:pt-24"
    >
      <AtmosphereGlow
        variant="warm"
        className="pointer-events-none absolute inset-x-0 -top-30 mx-auto h-[700px] w-[900px]"
      />
      <div className="relative mx-auto flex max-w-[640px] flex-col items-center gap-9">
        <Reveal>
          <h2 className="m-0 text-balance font-serif text-[clamp(32px,4vw,44px)] font-normal leading-[1.1] tracking-[-0.01em]">
            {WHITEPAPER_CTA_LABEL}
          </h2>
        </Reveal>

        {state.status === 'success' ? (
          <Reveal delay={0.07}>
            <div role="status" className="flex flex-col items-center gap-4">
              <svg width="36" height="36" viewBox="0 0 44 44" fill="none" aria-hidden="true">
                <circle cx="22" cy="22" r="21" stroke="#46C288" strokeWidth="1.2" />
                <path
                  d="M13 22.5l6 6 12-13"
                  stroke="#46C288"
                  strokeWidth="1.6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <p className="m-0 max-w-[420px] text-[15px] leading-[1.6] text-paper-dim">
                {state.message}
              </p>
            </div>
          </Reveal>
        ) : (
          <Reveal delay={0.07}>
            <form
              action={formAction}
              noValidate
              className="mx-auto flex w-full max-w-[460px] flex-col gap-3"
            >
              {/* Honeypot (Decision D8) — visually hidden, never seen or
                  filled by a sighted human; a filled value marks the
                  submission as a bot in the server action. Mirrors
                  DemoForm.tsx's honeypot exactly. */}
              <div
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}
              >
                <label htmlFor="whitepaper-companyWebsite">Leave this field empty</label>
                <input
                  id="whitepaper-companyWebsite"
                  name="companyWebsite"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <input type="hidden" name="renderedAt" value={renderedAtRef.current} />

              <div className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor="whitepaper-email" className="sr-only">
                  {WHITEPAPER_FORM_COPY.emailLabel}
                </label>
                <input
                  id="whitepaper-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder={WHITEPAPER_FORM_COPY.emailPlaceholder}
                  aria-invalid={state.fieldErrors?.email ? true : undefined}
                  aria-describedby={state.fieldErrors?.email ? 'whitepaper-email-error' : undefined}
                  className={`${fieldClass} sm:flex-1`}
                />
                <button type="submit" disabled={isPending} className={primaryButtonClass}>
                  {isPending ? 'Sending…' : WHITEPAPER_CTA_BUTTON}
                </button>
              </div>

              {state.fieldErrors?.email && (
                <p id="whitepaper-email-error" className="m-0 text-[13px]" style={{ color: ERROR_COLOR }}>
                  {state.fieldErrors.email}
                </p>
              )}
              {state.status === 'error' && state.message && !state.fieldErrors?.email && (
                <p role="alert" className="m-0 text-[13px]" style={{ color: ERROR_COLOR }}>
                  {state.message}
                </p>
              )}
            </form>
          </Reveal>
        )}
      </div>
    </section>
  );
}
