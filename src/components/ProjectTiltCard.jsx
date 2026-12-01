import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function ProjectTiltCard({ project, index, onCardClick, onOpenModal }) {
  const cardRef = useRef(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchOrReduced, setIsTouchOrReduced] = useState(false);

  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsTouchOrReduced(isTouch || mediaQuery.matches);

    const handleMediaChange = (e) => {
      setIsTouchOrReduced(isTouch || e.matches);
    };
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  const handleMouseMove = (e) => {
    if (isTouchOrReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Subtle 3D tilt bounded strictly to +/- 5.5 degrees
    const rotateX = -((y - centerY) / centerY) * 5.5;
    const rotateY = ((x - centerX) / centerX) * 5.5;

    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: 'easeOut' }}
      style={{ perspective: 1000 }}
      className="w-full"
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={() => onCardClick(project)}
        style={{
          transform: isTouchOrReduced
            ? 'none'
            : `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(${isHovered ? 1.015 : 1}, ${isHovered ? 1.015 : 1}, 1)`,
          transformStyle: 'preserve-3d',
          transition: isHovered
            ? 'transform 0.12s ease-out, box-shadow 0.3s ease-out'
            : 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), box-shadow 0.5s ease-out',
        }}
        className="group relative aspect-[16/10.5] sm:aspect-[16/10] rounded-[28px] sm:rounded-[34px] overflow-hidden border border-[#422013]/15 bg-[#1E0E07] shadow-lg hover:shadow-2xl cursor-pointer select-none"
      >
        {/* Project Image */}
        <img
          src={project.image}
          alt={project.alt}
          loading="lazy"
          className="w-full h-full object-cover object-center filter transition-transform duration-700 ease-out group-hover:scale-105"
        />

        {/* Ambient Gradient for image depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25 pointer-events-none group-hover:opacity-40 transition-opacity duration-300" />

        {/* Top-Left Pill Badge with 3D Forward Depth */}
        <div
          className="absolute top-5 left-5 z-20 pointer-events-none"
          style={{
            transform: isTouchOrReduced ? 'none' : 'translateZ(32px)',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.3s ease-out',
          }}
        >
          <div className="bg-black/90 backdrop-blur-md text-white font-bold text-xs sm:text-sm md:text-[14px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-full border border-white/10 shadow-lg tracking-wide">
            {project.title}
          </div>
        </div>

        {/* Bottom-Right Arrow Button with 3D Forward Depth */}
        <div
          className="absolute bottom-5 right-5 z-20"
          style={{
            transform: isTouchOrReduced ? 'none' : 'translateZ(40px)',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.3s ease-out',
          }}
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-black shadow-xl flex items-center justify-center transform group-hover:scale-110 group-hover:bg-[#FDBA74] group-hover:text-[#33170C] transition-all duration-300">
            <svg
              className="w-5 h-5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 17L17 7M17 7H7M17 7V17" />
            </svg>
          </div>
        </div>

        {/* Hover & Active Overlay: Description & Visit Git Button */}
        <div
          className="absolute inset-0 z-10 bg-black/85 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-end text-white opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto"
          style={{
            transform: isTouchOrReduced ? 'none' : 'translateZ(20px)',
            transformStyle: 'preserve-3d',
          }}
        >
          <div className="transform translate-y-3 group-hover:translate-y-0 transition-transform duration-300">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FDBA74] font-semibold block mb-1">
              — {project.subtitle}
            </span>

            <h3
              className="text-xl sm:text-2xl font-bold italic text-white tracking-tight leading-snug mb-2.5"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              {project.title}
            </h3>

            <p className="text-white/85 text-xs sm:text-sm leading-relaxed mb-4 font-normal line-clamp-3 sm:line-clamp-4">
              {project.description}
            </p>

            {/* Tech stack */}
            <div className="flex flex-wrap gap-1.5 mb-5">
              {project.tech.map((t) => (
                <span
                  key={t}
                  className="text-[10px] sm:text-xs font-mono bg-white/10 text-white/90 px-2.5 py-0.5 rounded-md border border-white/10"
                >
                  {t}
                </span>
              ))}
            </div>

            {/* Visit Git & Overview Buttons */}
            <div className="flex items-center gap-3">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-2 bg-[#FDBA74] hover:bg-[#FCD34D] text-[#33170C] font-bold px-5 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm shadow-xl transition-all hover:scale-105 active:scale-95"
              >
                <span>Visit Git</span>
                <span className="text-xs">↗</span>
              </a>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenModal(project);
                }}
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white font-medium px-4 py-2.5 rounded-full text-xs sm:text-sm border border-white/20 transition-all cursor-pointer"
              >
                <span>Overview</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
