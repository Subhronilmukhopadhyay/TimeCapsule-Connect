import { useEffect, useRef } from 'react';
import { motion as Motion } from 'framer-motion';
import styles from './Modals.module.css';

const REACHABLE = 'a[href], button:not(:disabled), input:not(:disabled), [tabindex="0"]';

/**
 * A window over the editor. The keyboard stays inside while it is open and goes
 * back to where it was afterwards. Escape closes it, unless it `isBusy`.
 */
const Dialog = ({ label, isBusy = false, onClose, className = '', children }) => {
  const boxRef = useRef(null);

  useEffect(() => {
    const before = document.activeElement;
    boxRef.current.focus();
    return () => before?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && !isBusy) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isBusy, onClose]);

  const keepInside = (event) => {
    if (event.key !== 'Tab') return;
    const all = [...boxRef.current.querySelectorAll(REACHABLE)].filter((node) => node.offsetParent);
    const isAtEnd = event.shiftKey
      ? document.activeElement === all[0] || document.activeElement === boxRef.current
      : document.activeElement === all.at(-1);
    if (!isAtEnd) return;
    event.preventDefault();
    all.at(event.shiftKey ? -1 : 0)?.focus();
  };

  return (
    <Motion.div
      className={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Motion.div
        ref={boxRef}
        className={`${styles.box} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onKeyDown={keepInside}
        initial={{ y: 40, scale: 0.94 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 24, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      >
        {children}
      </Motion.div>
    </Motion.div>
  );
};

export default Dialog;
