import { useId } from 'react';
import styles from './Logo.module.css';

/** The capsule on its own, also drawn in `assets/favicon.svg`. */
export const LogoMark = ({ size = 34 }) => {
  const id = useId().replace(/[^\w-]/g, '');
  return (
    <svg className={styles.mark} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-warm`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ffb52e" />
          <stop offset="1" stopColor="#f02d7d" />
        </linearGradient>
        <linearGradient id={`${id}-cool`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8a4bff" />
          <stop offset="1" stopColor="#2f6bff" />
        </linearGradient>
      </defs>
      <g transform="rotate(38 20 20)">
        <path className={styles.lid} d="M9.6 18.6v-5.2a10.4 10.4 0 0 1 20.8 0v5.2Z" fill={`url(#${id}-warm)`} />
        <path className={styles.base} d="M9.6 21.4v5.2a10.4 10.4 0 0 0 20.8 0v-5.2Z" fill={`url(#${id}-cool)`} />
        <path
          className={styles.lid}
          d="M14 16.4v-3a6 6 0 0 1 3.3-5.3"
          fill="none"
          stroke="#fff"
          strokeOpacity=".9"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};

/** `onInk` is for dark surfaces, `short` leaves out the second word where it would not fit. */
const Logo = ({ onInk = false, short = false, size }) => (
  <span className={`${styles.logo} ${onInk ? styles.onInk : ''}`}>
    <LogoMark size={size} />
    <span className={styles.word}>
      TimeCapsule {!short && <span className={styles.second}>Connect</span>}
    </span>
  </span>
);

export default Logo;
