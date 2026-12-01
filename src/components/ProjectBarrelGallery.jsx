import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { projectsData, rawProjects } from '../data/projectsData';

export default function ProjectBarrelGallery({ projects = projectsData }) {
  const [rotation, setRotation] = useState(0);
  const [targetRotation, setTargetRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [dimensions, setDimensions] = useState({
    cardWidth: 215,
    cardHeight: 305,
    radiusX: 310,
    radiusZ: 155,
  });

  const containerRef = useRef(null);
  const dragStartRef = useRef({ x: 0, time: 0, initialRotation: 0, lastX: 0, velocity: 0 });
  const animFrameRef = useRef(null);
  const autoplayTimerRef = useRef(null);

  const numCards = projects.length; // 8 slots
  const stepAngle = 360 / numCards; // 45 degrees per slot

  // Responsive sizing configuration tuned so the cylinder never overflows dimensional space
  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setDimensions({ cardWidth: 140, cardHeight: 200, radiusX: 135, radiusZ: 75 });
      } else if (w < 1024) {
        setDimensions({ cardWidth: 175, cardHeight: 250, radiusX: 230, radiusZ: 115 });
      } else {
        setDimensions({ cardWidth: 215, cardHeight: 305, radiusX: 310, radiusZ: 155 });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check prefers-reduced-motion media query
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const listener = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  // Compute active front project slot and 1-based unique project index (1 to 4)
  const activeSlot = ((-Math.round(rotation / stepAngle) % numCards) + numCards) % numCards;
  const activeProject = projects[activeSlot];
  const uniqueProjectIndex = (activeSlot % rawProjects.length) + 1;

  // Smooth spring physics interpolation toward targetRotation when not dragging
  useEffect(() => {
    if (prefersReducedMotion) return;

    let isRunning = true;
    const animate = () => {
      if (!isDragging) {
        setRotation((prev) => {
          const diff = targetRotation - prev;
          if (Math.abs(diff) < 0.05) return targetRotation;
          return prev + diff * 0.12; // Spring lerp factor
        });
      }
      if (isRunning) {
        animFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isDragging, targetRotation, prefersReducedMotion]);

  // Autoplay rotation every 6s unless hovered, focused, dragging, or modal open
  useEffect(() => {
    if (prefersReducedMotion || isHovered || isFocused || isDragging || selectedProject) {
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
      return;
    }

    autoplayTimerRef.current = setInterval(() => {
      setTargetRotation((prev) => prev - stepAngle);
    }, 6000);

    return () => {
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    };
  }, [isHovered, isFocused, isDragging, selectedProject, stepAngle, prefersReducedMotion]);

  // Navigate to specific index / next / prev
  const rotateTo = useCallback(
    (index) => {
      const currentSnapIndex = -Math.round(targetRotation / stepAngle);
      let diff = (index - (currentSnapIndex % numCards) + numCards) % numCards;
      if (diff > numCards / 2) diff -= numCards;
      setTargetRotation((prev) => prev - diff * stepAngle);
    },
    [numCards, stepAngle, targetRotation]
  );

  const handlePrev = useCallback(() => {
    setTargetRotation((prev) => prev + stepAngle);
  }, [stepAngle]);

  const handleNext = useCallback(() => {
    setTargetRotation((prev) => prev - stepAngle);
  }, [stepAngle]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setSelectedProject(activeProject);
      }
    },
    [handlePrev, handleNext, activeProject]
  );

  // Drag handlers (Pointer events support both Mouse & Touch)
  const onPointerDown = (e) => {
    setIsDragging(true);
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    dragStartRef.current = {
      x: clientX,
      lastX: clientX,
      time: Date.now(),
      initialRotation: rotation,
      velocity: 0,
    };
  };

  const onPointerMove = (e) => {
    if (!isDragging) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const deltaX = clientX - dragStartRef.current.x;
    const now = Date.now();
    const dt = Math.max(1, now - dragStartRef.current.time);

    // Instantaneous velocity (px/ms)
    dragStartRef.current.velocity = (clientX - dragStartRef.current.lastX) / dt;
    dragStartRef.current.lastX = clientX;
    dragStartRef.current.time = now;

    // Convert pixel delta to angle
    const sensitivity = 0.36;
    const newRotation = dragStartRef.current.initialRotation + deltaX * sensitivity;
    setRotation(newRotation);
    setTargetRotation(newRotation);
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    // Apply momentum with decay
    const velocity = dragStartRef.current.velocity;
    const momentum = velocity * 35;
    const finalPredicted = rotation + momentum;

    // Snap to nearest card
    const snapTarget = -Math.round(finalPredicted / stepAngle) * stepAngle;
    setTargetRotation(snapTarget);
  };

  // Card click: if it's the center card, open modal; if side card, rotate to it
  const handleCardClick = (index, relativeAngle) => {
    if (Math.abs(relativeAngle) < 18) {
      setSelectedProject(projects[index]);
    } else {
      rotateTo(index);
    }
  };

  return (
    <section
      id="projects"
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Selected Projects 3D Gallery"
      className="relative w-full pt-16 sm:pt-22 pb-20 sm:pb-26 bg-[#FAF0E6] text-[#422013] overflow-hidden select-none focus:outline-none"
    >
      {/* 1. Top Header Matching Reference Image Exactly */}
      <div className="max-w-[1240px] mx-auto px-6 md:px-12 mb-6 sm:mb-10">
        {/* Label: — SELECTED WORK */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[#8B3A22] font-semibold text-xs tracking-wider uppercase">—</span>
          <span
            className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.22em] text-[#8B3A22]"
            style={{ fontFamily: "'Archivo', sans-serif" }}
          >
            SELECTED WORK
          </span>
        </div>

        {/* Title: Projects (Serif Italic) + Vertical Divider + Subtitle */}
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
          <h2
            className="text-5xl sm:text-6xl md:text-7xl font-bold italic tracking-tight text-[#422013]"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Projects
          </h2>

          <div className="hidden md:block w-px h-12 bg-[#C4A898]/60 self-center" />

          <p className="text-[#6E432A] text-sm sm:text-[15px] max-w-xl font-normal leading-relaxed">
            A curated selection of full-stack AI and ML projects, turning real-world problems into intelligent, practical, and scalable solutions.
          </p>
        </div>
      </div>

      {/* 2. 3D Cylindrical Ring Carousel Stage - Bound to Container Dimensions */}
      {!prefersReducedMotion ? (
        <div className="relative w-full max-w-[1140px] mx-auto px-4 flex flex-col items-center justify-center">
          <div
            className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px] flex items-center justify-center cursor-grab active:cursor-grabbing overflow-hidden my-2"
            style={{ perspective: '1100px', perspectiveOrigin: 'center center' }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            {/* Ground Plane Ambient Soft Cast Shadow */}
            <div
              className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[550px] sm:w-[720px] lg:w-[860px] h-[55px] pointer-events-none rounded-[100%] blur-2xl opacity-60"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(66, 32, 19, 0.22) 0%, rgba(66, 32, 19, 0.05) 55%, transparent 75%)',
              }}
            />

            {/* 3D Vertical Elliptical Cylinder Container */}
            <div
              className="relative w-full h-full flex items-center justify-center pointer-events-none"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {projects.map((project, idx) => {
                const baseAngle = idx * stepAngle;
                // Normalized relative angle in [-180, 180]
                const relAngle = ((((baseAngle + rotation) % 360) + 540) % 360) - 180;
                const rad = (relAngle * Math.PI) / 180;

                // Elliptical 3D Ring Cylinder calculations
                const xPos = Math.sin(rad) * dimensions.radiusX;
                const zPos = Math.cos(rad) * dimensions.radiusZ;
                
                const isCenter = Math.abs(relAngle) < 18;
                const cosVal = Math.cos(rad); // 1.0 at front, -1.0 at back
                const normalizedDepth = (cosVal + 1) / 2; // 1.0 at front, 0.0 at back

                // Depth scaling: back cards are smaller and recede gracefully
                const baseScale = 0.75 + 0.25 * normalizedDepth;
                const finalScale = isCenter ? baseScale * 1.05 : baseScale;

                // Opacity: front is 100%, back is ~58%
                const opacity = 0.58 + 0.42 * normalizedDepth;
                const zIndex = Math.round(500 + 500 * cosVal);
                
                // Rotation Y: subtle moderation so side cards face comfortably forward
                const rotY = relAngle * 0.88;

                return (
                  <div
                    key={`${project.slug}-${idx}`}
                    onClick={() => handleCardClick(idx, relAngle)}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${project.title} (${(idx % rawProjects.length) + 1} of ${rawProjects.length})`}
                    className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[22px] sm:rounded-[26px] overflow-hidden transition-all duration-300 ease-out group pointer-events-auto cursor-pointer ${
                      isCenter
                        ? 'border-[2.5px] border-[#FDBA74] shadow-[0_0_30px_rgba(245,158,11,0.55),0_0_55px_rgba(234,88,12,0.28),0_20px_40px_-10px_rgba(66,32,19,0.45)]'
                        : 'border-[1.5px] border-[#C2784B]/50 shadow-[0_10px_25px_-8px_rgba(66,32,19,0.3)]'
                    }`}
                    style={{
                      width: `${dimensions.cardWidth}px`,
                      height: `${dimensions.cardHeight}px`,
                      transform: `translate3d(${xPos}px, 0px, ${zPos}px) rotateY(${rotY}deg) scale(${finalScale})`,
                      transformOrigin: 'center center',
                      zIndex,
                      opacity,
                      backgroundColor: '#1E0E07',
                    }}
                  >
                    {/* Card Background Visual */}
                    <img
                      src={project.image}
                      alt={project.alt}
                      loading="lazy"
                      className="w-full h-full object-cover object-center filter transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* Cylindrical lighting depth vignette overlay */}
                    <div
                      className="absolute inset-0 bg-black pointer-events-none transition-opacity duration-300"
                      style={{ opacity: (1 - normalizedDepth) * 0.5 }}
                    />

                    {/* Gradient shadow for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/70 pointer-events-none" />

                    {/* Inner Card Content: Header & Category */}
                    <div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-between text-center pointer-events-none">
                      {/* Top: Title & Subtitle Matching Image Exactly */}
                      <div className="pt-1 sm:pt-2">
                        <h3
                          className="font-serif italic text-lg sm:text-xl md:text-2xl text-white font-medium drop-shadow-md leading-tight"
                          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                        >
                          {project.shortTitle || project.title}
                        </h3>
                        <p className="text-[10px] sm:text-[11px] font-mono tracking-[0.2em] uppercase text-[#FED7AA] font-semibold mt-1">
                          — {project.subtitle || project.category}
                        </p>
                      </div>

                      {/* Bottom: Prompt if active center */}
                      {isCenter && (
                        <div className="pb-1 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#FED7AA] opacity-95 transition-all">
                          <span>Inspect Project</span>
                          <span className="text-xs">↗</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Reduced Motion Fallback: Clean Horizontal Card Snap Slider */
        <div className="max-w-[1140px] mx-auto px-6 overflow-x-auto flex gap-6 pb-8 snap-x snap-mandatory focus:outline-none">
          {rawProjects.map((project, idx) => (
            <div
              key={project.slug}
              onClick={() => setSelectedProject(project)}
              className="flex-shrink-0 w-[240px] sm:w-[280px] aspect-[3/4.2] rounded-[24px] overflow-hidden relative border-2 border-[#FDBA74] snap-center cursor-pointer group shadow-xl bg-[#1E0E07]"
            >
              <img
                src={project.image}
                alt={project.alt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/60 p-5 flex flex-col justify-between text-center">
                <div className="pt-2">
                  <h3 className="font-serif italic text-xl sm:text-2xl text-white">{project.shortTitle}</h3>
                  <p className="text-xs uppercase text-[#FED7AA] mt-1">— {project.subtitle}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. Bottom Controls Matching Reference Image Exactly */}
      <div className="max-w-[1240px] mx-auto px-6 flex flex-col items-center justify-center gap-2 mt-3 sm:mt-5">
        {/* Navigation Arrows & Counter Row: < —— 01 / 04 —— > */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Left Arrow Button */}
          <button
            onClick={handlePrev}
            aria-label="Previous project"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#6E432A] text-[#6E432A] hover:bg-[#6E432A] hover:text-[#FAF0E6] active:scale-95 flex items-center justify-center transition-all cursor-pointer shadow-sm"
          >
            <span className="text-sm font-bold -translate-x-0.5">‹</span>
          </button>

          {/* Center Counter: —— 01 / 04 —— */}
          <div className="flex items-center gap-2 font-serif text-[#6E432A] text-sm sm:text-base font-semibold tracking-wider select-none">
            <span className="text-[#6E432A]/50">—</span>
            <span>
              {String(uniqueProjectIndex).padStart(2, '0')} / {String(rawProjects.length).padStart(2, '0')}
            </span>
            <span className="text-[#6E432A]/50">—</span>
          </div>

          {/* Right Arrow Button */}
          <button
            onClick={handleNext}
            aria-label="Next project"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#6E432A] text-[#6E432A] hover:bg-[#6E432A] hover:text-[#FAF0E6] active:scale-95 flex items-center justify-center transition-all cursor-pointer shadow-sm"
          >
            <span className="text-sm font-bold translate-x-0.5">›</span>
          </button>
        </div>

        {/* Caption: Drag or use arrow keys to rotate in serif italic */}
        <p
          className="text-xs sm:text-[13px] italic text-[#7A4B30] mt-1 tracking-wide"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Drag or use arrow keys to rotate
        </p>
      </div>

      {/* Decorative Warm Sand Dunes / Waves in bottom right */}
      <div className="absolute -bottom-2 right-0 w-[300px] sm:w-[450px] md:w-[600px] pointer-events-none z-0 opacity-60">
        <svg viewBox="0 0 600 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <path
            d="M0 180 C180 120 380 160 600 80 L600 180 Z"
            fill="#EAD6C0"
          />
          <path
            d="M120 180 C300 140 450 165 600 120 L600 180 Z"
            fill="#DFCAAe"
            opacity="0.7"
          />
        </svg>
      </div>

      {/* Polish Editorial Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-10">
            {/* Modal Backdrop */}
            <motion.div
              className="absolute inset-0 bg-[#2E140B]/75 backdrop-blur-md cursor-pointer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
            />

            {/* Modal Dialog Content */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="modal-project-title"
              className="relative w-full max-w-3xl max-h-[90vh] bg-[#FAF0E6] border border-[#6E432A]/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col z-10 text-[#422013]"
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedProject(null)}
                aria-label="Close project modal"
                className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-[#422013]/10 hover:bg-[#422013]/20 border border-[#6E432A]/20 flex items-center justify-center text-[#422013] transition-all cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="overflow-y-auto p-6 sm:p-8 lg:p-10 flex flex-col gap-6">
                {/* Hero Preview Image in Modal */}
                <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden relative border border-[#6E432A]/20 bg-[#1E0E07]">
                  <img
                    src={selectedProject.image}
                    alt={selectedProject.alt}
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                </div>

                {/* Header Information */}
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-xs font-mono uppercase bg-[#422013] text-[#FAF0E6] px-3 py-0.5 rounded-full">
                      {selectedProject.year}
                    </span>
                    <span className="text-xs font-semibold uppercase text-[#8B3A22]">
                      {selectedProject.subtitle || selectedProject.category}
                    </span>
                  </div>

                  <h3
                    id="modal-project-title"
                    className="text-2xl sm:text-3xl lg:text-4xl font-bold italic tracking-tight text-[#422013]"
                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                  >
                    {selectedProject.title}
                  </h3>

                  <p className="mt-4 text-[#6E432A] text-sm sm:text-base leading-relaxed">
                    {selectedProject.description}
                  </p>
                </div>

                {/* Key Technical Highlights / Metrics */}
                {selectedProject.metrics && (
                  <div className="bg-[#422013]/5 border border-[#422013]/10 rounded-2xl p-5">
                    <h5 className="text-xs font-mono uppercase tracking-wider text-[#8B3A22] font-semibold mb-3">
                      Performance & Architecture Metrics
                    </h5>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#422013]">
                      {selectedProject.metrics.map((m, i) => (
                        <li key={i} className="flex items-center gap-2.5">
                          <span className="w-4 h-4 rounded-full bg-[#8B3A22]/15 text-[#8B3A22] flex items-center justify-center text-[10px] font-bold">
                            ✓
                          </span>
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tech Stack Tags */}
                <div>
                  <h5 className="text-xs font-mono uppercase tracking-wider text-[#8B3A22] font-semibold mb-2">
                    Technologies & Domains
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-mono bg-[#422013]/5 text-[#6E432A] px-3 py-1 rounded-lg border border-[#422013]/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-[#422013]/10 flex flex-wrap items-center gap-4">
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#422013] text-[#FAF0E6] hover:bg-[#33170C] px-6 py-3 rounded-full text-sm font-semibold transition-all shadow-md"
                    >
                      <span>Visit GitHub Repo</span>
                      <span className="text-xs">↗</span>
                    </a>
                  )}

                  <button
                    onClick={() => setSelectedProject(null)}
                    className="inline-flex items-center gap-2 bg-[#422013]/10 hover:bg-[#422013]/15 text-[#422013] px-6 py-3 rounded-full text-sm font-semibold transition-all border border-[#422013]/20 cursor-pointer"
                  >
                    Close Overview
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
