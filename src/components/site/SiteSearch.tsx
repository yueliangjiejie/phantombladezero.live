'use client';

import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { track } from '@/components/site/PlayerTools';

import { Link } from '@/core/i18n/navigation';

export type SearchDocument = {
  title: string;
  description: string;
  category: string;
  href: string;
  headings: { id: string; label: string }[];
};

function normalize(value: string) {
  return value.trim().toLocaleLowerCase();
}

export function SiteSearch({
  documents,
  locale,
}: {
  documents: SearchDocument[];
  locale: string;
}) {
  const searchParams = useSearchParams();
  const query = searchParams.get('q')?.trim() ?? '';
  const normalizedQuery = normalize(query);
  const zh = locale === 'zh';

  const results = useMemo(() => {
    if (!normalizedQuery) return [];

    return documents
      .map((document) => {
        const title = normalize(document.title);
        const description = normalize(document.description);
        const matchingHeading = document.headings.find((heading) =>
          normalize(heading.label).includes(normalizedQuery)
        );
        const rank =
          title === normalizedQuery
            ? 0
            : title.includes(normalizedQuery)
              ? 1
              : matchingHeading
                ? 2
                : description.includes(normalizedQuery)
                  ? 3
                  : -1;

        return rank < 0
          ? null
          : {
              ...document,
              rank,
              matchingHeading,
              resultHref: matchingHeading
                ? `${document.href}#${matchingHeading.id}`
                : document.href,
            };
      })
      .filter((result): result is NonNullable<typeof result> => Boolean(result))
      .sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title));
  }, [documents, normalizedQuery]);

  // One analytics event per resolved search, action name only — never the
  // query text, result entries, or any visitor data. The shared PlayerTools
  // track() enforces the production-host guard and the 2 s dedupe window.
  useEffect(() => {
    if (!normalizedQuery) return;
    track(results.length > 0 ? 'search_complete' : 'search_empty');
  }, [normalizedQuery, results.length]);

  return (
    <div>
      <form
        action={locale === 'zh' ? '/zh/search' : '/search'}
        method="get"
        role="search"
        className="mt-8 flex flex-col gap-3 sm:flex-row"
      >
        <label htmlFor="site-search" className="sr-only">
          {zh ? '搜索攻略' : 'Search guides'}
        </label>
        <input
          id="site-search"
          name="q"
          type="search"
          defaultValue={query}
          placeholder={
            zh ? '输入首领、文章标题或章节名' : 'Boss, article, or section'
          }
          className="border-site-outline-strong bg-site-surface-container text-site-on-surface placeholder:text-site-outline focus:border-site-primary min-h-11 flex-1 border px-4 py-3 outline-none"
        />
        <button
          type="submit"
          className="bg-site-primary text-site-on-primary hover:bg-site-primary-container min-h-11 px-6 py-3 font-medium transition"
        >
          {zh ? '搜索' : 'Search'}
        </button>
      </form>

      {!normalizedQuery ? (
        <p className="text-site-on-surface-variant mt-8">
          {zh
            ? '可检索本站已发布攻略的标题、首领名称和章节标题。'
            : 'Search published guide titles, boss names, and section headings.'}
        </p>
      ) : results.length === 0 ? (
        <p className="text-site-on-surface-variant mt-8" role="status">
          {zh
            ? `没有找到与“${query}”匹配的内容。`
            : `No published guide matches “${query}”.`}
        </p>
      ) : (
        <div className="mt-10" aria-live="polite">
          <p className="text-site-outline mb-4 text-sm">
            {zh
              ? `找到 ${results.length} 篇相关内容`
              : `${results.length} matching guide${results.length === 1 ? '' : 's'}`}
          </p>
          <ul className="grid grid-cols-1 gap-4">
            {results.map((result) => (
              <li key={result.href}>
                <Link
                  href={result.resultHref}
                  className="border-site-outline-strong bg-site-surface-container hover:border-site-primary block min-h-11 border p-5 transition"
                >
                  <span className="text-site-primary font-site-mono text-xs tracking-[0.14em] uppercase">
                    {result.category}
                  </span>
                  <h2 className="text-site-on-surface mt-2 text-xl font-semibold">
                    {result.title}
                  </h2>
                  {result.matchingHeading ? (
                    <p className="text-site-on-surface mt-2 text-sm font-medium">
                      {zh ? '相关章节：' : 'Matching section: '}
                      {result.matchingHeading.label}
                    </p>
                  ) : null}
                  <p className="text-site-on-surface-variant mt-2">
                    {result.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
