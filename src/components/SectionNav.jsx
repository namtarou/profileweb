import { useEffect, useState } from 'react';

const sections = [
  { id: 'hero', label: 'Giới thiệu' },
  { id: 'skills', label: 'Kỹ năng' },
  { id: 'contact', label: 'Liên hệ' },
];

const SCROLL_DURATION_MS = 1000;

function scrollToSection(id) {
  const page = document.getElementById('page');
  const target = document.getElementById(id);
  if (!page || !target) return;

  const start = page.scrollTop;
  const distance = target.offsetTop - start;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    page.scrollTo({ top: target.offsetTop, behavior: 'instant' });
    return;
  }

  const started = performance.now();
  const step = (now) => {
    const progress = Math.min((now - started) / SCROLL_DURATION_MS, 1);
    const eased = progress < 0.5
      ? 2 * progress * progress
      : 1 - ((-2 * progress + 2) ** 2) / 2;
    page.scrollTo({ top: start + distance * eased, behavior: 'instant' });
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export default function SectionNav() {
  const [active, setActive] = useState('hero');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { threshold: [0.25, 0.5, 0.75] },
    );

    for (const section of sections) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <nav className="dot-nav" id="dot-nav" aria-label="Điều hướng giữa các trang">
      {sections.map((section) => (
        <button
          key={section.id}
          className={`dot-btn ${active === section.id ? 'is-active' : ''}`}
          type="button"
          data-target={section.id}
          aria-label={section.label}
          aria-current={active === section.id ? 'page' : undefined}
          onClick={() => scrollToSection(section.id)}
        >
          <span className="dot-btn__label">{section.label}</span>
        </button>
      ))}
    </nav>
  );
}
