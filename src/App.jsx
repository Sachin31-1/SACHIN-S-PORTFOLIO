import React, { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { ThemeProvider } from './context/ThemeContext';
import StarsGalaxy from './components/StarsGalaxy';
import HangingThemeCard from './components/HangingThemeCard';
import Navbar from './components/Navbar';
import ScrollZoomReveal from './components/ScrollZoomReveal';
import HeroSection from './components/HeroSection';
import BioSection from './components/BioSection';
import QuoteSection from './components/QuoteSection';
import SkillsSection from './components/SkillsSection';
import ProjectsSection from './components/ProjectsSection';
import AchievementsSection from './components/AchievementsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const updateTicker = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (anchor) {
        const href = anchor.getAttribute('href');
        if (href && href.length > 1) {
          const target = document.querySelector(href);
          if (target) {
            e.preventDefault();
            lenis.scrollTo(target, { offset: -60, duration: 1.2 });
          }
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
    };
  }, []);

  return (
    <ThemeProvider>
      <div
        className="relative min-h-screen transition-colors duration-500"
        style={{ backgroundColor: 'var(--cream)', color: 'var(--ink)' }}
      >
        {/* Full-Page Interactive Stars-Galaxy Background */}
        <StarsGalaxy />

        <Navbar />
        <HangingThemeCard />

        <main className="relative z-10 w-full">
          <ScrollZoomReveal
            leftText="Portfolio"
            rightText="Sachin."
            buttonText="Enter Portfolio"
            buttonLink="#hero-section"
          />
          <HeroSection />
          <BioSection />
          <QuoteSection />
          <SkillsSection />
          <ProjectsSection />
          <AchievementsSection />
          <ContactSection />
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
      </div>
    </ThemeProvider>
  );
}
