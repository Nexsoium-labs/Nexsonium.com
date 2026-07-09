// src/app/blog/page.tsx
import type { Metadata } from 'next';
import { BlogIndexHeader } from '@/components/sections/blog/BlogIndexHeader';
import { PostList } from '@/components/sections/blog/PostList';
import { Newsletter } from '@/components/sections/blog/Newsletter';
import { createMetadata, ROUTE_SEO } from '@/lib/seo';

export const metadata: Metadata = createMetadata('/blog', ROUTE_SEO['/blog']);

export default function BlogIndexPage() {
  return (
    <main>
      <BlogIndexHeader />
      <PostList />
      <Newsletter />
    </main>
  );
}
