// src/components/sections/blog/EssaySwitcher.tsx
//
// Ports the export's client-side essay tab-switcher to real routes.
// Selected state per believability-audit-v2.md P0-3 (phase-09 plan D1):
// border-hairline-strong + rgba(233,228,216,0.04) background — NEVER
// aurum. Server Component: the selected item is known from the `current`
// slug prop.

import Link from 'next/link';
import { BLOG_POSTS, type BlogSlug } from '@/data/blog';

export function EssaySwitcher({ current }: { current: BlogSlug }) {
  return (
    <div role="tablist" aria-label="Essay" className="mb-12 flex flex-wrap gap-2.5">
      {BLOG_POSTS.map((post) => {
        const selected = post.slug === current;
        return (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            role="tab"
            aria-selected={selected}
            aria-current={selected ? 'page' : undefined}
            className={
              selected
                ? 'whitespace-nowrap rounded-sm border border-hairline-strong bg-[rgba(233,228,216,0.04)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper no-underline transition-colors duration-160 focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
                : 'whitespace-nowrap rounded-sm border border-hairline bg-[rgba(233,228,216,0.02)] px-5 py-[11px] font-mono text-[11px] tracking-[0.14em] text-paper-dim no-underline transition-colors duration-160 hover:border-hairline-elevated hover:text-paper focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2'
            }
          >
            {post.title}
          </Link>
        );
      })}
    </div>
  );
}
