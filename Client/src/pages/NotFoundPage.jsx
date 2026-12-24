// src/components/NotFoundPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import Lottie from 'lottie-react';
import animationData from '../assets/404-animation.json'; // Ensure the path is correct
import styles from '../styles/NotFoundPage.module.css';

const NotFoundPage = () => {
  return (
    <div className={styles.container}>
      <Motion.div
        className={styles.card}
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Lottie
          animationData={animationData}
          loop={true}
          style={{ height: 200, marginBottom: '1rem' }}
        />
        <Motion.h1
          className={styles.title}
          initial={{ scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          404
        </Motion.h1>
        <Motion.p
          className={styles.status}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Page Not Found
        </Motion.p>
        <Motion.p
          className={styles.message}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          The page you're looking for doesn't exist or has been moved.
        </Motion.p>
        <Motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link to="/" className={styles.button}>
            ⬅ Back to Home
          </Link>
        </Motion.div>
      </Motion.div>
    </div>
  );
};

export default NotFoundPage;
