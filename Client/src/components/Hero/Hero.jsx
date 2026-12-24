import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Lock, MapPin, User } from 'lucide-react';
import Countdown from '../Shared/Countdown';
import Powder from '../Shared/Powder';
import { nextYearly } from '../../services/dates';
import family from '../../assets/photos/hero-family.webp';
import familySmall from '../../assets/photos/hero-family-small.webp';
import styles from './Hero.module.css';

/** Sample capsules floating around the big one. Their dates come round every year. */
const CAPSULE_PREVIEWS = [
  { title: "Ram's 30th", opens: '2032-03-14T00:00:00', detail: 'Goa · 6 people', icon: MapPin, tint: 'sunrise' },
  { title: 'Class of 2025', opens: '2035-06-01T00:00:00', detail: 'Campus quad · 41 people', icon: Lock, tint: 'lagoon' },
  { title: 'Letter to future me', opens: '2030-09-09T00:00:00', detail: 'Just me', icon: User, tint: 'dusk' },
];

const STATS = [
  { value: '2 GB', label: 'for every file' },
  { value: 'Real-time', label: 'co-editing' },
  { value: 'Time + place', label: 'unlock rules' },
];

const OPENED_KEY = 'tc-hero-opened';

/** The capsule only opens itself once per visit. Private windows may refuse storage. */
const openedBefore = () => {
  try {
    return Boolean(sessionStorage.getItem(OPENED_KEY));
  } catch {
    return false;
  }
};

/** Starts again for the next year when it reaches zero. */
const YearlyCountdown = ({ from }) => {
  const [to, setTo] = useState(() => nextYearly(from));
  return <Countdown to={to} size="sm" onDone={() => setTo(nextYearly(from))} />;
};

const Hero = () => {
  const calm = useReducedMotion();
  const [opening] = useState(() => !openedBefore());
  const plays = opening && !calm;
  // On a wide screen the words lie on the capsule, so they wait until it is open.
  const [overlaid] = useState(() => window.matchMedia('(min-width: 901px)').matches);

  useEffect(() => {
    try {
      sessionStorage.setItem(OPENED_KEY, '1');
    } catch {
      // It simply opens again next time.
    }
  }, []);

  const rise = (order) => ({
    initial: { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: (plays && overlaid ? 1 : 0.1) + order * 0.09, ease: [0.2, 0.9, 0.25, 1] },
  });

  return (
    <section className={styles.hero} id="hero">
      <div className={styles.stage}>
        <div className={styles.capsule}>
          <Powder shape="plume" color="var(--color-jamun)" className={styles.glowOne} />
          <Powder shape="burst" color="var(--color-gulal)" className={styles.glowTwo} />

          <picture>
            <source media="(max-width: 900px)" srcSet={familySmall} />
            <Motion.img
              className={styles.photo}
              src={family}
              alt="Two laughing women open their arms as a toddler and a leaping dog run towards them in an autumn park"
              fetchPriority="high"
              initial={plays ? { scale: 1.14 } : false}
              animate={{ scale: 1 }}
              transition={{ duration: 2, delay: 0.5, ease: [0.2, 0.9, 0.25, 1] }}
            />
          </picture>
          <span className={styles.gloss} />

          {plays && (
            <div aria-hidden="true">
              <Motion.span
                className={`${styles.shell} ${styles.shellLeft}`}
                animate={{ x: '-106%' }}
                transition={{ duration: 1.15, delay: 0.6, ease: [0.76, 0, 0.2, 1] }}
              />
              <Motion.span
                className={`${styles.shell} ${styles.shellRight}`}
                animate={{ x: '106%' }}
                transition={{ duration: 1.15, delay: 0.6, ease: [0.76, 0, 0.2, 1] }}
              />
              <Motion.span
                className={styles.shellLock}
                initial={{ x: '-50%', y: '-50%' }}
                animate={{ scale: [1, 1.18, 0], opacity: [1, 1, 0] }}
                transition={{ duration: 0.75, delay: 0.15, times: [0, 0.45, 1] }}
              >
                <Lock size={34} strokeWidth={2.4} />
              </Motion.span>
            </div>
          )}
        </div>

        <div className={styles.copy}>
          <Motion.span className={styles.eyebrow} {...rise(0)}>
            <span className={`tc-live-dot ${styles.eyebrowDot}`} />
            Sealed today. Opened when it matters.
          </Motion.span>

          <Motion.h1 className={styles.title} {...rise(1)}>
            Preserve your memories, <span className={styles.titleAccent}>unlock your legacy</span>
          </Motion.h1>

          <Motion.p className={styles.subtitle} {...rise(2)}>
            Write it together, seal it with a date and a place, and let it wait. TimeCapsule
            Connect keeps your photos, videos and words until the exact moment you chose
            to relive them.
          </Motion.p>

          <Motion.div className={styles.actions} {...rise(3)}>
            <Link to="/register" className="tc-btn tc-btn-primary tc-btn-lg">
              Create your first capsule
              <ArrowRight size={19} />
            </Link>
            <a href="#how-it-works" className={`tc-btn tc-btn-lg ${styles.secondaryCta}`}>
              See how it works
            </a>
          </Motion.div>
        </div>

        <div aria-hidden="true">
          {CAPSULE_PREVIEWS.map((capsule, index) => (
            <Motion.div className={`${styles.chipSpot} ${styles[`spot${index + 1}`]}`} key={capsule.title} {...rise(4 + index)}>
              <div className={styles.chip}>
                <span className={`${styles.chipIcon} ${styles[capsule.tint]}`}>
                  <capsule.icon size={19} strokeWidth={2.4} />
                </span>
                <span className={styles.chipText}>
                  <strong>{capsule.title}</strong>
                  <span>{capsule.detail}</span>
                </span>
                <YearlyCountdown from={capsule.opens} />
              </div>
            </Motion.div>
          ))}
        </div>
      </div>

      <ul className={styles.stats}>
        {STATS.map((stat) => (
          <li key={stat.label}>
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Hero;
