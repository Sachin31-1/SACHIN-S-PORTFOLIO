import React, { useState } from 'react';
import { motion } from 'framer-motion';

const spring = { type: 'spring', bounce: 0.15, duration: 0.5 };

export default function SocialButton({
  href = '#',
  icon,
  label = '',
  className = '',
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`relative w-10 h-10 flex items-center justify-center overflow-hidden rounded-lg cursor-pointer bg-white/10 hover:bg-white/20 transition-colors ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Primary icon (slides up-left) */}
      <motion.div
        className="absolute flex items-center justify-center text-current pointer-events-none"
        animate={{
          x: hovered ? -24 : 0,
          y: hovered ? -24 : 0,
          opacity: hovered ? 0 : 1,
        }}
        transition={spring}
      >
        {icon}
      </motion.div>

      {/* Secondary icon (enters from bottom-right) */}
      <motion.div
        className="absolute flex items-center justify-center text-current pointer-events-none"
        initial={{ x: 24, y: 24, opacity: 0 }}
        animate={{
          x: hovered ? 0 : 24,
          y: hovered ? 0 : 24,
          opacity: hovered ? 1 : 0,
        }}
        transition={spring}
      >
        {icon}
      </motion.div>
    </a>
  );
}
