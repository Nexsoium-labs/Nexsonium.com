'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { EASE } from '@/lib/motion/constants';
import { submitDemoRequest, type DemoFormState } from '@/app/demo/actions';
import { demoFormCopy, demoReassurance } from '@/data/demo';
import { StepProgress } from './StepProgress';
import { CompanySizePills } from './CompanySizePills';
import { TimePicker } from './TimePicker';

const STEP_LABELS = ['You', 'Workflow', 'Review'] as const;
const ERROR_COLOR = '#C97361';

// Defined locally, not imported from actions.ts — a 'use server' file may
// only export async functions, so this runtime constant can't live there
// (see the note in Task 11).
const initialDemoFormState: DemoFormState = { status: 'idle' };

const stepTransition = { duration: 0.32, ease: EASE };

const fieldClass =
  'w-full border border-hairline bg-ink-1 px-4 py-3.5 text-[15px] text-paper outline-none transition-colors duration-150 placeholder:text-paper-faint focus:border-hairline-strong focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2';

const labelClass = 'mb-2.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-paper-dim';

const primaryButtonClass =
  'inline-flex items-center justify-center whitespace-nowrap rounded-sm bg-paper px-8 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-on-paper transition-colors duration-150 hover:bg-aurum hover:text-ink-0 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-paper disabled:hover:text-ink-on-paper';

const secondaryButtonClass =
  'inline-flex items-center justify-center whitespace-nowrap border border-hairline px-6 py-4 font-mono text-[11px] uppercase tracking-[0.16em] text-paper-dim transition-colors duration-150 hover:border-hairline-strong focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2';

