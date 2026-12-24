import React from 'react';
import { Quote } from 'lucide-react';
import Reveal from '../Shared/Reveal';
import styles from './Testimonials.module.css';

/**
 * Placeholder social proof. Swap these for real quotes before launch — the
 * names below are illustrative sample content, not actual customers.
 */
const testimonials = [
  {
    quote:
      'We started one for our daughter the week she was born. Her grandparents add to it every year, and none of us can open it until she turns eighteen.',
    author: 'Sample review',
    role: 'Family capsule',
    initials: 'FC',
    tint: 'gulal',
  },
  {
    quote:
      'Forty of us wrote into the same capsule on our last day of college. It unlocks on campus in 2035 — you have to physically be there to read it.',
    author: 'Sample review',
    role: 'Class capsule',
    initials: 'CC',
    tint: 'marigold',
  },
  {
    quote:
      'I write one letter to myself every New Year and seal it for a decade. Opening the first one last year was the strangest, best thing.',
    author: 'Sample review',
    role: 'Personal capsule',
    initials: 'PC',
    tint: 'neel',
  },
];

const Testimonials = () => {
  return (
    <section className={styles.testimonials} id="stories">
      <Reveal as="header" className={styles.head}>
        <h2 className="tc-title">What people are sealing away</h2>
        <p>A few of the ways capsules get used, from single letters to forty-person archives.</p>
      </Reveal>

      <div className={styles.grid}>
        {testimonials.map(({ quote, author, role, initials, tint }, index) => (
          <Reveal as="figure" className={`${styles.story} ${styles[tint]}`} delay={index * 0.09} key={quote}>
            <Quote className={styles.quoteMark} size={34} fill="currentColor" strokeWidth={0} aria-hidden="true" />
            <blockquote>{quote}</blockquote>
            <figcaption>
              <span className={styles.badge} aria-hidden="true">{initials}</span>
              <span>
                <strong>{author}</strong>
                {role}
              </span>
            </figcaption>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
