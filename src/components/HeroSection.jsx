import React, { useState } from 'react';
import { motion } from 'framer-motion';
import HeroOrbitCanvas from './3d/HeroOrbitCanvas';
import CursorMaskReveal from './CursorMaskReveal';
import MagneticButton from './MagneticButton';
import { useTheme } from '../context/ThemeContext';

const socialLinks = [
  {
    label: 'GitHub',
    href: 'https://github.com/Sachin31-1',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/sachin-v-s-b6a967384?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.69 1.69 0 0 0 1.7-1.68c0-.93-.76-1.69-1.7-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.74v-8.37H5.07v8.37h2.78z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/_.sachin._.31/',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    label: 'Email',
    href: 'mailto:sachinvs102007@gmail.com',
    icon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
  },
];

export default function HeroSection() {
  const { isDark } = useTheme();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const { clientX, clientY, currentTarget } = e;
    const { width, height, left, top } = currentTarget.getBoundingClientRect();
    const x = (clientX - left) / width - 0.5;
    const y = (clientY - top) / height - 0.5;
    setMousePos({ x, y });
  };

  return (
    <section
      id="hero-section"
      onMouseMove={handleMouseMove}
      className="relative w-full min-h-[92vh] md:min-h-screen flex flex-col justify-between pt-20 sm:pt-24 md:pt-28 pb-8 sm:pb-12 px-5 sm:px-6 md:px-10 lg:px-16 overflow-x-clip bg-transparent select-none"
    >
      {/* 1. Large Bold Typography: "SACHIN" in the background */}
      <div
        className="absolute top-[8%] sm:top-[10%] md:top-[14%] left-0 w-full flex justify-center items-center pointer-events-none select-none z-0"
        style={{
          transform: `translate3d(${mousePos.x * 16}px, ${mousePos.y * 10}px, 0)`,
          transition: 'transform 0.15s ease-out',
        }}
      >
        <div
          className="font-black tracking-tight uppercase leading-none text-[22vw] sm:text-[20vw] md:text-[18vw] lg:text-[17.5vw] flex items-center justify-center w-full"
          style={{ fontFamily: "'Archivo', 'Inter', sans-serif" }}
        >
          {/* Two-tone split matching Black & Silver palette */}
          <span className={`select-none transition-colors duration-500 ${isDark ? 'text-[#1F1F24]' : 'text-[#D4D4D8]'}`}>SAC</span>
          <span className={`select-none transition-colors duration-500 ${isDark ? 'text-[#52525B]' : 'text-[#A1A1AA]'}`}>HIN</span>
        </div>
      </div>

      {/* 2. Main Content Grid: Left Info | Center Portrait | Right Socials */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 items-end my-auto pt-4 md:pt-10">
        
        {/* Left Column: Headline, Bio & CTA Button */}
        <motion.div
          className="md:col-span-4 lg:col-span-4 flex flex-col items-start justify-center text-left order-2 md:order-1 pb-4 md:pb-12"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          {/* Subtitle tag */}
          <div className="flex items-center gap-2 mb-3">
            <span className="font-semibold text-xs tracking-wider uppercase" style={{ color: 'var(--accent-crimson)' }}>—</span>
            <p
              className="font-bold tracking-wider text-[11px] sm:text-[13px] uppercase"
              style={{ fontFamily: "'Archivo', sans-serif", color: 'var(--accent-crimson)' }}
            >
              INTEGRATED M.SC. AI & ML STUDENT (CIT)
            </p>
          </div>

          {/* Headline: Aspiring ML Engineer (upright, bold, crisp) */}
          <h1
            className="font-bold text-4xl sm:text-5xl md:text-[52px] lg:text-[60px] xl:text-[66px] leading-[0.98] tracking-tight transition-colors duration-500"
            style={{ fontFamily: "'Archivo', 'Inter', sans-serif", color: 'var(--ink)' }}
          >
            Aspiring
            <br />
            ML Engineer
          </h1>

          {/* Bio text */}
          <p
            className="mt-4 sm:mt-5 text-xs sm:text-sm md:text-[15px] leading-relaxed max-w-[320px] font-normal transition-colors duration-500"
            style={{ color: 'var(--muted)' }}
          >
            Building intelligent systems with Machine Learning, Computer Vision, and AI. Turning real-world problems into practical, scalable solutions.
          </p>

          {/* View Projects Button with subtle magnetic attraction */}
          <div className="mt-6 sm:mt-8">
            <MagneticButton strength={0.28} maxOffset={8}>
              <a
                href="#projects"
                className={`inline-flex items-center gap-2 px-6 sm:px-7 py-3 rounded-full text-xs sm:text-sm font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md group select-none ${
                  isDark
                    ? 'bg-[#E4E4E7] hover:bg-[#FFFFFF] text-[#050507]'
                    : 'bg-[#09090B] hover:bg-[#18181B] text-[#E4E4E7]'
                }`}
              >
                <span>View Projects</span>
                <span className="text-xs transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </a>
            </MagneticButton>
          </div>
        </motion.div>

        {/* Center Column: Portrait Image in Foreground Overlapping "SACHIN" */}
        <motion.div
          className="md:col-span-6 lg:col-span-6 flex justify-center items-end order-1 md:order-2"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: 'easeOut' }}
        >
          <div className="relative group flex justify-center items-end w-full">
            {/* 3D Decorative Orbit Ring with 4-Point Star Sparkle anchored to portrait */}
            <div className="absolute top-[22%] sm:top-[24%] left-1/2 -translate-x-1/2 w-[110%] sm:w-[118%] md:w-[115%] lg:w-[120%] aspect-[2.4/1] pointer-events-none z-0">
              <HeroOrbitCanvas mousePos={mousePos} />
            </div>

            <CursorMaskReveal
              src="/images/sachin-hero.png"
              alt="Sachin - Aspiring ML Engineer"
              maskWidth={240}
              enableHoverReveal={!isDark}
              sourceRect={{ sx: 448, sy: 516, sw: 490, sh: 932 }}
              className="relative z-10 w-[76vw] max-w-[300px] sm:max-w-[340px] md:w-full md:max-w-[340px] lg:max-w-[365px] xl:max-w-[390px] aspect-[490/932]"
            />
          </div>
        </motion.div>

        {/* Right Column: Vertical Social Links */}
        <motion.div
          className="md:col-span-2 lg:col-span-2 flex flex-row md:flex-col justify-start md:justify-center items-start md:items-end gap-5 sm:gap-6 order-3 pb-4 md:pb-12"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className="flex flex-wrap md:flex-col gap-4 sm:gap-5 items-start">
            {socialLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.href.startsWith('mailto') ? '_self' : '_blank'}
                rel="noopener noreferrer"
                className="flex items-center gap-3 transition-all group select-none"
                style={{ color: 'var(--muted)' }}
              >
                <span className="w-5 h-5 flex items-center justify-center group-hover:scale-115 transition-transform" style={{ color: 'var(--ink)' }}>
                  {item.icon}
                </span>
                <span className="text-xs sm:text-sm font-medium tracking-tight">
                  {item.label}
                </span>
              </a>
            ))}
          </div>
        </motion.div>

      </div>

      {/* Decorative Silver / Slate Waves in bottom right */}
      <div className="absolute -bottom-2 right-0 w-[300px] sm:w-[450px] md:w-[600px] pointer-events-none z-0 opacity-45 dark:opacity-20 transition-opacity duration-500">
        <svg viewBox="0 0 600 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path
            d="M0 180 C180 120 380 160 600 80 L600 180 Z"
            fill="#A1A1AA"
          />
          <path
            d="M120 180 C300 140 450 165 600 120 L600 180 Z"
            fill="#71717A"
            opacity="0.6"
          />
        </svg>
      </div>
    </section>
  );
}
