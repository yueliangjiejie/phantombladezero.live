'use client';

import { useState } from 'react';
import Link from 'next/link';

type SearchItem = {
  href: string;
  title: string;
  description: string;
  headings: string;
};

export function LocalizedSearchBox({
  items,
  label,
  placeholder,
  empty,
  lang,
}: {
  items: SearchItem[];
  label: string;
  placeholder: string;
  empty: string;
  lang: string;
}) {
  const [query, setQuery] = useState('');
  const normalized = query.trim().toLocaleLowerCase(lang);
  const results = normalized
    ? items.filter((item) =>
        `${item.title} ${item.description} ${item.headings}`
          .toLocaleLowerCase(lang)
          .includes(normalized)
      )
    : [];

  return (
    <section id="search" className="mt-12 scroll-mt-24">
      <h2 className="text-xl font-semibold text-[#eee7d7]">{label}</h2>
      <label htmlFor="localized-search" className="sr-only">
        {label}
      </label>
      <input
        id="localized-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className="mt-4 min-h-11 w-full rounded border border-[#9b824c]/50 bg-[#161514] px-4 py-2 text-[#eee7d7] placeholder:text-[#a89e8d] focus-visible:outline-2 focus-visible:outline-[#e3c174]"
      />
      {normalized && (
        <div aria-live="polite" className="mt-4">
          {results.length ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {results.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="block min-h-11 rounded border border-[#9b824c]/40 bg-[#161514] p-4 hover:border-[#e3c174] focus-visible:outline-2 focus-visible:outline-[#e3c174]"
                  >
                    <span className="font-semibold text-[#e3c174]">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-[#c7c0b2]">
                      {item.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[#c7c0b2]">{empty}</p>
          )}
        </div>
      )}
    </section>
  );
}
