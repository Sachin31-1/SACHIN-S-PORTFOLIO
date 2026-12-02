import React, { useState } from 'react';
import { motion } from 'framer-motion';
import AnimatedHeading from './AnimatedHeading';
import TextRevealScroll from './TextRevealScroll';
import { GithubIcon, InstagramIcon, LinkedinIcon } from './Icons';
import { useTheme } from '../context/ThemeContext';

const socials = [
  {
    icon: <GithubIcon size={20} />,
    href: 'https://github.com/Sachin31-1',
    label: 'GitHub',
  },
  {
    icon: <LinkedinIcon size={20} />,
    href: 'https://www.linkedin.com/in/sachin-v-s-b6a967384?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    label: 'LinkedIn',
  },
  {
    icon: <InstagramIcon size={20} />,
    href: 'https://www.instagram.com/_.sachin._.31/',
    label: 'Instagram',
  },
];

export default function ContactSection() {
  const { isDark } = useTheme();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('sachinvs102007@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section
      id="contact"
      className="relative w-full py-20 sm:py-28 bg-transparent overflow-hidden transition-colors duration-500 border-t"
      style={{ color: 'var(--ink)', borderColor: 'var(--card-border)' }}
    >
      {/* Subtle ambient silver glow */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[500px] h-[300px] bg-[#A1A1AA]/[0.06] rounded-full blur-[120px] pointer-events-none" />

      <div className="section-padding relative z-10">
        <div className="max-w-[780px] flex flex-col items-start text-left">
          {/* Label: — GET IN TOUCH */}
          <motion.div
            className="flex items-center gap-2 mb-3"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="font-semibold text-xs tracking-wider uppercase" style={{ color: 'var(--accent-rust)' }}>—</span>
            <span className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.22em]" style={{ color: 'var(--accent-rust)' }}>
              GET IN TOUCH
            </span>
          </motion.div>

          {/* Heading */}
          <AnimatedHeading
            text="Let's talk."
            as="h2"
            className="text-preset-h2 mb-4 text-4xl sm:text-5xl md:text-6xl text-left"
          />

          {/* Subtitle description */}
          <TextRevealScroll startOffset={92} endOffset={48} dimOpacity={0.22}>
            <p
              className="text-preset-body max-w-[560px] text-[15px] sm:text-[17px] leading-relaxed mb-8 text-left"
              style={{ color: 'var(--muted)' }}
            >
              Interested in machine learning, computer vision, software engineering, or collaboration? Reach out directly:
            </p>
          </TextRevealScroll>

          {/* Email Action Pill Card */}
          <motion.div
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 p-2 sm:p-2.5 rounded-2xl sm:rounded-full backdrop-blur-md shadow-xl mb-10 transition-all border w-full sm:w-fit max-w-full"
            style={{
              backgroundColor: 'var(--surface-pill)',
              borderColor: 'var(--card-border)',
            }}
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ type: 'spring', damping: 22, stiffness: 180, delay: 0.2 }}
          >
            <a
              href="mailto:sachinvs102007@gmail.com"
              className="px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-lg font-medium transition-colors flex items-center justify-center sm:justify-start gap-2 select-all break-all sm:break-normal"
              style={{ color: 'var(--ink)' }}
            >
              <span>sachinvs102007@gmail.com</span>
              <span className="text-xs shrink-0" style={{ color: 'var(--muted)' }}>↗</span>
            </a>

            <button
              onClick={handleCopy}
              className={`w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl sm:rounded-full text-xs sm:text-sm font-bold transition-all active:scale-95 cursor-pointer shadow-sm flex items-center gap-1.5 shrink-0 ${
                isDark
                  ? 'bg-[#E4E4E7] hover:bg-[#FFFFFF] text-[#050507]'
                  : 'bg-[#09090B] hover:bg-[#18181B] text-[#E4E4E7]'
              }`}
            >
              {copied ? (
                <>
                  <span>✓</span>
                  <span>Copied!</span>
                </>
              ) : (
                <span>Copy Email</span>
              )}
            </button>
          </motion.div>

          {/* Social Profiles Row (Only GitHub, LinkedIn, Instagram) */}
          <motion.div
            className="flex flex-wrap justify-start gap-3"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ type: 'spring', damping: 24, stiffness: 160, delay: 0.3 }}
          >
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all text-xs sm:text-sm font-medium group"
                style={{
                  borderColor: 'var(--card-border)',
                  backgroundColor: 'var(--surface-pill)',
                  color: 'var(--ink)',
                }}
              >
                <span style={{ color: 'var(--muted)' }}>{s.icon}</span>
                <span>{s.label}</span>
              </a>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
