'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * 「回到顶部」悬浮按钮（全站挂载）。
 *
 * - 滚过一屏（scrollY > 视口高度）才浮现，页面顶部隐藏 —— 首页 hero 不被打扰。
 * - 点击平滑回顶；用户开启系统"减少动态效果"时降级为瞬时跳转。
 * - 后台（/admin/*）不渲染，避免压在分页/表单上。
 * - 用 <button> 而非 <a href="#top">：这是"触发滚动"的控件，不是导航链接。
 * - 挂载点可能在 .site-theme 之外（layout 的 <body>、新闻页 body），
 *   所以焦点环写成显式 focus-visible 工具类，不依赖 .site-theme 作用域。
 * - 隐藏态同时 aria-hidden + tabIndex=-1 + pointer-events-none，
 *   键盘用户不会 Tab 到一个看不见的按钮。
 */
export function BackToTop({ label }: { label: string }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // "一屏"以当前视口高度为准；每次滚动重新取值，旋转/缩放后无需重算。
    const onScroll = () => setVisible(window.scrollY > window.innerHeight);
    // 首次挂载先跑一次：带锚点进入或从恢复的滚动位置加载时状态才正确。
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname?.includes('/admin')) return null;

  const handleClick = () => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`ui-shaped bg-site-surface-highest border-site-outline-strong text-site-on-surface hover:border-site-primary hover:text-site-primary active:border-site-primary active:text-site-primary fixed right-4 bottom-4 z-30 inline-flex h-11 w-11 items-center justify-center border shadow-lg backdrop-blur-sm transition-all duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary sm:right-6 sm:bottom-6 ${
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </button>
  );
}
