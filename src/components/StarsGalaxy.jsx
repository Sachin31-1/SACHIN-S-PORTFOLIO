import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * StarsGalaxy
 * Adapted from Framer Stars-Galaxy (Stars-Galaxy-mcPCjY)
 * Renders a full-page interactive starfield canvas that adapts to Dark (Black + Silver)
 * and Light (Silver + Black) themes.
 */
export default function StarsGalaxy({
  stars = 650,
  speed = 1.6,
  spread = 5,
  focal = 2,
  twinkle = 0.35,
  trail = 0.78,
  size = 1.7,
  fadeInRange = 4.5,
  reverseFly = false,
  followCursor = true,
}) {
  const { isDark } = useTheme();
  const canvasRef = useRef(null);
  const mouse = useRef({ x: 0.5, y: 0.5 });
  const starsRef = useRef([]);

  const background = isDark ? '#050507' : '#E4E4E7';
  const starColor = isDark ? '#D4D4D8' : '#18181B';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const DPR = Math.min(2, window.devicePixelRatio || 1);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    const createStar = () => ({
      x: (Math.random() - 0.5) * spread,
      y: (Math.random() - 0.5) * spread,
      z: Math.random(),
      tw: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * DPR;
      canvas.height = h * DPR;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    if (starsRef.current.length !== stars) {
      starsRef.current = Array.from({ length: stars }, createStar);
    }

    const onMouseMove = (e) => {
      mouse.current.x = clamp(e.clientX / Math.max(1, window.innerWidth), 0, 1);
      mouse.current.y = clamp(e.clientY / Math.max(1, window.innerHeight), 0, 1);
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    let raf = 0;
    const animate = () => {
      const w = canvas.width / DPR;
      const h = canvas.height / DPR;

      ctx.globalAlpha = 1;
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);

      if (trail < 1) {
        ctx.globalAlpha = 1 - trail;
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = starColor;

      const cx = followCursor ? mouse.current.x * w : w / 2;
      const cy = followCursor ? mouse.current.y * h : h / 2;

      for (const s of starsRef.current) {
        const depth = s.z * clamp(focal, 0.01, 10) + 0.001;
        const px = cx + (s.x / depth) * w;
        const py = cy + (s.y / depth) * h;

        if (!prefersReduced) {
          s.z += reverseFly
            ? clamp(speed, 0, 10) * 0.002
            : -clamp(speed, 0, 10) * 0.002;
          if (s.z <= 0 || s.z > 1) Object.assign(s, createStar());
          s.tw += clamp(twinkle, 0, 1) * 0.05;
        }

        const alpha = Math.max(0, 1 - s.z / clamp(fadeInRange, 0.1, 10)) * 0.72;
        const radius = Math.max(
          0.15,
          clamp(size, 0.1, 5) * (1 - s.z) * (1 + Math.sin(s.tw) * clamp(twinkle, 0, 1))
        );

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        raf = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [stars, speed, spread, focal, twinkle, trail, size, fadeInRange, reverseFly, followCursor, background, starColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 pointer-events-none"
      style={{ background }}
    />
  );
}
