'use client';

import { useEffect, useState, type ReactNode } from 'react';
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

export function HeroCarousel({
  locale = 'en',
  immersive = false,
  children,
}: {
  locale?: string;
  immersive?: boolean;
  children?: ReactNode;
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const zh = locale === 'zh';

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    let timer: number | undefined;

    const sync = () => {
      if (timer) window.clearInterval(timer);
      timer = undefined;

      // The mobile first screen is intentionally static: it keeps the LCP
      // image stable and removes carousel controls from the most constrained
      // viewport. The desktop artwork gallery still rotates as before.
      if (!desktop.matches) {
        setActive(0);
        return;
      }
      if (
        paused ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      timer = window.setInterval(() => {
        setActive((index) => (index + 1) % slides.length);
      }, 6000);
    };

    sync();
    desktop.addEventListener('change', sync);
    return () => {
      if (timer) window.clearInterval(timer);
      desktop.removeEventListener('change', sync);
    };
  }, [paused]);

  const move = (direction: number) => {
    setActive((index) => (index + direction + slides.length) % slides.length);
  };

  const localizedAlt = zh
    ? [
        '雨幕中的魂与影之刃零主视觉',
        '戴面具的人在《影之刃零》中抱着婴儿',
        '魂俯瞰水岸聚落',
        '魂与敌人交战',
      ][active]
    : slides[active].alt;

  if (immersive) {
    return (
      <div
        className="border-site-outline-strong bg-site-surface-container relative min-h-[610px] overflow-hidden border sm:min-h-[660px]"
        role="region"
        aria-roledescription="carousel"
        aria-label={
          zh ? '《影之刃零》官方宣传画' : 'Phantom Blade Zero official artwork'
        }
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setPaused(false);
          }
        }}
      >
        <Image
          src={slides[active].src}
          alt={localizedAlt}
          fill
          sizes="100vw"
          priority
          unoptimized
          className="object-cover transition-opacity duration-500"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,4,4,0.94)_0%,rgba(5,4,4,0.72)_43%,rgba(5,4,4,0.12)_72%,rgba(5,4,4,0.48)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(0deg,rgba(5,4,4,0.9)_0%,transparent_45%,rgba(5,4,4,0.28)_100%)]"
        />

        <div className="relative z-10 flex min-h-[610px] items-center px-6 py-12 sm:min-h-[660px] sm:px-10 md:pr-60 lg:px-16 lg:pr-72">
          {children}
        </div>

        <div
          className="absolute right-6 bottom-6 left-6 z-20 hidden grid-cols-4 gap-2 md:top-8 md:right-8 md:bottom-auto md:left-auto md:grid md:w-44 md:grid-cols-1"
          role="group"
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
              className={`relative aspect-[16/7] min-h-11 overflow-hidden border bg-black/50 transition md:aspect-video ${
                active === index
                  ? 'border-site-primary shadow-[0_0_0_1px_var(--site-primary)]'
                  : 'border-white/25 opacity-70 hover:border-white/70 hover:opacity-100'
              }`}
            >
              <Image
                src={slide.src}
                alt=""
                fill
                sizes="(min-width: 768px) 176px, 25vw"
                unoptimized
                className="object-cover"
              />
              <span className="absolute right-1 bottom-1 bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-white">
                {String(index + 1).padStart(2, '0')}
              </span>
            </button>
          ))}
        </div>

        <div className="absolute right-8 bottom-[172px] z-20 hidden gap-2 md:flex">
          <button
            type="button"
            aria-label={zh ? '上一张宣传画' : 'Previous artwork'}
            onClick={() => move(-1)}
            className="grid size-11 place-items-center border border-white/35 bg-black/55 text-xl text-white transition hover:border-white hover:bg-black/80"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label={zh ? '下一张宣传画' : 'Next artwork'}
            onClick={() => move(1)}
            className="grid size-11 place-items-center border border-white/35 bg-black/55 text-xl text-white transition hover:border-white hover:bg-black/80"
          >
            ›
          </button>
        </div>
      </div>
    );
  }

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
          alt={localizedAlt}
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
