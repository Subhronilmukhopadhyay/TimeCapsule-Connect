import React, { useEffect, useState } from 'react';
import { useEditor } from '../../../services/EditorContext';
import ReadOnlyCapsule from '../Content/ReadOnlyCapsule';
import styles from './Modals.module.css';

const PreviewModal = ({ onClose }) => {
  const { title, editor } = useEditor();
  const [content] = useState(() => editor.children);

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className={`${styles.modalOverlay} ${styles.previewModal}`}>
      <div className={styles.modalContent} role="dialog" aria-modal="true" aria-label="Preview">
        <div className={styles.modalHeader}>
          <h2>{title || 'Untitled Capsule'}</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className={styles.previewContent}>
          <ReadOnlyCapsule content={content} />
        </div>
        <div className={styles.modalFooter}>
          <button className={styles.primaryBtn} onClick={onClose}>Close Preview</button>
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;
