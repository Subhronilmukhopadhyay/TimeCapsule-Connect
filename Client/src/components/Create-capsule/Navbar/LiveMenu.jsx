import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Check, Copy, UsersRound } from 'lucide-react';
import { useEditor } from '../../../services/EditorContext';
import Avatar from '../../Shared/Avatar';
import styles from './NavBar.module.css';

const MAX_FACES = 3;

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
        className={`tc-btn tc-btn-glass ${styles.liveButton} ${isLive ? styles.active : ''}`}
        aria-expanded={isOpen}
        aria-label={isLive ? `Live editing, ${people.length} here` : 'Write together'}
        onClick={() => setIsOpen((open) => !open)}
      >
        {!isLive && (
          <>
            <UsersRound size={19} aria-hidden="true" />
            <span className={styles.wide}>Write together</span>
          </>
        )}
        {isLive && (
          <>
            <span
              className={`${styles.connectionStatus} ${isOnline ? styles.connected : styles.disconnected}`}
              title={isOnline ? 'Connected' : 'Reconnecting'}
            />
            <span className={styles.wide}>Live</span>
            <span className={styles.faces}>
              {people.slice(0, MAX_FACES).map(({ id, name }) => <Avatar key={id} id={id} name={name} size={27} />)}
            </span>
            {people.length > MAX_FACES && <span className={styles.collaboratorCount}>{people.length}</span>}
          </>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <Motion.div
            className={styles.collaborationMenu}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.14 } }}
            transition={{ type: 'spring', stiffness: 480, damping: 34 }}
          >
            <h2>Live editing</h2>
            <p className={styles.menuDescription}>
              {isLive
                ? 'Everyone who is signed in and has this link can edit now.'
                : 'Write at the same time as others. Anyone who is signed in and has the link can edit while it is on.'}
            </p>
            {isLive && (
              <div className={styles.shareRow}>
                <input ref={linkRef} readOnly value={link} aria-label="Link to join" onFocus={(event) => event.target.select()} />
                <button type="button" className="tc-btn tc-btn-ink tc-btn-sm" onClick={copy}>
                  {isCopied ? <Check size={16} /> : <Copy size={16} />} {isCopied ? 'Copied' : 'Copy link'}
                </button>
              </div>
            )}
            {error && <p className={styles.menuError} role="alert">{error}</p>}
            {isOwner && (
              <button
                type="button"
                className={`tc-btn w-full ${isLive ? 'tc-btn-light' : 'tc-btn-primary'}`}
                disabled={isSwitching}
                onClick={() => change(!isLive)}
              >
                {isSwitching ? 'One moment...' : isLive ? 'Turn off live editing' : 'Turn on live editing'}
              </button>
            )}
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LiveMenu;
