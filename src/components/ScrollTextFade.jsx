import React, { useState, useEffect, useRef } from 'react';

const DEFAULT_FONT =
  "'Playfair Display', Georgia, 'Archivo', serif";

function renderAccentTitle({
  title,
  accentEffect,
  accentProgress,
  titleColor,
  accent,
  fontFamily,
  fontWeight,
  fontSize,
  textAlign,
  lineHeight,
}) {
  const baseStyle = {
    position: 'relative',
    zIndex: 1,
    fontFamily,
    fontWeight: fontWeight || 700,
    fontSize,
    lineHeight,
    textAlign,
    margin: 0,
    padding: 0,
    color: titleColor,
    fontStyle: 'italic',
  };

  const glowEl =
    accentEffect === 'glowHalo' ? (
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: textAlign === 'center' ? '50%' : '20%',
          transform: 'translate(-50%, -50%)',
          width: 'clamp(150px, 50%, 400px)',
          height: 'clamp(50px, 80%, 140px)',
          borderRadius: '50%',
          background: `radial-gradient(ellipse, ${accent}, transparent 70%)`,
          opacity: accentProgress * 0.22,
          filter: `blur(${30 + accentProgress * 15}px)`,
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
    ) : null;

  const underlineEl =
    accentEffect === 'underlineDraw' ? (
      <div
        style={{
          height: 3,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${accent}, color-mix(in srgb, ${accent} 55%, transparent))`,
          width: `${accentProgress * (textAlign === 'center' ? 40 : 30)}%`,
          marginTop: 12,
          marginLeft: textAlign === 'center' ? 'auto' : 0,
          marginRight: textAlign === 'center' ? 'auto' : undefined,
        }}
      />
    ) : null;

  return (
    <div style={{ position: 'relative' }}>
      {glowEl}
      <div style={baseStyle}>{title}</div>
      {underlineEl}
    </div>
  );
}

/**
 * ScrollTextFade
 * Adapted from Framer ScrollTextFade (ScrollTextFade-QYMODL)
 * Sticky scroll-driven text fade panel where the centered item is bright and accented
 * while surrounding items smoothly fade.
 */
export default function ScrollTextFade({
  items = [],
  accentEffect = 'underlineDraw',
  textAlign = 'center',
  itemGap = 44,
  scrollPerItem = 220,
  titleLineHeight = 1.15,
  subtitleLineHeight = 1.55,
  titleColor = '#422013',
  subtitleColor = '#7A4B30',
  accent = '#8B3A22',
  fontFamily = DEFAULT_FONT,
  fontWeight = 700,
  style = {},
}) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const rafId = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [viewportH, setViewportH] = useState(800);
  const [itemPositions, setItemPositions] = useState([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const update = () => setViewportH(window.innerHeight || 800);
    update();
    window.addEventListener('resize', update);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const mqListener = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', mqListener);

    return () => {
      window.removeEventListener('resize', update);
      mq.removeEventListener('change', mqListener);
    };
  }, []);

  const totalScrollRange = Math.max(0, (items.length - 1) * scrollPerItem);
  const outerHeight = viewportH + totalScrollRange;

  useEffect(() => {
    if (reducedMotion || !items.length) return;
    const tick = () => {
      const outer = outerRef.current;
      if (outer) {
        const rect = outer.getBoundingClientRect();
        const scrolled = -rect.top;
        const fraction = Math.max(0, Math.min(items.length - 1, scrolled / scrollPerItem));
        setActiveIndex(fraction);
      }
      rafId.current = requestAnimationFrame(tick);
    };
    rafId.current = requestAnimationFrame(tick);
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [scrollPerItem, items.length, reducedMotion]);

  const measureItems = () => {
    const container = innerRef.current;
    if (!container) return;
    const children = Array.from(container.children);
    const positions = children.map((child) => ({
      top: child.offsetTop,
      height: child.offsetHeight,
    }));
    setItemPositions(positions);
  };

  useEffect(() => {
    measureItems();
    const container = innerRef.current;
    if (!container) return;
    const obs = new ResizeObserver(measureItems);
    obs.observe(container);
    return () => obs.disconnect();
  }, [items.length, itemGap]);

  if (reducedMotion) {
    return (
      <div className="w-full py-16 px-6 md:px-12 flex flex-col gap-10 max-w-[900px] mx-auto">
        {items.map((item, i) => (
          <div key={i} className="flex flex-col gap-3">
            {renderAccentTitle({
              title: item.title,
              accentEffect,
              accentProgress: 1,
              titleColor,
              accent,
              fontFamily,
              fontWeight,
              fontSize: 'clamp(28px, 4vw, 44px)',
              textAlign,
              lineHeight: titleLineHeight,
            })}
            {item.subtitle && (
              <div
                style={{
                  fontFamily: "'Archivo', sans-serif",
                  fontWeight: 400,
                  fontSize: 17,
                  lineHeight: subtitleLineHeight,
                  color: subtitleColor,
                  textAlign,
                  maxWidth: '54ch',
                  marginLeft: textAlign === 'center' ? 'auto' : 0,
                  marginRight: textAlign === 'center' ? 'auto' : undefined,
                }}
              >
                {item.subtitle}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  let centerOffset = viewportH / 2;
  if (itemPositions.length === items.length && items.length > 0) {
    const floorIdx = Math.min(Math.floor(activeIndex), items.length - 1);
    const ceilIdx = Math.min(floorIdx + 1, items.length - 1);
    const frac = activeIndex - floorIdx;
    const floorPos = itemPositions[floorIdx];
    const ceilPos = itemPositions[ceilIdx];
    const activeTop = floorPos.top + (ceilPos.top - floorPos.top) * frac;
    const activeH = floorPos.height + (ceilPos.height - floorPos.height) * frac;
    centerOffset = viewportH / 2 - activeTop - activeH / 2;
  }

  return (
    <div
      ref={outerRef}
      style={{
        width: '100%',
        height: outerHeight,
        position: 'relative',
      }}
    >
      <div
        style={{
          ...style,
          position: 'sticky',
          top: 0,
          height: viewportH,
          width: '100%',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        <div
          ref={innerRef}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: itemGap,
            width: '100%',
            padding: '0 clamp(24px, 6vw, 80px)',
            boxSizing: 'border-box',
            transform: `translateY(${centerOffset}px)`,
            willChange: 'transform',
            transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {items.map((item, i) => {
            const dist = Math.abs(i - activeIndex);
            const opacity = Math.max(0.08, 1 - dist * 0.85);
            const scale = Math.max(0.94, 1 - dist * 0.03);
            const accentProg = Math.max(0, 1 - dist * 1.4);

            return (
              <div
                key={i}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: textAlign === 'center' ? 'center' : 'flex-start',
                  gap: 12,
                  opacity,
                  transform: `scale(${scale})`,
                  willChange: 'transform, opacity',
                  transition: 'opacity 0.2s ease, transform 0.2s ease',
                }}
              >
                {renderAccentTitle({
                  title: item.title,
                  accentEffect,
                  accentProgress: accentProg,
                  titleColor,
                  accent,
                  fontFamily,
                  fontWeight,
                  fontSize: 'clamp(28px, 4.2vw, 48px)',
                  textAlign,
                  lineHeight: titleLineHeight,
                })}
                {item.subtitle && item.subtitle.trim() !== '' && (
                  <div
                    style={{
                      fontFamily: "'Archivo', sans-serif",
                      fontWeight: 400,
                      fontSize: 'clamp(15px, 1.5vw, 18px)',
                      lineHeight: subtitleLineHeight,
                      color: subtitleColor,
                      textAlign,
                      maxWidth: '54ch',
                    }}
                  >
                    {item.subtitle}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
