import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const sampleCache = new Map();

function sampleImage(src, cols, rows) {
  const key = `${src}|${cols}x${rows}`;
  const cached = sampleCache.get(key);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      try {
        const off = document.createElement('canvas');
        off.width = cols;
        off.height = rows;
        const c = off.getContext('2d', { willReadFrequently: true });
        if (!c) throw new Error('No 2D context');
        c.imageSmoothingEnabled = true;
        c.imageSmoothingQuality = 'high';
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const scale = Math.max(cols / iw, rows / ih);
        const sw = cols / scale;
        const sh = rows / scale;
        const ox = (iw - sw) * 0.5;
        const oy = (ih - sh) * 0.5;
        c.drawImage(img, ox, oy, sw, sh, 0, 0, cols, rows);
        const data = c.getImageData(0, 0, cols, rows).data;
        const fills = new Array(cols * rows);
        for (let k = 0; k < cols * rows; k++) {
          fills[k] = `rgb(${data[k * 4]},${data[k * 4 + 1]},${data[k * 4 + 2]})`;
        }
        sampleCache.set(key, fills);
        resolve(fills);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = reject;
    img.src = src;
  });
}

const DEFAULT_TRANSITION = {
  type: 'tween',
  ease: [0.22, 1, 0.36, 1],
  duration: 0.65,
};

/**
 * MilestoneScroll
 * Adapted from Framer MilestoneScroll (MilestoneScroll-TvAMc9)
 * Left-aligned vertical milestone rail + dot-matrix sticky image panel.
 */
