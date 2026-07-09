// src/app/blog/page.tsx
import type { Metadata } from 'next';
import { BlogIndexHeader } from '@/components/sections/blog/BlogIndexHeader';
import { PostList } from '@/components/sections/blog/PostList';
import { Newsletter } from '@/components/sections/blog/Newsletter';

export const metadata: Metadata = {
  title: 'Journal — Nexsonium',
  description: 'Notes on autonomous operations. One essay a month.',
};

export default function BlogIndexPage() {
  return (
    <main>
      <BlogIndexHeader />
      <PostList />
      <Newsletter />
    </main>
  );
}
