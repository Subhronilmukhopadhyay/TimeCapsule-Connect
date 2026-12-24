import Powder from './Powder';
import styles from './Backdrop.module.css';

/**
 * Colour behind a whole page. "calm" is for pages people work in, "festive" for
 * the ones that greet them, and "night" is dark: for a sealed capsule, and for
 * reading in the evening. It stays put while the page scrolls over it.
 */
const Backdrop = ({ mood = 'calm' }) => (
  <div className={`${styles.backdrop} ${styles[mood]}`} aria-hidden="true">
    <Powder shape="plume" color="var(--color-marigold)" className={styles.first} />
    <Powder shape="burst" color="var(--color-gulal)" className={styles.second} />
    <Powder shape="plume" color="var(--color-neel)" className={styles.third} />
    <Powder shape="burst" color="var(--color-peacock)" className={styles.fourth} />
    <Powder shape="burst" color="var(--color-jamun)" className={styles.fifth} />
  </div>
);

export default Backdrop;
