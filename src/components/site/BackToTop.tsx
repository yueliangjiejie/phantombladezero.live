'use client';

/**
 * 常驻右下角的「回到顶部」悬浮按钮。
 *
 * - 始终可见（对应需求里的"常驻"），fixed 定位不随内容滚动，覆盖在正文之上。
 * - 点击平滑回顶；用户开启系统"减少动态效果"时降级为瞬时跳转。
 * - 用 <button> 而非 <a href="#top">：这是"触发滚动"的控件，不是导航链接。
 */
export function BackToTop({ label }: { label: string }) {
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
      className="ui-shaped bg-site-surface-highest border-site-outline-strong text-site-on-surface hover:border-site-primary hover:text-site-primary fixed right-4 bottom-4 z-30 inline-flex h-11 w-11 items-center justify-center border shadow-lg transition-colors sm:right-6 sm:bottom-6"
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
