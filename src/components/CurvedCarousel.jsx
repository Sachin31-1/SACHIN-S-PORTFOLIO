import React, { useRef, useState, useEffect, useMemo, useId } from 'react';

const DEFAULTS = {
  curve: 0.45,
  autoplay: true,
  speed: 28,
  direction: 'Left',
  showCaptions: true,
  showNumbers: true,
  cardWidth: 280,
  cardHeight: 360,
  gap: 36,
  radius: 18,
  momentum: 0.92,
  cardFill: '#1E0E07',
  cardBorder: 'rgba(253, 186, 116, 0.16)',
  captionSize: 15,
  captionWeight: 600,
  captionColor: '#FAF0E6',
  numberSize: 12,
  captionPadding: 18,
  captionFade: 0.72,
};

const imageTasks = new Map();
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const modulo = (v, total) => ((v % total) + total) % total;

function sourceOf(value, fallback) {
  const candidate = typeof value === 'string' ? { src: value } : value;
  return candidate?.src && /^(\/|https?:\/\/|data:image\/|blob:)/i.test(candidate.src)
    ? candidate
    : fallback;
}

function preloadImage(src) {
  if (!src) return Promise.resolve(null);
  const cached = imageTasks.get(src);
  if (cached) return cached;
  const pending = new Promise((resolve) => {
    const image = new Image();
    image.decoding = 'async';
    const done = (result) => {
      image.onload = null;
      image.onerror = null;
      resolve(result);
    };
    image.onload = () =>
      done(image.naturalWidth && image.naturalHeight ? image : null);
    image.onerror = () => done(null);
    image.src = src;
  });
  imageTasks.set(src, pending);
  if (imageTasks.size > 64) {
    imageTasks.delete(imageTasks.keys().next().value);
  }
  return pending;
}

function colorIn(host, value) {
  const probe = document.createElement('span');
  probe.style.color = value;
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  host.appendChild(probe);
  const result = getComputedStyle(probe).color;
  probe.remove();
  return result;
}

function outline(ctx, x, w, h, radius) {
  const r = clamp(radius, 0, Math.min(w, h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, 0);
  ctx.lineTo(x + w - r, 0);
  ctx.quadraticCurveTo(x + w, 0, x + w, r);
  ctx.lineTo(x + w, h - r);
  ctx.quadraticCurveTo(x + w, h, x + w - r, h);
  ctx.lineTo(x + r, h);
  ctx.quadraticCurveTo(x, h, x, h - r);
  ctx.lineTo(x, r);
  ctx.quadraticCurveTo(x, 0, x + r, 0);
  ctx.closePath();
}

const srOnly = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
  margin: 0,
};

/**
 * CurvedCarousel
 * Adapted from Framer CurvedCarousel (CurvedCarousel-6Vfn6S)
 * Renders an interactive 3D-projected curved canvas carousel with drag momentum,
 * autoplay, keyboard navigation, and click-to-select support.
 */