export default function MilestoneScroll({
  milestones = [],
  mediaHeight = 360,
  stepHeight = 360,
  dotSize = 6,
}) {
  const { isDark } = useTheme();
  const count = milestones.length;
  const clamp = useCallback((i) => Math.max(0, Math.min(count - 1, i)), [count]);

  const [active, setActive] = useState(0);
  const [width, setWidth] = useState(1080);
  const [viewport, setViewport] = useState(800);

  const rootRef = useRef(null);
  const stepRefs = useRef([]);
  const panelRef = useRef(null);
  const columnRef = useRef(null);
  const dotRefs = useRef([]);
  const [centers, setCenters] = useState([]);

  const mediaRef = useRef(null);
  const dotCanvasRef = useRef(null);
  const previousActive = useRef(active);
  const [revealed, setRevealed] = useState(active);
  const [base, setBase] = useState(active);
  const revealedRef = useRef(active);
  revealedRef.current = revealed;

  useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const next = Math.round(entries[0].contentRect.width);
      if (next > 0) setWidth((prev) => (prev === next ? prev : next));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const stacked = width < 768;
  const mediaH = stacked
    ? Math.max(190, Math.min(mediaHeight, Math.round(width * 0.6), Math.round(viewport * 0.36)))
    : Math.max(240, Math.min(mediaHeight, viewport - 120));
  const panelH = mediaH + 16;
  const stickyTop = stacked ? 72 : Math.max(88, Math.round((viewport - panelH) / 2));
  const stepH = stacked ? Math.round(stepHeight * 0.65) : stepHeight;
  const columnPad = 0;
  const railGap = stacked ? 16 : width >= 960 ? 44 : 28;

  // Scroll reading line
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight || 800;
      setViewport((prev) => (prev === vh ? prev : vh));
      const panel = panelRef.current;
      if (!panel) return;
      const pr = panel.getBoundingClientRect();
      let line = pr.top + pr.height / 2;
      if (stacked) {
        const coverBottom = Math.min(vh, pr.bottom + 16);
        line = coverBottom + (vh - coverBottom) * 0.4;
      }
      let next = 0;
      let best = Infinity;
      for (let i = 0; i < count; i++) {
        const el = stepRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const distance = Math.abs(r.top + r.height / 2 - line);
        if (distance < best) {
          best = distance;
          next = i;
        }
      }
      setActive((prev) => (prev === next ? prev : clamp(next)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true, capture: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [count, stacked, stickyTop, panelH, clamp]);

  // Measure dot centers
  useEffect(() => {
    const column = columnRef.current;
    if (!column) return;
    const measure = () => {
      const next = [];
      for (let i = 0; i < count; i++) {
        const dot = dotRefs.current[i];
        next.push(dot ? Math.round(dot.offsetTop + dot.offsetHeight / 2) : 0);
      }
      setCenters((prev) =>
        prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(column);
    return () => observer.disconnect();
  }, [count, width, stepH, columnPad, stacked]);

  const centerOf = (i) =>
    centers[i] ? centers[i] : columnPad + i * stepH + stepH / 2;

  // Dot-matrix transition
  useEffect(() => {
    const from = previousActive.current;
    previousActive.current = active;
    const canvas = dotCanvasRef.current;
    const media = mediaRef.current;
    const item = milestones[active];
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (from === active || reduceMotion || !canvas || !media || !item?.image) {
      setRevealed(active);
      setBase(active);
      return;
    }

    setBase(revealedRef.current);
    let cancelled = false;
    let raf = 0;
    let timer = 0;

    const settle = () => {
      setRevealed(active);
      timer = window.setTimeout(() => {
        if (!cancelled) setBase(active);
      }, 340);
    };

    const W = Math.max(1, media.offsetWidth);
    const H = Math.max(1, media.offsetHeight);
    const spacing = Math.max(4, dotSize);
    const cols = Math.max(1, Math.round(W / spacing));
    const rows = Math.max(1, Math.round(H / spacing));
    const cellW = W / cols;
    const cellH = H / rows;
    const forward = active > from;

    const play = (fills) => {
      if (cancelled) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        settle();
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const total = cols * rows;
      const delays = new Float32Array(total);
      for (let k = 0; k < total; k++) {
        const y = Math.floor(k / cols) / rows;
        delays[k] = ((forward ? 1 - y : y) * 0.78 + Math.random() * 0.22) * 0.46;
      }
      const startRadius = Math.min(cellW, cellH) * 0.34;
      const endRadius = Math.max(cellW, cellH) * 0.78;
      const duration = 1050;
      let start = 0;
      let shown = false;
      canvas.style.opacity = '1';

      const frame = (now) => {
        if (cancelled) return;
        if (!start) start = now;
        const p = Math.min(1, (now - start) / duration);
        ctx.clearRect(0, 0, W, H);

        for (let k = 0; k < total; k++) {
          const local = p - delays[k];
          const appear = easeOutCubic(clamp01(local / 0.14));
          if (appear <= 0) continue;
          const merge = easeInOutCubic(clamp01((local - 0.06) / 0.2));
          const radius = startRadius + (endRadius - startRadius) * merge;
          ctx.globalAlpha = appear * (0.7 + 0.3 * merge);
          ctx.fillStyle = fills[k];
          ctx.beginPath();
          ctx.arc(
            ((k % cols) + 0.5) * cellW,
            (Math.floor(k / cols) + 0.5) * cellH,
            radius * appear,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (!shown && p >= 0.6) {
          shown = true;
          setRevealed(active);
        }
        canvas.style.opacity = String(1 - clamp01((p - 0.7) / 0.22));
        if (p < 0.92) {
          raf = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, W, H);
          setBase(active);
        }
      };

      raf = requestAnimationFrame(frame);
    };

    sampleImage(item.image, cols, rows)
      .then(play)
      .catch(() => {
        if (!cancelled) settle();
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active, dotSize, milestones]);

  const textColor = isDark ? '#F4F4F5' : '#09090B';
  const mutedColor = isDark ? '#D4D4D8' : '#27272A';
  const crimson = isDark ? '#EF4444' : '#B91C1C';
  const railFaint = isDark ? 'rgba(244,244,245,0.14)' : 'rgba(9,9,11,0.14)';
  const railStrong = crimson;

  const mediaPanel = (
    <div
      ref={panelRef}
      style={{
        borderRadius: 22,
        padding: 8,
        backgroundColor: isDark ? 'rgba(244,244,245,0.04)' : 'rgba(9,9,11,0.05)',
        border: '1px solid var(--card-border)',
        touchAction: 'pan-y',
      }}
    >
      <div
        ref={mediaRef}
        style={{
          position: 'relative',
          height: mediaH,
          borderRadius: 14,
          clipPath: 'inset(0px round 14px)',
          WebkitClipPath: 'inset(0px round 14px)',
          isolation: 'isolate',
          background: '#09090B',
          overflow: 'hidden',
        }}
      >
        {milestones.map((item, i) => {
          const on = i === revealed || i === base;
          const layer = i === revealed ? 2 : i === base ? 1 : 0;
          const isCurrent = i === active;
          if (!item.image) return null;
          return (
            <motion.img
              key={`milestone-img-${i}`}
              src={item.image}
              alt={isCurrent ? item.title : ''}
              aria-hidden={!isCurrent}
              draggable={false}
              initial={false}
              animate={{ opacity: on ? 1 : 0 }}
              transition={
                on
                  ? { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 0.3, delay: 0.45 }
              }
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center',
                pointerEvents: 'none',
                zIndex: layer,
              }}
            />
          );
        })}
        <canvas
          ref={dotCanvasRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            opacity: 0,
            zIndex: 3,
          }}
        />
      </div>
    </div>
  );

  const stepsColumn = (
    <div
      ref={columnRef}
      style={{
        position: 'relative',
        flex: stacked ? '0 0 auto' : '1 1 0',
        minWidth: 0,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 7,
          top: centerOf(0),
          height: count > 1 ? Math.max(0, centerOf(count - 1) - centerOf(0)) : 0,
          width: 2,
          pointerEvents: 'none',
          backgroundColor: railFaint,
        }}
      />

      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ height: Math.max(0, centerOf(active) - centerOf(0)) }}
        transition={DEFAULT_TRANSITION}
        style={{
          position: 'absolute',
          left: 7,
          top: centerOf(0),
          width: 2,
          pointerEvents: 'none',
          backgroundColor: railStrong,
        }}
      />

      <ol
        aria-label="Achievements Timeline"
        style={{
          listStyle: 'none',
          margin: 0,
          padding: `${columnPad}px 0`,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {milestones.map((item, i) => {
          const on = i === active;
          return (
            <li
              key={item.title}
              ref={(el) => {
                stepRefs.current[i] = el;
              }}
              aria-current={on ? 'step' : undefined}
              onClick={() => setActive(i)}
              style={{
                minHeight: i === count - 1 ? 'auto' : stepH,
                display: 'flex',
                alignItems: 'center',
                margin: 0,
                padding: stacked
                  ? i === count - 1
                    ? '16px 0 8px'
                    : '16px 0'
                  : i === count - 1
                  ? '24px 0 8px'
                  : '16px 0',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '16px minmax(0, 1fr)',
                  columnGap: railGap,
                  rowGap: 10,
                  alignItems: 'center',
                  width: '100%',
                }}
              >
                <span
                  ref={(el) => {
                    dotRefs.current[i] = el;
                  }}
                  aria-hidden="true"
                  style={{
                    gridArea: '1 / 1',
                    width: 16,
                    height: 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <motion.span
                    initial={false}
                    animate={{
                      width: on ? 16 : 8,
                      height: on ? 16 : 8,
                      opacity: i <= active ? 1 : 0.35,
                      backgroundColor: on ? crimson : textColor,
                      boxShadow: on
                        ? `0px 0px 16px 0px ${crimson}`
                        : '0px 0px 0px 0px transparent',
                    }}
                    transition={DEFAULT_TRANSITION}
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      flexShrink: 0,
                      borderRadius: '50%',
                      display: 'block',
                    }}
                  />
                </span>

                {/* Date & Result Label */}
                <motion.div
                  initial={false}
                  animate={{ opacity: on ? 1 : 0.45 }}
                  transition={DEFAULT_TRANSITION}
                  className="flex items-center gap-2.5 flex-wrap"
                  style={{ gridArea: '1 / 2' }}
                >
                  <span
                    className="text-xs font-mono font-bold uppercase tracking-wider"
                    style={{ color: on ? crimson : mutedColor }}
                  >
                    {item.date}
                  </span>
                  <span style={{ color: 'var(--subtle)' }}>•</span>
                  <span
                    className="text-[11px] font-mono uppercase px-2.5 py-0.5 rounded-full border font-semibold"
                    style={{
                      backgroundColor: 'var(--surface-pill)',
                      color: on ? crimson : textColor,
                      borderColor: on ? crimson : 'var(--card-border)',
                    }}
                  >
                    {item.tag}
                  </span>
                </motion.div>

                {/* Title, Description, Link */}
                <motion.div
                  initial={false}
                  animate={{ opacity: on ? 1 : 0.35 }}
                  transition={DEFAULT_TRANSITION}
                  style={{
                    gridArea: '2 / 2',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    minWidth: 0,
                    textAlign: 'left',
                  }}
                >
                  <h3
                    className="text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{
                      margin: 0,
                      color: textColor,
                      fontFamily: "'Archivo', 'Inter', sans-serif",
                    }}
                  >
                    {item.title}
                  </h3>
                  {item.description && (
                    <p
                      className="text-sm sm:text-base leading-relaxed"
                      style={{ margin: 0, color: mutedColor }}
                    >
                      {item.description}
                    </p>
                  )}
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold mt-1 w-fit transition-opacity hover:opacity-80"
                      style={{ color: crimson }}
                    >
                      <span>View Repository</span>
                      <span>↗</span>
                    </a>
                  )}
                </motion.div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );

  if (stacked) {
    return (
      <div
        ref={rootRef}
        className="flex flex-col gap-4 w-full"
        style={{ color: textColor }}
      >
        <div style={{ position: 'sticky', top: stickyTop, zIndex: 2 }}>
          {mediaPanel}
        </div>
        {stepsColumn}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="flex flex-row items-start w-full"
      style={{ gap: railGap, color: textColor }}
    >
      {stepsColumn}
      <div
        style={{
          flex: '1.15 1 0',
          minWidth: 0,
          position: 'sticky',
          top: stickyTop,
          alignSelf: 'flex-start',
        }}
      >
        {mediaPanel}
      </div>
    </div>
  );
}
