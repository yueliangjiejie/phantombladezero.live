'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Check, ThumbsDown, ThumbsUp } from 'lucide-react';

import { trackEvent, trackPageView } from '@/shared/lib/events';

type Vote = 'helpful' | 'not-helpful';

export function ArticleFeedback({
  articleSlug,
  locale = 'en',
}: {
  articleSlug: string;
  locale?: string;
}) {
  const [vote, setVote] = useState<Vote | null>(null);
  const zh = locale === 'zh';
  const storageKey = `pbz:article-feedback:${articleSlug}`;

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === 'helpful' || saved === 'not-helpful') setVote(saved);
  }, [storageKey]);

  const submit = (nextVote: Vote) => {
    setVote(nextVote);
    window.localStorage.setItem(storageKey, nextVote);
    // Key action: report through the shared helper at the moment the vote
    // happens (this handler runs on click; nothing batches it elsewhere).
    trackEvent('article_feedback_vote', {
      article: articleSlug,
      locale,
      vote: nextVote,
    });
    const analyticsWindow = window as Window & {
      plausible?: (
        event: string,
        options: { props: Record<string, string> }
      ) => void;
    };
    analyticsWindow.plausible?.('Article Feedback', {
      props: { article: articleSlug, vote: nextVote, locale },
    });
  };

  return (
    <section
      className="border-site-outline-strong bg-site-surface-container mt-14 border p-6 backdrop-blur-md sm:p-7"
      aria-labelledby="article-feedback-heading"
    >
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="site-mono text-site-primary">
            {zh ? '内容反馈' : 'CONTENT FEEDBACK'}
          </p>
          <h2
            id="article-feedback-heading"
            className="text-site-on-surface mt-2 text-xl font-semibold"
          >
            {vote
              ? zh
                ? '感谢反馈，我们会继续完善资料。'
                : 'Thanks. We will keep improving this reference.'
              : zh
                ? '这篇资料解决了你的问题吗？'
                : 'Did this article answer your question?'}
          </h2>
          <p className="text-site-on-surface-variant mt-2 text-sm leading-6">
            {zh
              ? '选择结果仅保存在当前浏览器，并用于匿名统计。'
              : 'Your choice is stored in this browser and counted anonymously.'}
          </p>
        </div>
        <div className="flex shrink-0 gap-3" aria-live="polite">
          <button
            type="button"
            aria-pressed={vote === 'helpful'}
            onClick={() => submit('helpful')}
            className={`inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-medium transition-colors ${
              vote === 'helpful'
                ? 'border-site-primary bg-site-primary text-site-on-primary'
                : 'border-site-outline-strong text-site-on-surface hover:border-site-primary hover:text-site-primary'
            }`}
          >
            {vote === 'helpful' ? <Check size={17} /> : <ThumbsUp size={17} />}
            {zh ? '有帮助' : 'Helpful'}
          </button>
          <button
            type="button"
            aria-pressed={vote === 'not-helpful'}
            onClick={() => submit('not-helpful')}
            className={`inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-medium transition-colors ${
              vote === 'not-helpful'
                ? 'border-site-primary bg-site-primary text-site-on-primary'
                : 'border-site-outline-strong text-site-on-surface hover:border-site-primary hover:text-site-primary'
            }`}
          >
            {vote === 'not-helpful' ? (
              <Check size={17} />
            ) : (
              <ThumbsDown size={17} />
            )}
            {zh ? '还需完善' : 'Needs work'}
          </button>
        </div>
      </div>
    </section>
  );
}

/**
 * Site-wide page-view reporting, mounted once from the locale layout.
 *
 * usePathname re-renders this component whenever client navigation lands on a
 * new pathname, so the effect below runs exactly when a path is entered — on
 * first load and on every subsequent navigation — and posts one page_view per
 * entered path. It renders nothing and queues nothing.
 */
export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    trackPageView();
  }, [pathname]);

  return null;
}