export default function CurvedCarousel({
  items = [],
  onSelectSlide,
  onActiveIndexChange,
  controlsRef,
  ...rest
}) {
  const p = { ...DEFAULTS, ...rest };
  const slides = useMemo(() => {
    return items.slice(0, 30).map((slide, i) => ({
      ...slide,
      title: slide?.title ?? `Project ${i + 1}`,
      image: sourceOf(slide?.image, { src: '' }),
    }));
  }, [items]);

  const root = useRef(null);
  const canvas = useRef(null);
  const texture = useRef(null);
  const drawing = useRef(() => {});
  const motionState = useRef({
    offset: 0,
    velocity: 0,
    pointer: -1,
    x: 0,
    startX: 0,
    startY: 0,
    time: 0,
    resume: 0,
    keyboard: false,
    lastActive: -1,
  });

  const [size, setSize] = useState({ width: 1140, height: 460 });
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusVisible, setFocusVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const instructions = useId();

  const scale = Math.min(
    1,
    Math.max(180, size.width * 0.68) / Math.max(1, p.cardWidth),
    Math.max(180, size.height - 80) / Math.max(1, p.cardHeight)
  );
  const w = Math.max(120, p.cardWidth * scale);
  const h = Math.max(150, p.cardHeight * scale);
  const pitch = w + Math.max(12, p.gap * scale);
  const total = Math.max(1, slides.length * pitch);
  const inset = Math.max(0, p.captionPadding);
  const fadeHeight = Math.max(
    96,
    inset + Math.max(p.showCaptions ? p.captionSize : 0, p.showNumbers ? p.numberSize : 0) + 42
  );

  // Precompute column projection geometry
  const projection = useMemo(() => {
    const columns = Math.max(1, Math.ceil(size.width));
    const rows = new Float64Array(columns * 4);
    const half = Math.max(260, size.width / 2);
    const bend = clamp(p.curve, 0, 1.5);
    const perspective = Math.max(900, size.width * 1.15);
    const lift = Math.min(bend * 120, Math.max(0, (size.height - h) / 2 + 12));
    const arc = (x) => x * (1 + bend * 0.2 * Math.pow(x / half, 2));

    for (let column = 0; column < columns; column++) {
      const x = column - size.width / 2;
      const normal = (x + 0.5) / half;
      const projected = perspective / (perspective + bend * 210 * normal * normal);
      const i = column * 4;
      rows[i] = arc(x) + w / 2;
      rows[i + 1] = arc(x + 1) - arc(x);
      rows[i + 2] = size.height / 2 - lift * normal * normal - h * 0.5 * projected;
      rows[i + 3] = h * projected;
    }
    return rows;
  }, [size.width, size.height, w, h, p.curve]);

  const updateActiveSlide = () => {
    if (!slides.length || !onActiveIndexChange) return;
    const centerCol = Math.floor(size.width / 2);
    const colIdx = clamp(centerCol, 0, Math.floor(projection.length / 4) - 1);
    const atlasX = modulo(projection[colIdx * 4] - motionState.current.offset, total);
    const active = Math.floor(atlasX / pitch) % slides.length;
    if (active !== motionState.current.lastActive) {
      motionState.current.lastActive = active;
      onActiveIndexChange(active);
    }
  };

  drawing.current = () => {
    const surface = canvas.current;
    const atlas = texture.current;
    if (!surface || !atlas) return;
    const ctx = surface.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.max(1, Math.round(size.width * dpr));
    const ph = Math.max(1, Math.round(size.height * dpr));
    if (surface.width !== pw) surface.width = pw;
    if (surface.height !== ph) surface.height = ph;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    for (let x = 0, i = 0; i < projection.length; x++, i += 4) {
      const source = modulo(projection[i] - motionState.current.offset, atlas.width);
      const span = projection[i + 1];
      const first = Math.min(span, atlas.width - source);
      const destination = first / span;

      ctx.drawImage(
        atlas.image,
        source * atlas.scale,
        0,
        first * atlas.scale,
        atlas.image.height,
        x,
        projection[i + 2],
        destination + 0.12,
        projection[i + 3]
      );

      if (first < span) {
        ctx.drawImage(
          atlas.image,
          0,
          0,
          (span - first) * atlas.scale,
          atlas.image.height,
          x + destination,
          projection[i + 2],
          1 - destination + 0.12,
          projection[i + 3]
        );
      }
    }
    updateActiveSlide();
  };

  // Expose step navigation to parent buttons
  useEffect(() => {
    if (!controlsRef) return;
    controlsRef.current = {
      prev: () => {
        motionState.current.offset = modulo(motionState.current.offset + pitch, total);
        motionState.current.velocity = 0;
        motionState.current.resume = performance.now() + 2000;
        drawing.current();
      },
      next: () => {
        motionState.current.offset = modulo(motionState.current.offset - pitch, total);
        motionState.current.velocity = 0;
        motionState.current.resume = performance.now() + 2000;
        drawing.current();
      },
      togglePause: () => setPaused((v) => !v),
    };
  }, [controlsRef, pitch, total]);

  // Build offscreen texture atlas
  useEffect(() => {
    const host = root.current;
    if (!host || !slides.length) return;
    let cancelled = false;
    let repaint = 0;

    const atlas = document.createElement('canvas');
    const density = Math.min(2, 8192 / Math.max(1, total), 2048 / Math.max(1, h));
    atlas.width = Math.max(1, Math.round(total * density));
    atlas.height = Math.max(1, Math.round(h * density));
    const ctx = atlas.getContext('2d');
    if (!ctx) return;

    const cardFill = colorIn(host, p.cardFill);
    const ink = colorIn(host, p.captionColor);
    const border = colorIn(host, p.cardBorder);
    const family = getComputedStyle(host).fontFamily;

    const paint = (images) => {
      if (cancelled) return;
      ctx.setTransform(density, 0, 0, density, 0, 0);
      ctx.clearRect(0, 0, total, h);

      slides.forEach((slide, index) => {
        const x = index * pitch;
        ctx.save();
        outline(ctx, x, w, h, p.radius);
        ctx.clip();
        ctx.fillStyle = cardFill;
        ctx.fillRect(x, 0, w, h);

        const image = images[index];
        if (image) {
          const cover = Math.max(w / image.naturalWidth, h / image.naturalHeight);
          const cw = w / cover;
          const ch = h / cover;
          ctx.drawImage(
            image,
            (image.naturalWidth - cw) / 2,
            (image.naturalHeight - ch) / 2,
            cw,
            ch,
            x,
            0,
            w,
            h
          );
        }

        if (p.showCaptions || p.showNumbers) {
          const fade = ctx.createLinearGradient(0, h - fadeHeight, 0, h);
          fade.addColorStop(0, 'rgba(0,0,0,0)');
          fade.addColorStop(1, `rgba(0,0,0,${clamp(p.captionFade, 0, 1)})`);
          ctx.fillStyle = fade;
          ctx.fillRect(x, h - fadeHeight, w, fadeHeight);

          ctx.fillStyle = ink;
          ctx.textBaseline = 'alphabetic';

          if (p.showCaptions) {
            ctx.font = `${p.captionWeight} ${p.captionSize}px ${family}`;
            ctx.textAlign = 'left';
            const allowance =
              w - inset * 2 - (p.showNumbers ? Math.max(25, p.numberSize * 2 + 8) : 0);
            const original = slide.title || 'Project';
            let label = original;
            while (label.length > 1 && ctx.measureText(label).width > allowance) {
              label = label.slice(0, -1);
            }
            if (label !== original) label += '…';
            ctx.fillText(
              label,
              x + inset,
              h - inset - ctx.measureText(label).actualBoundingBoxDescent
            );
          }

          if (p.showNumbers) {
            ctx.font = `500 ${p.numberSize}px ${family}`;
            ctx.textAlign = 'right';
            const number = String(index + 1).padStart(2, '0');
            ctx.fillText(
              number,
              x + w - inset,
              h - inset - ctx.measureText(number).actualBoundingBoxDescent
            );
          }
        }

        ctx.strokeStyle = border;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });

      texture.current = { image: atlas, scale: density, width: total, height: h };
      drawing.current();
      setReady(true);
    };

    const pictures = slides.map((slide) => preloadImage(slide.image.src || ''));
    Promise.all(pictures).then((images) => {
      if (!cancelled) repaint = requestAnimationFrame(() => paint(images));
    });

    return () => {
      cancelled = true;
      if (repaint) cancelAnimationFrame(repaint);
      if (texture.current?.image === atlas) texture.current = null;
    };
  }, [
    slides,
    w,
    h,
    pitch,
    total,
    p.radius,
    p.cardFill,
    p.cardBorder,
    p.captionColor,
    p.captionSize,
    p.captionWeight,
    p.numberSize,
    p.showCaptions,
    p.showNumbers,
    inset,
    p.captionFade,
    fadeHeight,
  ]);

  // Resize, visibility, and reduced-motion observers
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const measure = () => {
      const width = host.clientWidth || 1140;
      const height = host.clientHeight || 460;
      setSize((old) => (old.width === width && old.height === height ? old : { width, height }));
    };
    measure();

    const resize = new ResizeObserver(measure);
    resize.observe(host);

    const intersection = new IntersectionObserver((entries) =>
      setInView(entries[0]?.isIntersecting ?? true)
    );
    intersection.observe(host);

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motionPreference = () => setReduced(media.matches);
    const visibility = () => setPageVisible(!document.hidden);

    motionPreference();
    visibility();
    media.addEventListener('change', motionPreference);
    document.addEventListener('visibilitychange', visibility);

    return () => {
      resize.disconnect();
      intersection.disconnect();
      media.removeEventListener('change', motionPreference);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    drawing.current();
  }, [projection, ready]);

  // Animation loop
  useEffect(() => {
    if (!inView || !pageVisible || !ready) return;
    let frame = 0;
    let last = 0;
    const tick = (now) => {
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 1 / 60;
      last = now;
      const m = motionState.current;

      if (m.pointer < 0) {
        const automatic =
          p.autoplay && !paused && !hovered && !reduced && !m.keyboard && now > m.resume;
        const target = automatic
          ? clamp(p.speed, 0, 300) * (p.direction === 'Left' ? -1 : 1)
          : 0;
        m.velocity = reduced
          ? 0
          : m.velocity +
            (target - m.velocity) * (1 - Math.pow(clamp(p.momentum, 0.7, 0.98), dt * 60));

        if (Math.abs(m.velocity) > 0.01) {
          m.offset = modulo(m.offset + m.velocity * dt, total);
          drawing.current();
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [
    inView,
    pageVisible,
    ready,
    paused,
    hovered,
    reduced,
    p.autoplay,
    p.speed,
    p.direction,
    p.momentum,
    total,
  ]);

  const press = (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    Object.assign(motionState.current, {
      pointer: event.pointerId,
      x: event.clientX,
      startX: event.clientX,
      startY: event.clientY,
      time: performance.now(),
      velocity: 0,
      keyboard: false,
    });
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    setFocusVisible(false);
  };

  const drag = (event) => {
    const m = motionState.current;
    if (m.pointer !== event.pointerId) return;
    const now = performance.now();
    const dx = event.clientX - m.x;
    m.offset = modulo(m.offset + dx, total);
    m.velocity = clamp(
      0.35 * m.velocity + (0.65 * dx) / (Math.max(8, now - m.time) / 1000),
      -2200,
      2200
    );
    m.x = event.clientX;
    m.time = now;
    drawing.current();
  };

  const release = (event) => {
    const m = motionState.current;
    if (m.pointer !== event.pointerId) return;

    const totalMoved = Math.hypot(event.clientX - m.startX, event.clientY - m.startY);
    const wasTap = event.type === 'pointerup' && totalMoved < 8;

    if (event.type !== 'pointerup' || performance.now() - m.time > 100 || reduced) {
      m.velocity = 0;
    }
    m.pointer = -1;
    m.resume = performance.now() + 1400;
    setDragging(false);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (wasTap && onSelectSlide && root.current && slides.length) {
      const rect = root.current.getBoundingClientRect();
      const localX = clamp(Math.round(event.clientX - rect.left), 0, Math.floor(projection.length / 4) - 1);
      const atlasX = modulo(projection[localX * 4] - m.offset, total);
      const clickedIndex = Math.floor(atlasX / pitch) % slides.length;
      onSelectSlide(slides[clickedIndex]);
    }
  };

  const key = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      motionState.current.offset = modulo(
        motionState.current.offset + (event.key === 'ArrowLeft' ? pitch : -pitch),
        total
      );
      motionState.current.velocity = 0;
      motionState.current.resume = performance.now() + 1800;
      drawing.current();
    } else if (event.key === ' ') {
      event.preventDefault();
      setPaused((value) => !value);
    }
  };

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label="Projects Curved Carousel"
      aria-describedby={instructions}
      tabIndex={0}
      onPointerDown={press}
      onPointerMove={drag}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={key}
      onFocus={(event) => {
        const visible = event.currentTarget.matches(':focus-visible');
        motionState.current.keyboard = visible;
        if (visible) motionState.current.velocity = 0;
        setFocusVisible(visible);
      }}
      onBlur={() => {
        motionState.current.keyboard = false;
        setFocusVisible(false);
      }}
      style={{
        width: '100%',
        height: 'clamp(340px, 48vw, 480px)',
        display: 'block',
        position: 'relative',
        boxSizing: 'border-box',
        overflow: 'hidden',
        isolation: 'isolate',
        userSelect: 'none',
        touchAction: 'pan-y',
        cursor: dragging ? 'grabbing' : 'pointer',
        outline: focusVisible ? `2px solid ${p.captionColor}` : 'none',
        outlineOffset: -4,
      }}
    >
      <canvas
        ref={canvas}
        width={1140}
        height={460}
        aria-hidden="true"
        style={{
          display: 'block',
          position: 'relative',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />

      <ul style={srOnly}>
        {slides.map((slide, i) => (
          <li key={i}>
            {slide.title}. {slide.alt || slide.description}
          </li>
        ))}
      </ul>

      <p id={instructions} style={srOnly}>
        Drag left or right to explore projects. Click any project card to open details. Use left and right arrow keys when focused.
      </p>
    </div>
  );
}
