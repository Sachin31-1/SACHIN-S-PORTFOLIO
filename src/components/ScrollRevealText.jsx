import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

function RevealWord({ word, progress, range }) {
  const color = useTransform(
    progress,
    range,
    ['rgba(66, 32, 19, 0.25)', 'rgb(66, 32, 19)']
  );

  return (
    <motion.span
      style={{ color }}
      className="inline-block transition-colors duration-150"
    >
      {word}
    </motion.span>
  );
}

export default function ScrollRevealText({
  text = '',
  className = '',
  style = {},
}) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 85%', 'end 40%'],
  });

  const words = text.split(' ');

  return (
    <div ref={containerRef} className={className} style={style}>
      <div className="flex flex-wrap gap-x-[0.28em] gap-y-1">
        {words.map((word, i) => {
          const start = i / words.length;
          const end = Math.min(1, (i + 1) / words.length);
          return (
            <RevealWord
              key={i}
              word={word}
              progress={scrollYProgress}
              range={[start, end]}
            />
          );
        })}
      </div>
    </div>
  );
}
