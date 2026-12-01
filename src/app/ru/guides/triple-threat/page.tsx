import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { Metadata } from 'next';
import Link from 'next/link';
import { compileMDX } from 'next-mdx-remote/rsc';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';

import { gameConfig } from '@/config/game';
import { SHARE_IMAGE } from '@/shared/lib/seo';

/**
 * Static route for the Russian "тройная угроза" guide.
 *
 * The shared localized-guide pipeline (LocalizedGuide) keys off a fixed slug
 * union, so a brand-new URL gets its own route here. It reads the very same
 * MDX file and compiles it with the same remark/rehype plugins, so Markdown
 * behaviour (heading ids, tables, links) matches its sibling pages.
 *
 * fs is only touched at build time: the page is force-static and Cloudflare
 * Workers serve the prerendered HTML.
 */
export const dynamic = 'force-static';

const LOCALE = 'ru';
const PAGE_PATH = '/guides/triple-threat';
const CANONICAL = `${gameConfig.origin}/${LOCALE}${PAGE_PATH}`;
const MDX_PATH = path.join(
  process.cwd(),
  'content/localized-guides',
  LOCALE,
  'triple-threat.mdx'
);

type TripleThreatFrontmatter = {
  title: string;
  description: string;
  date: string;
  lastModified?: string;
  badge?: string;
};

function readTripleThreat() {
  const { data, content } = matter(fs.readFileSync(MDX_PATH, 'utf8'));
  return { data: data as TripleThreatFrontmatter, content };
}

export function generateMetadata(): Metadata {
  const { data } = readTripleThreat();
  return {
    title: data.title,
    description: data.description,
    alternates: {
      canonical: CANONICAL,
    },
    openGraph: {
      title: data.title,
      description: data.description,
      url: CANONICAL,
      type: 'article',
      images: SHARE_IMAGE,
    },
    twitter: {
      card: 'summary_large_image',
      title: data.title,
      description: data.description,
      images: SHARE_IMAGE,
    },
  };
}

export default async function Page() {
  const { data, content } = readTripleThreat();
  // The MDX opens with its own `#` heading; render the frontmatter title as the
  // single visible H1 instead of emitting a duplicate one.
  const source = content.replace(/^#\s+.*(?:\r?\n)+/, '');
  const { content: body } = await compileMDX({
    source,
    options: {
      mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] },
    },
    components: {
      a: ({ href, children }) => (
        <a
          href={href}
          rel={
            href?.startsWith('http')
              ? 'nofollow noopener noreferrer'
              : undefined
          }
        >
          {children}
        </a>
      ),
    },
  });
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: data.title,
      description: data.description,
      datePublished: data.date,
      dateModified: data.lastModified ?? data.date,
      inLanguage: 'ru',
      mainEntityOfPage: CANONICAL,
      author: { '@type': 'Organization', name: gameConfig.siteName },
      publisher: { '@type': 'Organization', name: gameConfig.siteName },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Главная',
          item: `${gameConfig.origin}/${LOCALE}`,
        },
        { '@type': 'ListItem', position: 2, name: data.title, item: CANONICAL },
      ],
    },
  ];
  return (
    <main className="pt-8 sm:pt-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <nav aria-label="Главная" className="text-sm text-[#c7c0b2]">
        <Link href={`/${LOCALE}`} className="underline underline-offset-4">
          Главная
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{data.title}</span>
      </nav>
      <article className="mt-7 min-w-0">
        <p className="text-xs font-semibold tracking-wider text-[#d0ab61] uppercase">
          {data.badge}
        </p>
        <h1 className="mt-3 max-w-4xl text-3xl leading-tight font-semibold sm:text-5xl">
          {data.title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-[#c7c0b2]">
          {data.description}
        </p>
        <p className="mt-3 text-sm text-[#aa9f8d]">
          Обновлено:{' '}
          {new Intl.DateTimeFormat('ru-RU', {
            dateStyle: 'long',
            timeZone: 'UTC',
          }).format(new Date(data.lastModified ?? data.date))}
        </p>
        <div className="prose prose-lg prose-invert prose-a:text-[#e3c174] prose-headings:text-[#eee7d7] prose-table:block prose-table:overflow-x-auto prose-table:whitespace-nowrap sm:prose-table:whitespace-normal mt-9 max-w-none">
          {body}
        </div>
      </article>
      <section className="mt-12 border-t border-[#9b824c]/40 pt-7">
        <h2 className="text-xl font-semibold text-[#eee7d7]">Смотрите также</h2>
        <ul className="mt-4 space-y-3 text-base leading-7 text-[#c7c0b2]">
          <li>
            <Link
              href="/ru/guides/bosses/three-faced-puppet"
              className="font-semibold text-[#e3c174] underline underline-offset-4"
            >
              Гид по боссу Трёхликая марионетка: приёмы и контр-подсказки →
            </Link>
          </li>
          <li>
            <Link
              href="/ru/guides/guide/triple-threat-quest"
              className="font-semibold text-[#e3c174] underline underline-offset-4"
            >
              Задание «Тройная угроза»: шаги, награда и связь с концовкой →
            </Link>
          </li>
          <li>
            <Link
              href="/ru/guides/bosses"
              className="font-semibold text-[#e3c174] underline underline-offset-4"
            >
              Все гиды по боссам →
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
