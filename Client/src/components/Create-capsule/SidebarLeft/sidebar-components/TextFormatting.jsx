import React from 'react';
import { Bold, Italic, List, ListOrdered, Quote, Strikethrough, Underline } from 'lucide-react';
import { useSlate } from 'slate-react';
import { toggleMark, toggleBlock, isMarkActive, isBlockActive } from '../../../../services/editor-utils';
import styles from './TextFormatting.module.css';

/** Every kind of text, shown the way it looks on the page. */
const BLOCKS = [
  { format: 'heading-one', label: 'Heading 1', look: styles.heading1 },
  { format: 'heading-two', label: 'Heading 2', look: styles.heading2 },
  { format: 'heading-three', label: 'Heading 3', look: styles.heading3 },
  { format: 'paragraph', label: 'Normal text' },
  { format: 'block-quote', label: 'Quote', look: styles.quote, icon: Quote },
  { format: 'code-block', label: 'Code', look: styles.code },
  { format: 'bulleted-list', label: 'Bullets', icon: List },
  { format: 'numbered-list', label: 'Numbers', icon: ListOrdered },
];

const MARKS = [
  { format: 'bold', label: 'Bold', icon: Bold },
  { format: 'italic', label: 'Italic', icon: Italic },
  { format: 'underline', label: 'Underline', icon: Underline },
  { format: 'strikethrough', label: 'Strikethrough', icon: Strikethrough },
];

const BlockButton = ({ block }) => {
  const editor = useSlate();
  const active = isBlockActive(editor, block.format);

  return (
    <button 
      type="button"
      className={`${styles.blockBtn} ${block.look ?? ''} ${active ? styles.active : ''}`} 
      aria-pressed={active}
      onMouseDown={(e) => {
        e.preventDefault();
        toggleBlock(editor, block.format);
      }}
    >
      {block.icon && <block.icon size={16} aria-hidden="true" />}
      {block.label}
    </button>
  );
};

const MarkButton = ({ mark }) => {
  const editor = useSlate();
  const active = isMarkActive(editor, mark.format);

  return (
    <button 
      type="button"
      className={`${styles.markBtn} ${active ? styles.active : ''}`} 
      title={mark.label}
      aria-label={mark.label}
      aria-pressed={active}
      onMouseDown={(e) => {
        e.preventDefault();
        toggleMark(editor, mark.format);
      }}
    >
      <mark.icon size={18} strokeWidth={2.4} />
    </button>
  );
};

const TextFormatting = () => (
  <section>
    <h2>Text</h2>
    <div className={styles.blocks}>
      {BLOCKS.map((block) => <BlockButton key={block.format} block={block} />)}
    </div>
    <div className={styles.marks}>
      {MARKS.map((mark) => <MarkButton key={mark.format} mark={mark} />)}
    </div>
  </section>
);

export default TextFormatting;
