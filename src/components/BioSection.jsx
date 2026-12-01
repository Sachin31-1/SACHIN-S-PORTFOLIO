import React from 'react';
import { motion } from 'framer-motion';
import AnimatedHeading from './AnimatedHeading';
import ArrowButton from './ArrowButton';
import TextRevealScroll from './TextRevealScroll';

export default function BioSection() {
  return (
    <section id="bio-section" className="relative w-full py-14 sm:py-20 bg-transparent transition-colors duration-500">
      <div className="section-padding">
        <div className="max-w-[780px] text-left">
          {/* Section tag */}
          <div className="flex items-center gap-2 mb-2">
            <span className="font-semibold text-xs tracking-wider uppercase" style={{ color: 'var(--accent-rust)' }}>—</span>
            <span
              className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.22em]"
              style={{ fontFamily: "'Archivo', sans-serif", color: 'var(--accent-rust)' }}
            >
              ABOUT ME
            </span>
          </div>

          <AnimatedHeading
            text="Hey!"
            as="h2"
            className="text-preset-h2 mb-6 text-left"
          />

          <TextRevealScroll startOffset={92} endOffset={48} dimOpacity={0.22}>
            <p
              className="text-preset-body mb-5 text-[17px] md:text-[20px] leading-relaxed font-medium text-left"
              style={{ color: 'var(--ink)' }}
            >
              I'm Sachin, an Integrated M.Sc. AI & ML student working towards becoming a machine learning engineer.
            </p>
          </TextRevealScroll>

          <TextRevealScroll startOffset={92} endOffset={48} dimOpacity={0.22}>
            <p
              className="text-preset-body mb-8 text-[15px] md:text-[17px] leading-relaxed font-normal text-left"
              style={{ color: 'var(--muted)' }}
            >
              I have a strong interest in machine learning and software development. I enjoy exploring how intelligent models and well-built software can solve real-world problems. Through hands-on projects, I'm developing my skills in programming, model training, and artificial neural networks.
            </p>
          </TextRevealScroll>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ type: 'spring', damping: 24, stiffness: 150, delay: 0.2 }}
          >
            <ArrowButton href="#contact">Let's Connect</ArrowButton>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
