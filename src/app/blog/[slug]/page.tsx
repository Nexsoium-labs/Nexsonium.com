// src/app/blog/[slug]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BLOG_POSTS, getBlogPost } from '@/data/blog';
import { EssayHeader } from '@/components/sections/blog/EssayHeader';
import { EssayBody } from '@/components/sections/blog/EssayBody';
import { MoreEssays } from '@/components/sections/blog/MoreEssays';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} — Nexsonium Journal`,
    description: post.intro,
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  return (
    <main>
      <EssayHeader post={post} />
      <EssayBody post={post} />
      <MoreEssays current={post.slug} />
    </main>
  );
}
