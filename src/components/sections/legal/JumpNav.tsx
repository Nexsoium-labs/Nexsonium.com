// src/components/sections/legal/JumpNav.tsx
//
// believability-audit-v2 §A scores Legal's Mobile at 6/10 specifically
// because "jump-nav hidden <960px" is "appropriate" — i.e. this is a
// scored, intentional behavior to preserve, not a responsive-floor bug to
// fix. Sticky on desktop; simply absent (not collapsed-into-a-drawer)
// below 960px — the body's own numbered headings remain the mobile
// wayfinding mechanism.

import type { LegalSection } from '@/data/legal';

export function JumpNav({ sections }: { sections: LegalSection[] }) {
  return (
    <nav
      aria-label="Jump to section"
      className="sticky top-[100px] hidden h-fit w-[220px] shrink-0 flex-col gap-2 border-l border-hairline pl-6 min-[960px]:flex"
    >
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className="mono-label text-paper-faint transition-colors duration-160 hover:text-paper"
        >
          {section.heading}
        </a>
      ))}
    </nav>
  );
}
