'use client';

import { useEffect, useRef } from 'react';

const key = '6c46523c21c215901cfe4737ceb7af30';

export function ArticleBanner({ zh }: { zh: boolean }) {
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = slot.current;
    if (
      !host ||
      !window.matchMedia('(min-width: 320px)').matches ||
      location.hostname !== 'phantombladezero.live'
    )
      return;

    // Load directly in the article. Only the network creates the creative iframe.
    const options = {
      key,
      format: 'iframe',
      height: 50,
      width: 320,
      params: {},
    };
    const publisher = window as Window & { atOptions?: typeof options };
    publisher.atOptions = options;
    const script = document.createElement('script');
    script.setAttribute('data-cfasync', 'false');
    script.src = 'https://bauval.org/22/' + key;
    host.appendChild(script);

    return () => {
      host.replaceChildren();
      if (publisher.atOptions === options) delete publisher.atOptions;
    };
  }, []);

  return (
    <aside
      data-article-banner="32124212"
      className="relative left-1/2 my-6 w-[320px] -translate-x-1/2 text-center max-[319px]:hidden"
    >
      <p className="site-label-sm text-site-outline mb-2">
        {zh ? '广告' : 'Advertisement'}
      </p>
      <div ref={slot} className="mx-auto h-[50px] w-[320px]" />
    </aside>
  );
}
