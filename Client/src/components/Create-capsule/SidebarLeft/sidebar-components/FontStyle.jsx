// components/create-capsule/sidebar/FontStyle.jsx
import React from 'react';
import { useSlate } from 'slate-react';
import { markValue, setMark } from '../../../../services/editor-utils';
import styles from './FontStyle.module.css';

const DEFAULT_SIZE = 16;

/** Shows and changes the font of the selected text, or of what is typed next. */
const FontStyle = () => {
  const editor = useSlate();
  const fontFamily = markValue(editor, 'fontFamily') ?? '';
  const fontSize = Number.parseInt(markValue(editor, 'fontSize'), 10) || DEFAULT_SIZE;

  return (
    <div className={styles.toolSection}>
      <h3>Font Style</h3>

      <select
        className={styles.actionBtn}
        aria-label="Font"
        value={fontFamily}
        onChange={(event) => setMark(editor, 'fontFamily', event.target.value)}
      >
        <option value="">Default</option>
        <option value="Arial, sans-serif">Sans</option>
        <option value="Georgia, serif">Serif</option>
        <option value="Consolas, monospace">Monospace</option>
        <option value="'Comic Sans MS', cursive">Handwriting</option>
      </select>

      <div className={styles.sizeControl}>
        <label className={styles.sizeLabels} htmlFor="font-size">
          <span>Size</span>
          <span>{fontSize}px</span>
        </label>
        <input
          type="range"
          id="font-size"
          min="8"
          max="72"
          value={fontSize}
          className={styles.sizeRange}
          onChange={(event) => setMark(editor, 'fontSize', `${event.target.value}px`)}
        />
      </div>
    </div>
  );
};

export default FontStyle;
