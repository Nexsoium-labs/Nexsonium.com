// src/components/sections/blog/Newsletter.tsx
//
// copy.md §10 Microcopy — Newsletter. Presentational-only (phase-09 plan
// D8): local state swaps the button label/disabled state on submit; no
// backend call exists for this form in the current build (Supabase,
// phase-07, is scoped to the demo-request table only). Client boundary
// kept as small as possible — the header/eyebrow around this component
// stays a Server Component.

'use client';

import { useState, type FormEvent } from 'react';
import { NEWSLETTER } from '@/data/blog';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'done'>('idle');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!EMAIL_RE.test(email)) {
      setStatus('error');
      return;
    }
    setStatus('done');
  }

  return (
    <section
      data-screen-label="Newsletter"
      className="on-paper relative bg-paper px-8 py-30 text-ink-on-paper max-md:py-16"
    >
      <div className="mx-auto max-w-[640px] text-center">
        <p className="mono-label m-0 mb-4 text-paper-faint">{NEWSLETTER.eyebrow}</p>
        <p className="m-0 mb-8 font-serif text-h3 font-normal leading-snug text-ink-on-paper">
          {NEWSLETTER.body}
        </p>

        {status === 'done' ? (
          <p className="mono-label m-0 text-paper-faint">{NEWSLETTER.confirmation}</p>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto flex max-w-[440px] flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Work email
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              placeholder={NEWSLETTER.placeholder}
              className="w-full border border-[rgba(12,12,16,0.14)] bg-transparent px-4 py-3 font-mono text-sm text-ink-on-paper placeholder:text-paper-faint focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum-deep focus-visible:outline-offset-2"
            />
            <button
              type="submit"
              className="mono-label whitespace-nowrap rounded-sm bg-ink-0 px-8 py-3 text-paper transition-colors duration-160 hover:bg-aurum-deep focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum-deep focus-visible:outline-offset-2"
            >
              {NEWSLETTER.buttonIdle}
            </button>
          </form>
        )}
        {status === 'error' ? (
          <p role="alert" className="mono-label m-0 mt-3 text-paper-faint">
            {NEWSLETTER.emailError}
          </p>
        ) : null}
      </div>
    </section>
  );
}
