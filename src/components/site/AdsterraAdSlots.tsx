'use client';

// Adsterra positional ad units (added 2026-11). Unlike the AdSense loader in
// src/app/[locale]/layout.tsx (a site-wide <head> script), these are SLOT ads:
// they render where they sit in the tree, so they live in SiteShell, not head.
// Publisher keys are unit-specific; if a unit is recreated in the Adsterra
// dashboard, update the key AND the matching container id below, plus the
// ads.txt line in public/ads.txt stays network-level (no per-unit entries).
//
// Removed 2026-11-21 (bauval.org inventory untrusted), restored 2026-11-29 by
// owner decision after AdSense was rejected at ACCOUNT level (duplicate
// account) — a reason unrelated to site content, so the removal's protective
// rationale no longer holds. Only these two display units (native container +
// 320x50 banner) are allowed; never add popunder / Social Bar / interstitial.
import { useEffect, useRef } from 'react';

/**
 * Bottom-of-page Banner Container unit. Adsterra's script fills the div whose
 * id embeds the same key as the script URL. The script injects foreign DOM
 * into that div, so the vdom must stay empty forever — never render children
 * or pass the id to React-managed content. Injected via createElement in an
 * effect because RSC doesn't execute raw <script> tags.
 */
export function AdsterraContainerBanner() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host || host.dataset.adLoaded === 'true') return;
    host.dataset.adLoaded = 'true';
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.src = 'https://bauval.org/21/619725ddc32da6633b8686807dd5053e';
    host.appendChild(script);
  }, []);

  return (
    <div
      aria-hidden
      className="border-site-outline-variant bg-site-surface-low border-t py-6"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        {/* Reserve height so the async fill doesn't shift the footer. */}
        <div
          id="container-619725ddc32da6633b8686807dd5053e"
          ref={ref}
          className="min-h-[90px]"
        />
      </div>
    </div>
  );
}

/**
 * Top banner: 320x50 iframe unit. Adsterra's classic atOptions snippet relies
 * on parse-time (document.write-era) loading — running it from an effect after
 * page load can wipe the document. Wrapping the exact snippet in a srcdoc
 * iframe lets the legacy loader run during that frame's own parse, exactly
 * like a static page. The fixed frame size also pins the slot (no CLS).
 *
 * No-fill rendering: when Adsterra serves nothing the frame stays empty, and
 * browsers paint an EMPTY frame with a white base — a glaring white strip on
 * this dark theme. Two dark layers suppress that: the iframe element's own
 * background (var works: element sits inside .site-theme scope) and the
 * srcdoc document background (literal color — separate document can't read
 * the site's CSS vars). A served creative covers both.
 */
const TOP_BANNER_SRCDOC = `<!DOCTYPE html><html><head><style>html,body{margin:0;padding:0;overflow:hidden;background:#0e0b09}</style></head><body>
<script type="text/javascript">
	atOptions = {
		'key' : '6c46523c21c215901cfe4737ceb7af30',
		'format' : 'iframe',
		'height' : 50,
		'width' : 320,
		'params' : {}
	};
</script>
<script type="text/javascript" src="https://bauval.org/22/6c46523c21c215901cfe4737ceb7af30"></script>
</body></html>`;

export function AdsterraTopBanner() {
  return (
    <div
      aria-hidden
      className="border-site-outline-variant bg-site-surface-low flex justify-center border-b py-2"
    >
      <iframe
        title="advertisement"
        srcDoc={TOP_BANNER_SRCDOC}
        width={320}
        height={50}
        scrolling="no"
        frameBorder={0}
        style={{ display: 'block', background: 'var(--site-surface-low)' }}
      />
    </div>
  );
}
