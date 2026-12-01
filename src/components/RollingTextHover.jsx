import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function RollingTextHover({
  text = 'Submit',
  color = '#111111',
  fontSize = '16px',
  lineHeight = 1.25,
  fontFamily = 'inherit',
  fontWeight = 500,
  stagger = 28,
  transition = { type: 'spring', duration: 0.4, bounce: 0 },
  reverse = false,
  className = '',
}) {
  const [isHovered, setIsHovered] = useState(false);

  const numFontSize = parseInt(fontSize, 10) || 16;
  const absLineHeight = typeof lineHeight === 'number' ? numFontSize * lineHeight : numFontSize * 1.25;
  const shiftDistance = -absLineHeight;

  const duration = transition.duration ?? 0.4;
  const staggerFactor = stagger / 100;
  const letters = Array.from(text);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`inline-flex items-center justify-center cursor-pointer select-none overflow-hidden ${className}`}
      style={{
        fontFamily,
        fontSize,
        fontWeight,
        color,
        lineHeight,
      }}
    >
      <div
        className="flex overflow-hidden relative"
        style={{
          height: `${absLineHeight}px`,
          textShadow: `0 ${absLineHeight}px 0 ${color}`,
        }}
      >
        {letters.map((char, index) => {
          const rank = reverse ? letters.length - 1 - index : index;
          const delay = letters.length > 0 ? (duration / letters.length) * rank * staggerFactor : 0;

          return (
            <motion.span
              key={index}
              variants={{
                initial: { y: 0 },
                hover: { y: shiftDistance },
              }}
              initial="initial"
              animate={isHovered ? 'hover' : 'initial'}
              transition={{
                ...transition,
                delay,
              }}
              style={{
                display: 'inline-block',
                whiteSpace: 'pre',
                flexShrink: 0,
                willChange: 'transform',
                lineHeight: `${absLineHeight}px`,
              }}
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          );
        })}
      </div>
    </div>
  );
}
