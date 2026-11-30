import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import GuidePromo from '@/components/GuidePromo';
import Header from '@/components/Header';
import { formatPostDate, getPost, getPosts } from '@/lib/blog';
import { SITE_NAME } from '@/lib/site';

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: 'Post not found' };
  return {
    title: post.draft ? `DRAFT: ${post.title}` : post.title,
    description: post.description,
    alternates: { canonical: `/blog/${post.slug}` },
    robots: post.draft ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      url: `/blog/${post.slug}`,
      images: post.image ? [{ url: post.image, alt: post.title }] : undefined,
    },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  return (
    <>
      <Header />
      <main className="container legal">
        <div className="pagehead">
          <Link href="/blog">← All notes</Link>
          {post.draft && <p className="draft-flag">DRAFT — not for publication</p>}
          <h1>{post.title}</h1>
          <p className="muted">{formatPostDate(post.date)} · {SITE_NAME}</p>
        </div>
        {post.image && <img className="post-hero" src={post.image} alt={post.title} />}
        <article className="panel contentpanel prose" dangerouslySetInnerHTML={{ __html: post.html }} />
        <GuidePromo />
      </main>
    </>
  );
}
