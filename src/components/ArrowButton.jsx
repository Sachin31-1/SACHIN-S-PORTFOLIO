import React, { useState } from 'react';
import { motion } from 'framer-motion';

const spring = { type: 'spring', bounce: 0.15, duration: 0.6 };

export default function ArrowButton({
  children = "Let's talk",
  href = '#contact',
  variant = 'primary',
  className = '',
}) {
  const [hovered, setHovered] = useState(false);

  const isExternal = href.startsWith('http');
  const textColor = variant === 'white' ? 'var(--cream)' : 'var(--ink)';
  const circleColor = variant === 'white' ? 'var(--cream)' : 'var(--ink)';
  const arrowColor = variant === 'white' ? 'var(--cream)' : 'var(--ink)';
  const arrowInvertColor = variant === 'white' ? 'var(--ink)' : 'var(--cream)';
  const borderColor = variant === 'white' ? 'var(--cream)' : 'var(--ink)';

  return (
    <a
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className={`inline-flex items-center gap-2.5 group cursor-pointer no-underline select-none ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="text-preset-body font-medium" style={{ color: textColor }}>
        {children}
      </span>

      <div
        className="relative w-7 h-7 flex items-center justify-center overflow-hidden rounded-lg flex-shrink-0"
        style={{ border: `1px solid ${borderColor}` }}
      >
        {/* Expanding circle background */}
        <motion.div
          className="absolute rounded-full pointer-events-none"
          style={{
            backgroundColor: circleColor,
            bottom: -6,
            left: -6,
          }}
          animate={{
            width: hovered ? 42 : 0,
            height: hovered ? 42 : 0,
          }}
          transition={spring}
        />

        {/* Primary arrow (moves up & right on hover) */}
        <motion.div
          className="absolute flex items-center justify-center pointer-events-none"
          animate={{
            x: hovered ? 20 : 0,
            y: hovered ? -20 : 0,
            opacity: hovered ? 0 : 1,
          }}
          transition={spring}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 transform -rotate-45"
            fill="none"
            stroke={arrowColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </motion.div>

        {/* Inverted arrow (enters from bottom-left) */}
        <motion.div
          className="absolute flex items-center justify-center pointer-events-none"
          initial={{ x: -20, y: 20, opacity: 0 }}
          animate={{
            x: hovered ? 0 : -20,
            y: hovered ? 0 : 20,
            opacity: hovered ? 1 : 0,
          }}
          transition={spring}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 transform -rotate-45"
            fill="none"
            stroke={arrowInvertColor}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </motion.div>
      </div>
    </a>
  );
}
