import React from 'react';
import { motion } from 'framer-motion';

const quickLinks = [
  { label: 'Home', href: '#hero-section' },
  { label: 'About Me', href: '#bio-section' },
  { label: 'Skills', href: '#services' },
  { label: 'Projects', href: '#projects' },
  { label: 'Achievements', href: '#achievements' },
  { label: 'GitHub', href: 'https://github.com/Sachin31-1' },
];

const contactLinks = [
  { label: 'sachinvs102007@gmail.com', href: 'mailto:sachinvs102007@gmail.com' },
  { label: 'GitHub (Sachin31-1)', href: 'https://github.com/Sachin31-1' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/sachin-v-s-b6a967384?utm_source=share_via&utm_content=profile&utm_medium=member_android',
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/_.sachin._.31/',
  },
];

export default function Footer() {
  return (
    <footer
      className="relative w-full py-14 md:py-20 bg-transparent border-t transition-colors duration-500"
      style={{ color: 'var(--ink)', borderColor: 'var(--card-border)' }}
    >
      <div className="section-padding">
        <div className="flex flex-col md:flex-row justify-between gap-10 md:gap-16">
          <motion.div
            className="flex-1 max-w-[420px]"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ type: 'spring', damping: 24, stiffness: 160 }}
          >
            <h2
              className="text-[24px] md:text-[30px] font-bold leading-[1.2] tracking-tight"
              style={{ fontFamily: "'Archivo', 'Inter', sans-serif", color: 'var(--ink)' }}
            >
              Learning ML. Building software.
            </h2>
            <p className="text-[14px] mt-2.5 leading-relaxed" style={{ color: 'var(--muted)' }}>
              M.Sc. AI & ML Student · Building intelligent systems & real-world software.
            </p>
          </motion.div>

          <div className="flex flex-wrap gap-10 md:gap-16">
            <div className="flex flex-col gap-2.5">
              <h4
                className="text-[12px] font-mono font-semibold uppercase tracking-wider mb-1"
                style={{ color: 'var(--accent-rust)' }}
              >
                / Quick Links
              </h4>
              {quickLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm transition-colors hover:opacity-75"
                  style={{ color: 'var(--muted)' }}
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              <h4
                className="text-[12px] font-mono font-semibold uppercase tracking-wider mb-1"
                style={{ color: 'var(--accent-rust)' }}
              >
                / Connect
              </h4>
              {contactLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith('mailto') ? '_self' : '_blank'}
                  rel="noopener noreferrer"
                  className="text-sm transition-colors hover:opacity-75"
                  style={{ color: 'var(--muted)' }}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div
          className="mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between text-xs gap-4"
          style={{ borderColor: 'var(--card-border)', color: 'var(--muted)' }}
        >
          <p>© {new Date().getFullYear()} Sachin. All rights reserved.</p>
          <p>Designed with Black & Silver monochrome aesthetic.</p>
        </div>
      </div>
    </footer>
  );
}
