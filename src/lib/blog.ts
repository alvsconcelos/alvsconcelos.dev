import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../content/copy';

export type BlogPost = CollectionEntry<'blog'>;

export function postSlug(post: BlogPost): string {
  return post.id.replace(/\.md$/, '');
}

export function postPath(post: BlogPost): string {
  return post.data.lang === 'pt'
    ? `/pt/blog/${postSlug(post)}/`
    : `/blog/${postSlug(post)}/`;
}

export function blogIndexPath(locale: Locale): string {
  return locale === 'pt' ? '/pt/blog/' : '/blog/';
}

export async function getPosts(locale: Locale): Promise<BlogPost[]> {
  const posts = await getCollection(
    'blog',
    ({ data }) => data.lang === locale && !data.draft,
  );
  return posts.sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}

export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'pt' ? 'pt-BR' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export async function blogRss(locale: Locale): Promise<Response> {
  const posts = await getPosts(locale);
  const siteUrl = 'https://alvsconcelos.dev';
  const title =
    locale === 'pt'
      ? 'Blog de Alvaro Vasconcelos'
      : 'Alvaro Vasconcelos — Blog';
  const description =
    locale === 'pt'
      ? 'Hobbies e coisas construídas com IA, separados do trabalho profissional.'
      : 'Hobbies and things built with AI, separate from professional work.';
  const items = posts
    .map((post) => {
      const url = siteUrl + postPath(post);
      const categories = post.data.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join('\n');
      return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.data.description)}</description>
      <pubDate>${post.data.pubDate.toUTCString()}</pubDate>
${categories}
    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${siteUrl}${blogIndexPath(locale)}</link>
    <description>${escapeXml(description)}</description>
    <language>${locale === 'pt' ? 'pt-BR' : 'en-US'}</language>
    <atom:link href="${siteUrl}${blogIndexPath(locale)}rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
