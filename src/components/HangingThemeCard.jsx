import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  motion,
  useMotionValue,
  useAnimationControls,
  useMotionValueEvent,
} from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

/**
 * HangingThemeCard
 * Adapted from Framer HangingCard (HangingCard-KOoMnQ)
 * Pull down or click the hanging card to toggle between Dark and Light themes.
 */
export default function HangingThemeCard({
  ropeWidth = 2.5,
  ropeLength = 64,
  bouncy = 60,
  cardRadius = 14,
}) {
  const { isDark, toggleTheme } = useTheme();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const controls = useAnimationControls();

  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(1440);
  const [viewportHeight, setViewportHeight] = useState(900);
  const [isDragging, setIsDragging] = useState(false);

  const cardRef = useRef(null);
  const draggingRef = useRef(false);
  const pointerOffsetRef = useRef({ x: 0, y: 0 });
  const startPointRef = useRef({ x: 0, y: 0 });
  const toggledDuringDragRef = useRef(false);

  useMotionValueEvent(x, 'change', (v) => setDx(v));
  useMotionValueEvent(y, 'change', (v) => setDy(v));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateViewport = () => {
      setViewportWidth(window.innerWidth || 1440);
      setViewportHeight(window.innerHeight || 900);
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const isMobile = viewportWidth <= 767;
  const effectiveRopeLength = isMobile ? Math.max(44, ropeLength * 0.72) : ropeLength;
  const cardWidth = isMobile ? 58 : 72;
  const cardHeight = isMobile ? 76 : 92;

  const onPointerDown = (e) => {
    if (!cardRef.current) return;
    draggingRef.current = true;
    toggledDuringDragRef.current = false;
    setIsDragging(true);
    const rect = cardRef.current.getBoundingClientRect();
    pointerOffsetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    startPointRef.current = { x: e.clientX, y: e.clientY };
    controls.stop();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unsupported
    }
  };

  const onPointerMove = (e) => {
    if (!draggingRef.current || !cardRef.current) return;
    const parentRect = cardRef.current.parentElement?.getBoundingClientRect() || {
      left: 0,
      top: 0,
    };
    const nextX = e.clientX - parentRect.left - pointerOffsetRef.current.x;
    const nextY = e.clientY - parentRect.top - pointerOffsetRef.current.y - effectiveRopeLength;
    x.set(nextX);
    y.set(nextY);

    // Tactile pull-switch trigger if pulled down past 48px
    if (!toggledDuringDragRef.current && nextY > 48) {
      toggledDuringDragRef.current = true;
      toggleTheme();
    }
  };

  const endPointerDrag = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);

    if (e) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      const movedDist = Math.hypot(
        e.clientX - startPointRef.current.x,
        e.clientY - startPointRef.current.y
      );
      // Toggle on clean click/tap if not already toggled by pulling
      if (!toggledDuringDragRef.current && movedDist < 8) {
        toggleTheme();
      }
    }

    const bounce = Math.max(0, Math.min(100, Number(bouncy) || 55));
    const stiffness = 180 + bounce * 4;
    const damping = 32 - bounce * 0.18;
    const mass = 0.9 + (100 - bounce) * 0.002;

    controls.start({
      x: 0,
      y: 0,
      transition: {
        type: 'spring',
        stiffness,
        damping: Math.max(10, damping),
        mass,
      },
    });
  };

  const autoSwing = useMemo(() => {
    const safeRange = Math.max(viewportWidth * 0.28, 1);
    const normalized = Math.max(-1, Math.min(1, dx / safeRange));
    return normalized * 12;
  }, [dx, viewportWidth]);

  const frameWidth = cardWidth;
  const frameHeight = effectiveRopeLength + cardHeight;
  const ropeOverflowX = Math.min(400, viewportWidth * 0.35);
  const ropeOverflowY = Math.min(400, viewportHeight * 0.35);

  const x0 = frameWidth / 2;
  const y0 = 0;
  const x1 = x0 + dx;
  const y1 = effectiveRopeLength + dy;
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const sag = Math.min(260, dist * 0.35 + effectiveRopeLength * 0.25);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 + sag;

  const localX0 = x0 + ropeOverflowX;
  const localY0 = y0 + ropeOverflowY;
  const localX1 = x1 + ropeOverflowX;
  const localY1 = y1 + ropeOverflowY;
  const localCx = cx + ropeOverflowX;
  const localCy = cy + ropeOverflowY;

  const path = `M ${localX0} ${localY0} Q ${localCx} ${localCy} ${localX1} ${localY1}`;
  const ropeColor = isDark ? 'rgba(212, 212, 216, 0.55)' : 'rgba(24, 24, 27, 0.45)';

  const isPulledThreshold = dy > 48;

  return (
    <div
      className="fixed top-0 right-3 sm:right-6 lg:right-8 z-[60] pointer-events-none select-none"
      style={{
        width: frameWidth,
        height: frameHeight,
        overflow: 'visible',
      }}
    >
      {/* Dynamic Quadratic Bezier Rope */}
      <svg
        width={frameWidth + ropeOverflowX * 2}
        height={frameHeight + ropeOverflowY * 2}
        viewBox={`0 0 ${frameWidth + ropeOverflowX * 2} ${frameHeight + ropeOverflowY * 2}`}
        style={{
          position: 'absolute',
          left: -ropeOverflowX,
          top: -ropeOverflowY,
          pointerEvents: 'none',
          overflow: 'visible',
        }}
      >
        <path
          d={path}
          fill="none"
          stroke={ropeColor}
          strokeWidth={ropeWidth}
          strokeLinecap="round"
        />
      </svg>

      {/* Draggable / Clickable Hanging Theme Card */}
      <motion.div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode (pull down or click)`}
        title="Pull down or click to switch Dark / Light mode"
        animate={controls}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointerDrag}
        onPointerCancel={endPointerDrag}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleTheme();
          }
        }}
        style={{
          x,
          y,
          rotate: autoSwing,
          transformOrigin: '50% 0%',
          position: 'absolute',
          left: 0,
          top: effectiveRopeLength,
          width: cardWidth,
          height: cardHeight,
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          willChange: 'transform',
        }}
        className="pointer-events-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4D4D8]"
      >
        <div
          style={{ borderRadius: cardRadius }}
          className={`w-full h-full flex flex-col items-center justify-between p-2 sm:p-2.5 shadow-xl border transition-colors duration-300 ${
            isDark
              ? 'bg-[#111114] text-[#E4E4E7] border-[#D4D4D8]/35'
              : 'bg-[#09090B] text-[#E4E4E7] border-[#27272A]'
          } ${isPulledThreshold ? 'ring-2 ring-[#E4E4E7]' : ''}`}
        >
          {/* Silver Eyelet / Grommet */}
          <div className="w-2.5 h-2.5 rounded-full border border-[#D4D4D8]/60 bg-[#E4E4E7]/15 flex items-center justify-center">
            <div className="w-1 h-1 rounded-full bg-[#E4E4E7]" />
          </div>

          {/* Theme Icon */}
          <div className="flex items-center justify-center text-[#E4E4E7]">
            {isDark ? (
              <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </div>

          {/* Label */}
          <div className="text-center leading-tight">
            <span className="block text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.14em] text-[#E4E4E7] font-bold">
              {isDark ? 'LIGHT' : 'DARK'}
            </span>
            <span className="block text-[7px] sm:text-[8px] font-mono uppercase tracking-wider text-[#A1A1AA] mt-0.5">
              PULL
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
