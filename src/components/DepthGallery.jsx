import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTheme } from '../context/ThemeContext';

const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #18181b 0%, #27272a 50%, #09090b 100%)',
  'linear-gradient(135deg, #27272a 0%, #3f3f46 100%)',
  'linear-gradient(135deg, #09090b 0%, #27272a 100%)',
  'linear-gradient(135deg, #1f1f23 0%, #52525b 100%)',
];

function NavButton({ dir, onClick, isDark, isMobile }) {
  const [hovered, setHovered] = useState(false);
  const btnSize = isMobile ? 36 : 44;
  return (
    <button
      type="button"
      aria-label={dir === 'prev' ? 'Previous project' : 'Next project'}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'absolute',
        top: '50%',
        marginTop: -btnSize / 2,
        zIndex: 25,
        ...(dir === 'prev' ? { left: isMobile ? 6 : 16 } : { right: isMobile ? 6 : 16 }),
        width: btnSize,
        height: btnSize,
        borderRadius: '50%',
        border: isDark ? '1px solid rgba(228,228,231,0.22)' : '1px solid rgba(9,9,11,0.22)',
        background: hovered
          ? isDark
            ? 'rgba(228,228,231,0.22)'
            : 'rgba(9,9,11,0.16)'
          : isDark
          ? 'rgba(228,228,231,0.1)'
          : 'rgba(9,9,11,0.08)',
        backdropFilter: 'blur(12px)',
        color: isDark ? '#E4E4E7' : '#09090B',
        fontSize: isMobile ? 18 : 22,
        lineHeight: 1,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: hovered ? 'scale(1.1)' : 'scale(1)',
        transition: 'transform 180ms ease, background 180ms ease',
        outline: 'none',
      }}
    >
      {dir === 'prev' ? '‹' : '›'}
    </button>
  );
}

/**
 * DepthGallery
 * Adapted from Framer DepthGallery (DepthGallery-GvL9rE)
 * Configured with increased X-axis width/spread and decreased Y-axis height.
 */
