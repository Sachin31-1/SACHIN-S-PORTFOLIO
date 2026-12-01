import React from 'react';
import AnimatedHeading from './AnimatedHeading';
import LanyardSkills from './LanyardSkills';

const skills = [
  {
    title: 'Python',
    badge: 'PY',
    shortTag: 'PYTHON',
    domain: 'ML & Scripting',
    level: 'Core Stack',
    about:
      'Primary language for machine learning pipelines, data preprocessing, computer vision, and rapid AI prototyping.',
    categories: ['Programming', 'ML Development', 'Problem Solving'],
  },
  {
    title: 'Model Training',
    badge: 'ML',
    shortTag: 'TRAINING',
    domain: 'Machine Learning',
    level: 'AI / ML',
    about:
      'End-to-end supervised and unsupervised model training, hyperparameter tuning, validation, and performance evaluation.',
    categories: ['Machine Learning', 'Training', 'Evaluation'],
  },
  {
    title: 'C',
    badge: 'C',
    shortTag: 'C LANG',
    domain: 'Systems & Logic',
    level: 'Foundation',
    about:
      'Strong foundation in memory management, pointers, algorithms, and low-level procedural problem solving.',
    categories: ['C Programming', 'Fundamentals', 'Algorithms'],
  },
  {
    title: 'Web Development',
    badge: 'WEB',
    shortTag: 'WEB DEV',
    domain: 'Frontend & UI',
    level: 'Full-Stack',
    about:
      'Building responsive, interactive web interfaces and full-stack software dashboards for AI and IoT systems.',
    categories: ['Web Interfaces', 'Development', 'Software Projects'],
  },
  {
    title: 'Artificial Neural Networks',
    badge: 'ANN',
    shortTag: 'DEEP ML',
    domain: 'Deep Learning',
    level: 'Research',
    about:
      'Designing and training multi-layer neural architectures for pattern recognition, anomaly detection, and sensor prediction.',
    categories: ['ANN', 'Deep Learning', 'Pattern Recognition'],
  },
  {
    title: 'Java',
    badge: 'JV',
    shortTag: 'JAVA',
    domain: 'OOP & Software',
    level: 'Engineering',
    about:
      'Object-oriented software architecture, data structures, and structured application development.',
    categories: ['Java Programming', 'OOP', 'Software Development'],
  },
];

export default function SkillsSection() {
  return (
    <section
      id="services"
      className="relative w-full py-16 md:py-24 bg-transparent transition-colors duration-500"
    >
      <div className="section-padding flex flex-col gap-6 md:gap-8">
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
            EXPERTISE
          </span>
        </div>

        <AnimatedHeading
          text="Skills"
          as="h2"
          className="text-preset-h2 text-left"
        />

        {/* Clear at-a-glance list of core skills */}
        <div className="flex flex-col gap-3 text-left max-w-3xl">
          <p className="text-[15px] sm:text-[17px] leading-relaxed" style={{ color: 'var(--muted)' }}>
            Core technical stack spanning machine learning, neural networks, systems programming, and full-stack web engineering:
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            {skills.map((sk) => (
              <span
                key={sk.title}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border"
                style={{
                  borderColor: 'var(--card-border)',
                  backgroundColor: 'var(--surface-pill)',
                  color: 'var(--ink)',
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-crimson)' }}
                />
                <span>{sk.title}</span>
              </span>
            ))}
          </div>
        </div>

        <LanyardSkills skills={skills} />
      </div>
    </section>
  );
}
