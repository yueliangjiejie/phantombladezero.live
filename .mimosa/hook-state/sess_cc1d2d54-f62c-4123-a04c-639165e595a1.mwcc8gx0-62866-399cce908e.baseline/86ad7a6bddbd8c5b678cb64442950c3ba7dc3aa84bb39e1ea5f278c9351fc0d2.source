'use client';

import { useState } from 'react';
import Image from 'next/image';

import { gameConfig } from '@/config/game';

/**
 * "Play the game" promo card for the sidebar. Pulls the external play URL from
 * gameConfig.playUrl. Renders NOTHING when no playUrl is set, so the template
 * degrades gracefully (no dead button) until a site wires its game link.
 *
 * The cover image is gameConfig.coverImage (the game's key-art) — NOT the OG
 * social card, which is a screenshot of this very homepage. When no coverImage
 * is set the card simply omits the image.
 */
export function PlayCard({ locale = 'en' }: { locale?: string }) {
  const [showWidget, setShowWidget] = useState(false);
  const { playUrl, playLabel, gameFullName, tagline, siteName, coverImage } =
    gameConfig;
  if (!playUrl) return null;
  const zh = locale === 'zh';
  const displayName = zh ? '影之刃零' : gameFullName;

  return (
    <section
      aria-label={
        zh ? `查看《${displayName}》商店页面` : `Play ${gameFullName}`
      }
      className="ui-shaped border-site-outline-strong bg-site-surface-container overflow-hidden border"
    >
      {showWidget ? (
        <iframe
          src={`https://store.steampowered.com/widget/${gameConfig.steamAppId}/?l=${zh ? 'schinese' : 'english'}`}
          title={zh ? 'Steam 上的《影之刃零》' : `${gameFullName} on Steam`}
          className="h-[190px] w-full border-0"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-forms allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
        />
      ) : (
        <>
          {coverImage && (
            <Image
              src={coverImage}
              alt={zh ? `${displayName} 游戏封面` : `${gameFullName} cover art`}
              className="aspect-[16/9] w-full object-cover"
              width={320}
              height={180}
              unoptimized
            />
          )}
          <div className="p-4">
            <p
              className="text-site-on-surface"
              style={{
                fontFamily: 'var(--font-site-display)',
                fontSize: 16,
                fontWeight: 600,
              }}
            >
              {displayName}
            </p>
            <p
              className="text-site-on-surface-variant mt-1 line-clamp-2"
              style={{
                fontFamily: 'var(--font-site-body)',
                fontSize: 12,
                lineHeight: 1.5,
              }}
            >
              {zh
                ? '武侠动作冒险 RPG。查看官方商店页面了解购买信息。'
                : tagline}
            </p>
            <a
              href={playUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-site-primary text-site-on-primary mt-3 inline-flex items-center gap-2 px-4 py-2.5 transition-[filter] hover:brightness-110"
              style={{
                fontFamily: 'var(--font-site-display)',
                fontSize: 13,
                fontWeight: 600,
              }}
              title={
                zh
                  ? `在 ${new URL(playUrl).hostname} 查看 ${displayName}`
                  : `Play ${gameFullName} (opens ${new URL(playUrl).hostname})`
              }
            >
              {zh ? '前往 Steam 商店' : playLabel || 'Play now'}
              <span aria-hidden style={{ fontFamily: 'var(--font-site-mono)' }}>
                ↗
              </span>
            </a>
            <button
              type="button"
              onClick={() => setShowWidget(true)}
              className="border-site-outline-strong text-site-on-surface-variant hover:border-site-primary hover:text-site-primary mt-3 inline-flex min-h-10 items-center border px-3 text-xs transition-colors"
            >
              {zh ? '加载 Steam 官方组件' : 'Load official Steam widget'}
            </button>
          </div>
        </>
      )}
      <span className="sr-only">
        {zh
          ? `打开《影之刃零》官方商店页面。`
          : `External link to ${siteName}&apos;s game page.`}
      </span>
    </section>
  );
}