export default function DepthGallery({
  items = [],
  onSelectSlide,
  onActiveIndexChange,
  controlsRef,
  activeScale = 1,
  sideScale = 0.78,
  sideDepth = 160,
  sideOpacity = 0.68,
  blurAmount = 2,
  sideRotate = 20,
  perspective = 950,
  borderRadius = 20,
  shadow = true,
  lighting = true,
  parallax = true,
  parallaxIntensity = 8,
  shine = true,
  showOverlay = true,
  showTitles = true,
  showSubtitle = true,
  showArrows = true,
  showDots = true,
  showCounter = false,
  autoPlay = false,
  autoPlayInterval = 4,
  loop = true,
  overlayGradient = 'linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.35) 55%, transparent 100%)',
  titleColor = '#FFFFFF',
  subtitleColor = 'rgba(228,228,231,0.78)',
  titleSize = 22,
  subtitleSize = 13,
  textAlign = 'left',
  transitionDuration = 500,
}) {
  const { isDark } = useTheme();
  const count = items.length;

  const [active, setActive] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [shining, setShining] = useState(false);
  const [parallaxReady, setParallaxReady] = useState(true);
  const [viewportWidth, setViewportWidth] = useState(1280);

  const hovering = useRef(false);
  const swiped = useRef(false);
  const touchX = useRef(0);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const navTimer = useRef();
  const shineTimer = useRef();
  const prevActiveRef = useRef(active);
  const transitionRef = useRef(transitionDuration);

  useEffect(() => {
    transitionRef.current = transitionDuration;
  }, [transitionDuration]);

  useEffect(() => {
    const update = () => setViewportWidth(window.innerWidth || 1280);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Increased Y-axis height + wide X-axis responsive dimensions
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
  const cardWidth = isMobile ? Math.min(330, viewportWidth - 44) : isTablet ? 460 : 580;
  const cardHeight = isMobile ? 255 : isTablet ? 330 : 395;
  const gap = isMobile ? 235 : isTablet ? 350 : 475;

  useEffect(() => {
    const id = 'dg-kf';
    if (document.getElementById(id)) return;
    const el = document.createElement('style');
    el.id = id;
    el.textContent = `
      @keyframes dg-shine {
        0%   { transform: translateX(-130%) skewX(-15deg); }
        100% { transform: translateX(230%)  skewX(-15deg); }
      }
    `;
    document.head.appendChild(el);
  }, []);

  const scheduleRef = useRef(() => {});
  scheduleRef.current = () => {
    clearTimeout(navTimer.current);
    navTimer.current = setTimeout(
      () => setParallaxReady(true),
      transitionRef.current + 80
    );
  };

  const prev = useCallback(() => {
    setActive((i) => (!loop && i === 0 ? i : (i - 1 + count) % count));
    setTilt({ x: 0, y: 0 });
    setParallaxReady(false);
    scheduleRef.current();
  }, [count, loop]);

  const next = useCallback(() => {
    setActive((i) => (!loop && i === count - 1 ? i : (i + 1) % count));
    setTilt({ x: 0, y: 0 });
    setParallaxReady(false);
    scheduleRef.current();
  }, [count, loop]);

  const goTo = useCallback((i) => {
    setActive(i);
    setTilt({ x: 0, y: 0 });
    setParallaxReady(false);
    scheduleRef.current();
  }, []);

  useEffect(() => {
    if (onActiveIndexChange) onActiveIndexChange(active);
  }, [active, onActiveIndexChange]);

  useEffect(() => {
    if (!controlsRef) return;
    controlsRef.current = { prev, next, goTo };
  }, [controlsRef, prev, next, goTo]);

  const prevRef = useRef(prev);
  const nextRef = useRef(next);
  prevRef.current = prev;
  nextRef.current = next;

  useEffect(() => {
    const onUp = (e) => {
      if (!isDragging.current) return;
      isDragging.current = false;
      const dx = e.clientX - dragStartX.current;
      if (Math.abs(dx) > 50) {
        swiped.current = true;
        dx < 0 ? nextRef.current() : prevRef.current();
      }
    };
    window.addEventListener('mouseup', onUp);
    return () => window.removeEventListener('mouseup', onUp);
  }, []);

  useEffect(() => {
    if (!autoPlay || count < 2) return;
    const id = setInterval(() => {
      if (!hovering.current) nextRef.current();
    }, autoPlayInterval * 1000);
    return () => clearInterval(id);
  }, [autoPlay, autoPlayInterval, count]);

  useEffect(() => {
    const h = (e) => {
      if (e.key === 'ArrowLeft') prevRef.current();
      if (e.key === 'ArrowRight') nextRef.current();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  useEffect(() => {
    if (count > 0) setActive((i) => Math.min(i, count - 1));
  }, [count]);

  useEffect(() => {
    if (active === prevActiveRef.current || !shine) {
      prevActiveRef.current = active;
      return;
    }
    prevActiveRef.current = active;
    setShining(false);
    clearTimeout(shineTimer.current);
    const t = setTimeout(() => {
      setShining(true);
      shineTimer.current = setTimeout(() => setShining(false), 700);
    }, 40);
    return () => clearTimeout(t);
  }, [active, shine]);

  function getOffset(i) {
    if (count === 0) return 0;
    const d = (((i - active) % count) + count) % count;
    return d > count / 2 ? d - count : d;
  }

  function cardStyle(i) {
    const off = getOffset(i);
    const abs = Math.abs(off);
    const sign = Math.sign(off);
    const tx = off === 0 ? 0 : sign * gap * (abs === 1 ? 1 : 1 + (abs - 1) * 0.8);
    const tz = -abs * sideDepth;
    const scale = abs === 0 ? activeScale : sideScale * Math.pow(0.88, abs - 1);
    const opacity = abs === 0 ? 1 : sideOpacity * Math.pow(0.55, abs - 1);
    const blur = blurAmount * abs;

    const rotX = abs === 0 ? tilt.y : 0;
    const rotY = abs === 0 ? tilt.x : off * sideRotate;
    const isHoverMode = abs === 0 && parallaxReady && parallax;
    const dur = isHoverMode ? 80 : transitionDuration;
    const ease = isHoverMode ? 'ease-out' : 'cubic-bezier(0.16,1,0.3,1)';

    return {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      borderRadius,
      overflow: 'hidden',
      cursor: 'pointer',
      zIndex: 10 - abs * 2,
      transform: `perspective(${perspective}px) translateX(${tx}px) translateZ(${tz}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`,
      opacity,
      filter: blur > 0 ? `blur(${blur}px)` : 'none',
      boxShadow:
        abs === 0 && shadow
          ? isDark
            ? '0 32px 80px rgba(0,0,0,0.85), 0 12px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(228,228,231,0.14)'
            : '0 28px 70px rgba(9,9,11,0.28), 0 10px 28px rgba(9,9,11,0.18), 0 0 0 1px rgba(9,9,11,0.12)'
          : 'none',
      transition: `transform ${dur}ms ${ease}, opacity ${transitionDuration}ms ease, filter ${transitionDuration}ms ease, box-shadow ${transitionDuration}ms ease`,
      willChange: 'transform, opacity',
    };
  }

  function onActiveMove(e) {
    if (!parallax || !parallaxReady) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
    const ny = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    setTilt({ x: nx * parallaxIntensity, y: -ny * parallaxIntensity });
  }

  function onActiveLeave() {
    if (parallax) setTilt({ x: 0, y: 0 });
  }

  if (count === 0) return null;

  const cur = items[active];
  const visible = items
    .map((item, i) => ({ item, i, off: getOffset(i) }))
    .filter(({ off }) => Math.abs(off) <= 2);

  return (
    <div
      style={{
        width: '100%',
        minHeight: cardHeight + 70,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        userSelect: 'none',
      }}
      onMouseEnter={() => {
        hovering.current = true;
      }}
      onMouseLeave={() => {
        hovering.current = false;
      }}
    >
      <div
        style={{
          flex: 1,
          width: '100%',
          minHeight: cardHeight + 36,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          cursor: 'grab',
        }}
        onMouseDown={(e) => {
          e.preventDefault();
          isDragging.current = true;
          dragStartX.current = e.clientX;
          swiped.current = false;
        }}
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
          swiped.current = false;
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) {
            swiped.current = true;
            dx < 0 ? next() : prev();
          }
        }}
      >
        <div style={{ position: 'relative', width: cardWidth, height: cardHeight }}>
          {visible.map(({ item, i, off }) => {
            const abs = Math.abs(off);
            const shade = Math.min(0.55, abs * 0.28);
            const shadeBg =
              off > 0
                ? `linear-gradient(to right, transparent 20%, rgba(0,0,0,${shade}) 100%)`
                : `linear-gradient(to left, transparent 20%, rgba(0,0,0,${shade}) 100%)`;

            return (
              <div
                key={item.id ?? i}
                style={cardStyle(i)}
                draggable={false}
                onMouseMove={abs === 0 ? onActiveMove : undefined}
                onMouseLeave={abs === 0 ? onActiveLeave : undefined}
                onClick={() => {
                  if (swiped.current) return;
                  if (abs === 0) {
                    if (onSelectSlide) onSelectSlide(item);
                  } else {
                    goTo(i);
                  }
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: FALLBACK_GRADIENTS[i % FALLBACK_GRADIENTS.length],
                  }}
                />
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.alt || item.title || ''}
                    draggable={false}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      pointerEvents: 'none',
                    }}
                  />
                )}

                {lighting && abs > 0 && (
                  <>
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: shadeBg,
                        pointerEvents: 'none',
                        zIndex: 2,
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          off < 0
                            ? 'linear-gradient(to right, rgba(255,255,255,0.08) 0px, transparent 2px)'
                            : 'linear-gradient(to left, rgba(255,255,255,0.08) 0px, transparent 2px)',
                        pointerEvents: 'none',
                        zIndex: 3,
                      }}
                    />
                  </>
                )}

                {abs === 0 && showOverlay && (showTitles || showSubtitle) && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: overlayGradient,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      padding: '20px 24px',
                      textAlign,
                      zIndex: 4,
                      pointerEvents: 'none',
                    }}
                  >
                    {showTitles && cur.title && (
                      <div
                        style={{
                          color: titleColor,
                          fontSize: isMobile ? 18 : titleSize,
                          fontWeight: 700,
                          fontFamily: "'Archivo', 'Inter', sans-serif",
                          lineHeight: 1.25,
                          marginBottom: cur.subtitle && showSubtitle ? 4 : 0,
                        }}
                      >
                        {cur.title}
                      </div>
                    )}
                    {showSubtitle && cur.subtitle && (
                      <div
                        style={{
                          color: subtitleColor,
                          fontSize: subtitleSize,
                          fontFamily: "'Archivo', sans-serif",
                          lineHeight: 1.4,
                        }}
                      >
                        {cur.subtitle}
                      </div>
                    )}
                  </div>
                )}

                {abs === 0 && shine && shining && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      overflow: 'hidden',
                      pointerEvents: 'none',
                      zIndex: 5,
                      borderRadius,
                    }}
                  >
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '45%',
                        height: '100%',
                        background:
                          'linear-gradient(105deg, transparent, rgba(255,255,255,0.14) 50%, transparent)',
                        animation: 'dg-shine 0.65s ease-out forwards',
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {showArrows && count > 1 && (
          <>
            <NavButton dir="prev" onClick={prev} isDark={isDark} isMobile={isMobile} />
            <NavButton dir="next" onClick={next} isDark={isDark} isMobile={isMobile} />
          </>
        )}

        {showCounter && count > 1 && (
          <div
            style={{
              position: 'absolute',
              bottom: 12,
              right: 20,
              color: isDark ? 'rgba(228,228,231,0.55)' : 'rgba(9,9,11,0.55)',
              fontSize: 12,
              fontFamily: 'monospace',
              letterSpacing: '0.08em',
              zIndex: 20,
              pointerEvents: 'none',
            }}
          >
            {String(active + 1).padStart(2, '0')}
            <span style={{ opacity: 0.4, margin: '0 4px' }}>/</span>
            {String(count).padStart(2, '0')}
          </div>
        )}
      </div>

      {showDots && count > 1 && (
        <div style={{ display: 'flex', gap: 8, padding: '14px 0 4px', alignItems: 'center' }}>
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to project ${i + 1}`}
              onClick={() => goTo(i)}
              style={{
                width: i === active ? 26 : 8,
                height: 8,
                borderRadius: 4,
                background:
                  i === active
                    ? isDark
                      ? '#E4E4E7'
                      : '#09090B'
                    : isDark
                    ? 'rgba(228,228,231,0.25)'
                    : 'rgba(9,9,11,0.22)',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                transform: i === active ? 'scaleY(1)' : 'scaleY(0.8)',
                transition: `width ${transitionDuration}ms cubic-bezier(0.16,1,0.3,1), background ${transitionDuration}ms ease, transform ${transitionDuration}ms ease`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
