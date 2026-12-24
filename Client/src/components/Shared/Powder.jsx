import styles from './Powder.module.css';

/**
 * A cloud of Holi powder. The picture is only a mask, so one small file does for
 * every colour. Place it with a class or a style on something `relative`, and cut
 * it off with `overflow: clip`: a `hidden` box could still be scrolled by a focus.
 */
const Powder = ({ shape = 'burst', color, className = '', style }) => (
  <span
    aria-hidden="true"
    className={`${styles.powder} ${shape === 'plume' ? styles.plume : styles.burst} ${className}`}
    style={{ background: color, ...style }}
  />
);

export default Powder;
