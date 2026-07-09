// src/data/schema.ts
//
// DemoLead: the single source of truth for what the demo form collects and
// how it's validated. Consumed by src/app/demo/actions.ts (server-side
// validation) and src/components/sections/demo/DemoForm.tsx (client-side
// field errors read back from the server action's returned state).

import { z } from 'zod';

const CONSUMER_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'icloud.com',
  'aol.com',
]);

const EMAIL_LOCAL_DOMAIN_RE = /^[^\s@]+@([^\s@]+\.[^\s@]+)$/;

function isWorkEmail(email: string): boolean {
  const match = EMAIL_LOCAL_DOMAIN_RE.exec(email.trim().toLowerCase());
  if (!match) return false;
  return !CONSUMER_EMAIL_DOMAINS.has(match[1]!);
}

/** FormData yields `''` for an untouched optional field — normalize to null
 *  before the zod enum/string check runs. */
function emptyStringToNull(value: unknown): unknown {
  return value === '' || value === undefined ? null : value;
}

const WORK_EMAIL_ERROR = 'Enter a valid work email.';

export const demoLeadSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, WORK_EMAIL_ERROR)
    .email(WORK_EMAIL_ERROR)
    .refine(isWorkEmail, WORK_EMAIL_ERROR),
  company: z.string().trim().min(1, 'Tell us your company name.'),
  workflow: z.string().trim().min(1, 'Tell us the workflow you’d bring.'),
  companySize: z.preprocess(
    emptyStringToNull,
    z.enum(['Startup', 'Growth', 'Enterprise', 'Global Enterprise']).nullable(),
  ).default(null),
  preferredDay: z.preprocess(emptyStringToNull, z.string().nullable()).default(null),
  preferredTimeOfDay: z.preprocess(
    emptyStringToNull,
    z.enum(['Morning', 'Midday', 'Afternoon', 'Flexible']).nullable(),
  ).default(null),
  // Anti-spam (Decision D8). Never surfaced as a real form field to sighted
  // users; validated permissively here (no .max(0) hard-fail) so a filled
  // honeypot doesn't masquerade as a normal validation error — the server
  // action decides bot-vs-real from these two values AFTER a successful
  // parse, per Decision D8.
  companyWebsite: z.string().optional().default(''),
  renderedAt: z.coerce.number(),
});

export type DemoLead = z.infer<typeof demoLeadSchema>;

// WhitepaperLead: the Security-page gated whitepaper request — a single
// work-email field, reusing the same isWorkEmail/WORK_EMAIL_ERROR rule and
// the same honeypot/time-gate anti-spam mechanics (Decision D8) as
// demoLeadSchema above. Consumed by src/app/security/actions.ts and
// src/components/sections/security/WhitepaperCTA.tsx.
export const whitepaperLeadSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, WORK_EMAIL_ERROR)
    .email(WORK_EMAIL_ERROR)
    .refine(isWorkEmail, WORK_EMAIL_ERROR),
  // Anti-spam (Decision D8) — identical mechanics to demoLeadSchema's
  // companyWebsite/renderedAt pair; see the comment there for rationale.
  companyWebsite: z.string().optional().default(''),
  renderedAt: z.coerce.number(),
});

export type WhitepaperLead = z.infer<typeof whitepaperLeadSchema>;
