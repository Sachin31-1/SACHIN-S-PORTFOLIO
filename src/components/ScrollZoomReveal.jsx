import React, { useRef, useEffect, useState, startTransition } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const RESPONSIVE = {
  desktop: {
    leftFont: '48px',
    rightFont: '48px',
    textWidth: '280px',
    centerFont: '40px',
    playSize: '54px',
    gap: '24px',
    startWidth: '15vw',
    startHeight: '6vh',
  },
  tablet: {
    leftFont: '34px',
    rightFont: '34px',
    textWidth: '180px',
    centerFont: '32px',
    playSize: '46px',
    gap: '16px',
    startWidth: '18vw',
    startHeight: '6vh',
  },
  mobile: {
    leftFont: '20px',
    rightFont: '20px',
    textWidth: '105px',
    centerFont: '22px',
    playSize: '38px',
    gap: '10px',
    startWidth: '22vw',
    startHeight: '5.5vh',
  },
};

/**
 * ScrollZoomReveal
 * Adapted from Framer scroll-zoom-reveal (scroll-zoom-reveal-9JxzBS)
 * Opening portal that zooms from a pill into the portfolio page without repeating the Hero portrait.
 */
export default function ScrollZoomReveal({
  leftText = 'Portfolio',
  rightText = 'Sachin.',
  buttonText = 'Enter Portfolio',
  buttonLink = '#hero-section',
  animationStiffness = 90,
  animationDamping = 25,
  animationMass = 0.6,
}) {
  const { isDark } = useTheme();
  const ref = useRef(null);
  const [screen, setScreen] = useState('desktop');
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 810) {
        startTransition(() => setScreen('mobile'));
      } else if (window.innerWidth <= 1440) {
        startTransition(() => setScreen('tablet'));
      } else {
        startTransition(() => setScreen('desktop'));
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const mqListener = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', mqListener);

    return () => {
      window.removeEventListener('resize', handleResize);
      mq.removeEventListener('change', mqListener);
    };
  }, []);

  const current = RESPONSIVE[screen];
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });

  const width = useTransform(scrollYProgress, [0, 0.8], [current.startWidth, '100vw']);
  const height = useTransform(scrollYProgress, [0, 0.8], [current.startHeight, '100vh']);
  const rawRadius = useTransform(scrollYProgress, [0, 0.8], [50, 0]);
  const borderRadius = useSpring(rawRadius, {
    stiffness: animationStiffness,
    damping: animationDamping,
    mass: animationMass,
  });

  const centerTextOpacity = useTransform(scrollYProgress, [0.22, 0.5, 0.82, 0.98], [0, 1, 1, 0]);
  const centerTextY = useTransform(scrollYProgress, [0.22, 0.5], [32, 0]);
  const sideTextOpacity = useTransform(scrollYProgress, [0, 0.35], [1, 0]);
  const sectionOpacity = useTransform(scrollYProgress, [0.8, 1], [1, 0]);

  if (reducedMotion) {
    return null;
  }

  return (
    <section
      ref={ref}
      aria-label="Portfolio Introduction"
      style={{ height: '122vh', position: 'relative' }}
      className="w-full bg-transparent"
    >
      <motion.div
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: current.gap,
          padding: '0 20px',
          overflow: 'hidden',
          opacity: sectionOpacity,
        }}
      >
        {/* Left Text */}
        <motion.div
          style={{
            whiteSpace: 'nowrap',
            width: current.textWidth,
            textAlign: 'right',
            fontWeight: 700,
            fontFamily: "'Archivo', 'Inter', sans-serif",
            color: 'var(--ink)',
            fontSize: current.leftFont,
            opacity: sideTextOpacity,
            letterSpacing: '-0.02em',
          }}
        >
          {leftText}
        </motion.div>

        {/* Expanding Zoom Portal into Page */}
        <motion.div
          style={{
            width,
            height,
            borderRadius,
            overflow: 'hidden',
            position: 'relative',
            flexShrink: 0,
            background: isDark
              ? 'radial-gradient(circle at 50% 45%, rgba(220,38,38,0.14) 0%, rgba(15,15,18,0.92) 65%)'
              : 'radial-gradient(circle at 50% 45%, rgba(185,28,28,0.12) 0%, rgba(24,24,27,0.94) 65%)',
            border: isDark
              ? '1px solid rgba(244, 244, 245, 0.2)'
              : '1px solid rgba(9, 9, 11, 0.25)',
            boxShadow: '0 25px 70px rgba(0, 0, 0, 0.35)',
          }}
        >
          {/* Subtle architectural silver-crimson grid inside portal */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'radial-gradient(rgba(228,228,231,0.12) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
              opacity: 0.45,
              pointerEvents: 'none',
            }}
          />

          <motion.a
            href={buttonLink}
            aria-label={buttonText}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              translateX: '-50%',
              translateY: '-50%',
              opacity: centerTextOpacity,
              y: centerTextY,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '14px',
              fontFamily: "'Archivo', 'Inter', sans-serif",
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#F4F4F5',
              textAlign: 'center',
              textDecoration: 'none',
              whiteSpace: 'nowrap',
              fontSize: current.centerFont,
              cursor: 'pointer',
              zIndex: 10,
            }}
          >
            <span>{buttonText}</span>
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#DC2626',
                color: '#FFFFFF',
                width: current.playSize,
                height: current.playSize,
                borderRadius: '50%',
                flexShrink: 0,
                boxShadow: '0 0 24px rgba(220, 38, 38, 0.45)',
              }}
            >
              <svg
                width={screen === 'mobile' ? 16 : 22}
                height={screen === 'mobile' ? 16 : 22}
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M12 5V19M12 19L5 12M12 19L19 12"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </motion.a>
        </motion.div>

        {/* Right Text */}
        <motion.div
          style={{
            whiteSpace: 'nowrap',
            width: current.textWidth,
            textAlign: 'left',
            fontWeight: 700,
            fontFamily: "'Archivo', 'Inter', sans-serif",
            color: 'var(--ink)',
            fontSize: current.rightFont,
            opacity: sideTextOpacity,
            letterSpacing: '-0.02em',
          }}
        >
          {rightText}
        </motion.div>
      </motion.div>
    </section>
  );
}
