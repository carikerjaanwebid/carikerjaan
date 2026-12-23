import { useEffect } from 'react';

function findInteractiveTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  const el = target.closest(
    'button, [role="button"], a[class*="bg-"], a[class*="rounded-lg"], a[class*="rounded-xl"], a[class*="rounded-2xl"], a[class*="rounded-full"]'
  );
  if (!(el instanceof HTMLElement)) return null;
  if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') {
    return null;
  }
  return el;
}

export function ButtonBurstEffects() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const handleClick = (event: MouseEvent) => {
      const target = findInteractiveTarget(event.target);
      if (!target) return;

      // Retrigger elastic pop animation on the clicked button without touch burst sparks
      target.classList.remove('ck-btn-pop');
      // Force reflow so rapid consecutive taps replay cleanly
      void target.offsetWidth;
      target.classList.add('ck-btn-pop');
      window.setTimeout(() => {
        target.classList.remove('ck-btn-pop');
      }, 420);
    };

    document.addEventListener('click', handleClick, { capture: true, passive: true });
    return () => {
      document.removeEventListener('click', handleClick, { capture: true });
    };
  }, []);

  return null;
}
