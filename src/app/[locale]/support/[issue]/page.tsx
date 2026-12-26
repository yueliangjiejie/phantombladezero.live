import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArticleBanner } from '@/components/site/AdsterraAdSlots';
import {
  buildPageMetadata,
  PageFrame,
  PageRoot,
} from '@/components/site/PageFrame';
import { setRequestLocale } from 'next-intl/server';

import { gameConfig } from '@/config/game';

const issue = 'ps5-crashing';
const path = '/support/' + issue;
const title =
  'Phantom Blade Zero Crashing on PS5? Checks for Disc and Digital Copies';
export const dynamicParams = false;
export function generateStaticParams() {
  return [{ locale: 'en', issue }];
}
export const metadata = {
  ...buildPageMetadata({
    titleAbsolute: title,
    description:
      'Is Phantom Blade Zero freezing on PS5 at launch or when loading a save? Check installation, isolate the crash and decide when to contact S-GAME or PlayStation.',
    path,
    locale: 'en',
  }),
  alternates: { canonical: gameConfig.origin + path },
};

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; issue: string }>;
}) {
  const current = await params;
  if (current.locale !== 'en' || current.issue !== issue) notFound();
  setRequestLocale('en');
  return (
    <PageRoot>
      <PageFrame
        locale="en"
        activeHref="/support"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Support', href: '/support' },
          { label: 'PS5 crashes', href: path },
        ]}
      >
        <h1 className="site-headline-lg">{title}</h1>
        <div className="prose prose-lg mt-6">
          <p>
            Before reinstalling anything, note the last thing you saw. Did the
            game close at the title screen, while loading a save, or at the same
            boss transition twice? Photograph any error code. Keep your existing
            save intact.
          </p>
          <h2>Check the installation first</h2>
          <ol>
            <li>
              On the PS5 home screen, highlight Phantom Blade Zero. Use the
              controller’s Options menu to check for a game update. Check PS5
              system software too.
            </li>
            <li>
              <strong>Digital copy or trial:</strong> Check the download queue
              for unfinished content. A game can start before all its files are
              ready. If a trial has ended and you see a purchase prompt, check
              your <Link href="/guides/guide/ps5-game-trial">trial access</Link>{' '}
              before troubleshooting a crash.
            </li>
            <li>
              <strong>Disc copy:</strong> Inspect the disc and gently wipe it
              with a clean soft cloth. If another disc also fails to read,
              include that in your console support request.
            </li>
          </ol>
        </div>
        <ArticleBanner zh={false} />
        <div className="prose prose-lg">
          <h2>Choose the closest symptom</h2>
          <details>
            <summary>One checkpoint freezes every time</summary>
            <p>
              Record the area, boss phase, last action and whether you loaded
              via Continue. If you already have a separate save, compare it
              without overwriting either slot. Stop if the game warns that
              progress will be replaced. One failing checkpoint alone cannot
              establish save corruption.
            </p>
          </details>
          <details>
            <summary>Only Phantom Blade Zero closes</summary>
            <p>
              Check the <Link href="/guides/news">patch notes</Link> for the
              installed version. If the issue persists, send S-GAME a short
              reproduction using the{' '}
              <Link href="/bug-report">bug report guide</Link>. Include the
              exact error and whether it began after an update.
            </p>
          </details>
          <details>
            <summary>Several PS5 games freeze</summary>
            <p>
              Note which other games are affected. Follow{' '}
              <a href="https://www.playstation.com/en-us/support/games/game-freeze-crash/">
                PlayStation’s crash troubleshooting
              </a>{' '}
              and use its console support route. Avoid a factory reset as a
              first step.
            </p>
          </details>
          <h2>What to put in the report</h2>
          <blockquote>
            PS5 model ___ · disc/digital/trial ___ · game version ___ · system
            version ___ · area and checkpoint ___ · steps ___ · expected result
            ___ · actual result and code ___ · failed attempts / total ___ ·
            other games affected ___.
          </blockquote>
          <p>
            Use the <Link href="/support">official support links</Link> to send
            the report privately. Remove account and payment details from
            screenshots.
          </p>
          <p>
            Based on{' '}
            <a href="https://www.playstation.com/en-us/support/games/game-freeze-crash/">
              Sony’s PS5 disc and digital game guidance
            </a>
            , checked December 26, 2026. The checkpoint checklist is an
            independent reporting aid. No specific game defect has been
            confirmed here.
          </p>
        </div>
      </PageFrame>
    </PageRoot>
  );
}
