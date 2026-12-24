import React, { useEffect, useRef, useState } from 'react';
import { useEditor } from '../../../services/EditorContext';
import styles from './NavBar.module.css';

/** Turns live editing on and off, and hands out the link to join. */
const LiveMenu = () => {
  const { capsuleId, isOwner, isLive, isOnline, isSwitching, people, setLive } = useEditor();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const menuRef = useRef(null);
  const linkRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const onPress = (event) => {
      if (!menuRef.current?.contains(event.target)) setIsOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const change = async (on) => {
    setError('');
    try {
      await setLive(on);
    } catch (problem) {
      setError(problem.message);
    }
  };

  const link = `${window.location.origin}/create-capsule/${capsuleId}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    } catch {
      linkRef.current.select(); // the browser does not allow it; the person can copy it
    }
  };

  return (
    <div className={styles.collaborationContainer} ref={menuRef}>
      <button
        type="button"
        className={`${styles.collaborationButton} ${isLive ? styles.active : ''}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
        <span className={styles.wide}>{isLive ? 'Live' : 'Write together'}</span>
        {isLive && (
          <>
            <span className={styles.collaboratorCount}>{people.length}</span>
            <span
              className={`${styles.connectionStatus} ${isOnline ? styles.connected : styles.disconnected}`}
              title={isOnline ? 'Connected' : 'Reconnecting'}
            />
          </>
        )}
      </button>

      {isOpen && (
        <div className={styles.collaborationMenu}>
          <h4>Live editing</h4>
          <p className={styles.menuDescription}>
            {isLive
              ? 'Everyone who is signed in and has this link can edit now.'
              : 'Write at the same time as others. Anyone who is signed in and has the link can edit while it is on.'}
          </p>
          {isLive && (
            <div className={styles.shareRow}>
              <input ref={linkRef} readOnly value={link} aria-label="Link to join" onFocus={(event) => event.target.select()} />
              <button type="button" className={styles.enableButton} onClick={copy}>{isCopied ? 'Copied' : 'Copy link'}</button>
            </div>
          )}
          {error && <p className={styles.menuError} role="alert">{error}</p>}
          {isOwner && (
            <button
              type="button"
              className={isLive ? styles.cancelButton : styles.enableButton}
              disabled={isSwitching}
              onClick={() => change(!isLive)}
            >
              {isSwitching ? 'One moment...' : isLive ? 'Turn off live editing' : 'Turn on live editing'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default LiveMenu;
