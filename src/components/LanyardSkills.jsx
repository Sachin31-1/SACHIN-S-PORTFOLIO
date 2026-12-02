import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const GRAVITY = 2400;
const SWING_DAMP = 2.6;
const HINGE_K = 110;
const HINGE_DAMP = 11;
const STRETCH_K = 280;
const STRETCH_DAMP = 20;
const FLIP_K = 170;
const FLIP_DAMP = 2 * Math.sqrt(FLIP_K) * 0.78;
const DROP_K = 120;
const DROP_DAMP = 2 * Math.sqrt(DROP_K) * 0.65;
const MAX_ANGLE = 0.42;
const RAIL_Y = 18;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seeded(seed) {
  let a = seed || 1;
  return () => {
    a = (a + 1831565813) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Barcode({ seed, className }) {
  const r = seeded(seed);
  const bars = [];
  let x = 0;
  while (x < 96) {
    const w = 0.8 + Math.floor(r() * 3) * 0.9;
    if (r() > 0.3) bars.push([x, w]);
    x += w + 0.9 + r() * 1.2;
  }
  return (
    <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" className={className}>
      {bars.map(([bx, w], i) => (
        <rect key={i} x={bx} y={0} width={w} height={20} fill="currentColor" />
      ))}
    </svg>
  );
}

function DotCode({ seed, className }) {
  const r = seeded(seed);
  const n = 13;
  const cells = [];
  const finder = (x, y) =>
    (x < 4 && y < 4) || (x > n - 5 && y < 4) || (x < 4 && y > n - 5);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue;
      if (r() > 0.52) {
        cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={0.86} height={0.86} rx={0.2} />);
      }
    }
  }
  const Finder = ({ x, y }) => (
    <g>
      <rect x={x} y={y} width={3.6} height={3.6} rx={0.8} fill="none" stroke="currentColor" strokeWidth={0.7} />
      <rect x={x + 1.1} y={y + 1.1} width={1.4} height={1.4} rx={0.3} />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${n} ${n}`} aria-hidden="true" className={className} fill="currentColor">
      {cells}
      <Finder x={0} y={0} />
      <Finder x={n - 3.6} y={0} />
      <Finder x={0} y={n - 3.6} />
    </svg>
  );
}

function FlipIcon({ className }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.9L13.5 5.6" />
      <path d="M13.5 2.5v3.1h-3.1" />
      <path d="M13.5 8a5.5 5.5 0 0 1-9.4 3.9L2.5 10.4" />
      <path d="M2.5 13.5v-3.1h3.1" />
    </svg>
  );
}

const emptySim = () => ({
  th: [],
  om: [],
  acc: [],
  ph: [],
  pv: [],
  s: [],
  sv: [],
  f: [],
  fv: [],
  ft: [],
  dy: [],
  dv: [],
  delay: [],
  drag: -1,
  t0: 0,
  raf: 0,
  last: 0,
  visible: false,
  entered: false,
});

/**
 * LanyardSkills
 * Adapted from Framer Lanyard-Team (Lanyard-Team-CL7yJH)
 * Interactive physics-based hanging skill badges with 3D flip ("About Skill"),
 * horizontal overflow scroll, Left/Right arrow buttons, and keypad/keyboard arrow scrolling.
 */
export default function LanyardSkills({ skills = [] }) {
  const { isDark } = useTheme();
  const count = skills.length;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const stageRef = useRef(null);
  const colEls = useRef([]);
  const groupEls = useRef([]);
  const strapEls = useRef([]);
  const cardEls = useRef([]);
  const innerEls = useRef([]);
  const sheenEls = useRef([]);
  const sim = useRef(emptySim());
  const pointer = useRef({
    id: -1,
    index: -1,
    x: 0,
    y: 0,
    grab: 1,
    moved: false,
    lastT: 0,
  });

  const [layout, setLayout] = useState({ colW: 256, cardW: 216, scroll: true, ready: false });
  const [flipped, setFlipped] = useState(() => skills.map(() => false));
  const [reduced, setReduced] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const cardH = Math.round(layout.cardW * 1.46);
  const strapW = clamp(Math.round(layout.cardW * 0.08), 12, 16);

  const lengths = useMemo(
    () =>
      skills.map((sk, i) => {
        const h = hashString((sk.title || '') + i);
        return Math.round(layout.cardW * (0.36 + (h % 4) * 0.08));
      }),
    [skills, layout.cardW]
  );

  const maxLen = lengths.length ? Math.max(...lengths) : 0;
  const stageH = RAIL_Y + maxLen + cardH + 44;

  const live = useRef({ lengths, cardH, reduced, breeze: true, count });
  live.current = { lengths, cardH, reduced, breeze: true, count };

  useEffect(() => {
    setFlipped((f) => skills.map((_, i) => f[i] ?? false));
  }, [skills]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const updateScrollButtons = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = (width) => {
      const minCol = 256;
      const scroll = count * minCol > width;
      const colW = scroll ? minCol : width / Math.max(1, count);
      const cardW = Math.round(clamp(colW * 0.85, 192, 236));
      setLayout((p) =>
        p.ready && Math.abs(p.colW - colW) < 0.5 && p.cardW === cardW && p.scroll === scroll
          ? p
          : { colW, cardW, scroll, ready: true }
      );
      requestAnimationFrame(updateScrollButtons);
    };
    measure(el.clientWidth);
    const ro = new ResizeObserver((e) => e[0] && measure(e[0].contentRect.width));
    ro.observe(el);
    el.addEventListener('scroll', updateScrollButtons, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener('scroll', updateScrollButtons);
    };
  }, [count, updateScrollButtons]);

  const paint = useCallback((i) => {
    const S = sim.current;
    const L = live.current.lengths[i] ?? 0;
    const g = groupEls.current[i];
    const st = strapEls.current[i];
    const c = cardEls.current[i];
    const inner = innerEls.current[i];
    const sheen = sheenEls.current[i];
    const th = S.th[i] ?? 0;
    const ph = S.ph[i] ?? 0;
    const s = S.s[i] ?? 1;
    const f = S.f[i] ?? 0;
    const dy = S.dy[i] ?? 0;
    const om = S.om[i] ?? 0;

    if (g) g.style.transform = `translate3d(0,${dy.toFixed(2)}px,0) rotate(${(-th).toFixed(4)}rad)`;
    if (st) st.style.transform = `scaleY(${s.toFixed(4)})`;
    if (c) c.style.transform = `translate3d(-50%,${((s - 1) * L).toFixed(2)}px,0) rotate(${(-ph).toFixed(4)}rad)`;
    if (inner)
      inner.style.transform = `perspective(900px) rotateY(${(f * 180 + clamp(-om * 7, -22, 22)).toFixed(2)}deg)`;
    if (sheen) sheen.style.transform = `translate3d(${(-(th + ph) * 140).toFixed(1)}%,0,0)`;
  }, []);

  const step = useCallback(
    (now) => {
      const S = sim.current;
      const { lengths: Ls, reduced: red, breeze: br, count: n } = live.current;
      const dt = S.last ? Math.min(1 / 30, (now - S.last) / 1000) : 1 / 60;
      S.last = now;
      const sub = 2;
      const h = dt / sub;
      const t = now / 1000;
      let busy = false;

      for (let k = 0; k < sub; k++) {
        for (let i = 0; i < n; i++) {
          const L = Math.max(40, Ls[i] ?? 120);
          if (i !== S.drag) {
            const wind = br ? 0.1 * Math.sin(t * 0.75 + i * 1.31) + 0.06 * Math.sin(t * 0.35 + i * 2.07) : 0;
            const a = -(GRAVITY / L) * Math.sin(S.th[i]) - SWING_DAMP * S.om[i] + wind;
            S.acc[i] = a;
            S.om[i] += a * h;
            S.th[i] = clamp(S.th[i] + S.om[i] * h, -MAX_ANGLE, MAX_ANGLE);
          }

          const pa = -HINGE_K * S.ph[i] - HINGE_DAMP * S.pv[i] - S.acc[i] * 0.5;
          S.pv[i] += pa * h;
          S.ph[i] = clamp(S.ph[i] + S.pv[i] * h, -0.7, 0.7);

          if (i !== S.drag) {
            const sa = -STRETCH_K * (S.s[i] - 1) - STRETCH_DAMP * S.sv[i];
            S.sv[i] += sa * h;
            S.s[i] += S.sv[i] * h;
          }

          const fa = -FLIP_K * (S.f[i] - S.ft[i]) - FLIP_DAMP * S.fv[i];
          S.fv[i] += fa * h;
          S.f[i] += S.fv[i] * h;

          if (now - S.t0 > S.delay[i]) {
            const da = -DROP_K * S.dy[i] - DROP_DAMP * S.dv[i];
            S.dv[i] += da * h;
            S.dy[i] += S.dv[i] * h;
          }
        }
      }

      for (let i = 0; i < n; i++) {
        paint(i);
        if (
          Math.abs(S.om[i]) > 0.01 ||
          Math.abs(S.th[i]) > 0.002 ||
          Math.abs(S.pv[i]) > 0.01 ||
          Math.abs(S.s[i] - 1) > 0.001 ||
          Math.abs(S.f[i] - S.ft[i]) > 0.002 ||
          Math.abs(S.fv[i]) > 0.01 ||
          Math.abs(S.dy[i]) > 0.3 ||
          Math.abs(S.dv[i]) > 0.3
        ) {
          busy = true;
        }
      }

      if (S.drag >= 0 || (br && S.visible)) busy = true;
      if (busy && !red && S.visible) {
        S.raf = requestAnimationFrame(step);
      } else {
        S.raf = 0;
      }
    },
    [paint]
  );

  const kick = useCallback(() => {
    const S = sim.current;
    if (live.current.reduced || S.raf || !S.visible) return;
    S.last = 0;
    S.raf = requestAnimationFrame(step);
  }, [step]);

  useEffect(() => {
    const S = sim.current;
    for (let i = 0; i < count; i++) {
      S.th[i] ??= 0;
      S.om[i] ??= 0;
      S.acc[i] ??= 0;
      S.ph[i] ??= 0;
      S.pv[i] ??= 0;
      S.s[i] ??= 1;
      S.sv[i] ??= 0;
      S.f[i] ??= 0;
      S.fv[i] ??= 0;
      S.ft[i] ??= 0;
      S.dy[i] ??= 0;
      S.dv[i] ??= 0;
      S.delay[i] ??= 0;
    }
    for (const k of ['th', 'om', 'acc', 'ph', 'pv', 's', 'sv', 'f', 'fv', 'ft', 'dy', 'dv', 'delay']) {
      S[k].length = count;
    }
    for (let i = 0; i < count; i++) paint(i);
  }, [count, paint]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !layout.ready) return;
    const S = sim.current;
    const io = new IntersectionObserver(
      ([e]) => {
        S.visible = !!e?.isIntersecting;
        if (!S.visible) return;
        if (!S.entered) {
          S.entered = true;
          const showAll = () => groupEls.current.forEach((g) => g && (g.style.opacity = '1'));
          if (!live.current.reduced) {
            S.t0 = performance.now();
            for (let i = 0; i < count; i++) {
              S.dy[i] = -(RAIL_Y + (live.current.lengths[i] ?? 0) + live.current.cardH + 60);
              S.dv[i] = 0;
              S.delay[i] = 85 * i + (hashString(String(i)) % 50);
              S.om[i] = (i % 2 ? 1 : -1) * (0.16 + (i % 3) * 0.08);
              paint(i);
            }
          }
          showAll();
        }
        kick();
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(S.raf);
      S.raf = 0;
    };
  }, [layout.ready, count, kick, paint]);

  const toggleFlip = useCallback(
    (i) => {
      setFlipped((prev) => {
        const next = [...prev];
        next[i] = !prev[i];
        const S = sim.current;
        S.ft[i] = next[i] ? 1 : 0;
        if (live.current.reduced) {
          S.f[i] = S.ft[i];
          paint(i);
        } else {
          S.om[i] += (i % 2 ? -1 : 1) * 1.4;
          kick();
        }
        return next;
      });
    },
    [kick, paint]
  );

  const anchorOf = (i) => {
    const col = colEls.current[i];
    if (!col) return null;
    const r = col.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + RAIL_Y };
  };

  const onCardPointerDown = (i) => (e) => {
    if (e.button !== 0 || e.target.closest('a,button')) return;
    const a = anchorOf(i);
    if (!a) return;
    const p = pointer.current;
    p.id = e.pointerId;
    p.index = i;
    p.x = e.clientX;
    p.y = e.clientY;
    p.lastT = performance.now();
    p.moved = false;
    p.grab = Math.max(40, Math.hypot(e.clientX - a.x, e.clientY - a.y));
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const onCardPointerMove = (i) => (e) => {
    const p = pointer.current;
    if (p.id !== e.pointerId || p.index !== i || live.current.reduced) return;
    const S = sim.current;
    if (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 5) {
      p.moved = true;
      S.drag = i;
    }
    if (!p.moved) return;
    const a = anchorOf(i);
    if (!a) return;
    const now = performance.now();
    const dt = Math.max(8, now - p.lastT) / 1000;
    const dx = e.clientX - a.x;
    const dy = Math.max(8, e.clientY - a.y);
    const th = clamp(Math.atan2(dx, dy), -MAX_ANGLE, MAX_ANGLE);
    const prev = S.th[i];
    S.th[i] = th;
    S.om[i] = S.om[i] * 0.4 + ((th - prev) / dt) * 0.6;
    S.s[i] = clamp(Math.hypot(dx, dy) / p.grab, 0.9, 1.2);
    S.sv[i] = 0;
    p.lastT = now;
    kick();
  };

  const onCardPointerUp = (i) => (e) => {
    const p = pointer.current;
    if (p.id !== e.pointerId) return;
    const S = sim.current;
    p.id = -1;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    if (S.drag === i) {
      S.drag = -1;
      S.om[i] = clamp(S.om[i], -9, 9);
      kick();
    } else if (!p.moved && e.type === 'pointerup') {
      toggleFlip(i);
    }
  };

  const brush = useRef({ x: 0, t: 0 });
  const onStagePointerMove = (e) => {
    if (e.pointerType !== 'mouse' || pointer.current.id >= 0 || live.current.reduced) return;
    const now = performance.now();
    const b = brush.current;
    const vx = b.t ? (e.clientX - b.x) / Math.max(8, now - b.t) : 0;
    b.x = e.clientX;
    b.t = now;
    if (Math.abs(vx) < 0.05) return;
    for (let i = 0; i < count; i++) {
      const c = cardEls.current[i];
      if (!c) continue;
      const r = c.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        const L = live.current.lengths[i] ?? 120;
        sim.current.om[i] = clamp(sim.current.om[i] + vx * 0.22 * (150 / L), -2.2, 2.2);
        kick();
      }
    }
  };

  const scrollTrack = (dir) => {
    const el = stageRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * layout.colW * 1.5,
      behavior: 'smooth',
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollTrack(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollTrack(1);
    }
  };

  const crimson = isDark ? '#EF4444' : '#B91C1C';
  const cardBg = isDark ? '#111114' : '#FAFAFB';
  const cardText = isDark ? '#F4F4F5' : '#09090B';
  const cardMuted = isDark ? '#D4D4D8' : '#27272A';
  const cardBorder = isDark ? 'rgba(244,244,245,0.14)' : 'rgba(9,9,11,0.14)';

  return (
    <div
      className="relative w-full focus:outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Interactive Skills Lanyard Gallery. Use Left and Right arrow keys or buttons to scroll."
    >
      {/* Top Controls Row: Scroll hint + Left/Right Arrow Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <p className="text-xs font-mono uppercase tracking-wider leading-relaxed" style={{ color: 'var(--muted)' }}>
          Click any badge to flip · Drag to swing · Arrows or keypad to scroll
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label="Scroll skills left"
            onClick={() => scrollTrack(-1)}
            disabled={!canScrollLeft && layout.scroll}
            className="w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              borderColor: 'var(--card-border)',
              backgroundColor: 'var(--surface-pill)',
              color: 'var(--ink)',
            }}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Scroll skills right"
            onClick={() => scrollTrack(1)}
            disabled={!canScrollRight && layout.scroll}
            className="w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              borderColor: 'var(--card-border)',
              backgroundColor: 'var(--surface-pill)',
              color: 'var(--ink)',
            }}
          >
            →
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Lanyard Rail Stage */}
      <div
        ref={stageRef}
        role="list"
        onPointerMove={onStagePointerMove}
        className="relative w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ height: stageH }}
      >
        <div
          className="relative flex h-full"
          style={{ width: layout.scroll ? count * layout.colW : '100%' }}
        >
          {/* Horizontal Metal Rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0"
            style={{ top: RAIL_Y - 4 }}
          >
            <div
              className="h-[5px] w-full rounded-full"
              style={{
                background: isDark
                  ? 'linear-gradient(180deg, rgba(244,244,245,0.28), rgba(244,244,245,0.08), rgba(244,244,245,0.22))'
                  : 'linear-gradient(180deg, rgba(9,9,11,0.28), rgba(9,9,11,0.08), rgba(9,9,11,0.22))',
              }}
            />
          </div>

          {skills.map((sk, i) => {
            const accent = sk.accent || (i % 2 === 0 ? crimson : isDark ? '#52525B' : '#27272A');
            const seed = hashString((sk.title || '') + i);
            const number = String(i + 1).padStart(2, '0');
            const L = lengths[i] ?? 90;
            const isFlipped = !!flipped[i];
            const strapText = `${sk.shortTag || 'SKILL'} · CORE · `;

            return (
              <div
                key={sk.title}
                role="listitem"
                ref={(el) => {
                  colEls.current[i] = el;
                }}
                className="relative h-full shrink-0 snap-center"
                style={{ width: layout.colW }}
              >
                {/* Rail Eyelet */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 w-[11px] h-[11px] -translate-x-1/2 rounded-full border-2"
                  style={{
                    top: RAIL_Y - 7,
                    borderColor: isDark ? 'rgba(244,244,245,0.4)' : 'rgba(9,9,11,0.4)',
                    backgroundColor: 'var(--cream)',
                  }}
                />

                {/* Swinging Group */}
                <div
                  ref={(el) => {
                    groupEls.current[i] = el;
                  }}
                  className="absolute left-1/2 top-0 will-change-transform"
                  style={{ top: RAIL_Y, width: 0, height: L, transformOrigin: '0 0' }}
                >
                  {/* Lanyard Strap */}
                  <div
                    ref={(el) => {
                      strapEls.current[i] = el;
                    }}
                    aria-hidden="true"
                    className="absolute top-0 overflow-hidden rounded-b-[3px]"
                    style={{
                      left: -strapW / 2,
                      width: strapW,
                      height: L,
                      background: accent,
                      transformOrigin: '50% 0',
                      boxShadow: 'inset 1px 0 0 rgba(255,255,255,0.2), inset -1px 0 0 rgba(0,0,0,0.2)',
                    }}
                  >
                    <span
                      className="absolute left-1/2 top-1 -translate-x-1/2 whitespace-nowrap font-mono font-semibold uppercase text-white/80 [writing-mode:vertical-rl]"
                      style={{ fontSize: Math.max(7, strapW * 0.58), letterSpacing: '0.16em' }}
                    >
                      {strapText}
                    </span>
                  </div>

                  {/* Badge Card */}
                  <div
                    ref={(el) => {
                      cardEls.current[i] = el;
                    }}
                    onPointerDown={onCardPointerDown(i)}
                    onPointerMove={onCardPointerMove(i)}
                    onPointerUp={onCardPointerUp(i)}
                    onPointerCancel={onCardPointerUp(i)}
                    className="absolute left-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
                    style={{
                      top: L,
                      width: layout.cardW,
                      height: cardH,
                      transformOrigin: '50% 0',
                      transform: 'translate3d(-50%,0,0)',
                      fontSize: layout.cardW / 10.8,
                    }}
                  >
                    {/* Metal Clasp */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 40 34"
                      className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2"
                      style={{
                        top: -layout.cardW * 0.1,
                        width: layout.cardW * 0.2,
                        color: isDark ? '#A1A1AA' : '#52525B',
                      }}
                    >
                      <rect x="11" y="0" width="18" height="12" rx="3" fill="currentColor" />
                      <rect x="14" y="2.5" width="12" height="2" rx="1" fill="white" fillOpacity="0.35" />
                      <path d="M15 11 L15 22 a5 5 0 0 0 10 0 L25 11" fill="none" stroke="currentColor" strokeWidth="2.6" />
                    </svg>

                    {/* Soft Floor Shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-[8%] -bottom-3 h-6 rounded-[50%] bg-black/30 blur-md"
                    />

                    {/* 3D Flip Container */}
                    <div
                      ref={(el) => {
                        innerEls.current[i] = el;
                      }}
                      className="relative w-full h-full [transform-style:preserve-3d]"
                    >
                      {/* FRONT FACE: Skill Card */}
                      <div
                        className="absolute inset-0 flex flex-col overflow-hidden rounded-[1.1em] [backface-visibility:hidden]"
                        style={{
                          backgroundColor: cardBg,
                          color: cardText,
                          border: `1px solid ${cardBorder}`,
                          boxShadow: '0 18px 40px -18px rgba(0,0,0,0.45)',
                        }}
                      >
                        {/* Top Accent Header */}
                        <div
                          className="relative h-[27%] shrink-0 px-[0.9em] pt-[1.45em] text-white"
                          style={{
                            background: `linear-gradient(135deg, ${accent}, #09090B)`,
                          }}
                        >
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 opacity-20"
                            style={{
                              backgroundImage:
                                'repeating-linear-gradient(-45deg, rgba(255,255,255,0.35) 0 1px, transparent 1px 7px)',
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="absolute left-1/2 top-[0.55em] h-[0.42em] w-[26%] -translate-x-1/2 rounded-full"
                            style={{ backgroundColor: 'var(--cream)' }}
                          />
                          <div className="relative flex items-center justify-between gap-2 font-mono text-[0.55em] font-semibold uppercase tracking-[0.14em]">
                            <span className="truncate">{sk.shortTag || 'SKILL'}</span>
                            <span className="opacity-85">No. {number}</span>
                          </div>
                        </div>

                        {/* Center Skill Info */}
                        <div className="relative -mt-[2.1em] flex flex-1 flex-col items-center px-[0.9em] text-center">
                          <div
                            className="grid w-[4.1em] h-[4.1em] place-items-center rounded-[1em] text-[1em] font-bold text-white"
                            style={{
                              background: `linear-gradient(160deg, ${accent}, #18181B)`,
                              boxShadow: `0 0 0 0.2em ${cardBg}`,
                            }}
                          >
                            <span>{sk.badge || sk.title.slice(0, 2).toUpperCase()}</span>
                          </div>

                          <p className="mt-[0.65em] line-clamp-2 text-[1.05em] font-bold leading-tight tracking-tight">
                            {sk.title}
                          </p>
                          <p
                            className="mt-[0.28em] line-clamp-1 text-[0.72em] font-medium"
                            style={{ color: cardMuted }}
                          >
                            {sk.domain}
                          </p>

                          <span
                            className="mt-[0.55em] rounded-full border px-[0.65em] py-[0.18em] text-[0.58em] font-mono uppercase tracking-wider"
                            style={{ borderColor: cardBorder, color: crimson }}
                          >
                            {sk.level || 'Core'}
                          </span>

                          {/* Bottom Barcode + Flip Button */}
                          <div className="mt-auto flex w-full items-end justify-between gap-[0.5em] pb-[0.8em]">
                            <div className="flex min-w-0 flex-col items-start gap-[0.2em]">
                              <span
                                className="font-mono text-[0.48em] uppercase tracking-[0.16em]"
                                style={{ color: cardMuted }}
                              >
                                Flip for about
                              </span>
                              <Barcode seed={seed} className="h-[1.35em] w-[6.2em] opacity-80" />
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleFlip(i)}
                              aria-label={`Flip badge: ${sk.title}`}
                              aria-pressed={isFlipped}
                              className="grid w-[1.9em] h-[1.9em] shrink-0 place-items-center rounded-full border transition-colors cursor-pointer"
                              style={{ borderColor: cardBorder, color: cardText }}
                            >
                              <FlipIcon className="w-[0.95em] h-[0.95em]" />
                            </button>
                          </div>
                        </div>

                        {/* Gloss Sheen */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
                        >
                          <div
                            ref={(el) => {
                              sheenEls.current[i] = el;
                            }}
                            className="absolute inset-y-0 -left-1/2 w-[200%] mix-blend-soft-light"
                            style={{
                              background:
                                'linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.45) 48%, rgba(255,255,255,0.08) 53%, transparent 62%)',
                            }}
                          />
                        </div>
                      </div>

                      {/* BACK FACE: About Skill */}
                      <div
                        className="absolute inset-0 flex flex-col overflow-hidden rounded-[1.1em] px-[0.9em] pb-[0.8em] pt-[1.45em] text-left [backface-visibility:hidden] [transform:rotateY(180deg)]"
                        style={{
                          backgroundColor: cardBg,
                          color: cardText,
                          border: `1px solid ${cardBorder}`,
                          boxShadow: '0 18px 40px -18px rgba(0,0,0,0.45)',
                        }}
                      >
                        <div
                          aria-hidden="true"
                          className="absolute left-1/2 top-[0.55em] h-[0.42em] w-[26%] -translate-x-1/2 rounded-full"
                          style={{ backgroundColor: 'var(--cream)' }}
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono text-[0.55em] font-semibold uppercase tracking-[0.16em]"
                            style={{ color: crimson }}
                          >
                            ABOUT SKILL
                          </span>
                          <span className="font-mono text-[0.5em]" style={{ color: cardMuted }}>
                            No. {number}
                          </span>
                        </div>

                        <p className="mt-[0.55em] text-[0.95em] font-bold leading-tight">
                          {sk.title}
                        </p>

                        <p
                          className="mt-[0.45em] line-clamp-5 text-[0.65em] leading-relaxed"
                          style={{ color: cardMuted }}
                        >
                          {sk.about}
                        </p>

                        <ul className="mt-[0.65em] flex flex-wrap gap-[0.3em]">
                          {sk.categories.slice(0, 3).map((cat) => (
                            <li
                              key={cat}
                              className="rounded-full px-[0.55em] py-[0.15em] text-[0.52em] font-medium border"
                              style={{
                                borderColor: cardBorder,
                                backgroundColor: 'var(--surface-pill)',
                                color: cardText,
                              }}
                            >
                              {cat}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-auto flex items-end justify-between gap-[0.5em]">
                          <span className="font-mono text-[0.52em] uppercase tracking-wider" style={{ color: cardMuted }}>
                            {sk.domain}
                          </span>
                          <div className="flex flex-col items-end gap-[0.35em]">
                            <DotCode seed={seed} className="w-[2.4em] h-[2.4em] opacity-75" />
                            <button
                              type="button"
                              onClick={() => toggleFlip(i)}
                              aria-label={`Show front: ${sk.title}`}
                              className="grid w-[1.9em] h-[1.9em] place-items-center rounded-full border cursor-pointer"
                              style={{ borderColor: cardBorder, color: cardText }}
                            >
                              <FlipIcon className="w-[0.95em] h-[0.95em]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <span id={`${uid}-hint`} className="sr-only">
        Use Left and Right arrow keys or buttons to scroll through skill badges. Click a badge to flip and read about the skill.
      </span>
    </div>
  );
}
