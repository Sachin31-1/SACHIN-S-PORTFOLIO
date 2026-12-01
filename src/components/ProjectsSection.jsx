import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { projectsData } from '../data/projectsData';
import DepthGallery from './DepthGallery';
import MagneticButton from './MagneticButton';
import TextRevealScroll from './TextRevealScroll';
import { useTheme } from '../context/ThemeContext';

export default function ProjectsSection() {
  const { isDark } = useTheme();
  const [modalProject, setModalProject] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselControlsRef = useRef(null);

  const activeProject = projectsData[activeIndex] || projectsData[0];

  return (
    <section
      id="projects"
      className="relative w-full pt-28 sm:pt-36 pb-20 sm:pb-28 bg-transparent overflow-hidden scroll-mt-20 transition-colors duration-500"
      style={{ color: 'var(--ink)' }}
    >
      {/* Subtle ambient silver glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#A1A1AA]/[0.05] rounded-full blur-[140px] pointer-events-none" />

      <div className="section-padding relative z-10">
        {/* Section Header */}
        <div
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10 pb-6 border-b"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-semibold text-xs tracking-wider uppercase" style={{ color: 'var(--accent-rust)' }}>—</span>
              <span
                className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.22em]"
                style={{ fontFamily: "'Archivo', sans-serif", color: 'var(--accent-rust)' }}
              >
                SELECTED WORK
              </span>
            </div>

            <h2
              className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight"
              style={{ fontFamily: "'Archivo', 'Inter', sans-serif", color: 'var(--ink)' }}
            >
              Projects
            </h2>

            <TextRevealScroll startOffset={92} endOffset={48} dimOpacity={0.22}>
              <p className="mt-3 text-sm sm:text-base max-w-xl font-normal leading-relaxed text-left" style={{ color: 'var(--muted)' }}>
                Drag horizontally or use the arrows to explore. Click any project card to inspect its architecture and visit GitHub.
              </p>
            </TextRevealScroll>
          </div>

          <MagneticButton strength={0.25} maxOffset={7}>
            <a
              href="https://github.com/Sachin31-1"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-md hover:scale-[1.02] active:scale-[0.98] w-fit ${
                isDark
                  ? 'bg-[#E4E4E7] hover:bg-[#FFFFFF] text-[#050507]'
                  : 'bg-[#09090B] hover:bg-[#18181B] text-[#E4E4E7]'
              }`}
            >
              <span>View All on GitHub</span>
              <span className="text-xs">↗</span>
            </a>
          </MagneticButton>
        </div>
      </div>

      {/* Full-bleed Depth Gallery (wide X axis, compact Y axis) */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-2 sm:px-6 overflow-x-clip">
        <DepthGallery
          items={projectsData}
          controlsRef={carouselControlsRef}
          onActiveIndexChange={setActiveIndex}
          onSelectSlide={(slide) => setModalProject(slide)}
          autoPlay={false}
          showArrows={true}
          showDots={true}
          parallax={true}
          shine={true}
        />
      </div>

      {/* Active Project Metadata & Controls */}
      <div className="section-padding relative z-10 mt-6 sm:mt-8">
        <div
          className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-6 border-t"
          style={{ borderColor: 'var(--card-border)' }}
        >
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-1.5">
              <span className="text-xs font-mono font-semibold tracking-widest" style={{ color: 'var(--ink)' }}>
                {String(activeIndex + 1).padStart(2, '0')} / {String(projectsData.length).padStart(2, '0')}
              </span>
              <span style={{ color: 'var(--subtle)' }}>•</span>
              <span className="text-xs font-mono uppercase tracking-[0.16em] font-semibold" style={{ color: 'var(--muted)' }}>
                {activeProject.subtitle}
              </span>
            </div>

            <h3
              className="text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ fontFamily: "'Archivo', 'Inter', sans-serif", color: 'var(--ink)' }}
            >
              {activeProject.title}
            </h3>

            <p className="mt-2 text-sm sm:text-base leading-relaxed line-clamp-2" style={{ color: 'var(--muted)' }}>
              {activeProject.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Prev / Next Carousel Buttons */}
            <div className="flex items-center gap-2 mr-2">
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => carouselControlsRef.current?.prev()}
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  isDark
                    ? 'border-[#E4E4E7]/25 text-[#E4E4E7] hover:bg-[#E4E4E7] hover:text-[#050507]'
                    : 'border-[#09090B]/30 text-[#09090B] hover:bg-[#09090B] hover:text-[#E4E4E7]'
                }`}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next project"
                onClick={() => carouselControlsRef.current?.next()}
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  isDark
                    ? 'border-[#E4E4E7]/25 text-[#E4E4E7] hover:bg-[#E4E4E7] hover:text-[#050507]'
                    : 'border-[#09090B]/30 text-[#09090B] hover:bg-[#09090B] hover:text-[#E4E4E7]'
                }`}
              >
                →
              </button>
            </div>

            <a
              href={activeProject.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 font-semibold px-5 py-2.5 rounded-full text-xs sm:text-sm shadow-md transition-all ${
                isDark
                  ? 'bg-[#E4E4E7] hover:bg-[#FFFFFF] text-[#050507]'
                  : 'bg-[#09090B] hover:bg-[#18181B] text-[#E4E4E7]'
              }`}
            >
              <span>Visit Git</span>
              <span className="text-xs">↗</span>
            </a>

            <button
              type="button"
              onClick={() => setModalProject(activeProject)}
              className={`inline-flex items-center gap-1.5 border font-medium px-4 py-2.5 rounded-full text-xs sm:text-sm transition-all cursor-pointer ${
                isDark
                  ? 'border-[#E4E4E7]/25 hover:bg-[#E4E4E7]/10 text-[#E4E4E7]'
                  : 'border-[#09090B]/30 hover:bg-[#09090B]/10 text-[#09090B]'
              }`}
            >
              <span>Details</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Project Detail Modal */}
      <AnimatePresence>
        {modalProject && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 lg:p-10">
            <motion.div
              className="absolute inset-0 bg-[#050507]/80 backdrop-blur-md cursor-pointer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalProject(null)}
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-project-title"
              className="relative w-full max-w-2xl max-h-[90vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col z-10 border"
              style={{
                backgroundColor: 'var(--surface-modal)',
                borderColor: 'var(--card-border)',
                color: 'var(--ink)',
              }}
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            >
              <button
                onClick={() => setModalProject(null)}
                aria-label="Close project modal"
                className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full border flex items-center justify-center transition-all cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface-pill)',
                  borderColor: 'var(--card-border)',
                  color: 'var(--ink)',
                }}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="overflow-y-auto p-6 sm:p-8 flex flex-col gap-6">
                <div className="w-full aspect-[16/10] rounded-2xl overflow-hidden relative border bg-[#09090B]" style={{ borderColor: 'var(--card-border)' }}>
                  <img
                    src={modalProject.image}
                    alt={modalProject.alt}
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`text-xs font-mono uppercase px-3 py-0.5 rounded-full font-semibold ${
                        isDark ? 'bg-[#E4E4E7] text-[#050507]' : 'bg-[#09090B] text-[#E4E4E7]'
                      }`}
                    >
                      {modalProject.year}
                    </span>
                    <span className="text-xs font-semibold uppercase" style={{ color: 'var(--muted)' }}>
                      {modalProject.subtitle}
                    </span>
                  </div>

                  <h3
                    id="modal-project-title"
                    className="text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{ fontFamily: "'Archivo', 'Inter', sans-serif", color: 'var(--ink)' }}
                  >
                    {modalProject.title}
                  </h3>

                  <p className="mt-4 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
                    {modalProject.description}
                  </p>
                </div>

                <div>
                  <h5 className="text-xs font-mono uppercase tracking-wider font-semibold mb-2" style={{ color: 'var(--accent-rust)' }}>
                    Technologies & Domains
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {modalProject.tech.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-mono px-3 py-1 rounded-lg border"
                        style={{
                          backgroundColor: 'var(--surface-pill)',
                          color: 'var(--muted)',
                          borderColor: 'var(--card-border)',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t flex flex-wrap items-center gap-4" style={{ borderColor: 'var(--card-border)' }}>
                  <a
                    href={modalProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all shadow-md ${
                      isDark
                        ? 'bg-[#E4E4E7] text-[#050507] hover:bg-[#FFFFFF]'
                        : 'bg-[#09090B] text-[#E4E4E7] hover:bg-[#18181B]'
                    }`}
                  >
                    <span>Visit Git Repository</span>
                    <span className="text-xs">↗</span>
                  </a>

                  <button
                    onClick={() => setModalProject(null)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all border cursor-pointer"
                    style={{
                      backgroundColor: 'var(--surface-pill)',
                      color: 'var(--ink)',
                      borderColor: 'var(--card-border)',
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
