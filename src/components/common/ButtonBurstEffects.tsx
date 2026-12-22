import { useEffect } from 'react';

const SPARK_COLORS = ['#FF8A00', '#FACC15', '#38BDF8', '#22C55E', '#EF4444', '#FFFFFF'];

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

function spawnBurst(x: number, y: number, isRed: boolean) {
  const container = document.createElement('div');
  container.className = 'ck-burst-container';
  container.style.left = `${x}px`;
  container.style.top = `${y}px`;
  container.setAttribute('aria-hidden', 'true');

  const ring = document.createElement('span');
  ring.className = 'ck-click-ring';
  if (isRed) {
    ring.style.borderColor = '#EF4444';
  }
  container.appendChild(ring);

  const ringInner = document.createElement('span');
  ringInner.className = 'ck-click-ring-inner';
  if (isRed) {
    ringInner.style.backgroundColor = 'rgba(239, 68, 68, 0.25)';
  }
  container.appendChild(ringInner);

  const sparkCount = 8;
  for (let i = 0; i < sparkCount; i += 1) {
    const spark = document.createElement('span');
    spark.className = 'ck-click-spark';
    const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
    const distance = 26 + Math.random() * 22;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const size = 4 + Math.random() * 3.5;
    const color = isRed && i % 2 === 0 ? '#EF4444' : SPARK_COLORS[i % SPARK_COLORS.length];

    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    spark.style.backgroundColor = color;
    spark.style.setProperty('--ck-dx', `${dx.toFixed(1)}px`);
    spark.style.setProperty('--ck-dy', `${dy.toFixed(1)}px`);
    container.appendChild(spark);
  }

  document.body.appendChild(container);
  window.setTimeout(() => {
    container.remove();
  }, 580);
}

export function ButtonBurstEffects() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const handleClick = (event: MouseEvent) => {
      const target = findInteractiveTarget(event.target);
      if (!target) return;

      // Retrigger elastic pop animation on the clicked button
      target.classList.remove('ck-btn-pop');
      // Force reflow so rapid consecutive taps replay cleanly
      void target.offsetWidth;
      target.classList.add('ck-btn-pop');
      window.setTimeout(() => {
        target.classList.remove('ck-btn-pop');
      }, 420);

      // Determine exact tap/click coordinates (supports keyboard activation too)
      let x = event.clientX;
      let y = event.clientY;
      if (x === 0 && y === 0) {
        const rect = target.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }

      const isRed = target.className.includes('bg-[#DC2626]') || target.className.includes('bg-red-');
      spawnBurst(x, y, isRed);
    };

    document.addEventListener('click', handleClick, { capture: true, passive: true });
    return () => {
      document.removeEventListener('click', handleClick, { capture: true });
    };
  }, []);

  return null;
}
