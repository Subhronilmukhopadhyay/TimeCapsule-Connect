import { useEffect } from 'react';
import { formatOpeningDay, timeLeft } from '../../services/dates';
import { useNow } from '../../services/useNow';
import styles from './Countdown.module.css';

/** Digits get cells of one width each, so nothing shifts while they change. */
const Digits = ({ value }) =>
  String(value)
    .padStart(2, '0')
    .split('')
    .map((digit, index, all) => (
      <span className={styles.cell} key={all.length - index}>
        <span className={styles.digit} key={digit}>{digit}</span>
      </span>
    ));

/**
 * The time left until `to`, ticking. Years are only shown when there are any.
 * `size` is "sm", "md" or "lg"; `onInk` is for dark surfaces.
 */
const Countdown = ({ to, size = 'md', onInk = false, onDone }) => {
  const { done, years, days, hours, minutes, seconds } = timeLeft(to, useNow());

  useEffect(() => {
    if (done) onDone?.();
    // Only the moment itself matters, not a new function from the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const units = [
    ...(years > 0 ? [[years, years === 1 ? 'year' : 'years']] : []),
    [days, days === 1 ? 'day' : 'days'],
    [hours, 'hrs'],
    [minutes, 'min'],
    [seconds, 'sec'],
  ];

  return (
    <div className={`${styles.countdown} ${styles[size]} ${onInk ? styles.onInk : ''}`} role="timer">
      <span className={styles.spoken}>Opens on {formatOpeningDay(to)}</span>
      {units.map(([value, label]) => (
        <span className={styles.unit} key={label} aria-hidden="true">
          <span className={styles.number}><Digits value={value} /></span>
          <span className={styles.label}>{label}</span>
        </span>
      ))}
    </div>
  );
};

export default Countdown;
