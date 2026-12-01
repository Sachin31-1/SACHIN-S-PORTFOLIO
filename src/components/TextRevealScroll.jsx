import React, { useEffect, useRef, useState } from 'react';

/**
 * TextRevealScroll
 * Paragraph-wise scroll reveal adapted from text-reveal-scroll-helper.
 * Smoothly animates each paragraph/block as a whole when scrolling through the viewport.
 */
export default function TextRevealScroll({
  children,
  startOffset = 92,
  endOffset = 52,
  dimOpacity = 0.2,
  className = '',
  style = {},
}) {
  const rootRef = useRef(null);
  const contentRef = useRef(null);
  const rafRef = useRef(0);
  const isVisibleRef = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const listener = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, []);

  useEffect(() => {
    if (reducedMotion || !rootRef.current || !contentRef.current) return;

    const root = rootRef.current;
    const content = contentRef.current;

    content.style.opacity = String(dimOpacity);
    content.style.transform = 'translateY(14px)';
    content.style.transition = 'opacity 0.35s cubic-bezier(0.22, 1, 0.36, 1), transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
    content.style.willChange = 'opacity, transform';

    const computeReveal = () => {
      if (!isVisibleRef.current) return;
      const rect = root.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startPx = vh * (startOffset / 100);
      const endPx = vh * (endOffset / 100);
      const totalRange = Math.max(1, startPx - endPx);
      const scrolled = startPx - rect.top;
      const progress = Math.min(Math.max(scrolled / totalRange, 0), 1);

      const nextOpacity = dimOpacity + progress * (1 - dimOpacity);
      const nextY = (1 - progress) * 14;
      content.style.opacity = String(nextOpacity);
      content.style.transform = `translateY(${nextY.toFixed(1)}px)`;
    };

    const scheduleReveal = () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(computeReveal);
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? false;
        if (isVisibleRef.current) scheduleReveal();
      },
      { rootMargin: '180px 0px 180px 0px', threshold: 0 }
    );
    intersectionObserver.observe(root);

    window.addEventListener('scroll', scheduleReveal, { passive: true });
    window.addEventListener('resize', scheduleReveal, { passive: true });
    scheduleReveal();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('scroll', scheduleReveal);
      window.removeEventListener('resize', scheduleReveal);
      intersectionObserver.disconnect();
    };
  }, [startOffset, endOffset, dimOpacity, reducedMotion]);

  return (
    <div
      ref={rootRef}
      className={`text-left ${className}`}
      style={{ position: 'relative', width: '100%', height: 'auto', ...style }}
    >
      <div ref={contentRef} style={{ width: '100%', height: 'auto' }}>
        {children}
      </div>
    </div>
  );
}
