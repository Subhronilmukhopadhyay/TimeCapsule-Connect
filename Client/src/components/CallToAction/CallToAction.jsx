import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Powder from '../Shared/Powder';
import Reveal from '../Shared/Reveal';
import sunset from '../../assets/photos/girl-retriever-sunset.webp';
import styles from './CallToAction.module.css';

const CallToAction = () => {
  return (
    <section className={styles.cta}>
      <Powder shape="burst" color="var(--color-marigold)" className={styles.cloudOne} />
      <Powder shape="burst" color="var(--color-gulal)" className={styles.cloudTwo} />

      <Reveal className={styles.capsule}>
        <img
          src={sunset}
          alt="A girl holding the face of a happy golden retriever in golden evening light"
          loading="lazy"
          decoding="async"
        />
        <div className={styles.copy}>
          <h2>Something worth opening in ten years starts today</h2>
          <p>
            Create a capsule, invite the people who were there, and pick the day it opens.
            It takes a couple of minutes.
          </p>

          <div className={styles.actions}>
            <Link to="/register" className="tc-btn tc-btn-primary tc-btn-lg">
              Create a free account <ArrowRight size={19} />
            </Link>
            <Link to="/login" className="tc-btn tc-btn-glass tc-btn-lg">
              I already have one
            </Link>
          </div>

          <p className={styles.note}>No card required · Your drafts stay private</p>
        </div>
      </Reveal>
    </section>
  );
};

export default CallToAction;
