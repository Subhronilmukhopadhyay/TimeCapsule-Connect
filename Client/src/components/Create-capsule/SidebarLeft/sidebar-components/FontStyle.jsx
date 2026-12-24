// components/create-capsule/sidebar/FontStyle.jsx
import React from 'react';
import { useSlate } from 'slate-react';
import { markValue, setMark } from '../../../../services/editor-utils';
import styles from './FontStyle.module.css';

const DEFAULT_SIZE = 16;

/** The values are stored in capsules, so they have to stay as they are. */
const FONTS = [
  { value: '', name: 'Default' },
  { value: 'Arial, sans-serif', name: 'Sans' },
  { value: 'Georgia, serif', name: 'Serif' },
  { value: 'Consolas, monospace', name: 'Monospace' },
  { value: "'Comic Sans MS', cursive", name: 'Handwriting' },
];

/** Shows and changes the font of the selected text, or of what is typed next. */
const FontStyle = () => {
  const editor = useSlate();
  const fontFamily = markValue(editor, 'fontFamily') ?? '';
  const fontSize = Number.parseInt(markValue(editor, 'fontSize'), 10) || DEFAULT_SIZE;

  return (
    <section>
      <h2>Font</h2>

      <div className={styles.fonts} role="group" aria-label="Font">
        {FONTS.map(({ value, name }) => (
          <button
            key={name}
            type="button"
            className={`${styles.font} ${fontFamily === value ? styles.active : ''}`}
            style={{ fontFamily: value || undefined }}
            aria-pressed={fontFamily === value}
            // On mouse down, so the text stays selected and typing continues in this font.
            onMouseDown={(event) => {
              event.preventDefault();
              setMark(editor, 'fontFamily', value);
            }}
          >
            {name}
          </button>
        ))}
      </div>

      <label className={styles.sizeLabels} htmlFor="font-size">
        <span>Size</span>
        <span className={styles.size}>{fontSize}px</span>
      </label>
      <input
        type="range"
        id="font-size"
        min="8"
        max="72"
        value={fontSize}
        className="tc-range"
        onChange={(event) => setMark(editor, 'fontSize', `${event.target.value}px`)}
      />
    </section>
  );
};

export default FontStyle;
