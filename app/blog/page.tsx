import type { Metadata } from 'next';
import Header from '@/components/Header';
import { formatPostDate, getPosts } from '@/lib/blog';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Blog',
  description: `Notes for Mustang shoppers and sellers on ${SITE_NAME}.`,
  alternates: {
    canonical: '/blog',
    types: { 'application/rss+xml': '/blog/rss.xml' },
  },
};

export default function BlogIndex() {
  const posts = getPosts();
  return (
    <>
      <Header />
      <main className="container legal">
        <div className="pagehead">
          <h1>MUSTANG <span className="lime">NOTES</span></h1>
          <p>Short writing for shoppers and sellers.</p>
          <img className="post-hero" src="/images/modern-sunset.webp" alt="Mustang door and mirror in evening light" />
          <p><a className="textlink" href="/blog/rss.xml">RSS feed</a></p>
        </div>
        <div className="stack">
          {posts.map((post) => (
            <article className="panel contentpanel" key={post.slug}>
              {post.image && <img className="post-thumb" src={post.image} alt="" />}
              <p className="muted">{formatPostDate(post.date)}{post.draft ? ' · DRAFT' : ''}</p>
              <h2><a href={`/blog/${post.slug}`}>{post.title}</a></h2>
              <p>{post.description}</p>
              <a className="textlink" href={`/blog/${post.slug}`}>Read</a>
            </article>
          ))}
          {!posts.length && <p>No posts yet.</p>}
        </div>
      </main>
    </>
  );
}
