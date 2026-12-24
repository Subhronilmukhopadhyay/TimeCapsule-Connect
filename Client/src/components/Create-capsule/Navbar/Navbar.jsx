// components/create-capsule/Navbar/NavBar.jsx
import { Link } from 'react-router-dom';
import React from 'react';
import { Activity, Eye, Lock, SlidersHorizontal } from 'lucide-react';
import { useEditor } from '../../../services/EditorContext';
import { LogoMark } from '../../Shared/Logo';
import Powder from '../../Shared/Powder';
import LiveMenu from './LiveMenu';
import styles from './NavBar.module.css';

const NavBar = ({ onPreview, onLock, onToggleTools, onTogglePeople }) => {
  const { title, setTitle, isOwner } = useEditor();

  return (
    <nav className={styles.navbar}>
      <span className={styles.clouds}>
        <Powder shape="burst" color="var(--color-jamun)" className={styles.leftCloud} />
        <Powder shape="burst" color="var(--color-gulal)" className={styles.rightCloud} />
      </span>

      <Link to="/" className={styles.logo} aria-label="TimeCapsule">
        <LogoMark size={36} />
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

      <div className={styles.actions}>
        <button type="button" className={`tc-btn tc-btn-glass ${styles.drawerButton}`} onClick={onToggleTools} aria-label="Fonts, colors and media">
          <SlidersHorizontal size={19} />
          <span className={styles.narrow}>Tools</span>
        </button>
        <button type="button" className={`tc-btn tc-btn-glass ${styles.drawerButton}`} onClick={onTogglePeople} aria-label="People and activity">
          <Activity size={19} />
        </button>

        <LiveMenu />

        <button type="button" className={`tc-btn tc-btn-glass ${styles.button}`} onClick={onPreview} title="Preview">
          <Eye size={19} />
          <span className={styles.wide}>Preview</span>
        </button>
      </div>

      {isOwner && (
        <button type="button" className={`tc-btn tc-btn-primary ${styles.button} ${styles.lockBtn}`} onClick={onLock} title="Lock capsule">
          <Lock size={18} strokeWidth={2.4} />
          <span className={styles.wide}>Lock capsule</span>
        </button>
      )}
    </nav>
  );
};

export default NavBar;
