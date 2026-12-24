import React, { useState } from 'react';
import { Eye, X } from 'lucide-react';
import { useEditor } from '../../../services/EditorContext';
import ReadOnlyCapsule from '../Content/ReadOnlyCapsule';
import Dialog from './Dialog';
import styles from './Modals.module.css';

const PreviewModal = ({ onClose }) => {
  const { title, editor } = useEditor();
  const [content] = useState(() => editor.children);

  return (
    <Dialog label="Preview" onClose={onClose} className={styles.preview}>
      <header className={styles.previewBar}>
        <Eye size={20} aria-hidden="true" />
        <span className={styles.previewLabel}>This is how it will be read</span>
        <button type="button" className="tc-btn tc-btn-glass tc-btn-sm" onClick={onClose}>
          <X size={17} strokeWidth={2.6} /> Close preview
        </button>
      </header>
      <div className={styles.previewContent} tabIndex={0} role="region" aria-label="The capsule">
        <h2>{title || 'Untitled Capsule'}</h2>
        <ReadOnlyCapsule content={content} />
      </div>
    </Dialog>
  );
};

export default PreviewModal;
