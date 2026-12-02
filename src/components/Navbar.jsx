import React, { useState, useEffect } from 'react';
import MagneticButton from './MagneticButton';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { label: 'Home', href: '#hero-section' },
  { label: 'About', href: '#bio-section' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#services' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const { isDark } = useTheme();
  const [activeSection, setActiveSection] = useState('Home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 20);

      const triggerY = window.innerHeight * 0.35;
      let current = 'Home';
      for (const item of navLinks) {
        const el = document.querySelector(item.href);
        if (el) {
          const top = el.getBoundingClientRect().top;
          if (top <= triggerY) {
            current = item.label;
          }
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 py-3.5 sm:py-4 pl-6 pr-20 sm:pr-24 md:pl-12 md:pr-28 lg:pl-16 lg:pr-32 transition-all duration-300 backdrop-blur-md ${
        isScrolled
          ? isDark
            ? 'bg-[#050507]/90 border-b border-[#E4E4E7]/12 shadow-sm'
            : 'bg-[#FFFFFF]/92 border-b border-[#09090B]/10 shadow-sm'
          : isDark
          ? 'bg-[#050507]/50'
          : 'bg-[#FFFFFF]/65'
      }`}
    >
      <div className="max-w-[1400px] mx-auto flex items-center justify-between">
        {/* Brand / Logo: Sachin. */}
        <a
          href="#hero-section"
          className="flex items-baseline group select-none"
        >
          <span
            className="font-extrabold text-[22px] sm:text-[25px] tracking-tight transition-colors"
            style={{ fontFamily: "'Archivo', Georgia, serif", color: 'var(--ink)' }}
          >
            Sachin.
          </span>
        </a>

        {/* Desktop Navigation Pill Center */}
        <nav className="hidden md:flex items-center gap-0.5 lg:gap-1.5">
          {navLinks.map((item) => {
            const isActive = activeSection === item.label;
            return (
              <a
                key={item.label}
                href={item.href}
                className={`relative px-2.5 lg:px-4 py-1.5 text-[12.5px] lg:text-[14px] font-medium transition-all duration-200 rounded-full select-none whitespace-nowrap ${
                  isActive
                    ? isDark
                      ? 'bg-[#E4E4E7] text-[#050507] font-semibold shadow-sm'
                      : 'bg-[#09090B] text-[#E4E4E7] font-semibold shadow-sm'
                    : isDark
                    ? 'text-[#A1A1AA] hover:text-[#E4E4E7] hover:bg-[#E4E4E7]/10'
                    : 'text-[#27272A] hover:text-[#09090B] hover:bg-[#09090B]/10'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Action: Let's Talk Button with subtle magnetic pull */}
        <div className="hidden md:flex items-center">
          <MagneticButton strength={0.3} maxOffset={7}>
            <a
              href="#contact"
              className={`border px-5 py-2 rounded-full font-medium text-[13px] lg:text-[14px] transition-all flex items-center gap-1.5 shadow-sm select-none ${
                isDark
                  ? 'border-[#D4D4D8]/60 text-[#E4E4E7] hover:bg-[#E4E4E7] hover:text-[#050507]'
                  : 'border-[#09090B] text-[#09090B] hover:bg-[#09090B] hover:text-[#E4E4E7]'
              }`}
            >
              <span>Let's Talk</span>
              <span className="text-xs">↗</span>
            </a>
          </MagneticButton>
        </div>

        {/* Mobile Navigation Toggle Button */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className={`text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-2 cursor-pointer shadow-md ${
              isDark ? 'bg-[#E4E4E7] text-[#050507]' : 'bg-[#09090B] text-[#E4E4E7]'
            }`}
          >
            <span>{activeSection}</span>
            <span className="text-[10px] transform transition-transform duration-200">
              {mobileOpen ? '▲' : '▼'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className={`md:hidden mt-3 mx-auto w-full max-w-[340px] backdrop-blur-md rounded-2xl p-3 shadow-2xl border flex flex-col gap-1 z-50 ${
              isDark
                ? 'bg-[#09090B]/95 text-[#E4E4E7] border-[#E4E4E7]/15'
                : 'bg-[#E4E4E7]/95 text-[#09090B] border-[#09090B]/15'
            }`}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  activeSection === item.label
                    ? isDark
                      ? 'bg-[#E4E4E7] text-[#050507] font-semibold'
                      : 'bg-[#09090B] text-[#E4E4E7] font-semibold'
                    : isDark
                    ? 'text-[#A1A1AA] hover:bg-[#E4E4E7]/10'
                    : 'text-[#27272A] hover:bg-[#09090B]/10'
                }`}
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t mt-1" style={{ borderColor: 'var(--card-border)' }}>
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className={`w-full text-center py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 shadow-sm ${
                  isDark ? 'bg-[#E4E4E7] text-[#050507]' : 'bg-[#09090B] text-[#E4E4E7]'
                }`}
              >
                <span>Let's Talk</span>
                <span>↗</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
