// src/components/sections/blog/PostList.tsx
import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { BLOG_POSTS } from '@/data/blog';

export function PostList() {
  return (
    <section
      data-screen-label="Post list"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="mono-label m-0 mb-14 text-paper-dim">
            {/* D5 F3: /blog is the only index page carrying TWO gold eyebrows —
                BlogIndexHeader's "Nx — JOURNAL" already spends the page's one
                aurum moment, and this section eyebrow sat in the same fold.
                Faint here, matching the gray numerals on the essay rows below
                and how /solutions spends its single gold in the header only. */}
            <span className="text-paper-faint">01</span> — ESSAYS
          </p>
        </Reveal>
        <div className="flex flex-col border-t border-hairline">
          {BLOG_POSTS.map((post, i) => (
            <Reveal key={post.slug} delay={i * 0.05}>
              <Link
                href={`/blog/${post.slug}`}
                className="group flex flex-col gap-4 border-b border-hairline px-0 py-10 no-underline transition-colors duration-160 hover:bg-[rgba(233,228,216,0.03)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-aurum focus-visible:outline-offset-2"
              >
                <p className="mono-label m-0 text-paper-faint">
                  0{i + 1}
                </p>
                <h2 className="m-0 max-w-[720px] font-serif text-h2 font-normal leading-snug text-paper transition-colors duration-160 group-hover:text-aurum">
                  {post.title}
                </h2>
                <p className="measure m-0 text-sm leading-relaxed text-paper-dim">
                  {post.intro}
                </p>
                <span className="mono-label mt-2 whitespace-nowrap text-paper-faint">
                  READ THE ESSAY →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
