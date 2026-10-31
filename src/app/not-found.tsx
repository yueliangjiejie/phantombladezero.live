import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { envConfigs } from '@/config';

/**
 * Root 404, outside the [locale] segment.
 *
 * It sits above the locale layout, so there is no request locale to translate
 * against and no site chrome to inherit — hence the standalone layout and
 * untranslated copy. Guide and database routes render their own localized
 * not-found states inside the shell.
 */
export default function NotFoundPage() {
  return (
    <div className="site-theme flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <a
        href="#main-content"
        className="focus:text-site-on-surface fixed top-2 left-2 z-[100] inline-flex h-10 -translate-y-[200%] items-center gap-2 rounded px-4 text-sm font-medium shadow-lg transition-transform focus:translate-y-0"
        style={{ background: '#221a14' }}
      >
        Skip to content
      </a>
      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-col items-center gap-4"
      >
        <Image
          src={envConfigs.app_logo}
          alt={envConfigs.app_name}
          // app_logo is a 5:1 wordmark — a square box renders it as a vertical
          // gold sliver. Fix the height and let the width follow the ratio.
          width={200}
          height={40}
          className="h-10 w-auto"
        />
        <h1 className="site-headline-md text-site-on-surface">
          Page not found
        </h1>
        <p className="text-site-on-surface-variant max-w-prose text-[15px]">
          This page may have been renamed after a game update.
        </p>
        <Link
          href="/"
          className="bg-site-primary text-site-on-primary focus-visible:outline-site-primary mt-4 inline-flex items-center gap-2 px-5 py-3 no-underline transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span className="site-label-md">Back to home</span>
        </Link>
      </main>
    </div>
  );
}
