import React from 'react';
import TextRevealScroll from './TextRevealScroll';

const philosophyItems = [
  {
    title: 'Curious about machine learning.',
    subtitle:
      "Passionate about software. I'm learning to turn ideas into intelligent systems through programming and research.",
  },
  {
    title: 'Hands-on model training.',
    subtitle:
      'Building practical AI solutions with Python, Artificial Neural Networks, and Computer Vision.',
  },
  {
    title: 'From theory to real-world impact.',
    subtitle:
      'Crafting scalable, reliable software that solves tangible engineering and industry problems.',
  },
];

export default function QuoteSection() {
  return (
    <section className="relative w-full py-14 sm:py-20 bg-transparent transition-colors duration-500">
      <div className="section-padding">
        <div className="max-w-[820px] flex flex-col gap-10 sm:gap-12 text-left items-start">
          {philosophyItems.map((item, idx) => (
            <TextRevealScroll
              key={idx}
              startOffset={92}
              endOffset={48}
              dimOpacity={0.2}
            >
              <div className="w-full text-left border-l-2 pl-5 sm:pl-6" style={{ borderColor: 'var(--accent-crimson)' }}>
                <h3
                  className="text-2xl sm:text-3xl md:text-4xl font-bold leading-[1.15] tracking-tight text-left mb-2.5"
                  style={{
                    fontFamily: "'Archivo', 'Inter', sans-serif",
                    color: 'var(--ink)',
                  }}
                >
                  {item.title}
                </h3>

                <p
                  className="text-[15px] sm:text-[17px] leading-relaxed text-left max-w-[62ch]"
                  style={{ color: 'var(--muted)' }}
                >
                  {item.subtitle}
                </p>
              </div>
            </TextRevealScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
