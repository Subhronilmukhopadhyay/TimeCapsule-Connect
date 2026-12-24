import React, { useRef } from 'react';
import { FileText, ImagePlus, Music, Video } from 'lucide-react';
import { useSlate } from 'slate-react';
import { insertFiles } from '../../../../services/uploads';
import styles from './MediaInsert.module.css';

const MEDIA = [
  { type: 'image', label: 'Picture', icon: ImagePlus, accept: 'image/*', color: 'var(--tc-fill-gulal)' },
  { type: 'video', label: 'Video', icon: Video, accept: 'video/*', color: 'var(--tc-fill-jamun)' },
  { type: 'audio', label: 'Audio', icon: Music, accept: 'audio/*', color: 'var(--tc-fill-marigold)' },
  {
    type: 'file',
    label: 'File',
    icon: FileText,
    accept: '.pdf,.doc,.docx,.txt,.rtf,.md,.csv,.xls,.xlsx,.ppt,.pptx,.zip',
    color: 'var(--tc-fill-peacock)',
  },
];

const MediaButton = ({ media }) => {
  const editor = useSlate();
  const fileInputRef = useRef(null);

  const handleInsert = () => {
    // Trigger file input click to open file dialog
    fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    insertFiles(editor, event.target.files || [], media.type);

    // Reset so picking the same file twice still fires a change event.
    event.target.value = null;
  };

  return (
    <>
      <button className={styles.tile} style={{ background: media.color }} onClick={handleInsert} type="button">
        <media.icon size={24} strokeWidth={2.1} aria-hidden="true" />
        {media.label}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={media.accept}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
    </>
  );
};

const MediaInsert = () => (
  <section>
    <h2>Add to your capsule</h2>
    <div className={styles.tiles}>
      {MEDIA.map((media) => <MediaButton key={media.type} media={media} />)}
    </div>
  </section>
);

export default MediaInsert;
