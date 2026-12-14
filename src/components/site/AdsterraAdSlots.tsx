'use client';

// Adsterra's 320x50 banner is placed after useful content on selected pages.
// Keep disruptive formats such as popunders and interstitials off the site.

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
 *
 * Sandbox: the frame runs third-party ad code, so it must not share this
 * site's origin. A srcdoc iframe inherits the parent's origin by default,
 * which would let the ad script read cookies and touch the DOM of the page
 * it is embedded in. `allow-scripts` alone is what the loader needs: it
 * writes its creative with createElement/appendChild (no document.write),
 * never navigates the top window, and its one localStorage call is wrapped
 * in try/catch, so losing storage access only disables that check.
 *
 * Do NOT add `allow-same-origin`. Verified in a real browser: with it the
 * frame can read the parent's document.cookie, i.e. the sandbox isolates
 * nothing. Do NOT add `allow-top-navigation` either — the banner is a click
 * target, not a route for the ad network to redirect the site.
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
    <div className="border-site-outline-variant bg-site-surface-low relative left-1/2 my-6 flex w-screen -translate-x-1/2 justify-center border-y py-3 md:left-0 md:w-full md:translate-x-0">
      <div>
        <p className="site-label-sm text-site-outline mb-2 text-center">
          Advertisement
        </p>
        <iframe
          title="advertisement"
          srcDoc={TOP_BANNER_SRCDOC}
          sandbox="allow-scripts"
          width={320}
          height={50}
          scrolling="no"
          frameBorder={0}
          style={{ display: 'block', background: 'var(--site-surface-low)' }}
        />
      </div>
    </div>
  );
}