export function DemoForm() {
  const [state, formAction, isPending] = useActionState(submitDemoRequest, initialDemoFormState);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [companySize, setCompanySize] = useState<string | null>(null);
  const [workflow, setWorkflow] = useState('');
  const [preferredDay, setPreferredDay] = useState<string | null>(null);
  const [preferredTimeOfDay, setPreferredTimeOfDay] = useState<string | null>(null);
  const renderedAtRef = useRef(Date.now());

  useEffect(() => {
    if (state.status !== 'success') return;
    setStep(1);
    setEmail('');
    setCompany('');
    setCompanySize(null);
    setWorkflow('');
    setPreferredDay(null);
    setPreferredTimeOfDay(null);
    renderedAtRef.current = Date.now();
  }, [state.status]);

  if (state.status === 'success') {
    return (
      <div role="status" className="flex flex-col items-center gap-6 px-8 py-24 text-center">
        <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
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
        <p className="m-0 max-w-[360px] font-serif text-[20px] leading-[1.4] text-paper">
          {state.message}
        </p>
      </div>
    );
  }

  const step1Valid = email.trim().length > 0 && company.trim().length > 0;
  const step2Valid = workflow.trim().length > 0;

  return (
    <form
      action={formAction}
      noValidate
      className="flex flex-col gap-8 px-8 py-24 max-lg:px-6 max-lg:py-16"
    >
      <StepProgress step={step} labels={STEP_LABELS} />

      {/* Honeypot (Decision D8) — visually hidden, never seen or filled by
          a sighted human; a filled value marks the submission as a bot in
          the server action. */}
      <div
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}
      >
        <label htmlFor="companyWebsite">Leave this field empty</label>
        <input id="companyWebsite" name="companyWebsite" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="renderedAt" value={renderedAtRef.current} />

      {/* Carry-over hidden inputs: every field NOT part of the currently
          visible step, so the final FormData always contains everything
          regardless of which step is on screen when Submit fires. */}
      {step !== 1 && <input type="hidden" name="email" value={email} />}
      {step !== 1 && <input type="hidden" name="company" value={company} />}
      {step !== 1 && <input type="hidden" name="companySize" value={companySize ?? ''} />}
      {step !== 2 && <input type="hidden" name="workflow" value={workflow} />}
      {step !== 2 && <input type="hidden" name="preferredDay" value={preferredDay ?? ''} />}
      {step !== 2 && <input type="hidden" name="preferredTimeOfDay" value={preferredTimeOfDay ?? ''} />}

      <AnimatePresence mode="wait" initial={false}>
        {step === 1 && (
          <m.div
            key="step-1"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={stepTransition}
            className="flex flex-col gap-6"
          >
            <div>
              <label htmlFor="email" className={labelClass}>
                {demoFormCopy.emailLabel}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={demoFormCopy.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldClass}
              />
              {state.fieldErrors?.email && (
                <p className="mt-2 text-[13px]" style={{ color: ERROR_COLOR }}>
                  {state.fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="company" className={labelClass}>
                {demoFormCopy.companyLabel}
              </label>
              <input
                id="company"
                name="company"
                type="text"
                required
                autoComplete="organization"
                placeholder={demoFormCopy.companyPlaceholder}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={fieldClass}
              />
              {state.fieldErrors?.company && (
                <p className="mt-2 text-[13px]" style={{ color: ERROR_COLOR }}>
                  {state.fieldErrors.company}
                </p>
              )}
            </div>

            <div>
              <p className={labelClass}>
                Company size <span className="normal-case tracking-normal">(optional)</span>
              </p>
              <CompanySizePills value={companySize} onChange={setCompanySize} />
            </div>

            <button
              type="button"
              disabled={!step1Valid}
              onClick={() => setStep(2)}
              className={`mt-2 ${primaryButtonClass}`}
            >
              Continue →
            </button>
          </m.div>
        )}

        {step === 2 && (
          <m.div
            key="step-2"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={stepTransition}
            className="flex flex-col gap-6"
          >
            <div>
              <label htmlFor="workflow" className={labelClass}>
                {demoFormCopy.workflowLabel}
              </label>
              <textarea
                id="workflow"
                name="workflow"
                required
                rows={4}
                placeholder={demoFormCopy.workflowPlaceholder}
                value={workflow}
                onChange={(e) => setWorkflow(e.target.value)}
                className={`${fieldClass} resize-none leading-[1.5]`}
              />
              {state.fieldErrors?.workflow && (
                <p className="mt-2 text-[13px]" style={{ color: ERROR_COLOR }}>
                  {state.fieldErrors.workflow}
                </p>
              )}
            </div>

            <TimePicker
              selectedDay={preferredDay}
              selectedTimeOfDay={preferredTimeOfDay}
              onSelectDay={setPreferredDay}
              onSelectTimeOfDay={setPreferredTimeOfDay}
            />

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)} className={secondaryButtonClass}>
                ← Back
              </button>
              <button
                type="button"
                disabled={!step2Valid}
                onClick={() => setStep(3)}
                className={`flex-1 ${primaryButtonClass}`}
              >
                Continue →
              </button>
            </div>
          </m.div>
        )}

        {step === 3 && (
          <m.div
            key="step-3"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={stepTransition}
            className="flex flex-col gap-6"
          >
            <div className="flex flex-col gap-4 border border-hairline p-6">
              <p className="m-0 font-mono text-[10px] uppercase tracking-[0.2em] text-paper-faint">
                Review
              </p>
              <dl className="m-0 flex flex-col gap-3">
                <div className="flex justify-between gap-4">
                  <dt className="text-[13px] text-paper-faint">Work email</dt>
                  <dd className="m-0 text-right text-[14px] text-paper">{email}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[13px] text-paper-faint">Company</dt>
                  <dd className="m-0 text-right text-[14px] text-paper">{company}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[13px] text-paper-faint">Workflow</dt>
                  <dd className="m-0 max-w-[60%] text-right text-[14px] leading-[1.5] text-paper">
                    {workflow}
                  </dd>
                </div>
              </dl>
            </div>

            {state.status === 'error' && state.message && (
              <p role="alert" className="m-0 text-[13px]" style={{ color: ERROR_COLOR }}>
                {state.message}
              </p>
            )}

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(2)} className={secondaryButtonClass}>
                ← Back
              </button>
              <button type="submit" disabled={isPending} className={`flex-1 ${primaryButtonClass}`}>
                {isPending ? 'Sending…' : 'Request a demo'}
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      <p className="m-0 whitespace-nowrap text-center font-mono text-[10px] uppercase tracking-[0.2em] text-paper-faint">
        {demoReassurance}
      </p>
    </form>
  );
}
