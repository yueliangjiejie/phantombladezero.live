'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const slides = [
  {
    src: '/media/phantom-blade-zero-key-art.jpg',
    alt: 'Phantom Blade Zero key art featuring Soul in a rain-soaked setting',
  },
  {
    src: '/media/phantom-blade-zero-soul.webp',
    alt: 'A masked character holding an infant in Phantom Blade Zero',
  },
  {
    src: '/media/phantom-blade-zero-world.webp',
    alt: 'Soul overlooking a waterside settlement in Phantom Blade Zero',
  },
  {
    src: '/media/phantom-blade-zero-combat.webp',
    alt: 'Soul fighting a group of enemies in Phantom Blade Zero',
  },
];

export function HeroCarousel({ locale = 'en' }: { locale?: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const zh = locale === 'zh';

  useEffect(() => {
    if (
      paused ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % slides.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [paused]);

  const move = (direction: number) => {
    setActive((index) => (index + direction + slides.length) % slides.length);
  };

  return (
    <div
      className="ui-shaped border-site-outline-strong bg-site-surface-container overflow-hidden border"
      role="region"
      aria-roledescription="carousel"
      aria-label={
        zh ? '《影之刃零》官方宣传画' : 'Phantom Blade Zero official artwork'
      }
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="relative aspect-video">
        <Image
          src={slides[active].src}
          alt={
            zh
              ? [
                  '雨幕中的魂与影之刃零主视觉',
                  '戴面具的人在《影之刃零》中抱着婴儿',
                  '魂俯瞰水岸聚落',
                  '魂与敌人交战',
                ][active]
              : slides[active].alt
          }
          fill
          sizes="(min-width: 1024px) 43vw, 100vw"
          priority={active === 0}
          unoptimized
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10"
        />
        <button
          type="button"
          aria-label={zh ? '上一张宣传画' : 'Previous artwork'}
          onClick={() => move(-1)}
          className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/35 bg-black/50 text-2xl text-white transition hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label={zh ? '下一张宣传画' : 'Next artwork'}
          onClick={() => move(1)}
          className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/35 bg-black/50 text-2xl text-white transition hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          ›
        </button>
        <div className="absolute right-5 bottom-4 left-5 flex items-end justify-between gap-4">
          <a
            href="https://pbz.s-game.com/zh-CN/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-white/90 underline decoration-white/50 underline-offset-4 hover:text-white"
          >
            {zh ? '官方宣传画 · S-GAME' : 'Official artwork · S-GAME'}
          </a>
          <div
            className="flex items-center gap-2"
            aria-label={zh ? '选择宣传画' : 'Choose artwork'}
          >
            {slides.map((slide, index) => (
              <button
                key={slide.src}
                type="button"
                aria-label={
                  zh
                    ? `显示第 ${index + 1} 张，共 ${slides.length} 张`
                    : `Show artwork ${index + 1} of ${slides.length}`
                }
                aria-current={active === index ? 'true' : undefined}
                onClick={() => setActive(index)}
                className={`h-1.5 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${active === index ? 'w-7 bg-white' : 'w-2 bg-white/55 hover:bg-white/85'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
