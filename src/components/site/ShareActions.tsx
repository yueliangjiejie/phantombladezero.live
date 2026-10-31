'use client';

import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';

export function ShareActions({
  url,
  title,
  locale,
  kind = 'guide',
}: {
  url: string;
  title: string;
  locale: string;
  kind?: 'guide' | 'legends';
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const zh = locale === 'zh';

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setState('copied');
      const analyticsWindow = window as Window & {
        plausible?: (
          event: string,
          options: { props: { path: string } }
        ) => void;
      };
      analyticsWindow.plausible?.(
        kind === 'guide' ? 'Guide Link Copied' : 'Legends Link Copied',
        {
          props: { path: new URL(url).pathname },
        }
      );
    } catch {
      setState('failed');
    }
  }

  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, url });
    } catch {
      // Closing the platform share sheet is not an error to display.
    }
  }

  return (
    <div className="border-site-outline-variant mb-8 flex flex-wrap items-center gap-2 border-b pb-6">
      <button
        type="button"
        onClick={copy}
        className="border-site-outline-strong text-site-on-surface hover:border-site-primary hover:text-site-primary inline-flex min-h-11 items-center gap-2 border px-4 text-sm transition-colors"
      >
        {state === 'copied' ? <Check size={16} /> : <Copy size={16} />}
        {state === 'copied'
          ? zh
            ? '链接已复制'
            : 'Link copied'
          : zh
            ? '复制链接'
            : 'Copy link'}
      </button>
      <button
        type="button"
        onClick={share}
        className="border-site-outline-strong text-site-on-surface hover:border-site-primary hover:text-site-primary inline-flex min-h-11 items-center gap-2 border px-4 text-sm transition-colors"
      >
        <Share2 size={16} />
        {kind === 'legends'
          ? zh
            ? '分享传奇页'
            : 'Share Legends'
          : zh
            ? '分享文章'
            : 'Share article'}
      </button>
      {state === 'failed' && (
        <p
          className="text-site-on-surface-variant w-full text-sm"
          role="status"
        >
          {zh
            ? '复制失败，请从地址栏复制链接。'
            : 'Copy failed. Copy the URL from the address bar.'}
        </p>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {state === 'copied' ? (zh ? '链接已复制' : 'Link copied') : ''}
      </span>
    </div>
  );
}
