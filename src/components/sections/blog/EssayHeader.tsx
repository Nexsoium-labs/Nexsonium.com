// src/components/sections/blog/EssayHeader.tsx
//
// The breadcrumb's "JOURNAL" segment carries the page's one aurum moment
// (phase-09 plan D1 — mirrors phase-08 D11's Case Study breadcrumb
// treatment). The switcher below it is never aurum, even at rest.

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { AtmosphereGlow } from '@/components/chrome/AtmosphereGlow';
import { EssaySwitcher } from './EssaySwitcher';
import type { BlogPost } from '@/data/blog';

export function EssayHeader({ post }: { post: BlogPost }) {
  return (
    <header
      data-screen-label="Essay header"
      className="relative overflow-hidden border-b border-hairline px-8 pb-24 pt-[172px] max-md:pb-16"
    >
      <AtmosphereGlow
        variant="cool"
        className="pointer-events-none absolute inset-x-0 -top-[180px] mx-auto h-[560px] w-[1000px]"
      />
      <div className="relative mx-auto max-w-[860px]">
        <Reveal>
          <p className="mono-label m-0 mb-6 text-paper-dim">
            <Link href="/blog" className="text-aurum no-underline hover:underline">
              JOURNAL
            </Link>{' '}
            / {post.title.replace(/\.$/, '').toUpperCase()}
          </p>
        </Reveal>

        <Reveal delay={0.05}>
          <EssaySwitcher current={post.slug} />
        </Reveal>

        <Reveal delay={0.1}>
          <h1 className="m-0 mb-6 text-balance font-serif text-display leading-[1.06] tracking-[-0.02em]">
            {post.title}
          </h1>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="measure m-0 text-body-lg leading-relaxed text-paper-dim">
            {post.intro}
          </p>
        </Reveal>
      </div>
    </header>
  );
}
