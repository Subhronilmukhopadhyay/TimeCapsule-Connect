// components/create-capsule/Navbar/NavBar.jsx
import { Link } from 'react-router-dom';
import React from 'react';
import { useEditor } from '../../../services/EditorContext';
import LiveMenu from './LiveMenu';
import styles from './NavBar.module.css';

const NavBar = ({ onPreview, onLock, onToggleTools, onTogglePeople }) => {
  const { title, setTitle, isOwner } = useEditor();

  return (
    <nav className={styles.navbar}>
      <div className={styles.navLeft}>
        <button type="button" className={styles.drawerButton} onClick={onToggleTools} aria-label="Fonts, colors and media">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <Link to="/" className={styles.logo} aria-label="TimeCapsule">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <span className={styles.wide}>TimeCapsule</span>
        </Link>

        <input
          type="text"
          id="capsule-name"
          placeholder="Untitled Capsule"
          aria-label="Title"
          maxLength={200}
          className={styles.capsuleName}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>

      <div className={styles.navRight}>
        <LiveMenu />

        <button type="button" className={`${styles.capsuleBtn} ${styles.previewBtn}`} onClick={onPreview} title="Preview">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
          </svg>
          <span className={styles.wide}>Preview</span>
        </button>

        {isOwner && (
          <button type="button" className={`${styles.capsuleBtn} ${styles.lockBtn}`} onClick={onLock} title="Lock capsule">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM15.1 8H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
            </svg>
            <span className={styles.wide}>Lock Capsule</span>
          </button>
        )}

        <button type="button" className={styles.drawerButton} onClick={onTogglePeople} aria-label="People and activity">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
        </button>
      </div>
    </nav>
  );
};

export default NavBar;
