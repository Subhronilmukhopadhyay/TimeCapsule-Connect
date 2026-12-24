import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../Shared/Logo';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { href: '#moments', label: 'Moments' },
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#stories', label: 'Stories' },
  { href: '#faq', label: 'FAQ' },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <a href="#hero" className={styles.logo} onClick={close}>
          <Logo />
        </a>

        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`} id="site-menu">
          <ul className={styles.navList}>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={close}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className={styles.navActions}>
            <Link to="/login" className={styles.loginLink} onClick={close}>
              Log in
            </Link>
            <Link to="/register" className="tc-btn tc-btn-primary tc-btn-sm" onClick={close}>
              Get started
            </Link>
          </div>
        </nav>

        <button
          type="button"
          className={styles.menuToggle}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
