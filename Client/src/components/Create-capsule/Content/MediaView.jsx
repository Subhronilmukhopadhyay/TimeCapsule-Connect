import React, { useEffect, useState } from 'react';
import { mediaSrc } from '../../../services/media-url';
import styles from './Page.module.css';

/** Google Drive needs a moment before it can show a file that was just uploaded. */
const RETRY_MS = [2000, 5000, 10000];

const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unit]}`;
};

const FileCard = ({ element, src }) => (
  <a
    className={styles.fileAttachment}
    href={src}
    download={element.name || 'file'}
    target="_blank"
    rel="noopener noreferrer"
    draggable={false}
  >
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
    <span className={styles.fileMeta}>
      <span className={styles.fileName}>{element.name || 'Attachment'}</span>
      {element.size ? <span className={styles.fileSize}>{formatBytes(element.size)}</span> : null}
    </span>
  </a>
);

const Player = ({ element, src, isSized, hasShape }) => {
  const [failures, setFailures] = useState(0);
  const [isWaiting, setIsWaiting] = useState(false);

  useEffect(() => {
    if (!isWaiting || failures > RETRY_MS.length) return;
    const timer = setTimeout(() => setIsWaiting(false), RETRY_MS[failures - 1]);
    return () => clearTimeout(timer);
  }, [isWaiting, failures]);

  const handleError = () => {
    setFailures((count) => count + 1);
    setIsWaiting(true);
  };

  if (isWaiting) {
    return (
      <div className={styles.mediaError}>
        <strong>{element.name || 'Media'}</strong>
        {failures <= RETRY_MS.length ? (
          <span>Loading…</span>
        ) : (
          <span>
            This file could not be loaded.{' '}
            <button type="button" className={styles.retry} onClick={() => setIsWaiting(false)}>Try again</button>
          </span>
        )}
      </div>
    );
  }

  const style = {
    display: 'block',
    width: isSized ? '100%' : 'auto',
    height: hasShape ? '100%' : 'auto',
    maxWidth: '100%',
    // The shape was chosen on purpose, so the media fills it.
    objectFit: 'fill',
  };

  switch (element.type) {
    case 'image':
      return (
        <img
          src={src}
          alt={element.caption || element.name || 'Picture'}
          style={style}
          className={styles.mediaImage}
          draggable={false}
          onError={handleError}
        />
      );
    case 'video':
      return (
        <video controls preload="metadata" src={src} style={style} className={styles.mediaVideo} onError={handleError} />
      );
    default:
      return (
        <div className={styles.audioCard}>
          <div className={styles.audioTitle}>{element.name || 'Audio clip'}</div>
          <audio controls preload="metadata" src={src} style={{ width: '100%' }} onError={handleError} />
        </div>
      );
  }
};

/**
 * Shows a picture, video, audio clip or file.
 *
 * @param {object} props
 * @param {object} props.element
 * @param {boolean} props.isSized - fills the width it is given
 * @param {boolean} props.hasShape - fills the height it is given too
 */
const MediaView = ({ element, isSized, hasShape }) => {
  const src = mediaSrc(element);
  return (
    <div className={styles.mediaView} style={hasShape ? { height: '100%' } : undefined}>
      {element.type === 'file' ? (
        <FileCard element={element} src={src} />
      ) : (
        // A new address starts afresh, also after an earlier one failed.
        <Player key={src} element={element} src={src} isSized={isSized} hasShape={hasShape} />
      )}
    </div>
  );
};

export default MediaView;
