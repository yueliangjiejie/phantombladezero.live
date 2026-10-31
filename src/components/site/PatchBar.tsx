import { Link } from '@/core/i18n/navigation';
import { siteProfile } from '@/config/site-profile';

export function PatchBar({ locale }: { locale: string }) {
  const status = siteProfile.dataStatus;

  if (!siteProfile.features.patchStatus || !status) {
    return null;
  }

  const isChinese = locale === 'zh';

  return (
    <section
      aria-label={isChinese ? '资料来源核对状态' : 'Source review status'}
      className="border-site-outline-variant bg-site-surface-low border-b"
    >
      <div className="mx-auto flex min-h-10 max-w-[1440px] flex-wrap items-center gap-x-4 gap-y-1 px-6 py-2 md:px-14">
        <span
          aria-hidden="true"
          className="bg-site-green block h-1.5 w-1.5 shrink-0"
        />

        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-site-mono text-site-on-surface-variant text-[11px] font-bold tracking-[0.16em] uppercase">
            {isChinese ? '来源核对' : status.label}
          </span>
          <strong className="font-site-mono text-site-on-surface text-xs font-bold tabular-nums">
            {status.verifiedAt}
          </strong>
        </p>

        {(status.sourceLabel || status.verifiedAt) && (
          <p className="text-site-on-surface-variant flex flex-wrap items-center gap-x-2 text-xs">
            {status.sourceLabel && (
              <span>{isChinese ? 'S-GAME 官方页面' : status.sourceLabel}</span>
            )}
            {status.sourceLabel && status.verifiedAt && (
              <span aria-hidden="true">·</span>
            )}
            {status.verifiedAt && (
              <span>
                {isChinese ? '最近核对' : 'Reviewed'}{' '}
                <time dateTime={status.verifiedAt}>{status.verifiedAt}</time>
              </span>
            )}
          </p>
        )}

        {status.changelogHref && (
          <Link
            href={status.changelogHref}
            className="font-site-mono text-site-primary hover:text-site-primary-fixed -my-1.5 inline-block py-1.5 text-[11px] font-bold tracking-[0.12em] uppercase underline-offset-4 hover:underline sm:ml-auto"
          >
            {isChinese
              ? '资料说明'
              : (status.changelogLabel ?? 'Sourcing policy')}{' '}
            →
          </Link>
        )}
      </div>
    </section>
  );
}
