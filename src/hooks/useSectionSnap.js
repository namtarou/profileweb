import { useEffect } from 'react';

const DEBOUNCE_MS = 150;
const LOCK_MS = 600;

// Snap to the nearest section start after the user stops scrolling.
// The 50% threshold falls out of "nearest start" for viewport-sized sections.
export default function useSectionSnap() {
  useEffect(() => {
    const page = document.getElementById('page');
    if (!page) return undefined;

    const sections = Array.from(page.querySelectorAll('.section'));
    if (sections.length < 2) return undefined;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer = 0;
    let lockedUntil = 0;

    const settle = () => {
      if (performance.now() < lockedUntil) return;

      const top = page.scrollTop;
      const viewportHeight = page.clientHeight;
      const current = sections.filter((section) => section.offsetTop <= top + 1).pop()
        ?? sections[0];

      // A section taller than one screen keeps free scrolling so its content stays reachable.
      if (current.offsetHeight > viewportHeight * 1.1) return;

      let target = current;
      for (const section of sections) {
        if (Math.abs(section.offsetTop - top) < Math.abs(target.offsetTop - top)) {
          target = section;
        }
      }

      if (Math.abs(target.offsetTop - top) < 1) return;

      lockedUntil = performance.now() + LOCK_MS;
      page.scrollTo({
        top: target.offsetTop,
        behavior: reduceMotion.matches ? 'instant' : 'smooth',
      });
    };

    const onScroll = () => {
      if (performance.now() < lockedUntil) return;
      clearTimeout(timer);
      timer = setTimeout(settle, DEBOUNCE_MS);
    };

    page.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      page.removeEventListener('scroll', onScroll);
    };
  }, []);
}
