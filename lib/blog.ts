/**
 * Self-contained markdown blog.
 *
 * To reuse this on another site, copy:
 *   content/blog/*.md
 *   lib/blog.ts
 *   app/blog/page.tsx
 *   app/blog/[slug]/page.tsx
 *   app/blog/rss.xml/route.ts
 * and add a nav link. Posts are files, not database rows.
 * Draft posts (frontmatter `draft: true`) render on the index with a DRAFT
 * banner and are left out of the sitemap and RSS feed.
 */
import fs from 'node:fs';
import path from 'node:path';

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  draft: boolean;
  image?: string;
  html: string;
};

const POSTS_DIR = path.join(process.cwd(), 'content', 'blog');

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function inline(value: string) {
  let html = escapeHtml(value);
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, '<a href="$2">$1</a>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  return html;
}

export function renderMarkdown(source: string) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: string[] = [];
  let paragraph: string[] = [];
  let list: string[] | null = null;
  let listTag: 'ul' | 'ol' | null = null;

  function flushParagraph() {
    if (!paragraph.length) return;
    blocks.push(`<p>${inline(paragraph.join(' '))}</p>`);
    paragraph = [];
  }

  function flushList() {
    if (!list || !listTag) return;
    blocks.push(`<${listTag}>${list.join('')}</${listTag}>`);
    list = null;
    listTag = null;
  }

  for (const line of lines) {
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^\d+\.\s+(.+)$/.exec(line);
    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }
    if (heading) {
      flushParagraph();
      flushList();
      const level = heading[1].length + 1;
      blocks.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }
    if (bullet || numbered) {
      flushParagraph();
      const nextTag = bullet ? 'ul' : 'ol';
      if (listTag && listTag !== nextTag) flushList();
      listTag = nextTag;
      list = list ?? [];
      list.push(`<li>${inline((bullet ?? numbered)![1])}</li>`);
      continue;
    }
    flushList();
    paragraph.push(line.trim());
  }
  flushParagraph();
  flushList();
  return blocks.join('\n');
}

function parseFrontmatter(raw: string) {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw);
  const meta: Record<string, string> = {};
  const body = match ? match[2] : raw;
  const front = match ? match[1] : '';
  for (const line of front.split('\n')) {
    const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line.trim());
    if (!pair) continue;
    meta[pair[1]] = pair[2].replace(/^["']|["']$/g, '');
  }
  return { meta, body };
}

function readPost(file: string): BlogPost | null {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const slug = file.replace(/\.md$/, '');
  if (!meta.title || !meta.description || !meta.date) return null;
  return {
    slug,
    title: meta.title,
    description: meta.description,
    date: meta.date,
    draft: meta.draft === 'true',
    image: meta.image || undefined,
    html: renderMarkdown(body.trim()),
  };
}

export function getPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith('.md'))
    .map(readPost)
    .filter((post): post is BlogPost => Boolean(post))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string) {
  return getPosts().find((post) => post.slug === slug) ?? null;
}

export function getPublishedPosts() {
  return getPosts().filter((post) => !post.draft);
}

export function formatPostDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
