'use client';

import { usePathname } from 'next/navigation';

/**
 * 常驻右下角的「回到顶部」悬浮按钮（全站挂载）。
 *
 * - 始终可见（对应需求里的"常驻"），fixed 定位不随内容滚动，覆盖在正文之上。
 * - 点击平滑回顶；用户开启系统"减少动态效果"时降级为瞬时跳转。
 * - 后台（/admin/*）不渲染，避免压在分页/表单上。
 * - 用 <button> 而非 <a href="#top">：这是"触发滚动"的控件，不是导航链接。
 * - 挂载点可能在 .site-theme 之外（layout 的 <body>、新闻页 body），
 *   所以焦点环写成显式 focus-visible 工具类，不依赖 .site-theme 作用域。
 */
export function BackToTop({ label }: { label: string }) {
  const pathname = usePathname();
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
      className="ui-shaped bg-site-surface-highest border-site-outline-strong text-site-on-surface hover:border-site-primary hover:text-site-primary active:border-site-primary active:text-site-primary fixed right-4 bottom-4 z-30 inline-flex h-11 w-11 items-center justify-center border shadow-lg backdrop-blur-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary sm:right-6 sm:bottom-6"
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
