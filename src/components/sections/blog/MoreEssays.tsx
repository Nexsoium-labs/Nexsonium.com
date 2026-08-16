// src/components/sections/blog/MoreEssays.tsx
//
// believability-audit-v2 P2 #9 flags Blog Post's "More essays" module as
// slightly duller than the rest of the site (plain hover background, no
// accent) and suggests a hairline-strong border-brighten on hover for
// parity with other card hovers — applied directly here rather than
// shipping the duller version and fixing it later.

import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { BLOG_POSTS, type BlogSlug } from '@/data/blog';

export function MoreEssays({ current }: { current: BlogSlug }) {
  const others = BLOG_POSTS.filter((p) => p.slug !== current);

  return (
    <section
      data-screen-label="More essays"
      className="px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-10 text-paper-dim">MORE ESSAYS</p>
        </Reveal>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {others.map((post, i) => (
            <Reveal key={post.slug} delay={i * 0.06}>
              <Link
                href={`/blog/${post.slug}`}
                className="hairline-card block h-full bg-[rgba(233,228,216,0.02)] px-8 py-10 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.045)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
              >
                {/* h2, not h3 — the "more essays" titles follow the article h1
                    with no intervening h2, so an h3 skipped a level. `text-h3`
                    carries the visual size; this is semantics only. */}
                <h2 className="m-0 mb-3 font-serif text-h3 font-normal leading-snug text-paper">
                  {post.title}
                </h2>
                <p className="m-0 text-sm leading-relaxed text-paper-dim">{post.intro}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
