import { serializeJsonLd } from '@/shared/lib/seo';

/**
 * 静态问答块 —— 答案始终可见。
 *
 * 用于"诊断型"FAQ（support / 故障排查）：读者带着具体症状来比对，需要一眼
 * 扫完，并且必须能在页面上被 Ctrl+F 命中。折叠版见 ui.tsx 的 FaqAccordion：
 * 它的闭合内容由 CSS 隐藏，实测 findableByCtrlF === false —— 参考型浏览可用，
 * 诊断型场景不要用。
 *
 * 注：FaqAccordion 的折叠内容仍在服务端 HTML 里，schema 是合规的；这里不用
 * 它是因为可见性 / 可检索性，不是因为合规问题。
 *
 * Server Component：纯静态渲染，不要加 'use client'。
 */
export type FaqStaticItem = {
  q: string;
  /** 答案正文（纯文本）。原样写进 FAQPage 的 acceptedAnswer.text。 */
  a: string;
  /**
   * 可选：答案末尾的纯文本链（区块内唯一允许的链接位）。
   * label 是操作提示、不是答案内容，因此不参与 schema。
   */
  link?: { label: string; href: string };
  /** 可选：锚点 id，供页内快速跳转定位；不参与 schema。 */
  id?: string;
  /** 可选：跳转导航用的短语标签；不参与 schema、不参与正文渲染。 */
  short?: string;
};

export function FaqStatic({ items }: { items: FaqStaticItem[] }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      // 只取 a：与可见正文同源，不需要第二份纯文本
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <div className="divide-site-outline-variant mt-6 divide-y">
        {items.map((it, i) => (
          <div key={i} id={it.id} className="scroll-mt-6 py-5">
            <h3 className="site-headline-sm text-site-on-surface flex items-baseline gap-3">
              <span
                aria-hidden
                className="site-data text-site-primary w-7 shrink-0"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>{it.q}</span>
            </h3>
            <p className="site-body-md text-site-on-surface-variant mt-2 max-w-[72ch] md:pl-10">
              {it.a}
              {it.link && (
                <>
                  {' '}
                  <a
                    href={it.link.href}
                    className="text-site-primary -my-1 inline-block py-1 underline underline-offset-4"
                  >
                    {it.link.label}
                  </a>
                </>
              )}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
