'use client';

import { useEffect } from 'react';
import { useSidebar } from 'fumadocs-ui/provider';

/**
 * Fumadocs' notebook layout leaves four keyboard/scroll gaps in the mobile
 * drawer:
 *   - Esc does not close it
 *   - focus does not enter it on open (the drawer sits BEFORE the trigger in
 *     DOM order, so Tab jumps straight into the page body)
 *   - the background keeps scrolling behind it
 *   - the trigger button has no accessible name (screen readers say "button")
 *
 * This component closes those gaps without touching fumadocs' source and
 * without changing a single visual style.
 *
 * It MUST be rendered inside <RootProvider>, which is where fumadocs mounts
 * the SidebarProvider that `useSidebar` reads from.
 */
export function DocsSidebarA11y() {
  const { open, setOpen } = useSidebar();

  // 1) Esc closes the drawer.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  // 2) Move focus into the drawer when it opens, and hand it back to the
  //    trigger when it closes.
  useEffect(() => {
    if (!open) return;

    const trigger = findSidebarTrigger();
    const timer = window.setTimeout(() => {
      const first = document.querySelector<HTMLElement>(
        '#nd-sidebar-mobile a[href], #nd-sidebar-mobile button'
      );
      first?.focus();
    }, 80);

    return () => {
      window.clearTimeout(timer);
      trigger?.focus();
    };
  }, [open]);

  // 3) Lock background scrolling while the drawer is open.
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // 4) Give the trigger an accessible name + state. The button is rendered by
  //    fumadocs, so the attributes are applied to the DOM node.
  useEffect(() => {
    let frames = 0;
    let applied: HTMLElement | null = null;

    const apply = () => {
      const trigger = findSidebarTrigger();
      if (!trigger) return false;
      if (!trigger.getAttribute('aria-label')) {
        trigger.setAttribute('aria-label', 'Open navigation');
      }
      trigger.setAttribute('aria-controls', 'nd-sidebar-mobile');
      applied = trigger;
      return true;
    };

    if (!apply()) {
      // The navbar may mount a tick later — retry for a short while.
      const timer = window.setInterval(() => {
        frames += 1;
        if (apply() || frames > 60) window.clearInterval(timer);
      }, 50);
      return () => window.clearInterval(timer);
    }

    return () => {
      applied?.removeAttribute('aria-label');
      applied?.removeAttribute('aria-controls');
    };
  }, []);

  return null;
}

/**
 * The mobile sidebar trigger is the only button inside `#nd-subnav` that
 * lives in a `md:hidden` container — fumadocs' desktop collapse trigger sits
 * in a `max-md:hidden` container, which is a different class token.
 */
function findSidebarTrigger(): HTMLElement | null {
  const buttons = Array.from(
    document.querySelectorAll<HTMLElement>('#nd-subnav button')
  );
  return (
    buttons.find((button) => button.closest('div[class~="md:hidden"]')) ??
    buttons.find((button) => !button.getAttribute('aria-label')) ??
    null
  );
}
