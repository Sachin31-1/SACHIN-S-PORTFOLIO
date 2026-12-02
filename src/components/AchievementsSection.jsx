import React from 'react';
import AnimatedHeading from './AnimatedHeading';
import MilestoneScroll from './MilestoneScroll';

const achievements = [
  {
    date: 'Feb 26',
    tag: 'Runner-Up',
    title: 'SNS Paper Presentation',
    description:
      'Presented research on Statistical Quality Control (SQC) for the Textile Industry, applying statistical process control charts and automated defect inspection.',
    image: '/images/achievement-sqc-presentation.jpg',
    link: 'https://github.com/Sachin31-1/STATISTICAL-QUALITY-CONTROL-FOR-TEXTILE',
  },
  {
    date: 'Aug 26',
    tag: 'Winner',
    title: 'KPRIET Ignitron-Jarvis',
    description:
      '24-hour hackathon winner — built Trace AI, an intelligent compliance monitoring agent for auditing company policies and regulatory workflows.',
    image: '/images/trace-thumbnail.jpg',
    link: 'https://github.com/hayk015/TRACE',
  },
  {
    date: 'Sep 26',
    tag: 'Runner-Up',
    title: 'IEEE Tech Sculpt',
    description:
      'Developed an IoT-ANN LPG Gas Leak & Smoke Detection System for real-time hazard prediction and safety alerting.',
    image: '/images/lpg-detector-custom.jpg',
    link: 'https://github.com/Nimaai2007/Gas-leak-Smoke-detector',
  },
];

export default function AchievementsSection() {
  return (
    <section
      id="achievements"
      className="relative w-full py-16 md:py-24 bg-transparent transition-colors duration-500"
    >
      <div className="section-padding flex flex-col gap-8 md:gap-12">
        {/* Label */}
        <div className="flex items-center gap-2">
          <span
            className="font-semibold text-xs tracking-wider uppercase"
            style={{ color: 'var(--accent-crimson)' }}
          >
            —
          </span>
          <span
            className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.22em]"
            style={{ fontFamily: "'Archivo', sans-serif", color: 'var(--accent-crimson)' }}
          >
            HONORS & AWARDS
          </span>
        </div>

        <AnimatedHeading
          text="Achievements"
          as="h2"
          className="text-preset-h2 text-left"
        />

        <MilestoneScroll milestones={achievements} mediaHeight={340} stepHeight={220} />
      </div>
    </section>
  );
}
