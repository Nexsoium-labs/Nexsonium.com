// src/components/sections/blog/EssayBody.tsx
import { Reveal } from '@/components/motion/Reveal';
import type { BlogPost } from '@/data/blog';

export function EssayBody({ post }: { post: BlogPost }) {
  return (
    <section
      data-screen-label="Essay body"
      className="border-b border-hairline px-8 py-30 max-md:py-16"
    >
      <div className="measure mx-auto flex flex-col gap-6 text-body-lg leading-relaxed text-paper-dim">
        {post.body.map((paragraph, i) => (
          <Reveal key={i} delay={Math.min(i * 0.04, 0.3)}>
            <p className="m-0">{paragraph}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
