// src/components/NotFoundPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Backdrop from '../components/Shared/Backdrop';
import CapsuleArt from '../components/Shared/CapsuleArt';
import Logo from '../components/Shared/Logo';
import { lookNamed } from '../services/capsule-look';
import styles from '../styles/NotFoundPage.module.css';

const pop = (delay) => ({
  initial: { opacity: 0, y: 60, scale: 0.7 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { type: 'spring', stiffness: 220, damping: 16, delay },
});

const NotFoundPage = () => {
  return (
    <div className={styles.container}>
      <Backdrop mood="festive" />
      <header>
        <Link to="/" aria-label="TimeCapsule Connect, home"><Logo /></Link>
      </header>

      <main>
        {/* The zero is a capsule. */}
        <h1 className={styles.title} aria-label="404">
          <Motion.span className={styles.first} {...pop(0)}>4</Motion.span>
          <Motion.span className={styles.zero} {...pop(0.12)}>
            <CapsuleArt state="sealed" look={lookNamed('sunrise')} lively />
          </Motion.span>
          <Motion.span className={styles.last} {...pop(0.24)}>4</Motion.span>
        </h1>
        <p className={styles.status}>Page not found</p>
        <p className={styles.message}>The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="tc-btn tc-btn-primary tc-btn-lg">
          <ArrowLeft size={20} strokeWidth={2.4} /> Back to home
        </Link>
      </main>
    </div>
  );
};

export default NotFoundPage;
