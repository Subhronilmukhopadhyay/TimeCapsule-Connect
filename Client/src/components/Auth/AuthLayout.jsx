import { Link } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import Backdrop from '../Shared/Backdrop';
import Logo from '../Shared/Logo';
import styles from './AuthLayout.module.css';

/** Where the three windows sit in the view, as parts of its width and height. */
const WINDOWS = [
  { left: 0, width: 0.32, top: 0.11, height: 0.76 },
  { left: 0.32, width: 0.43, top: 0, height: 1 },
  { left: 0.75, width: 0.25, top: 0.2, height: 0.68 },
];

/**
 * Signing in and signing up: a form beside one photo, seen through three
 * capsules. `focus` keeps faces clear of the gaps between them, and `windows`
 * replaces the usual three where they would hide somebody.
 */
const AuthLayout = ({ title, subtitle, wide = false, photo, children }) => (
  <div className={`${styles.page} ${wide ? styles.wide : ''}`}>
    <Backdrop mood="festive" />

    <main className={styles.panel}>
      <Link to="/" className={styles.logo} aria-label="TimeCapsule Connect, home">
        <Logo />
      </Link>
      <div className={styles.card}>
        <h1 className="tc-title">{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
        {children}
      </div>
    </main>

    <aside className={styles.scene}>
      <div className={styles.view} role="img" aria-label={photo.alt}>
        {(photo.windows ?? WINDOWS).map(({ left, width, top, height }, index) => (
          <Motion.span
            key={left}
            className={styles.window}
            style={{ '--left': left, '--width': width, '--top': top, '--height': height }}
            initial={{ clipPath: 'inset(46% 0% 46% 0% round 999px)', opacity: 0 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0% round 999px)', opacity: 1 }}
            transition={{ duration: 1.1, delay: 0.1 + index * 0.14, ease: [0.7, 0, 0.15, 1] }}
          >
            <img src={photo.src} alt="" style={{ '--focus': photo.focus, '--focus-small': photo.focusSmall }} />
          </Motion.span>
        ))}
        <Motion.span
          className={styles.tag}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.1 }}
        >
          <span className={styles.tagIcon}><Lock size={18} strokeWidth={2.5} /></span>
          <span>
            <strong>{photo.title}</strong>
            Opens in {photo.opens}
          </span>
        </Motion.span>
      </div>
    </aside>
  </div>
);

export default AuthLayout;
