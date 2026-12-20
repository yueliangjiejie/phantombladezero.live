import Script from 'next/script';

/**
 * Official Microsoft Clarity bootstrap.
 *
 * The project id is public — it is the path of
 * https://www.clarity.ms/tag/<id> — and is read from NEXT_PUBLIC_CLARITY_ID,
 * falling back to this site's id (zl4gjvpclc) when the env var is unset.
 * Pages are force-static, so Next inlines that value while prerendering.
 * A Worker runtime var set after the build never reaches this component.
 * An empty or malformed resolved id renders null: no script tag, no error.
 *
 * The snippet is idempotent. It is rendered from the root layout and from
 * the per-locale document layouts, so one page can mount it twice; the
 * bootstrap returns early once window.clarity exists, so the tag script
 * and the homepage listener below are registered exactly once per page.
 *
 * beforeInteractive emits the snippet into the initial HTML
 * (`self.__next_s`) and runs it before hydration, the same path as the
 * other head tags. afterInteractive would leave only an inert flight-payload
 * copy until the client effect runs.
 */
export function ClarityScript() {
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID || 'zl4gjvpclc';
  // Interpolated into a quoted JS string. Only the public id alphabet.
  if (!/^[a-z0-9]+$/i.test(clarityId)) return null;

  return (
    // The rule keys off the file path, not the call site. This component is
    // rendered only from the root document layouts.
    // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
    <Script id="clarity" strategy="beforeInteractive">
      {`(function(c,l,a,r,i,t,y){if(c[a])return;c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.head||l.getElementsByTagName(r)[0];y.appendChild(t);
// Homepage tool-use event (fact: use: not recorded). The homepage tool is the
// hero guide-search form (#home-guide-search). A capture-phase submit
// delegation survives hydration and records the previously-missing use event,
// tagging the reason so the gain baseline is attributable. Additive only —
// the form's own behavior is untouched. Lives inside the guarded bootstrap so
// a duplicate component mount on the same page can't register it twice.
document.addEventListener("submit",function(e){var f=e.target;if(f&&f.querySelector("#home-guide-search")){window.clarity("set","tool_reason","homepage-guide-search");window.clarity("event","home_tool_use");}},true);})(window, document, "clarity", "script", "${clarityId}");`}
    </Script>
  );
}
