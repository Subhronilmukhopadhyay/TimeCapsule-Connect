import React, { useState } from 'react';
import { useSlate } from 'slate-react';
import { markValue, setMark } from '../../../../services/editor-utils';
import styles from './Colors.module.css';

export const TEXT_COLORS = [
  { value: '#ff0000', name: 'Red' },
  { value: '#0000ff', name: 'Blue' },
  { value: '#00cc00', name: 'Green' },
  { value: '#ff9900', name: 'Orange' },
];
const BACKGROUND_COLORS = [
  { value: '#ffc9c9', name: 'Red' },
  { value: '#c5cdff', name: 'Blue' },
  { value: '#c3f0c3', name: 'Green' },
  { value: '#ffe9a8', name: 'Yellow' },
];

// Convert HEX to RGBA
const hexToRgba = (hex, alpha) => {
  const bigint = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(bigint >> 16) & 255}, ${(bigint >> 8) & 255}, ${bigint & 255}, ${alpha})`;
};

const sameColor = (stored, hex) => Boolean(stored) && stored.startsWith(hexToRgba(hex, '').slice(0, -1));

const ColorButton = ({ color, name, selected, onPick }) => (
  <button
    type="button"
    className={`${styles.colorBtn} ${selected ? styles.selected : ''} ${color ? '' : styles.resetBtn}`}
    style={color ? { backgroundColor: color } : undefined}
    title={name}
    aria-label={name}
    aria-pressed={selected}
    // On mouse down, so the text stays selected and typing continues in this colour.
    onMouseDown={(event) => {
      event.preventDefault();
      onPick();
    }}
  />
);

const Colors = () => {
  const editor = useSlate();
  const [opacity, setOpacity] = useState(100);
  const textColor = markValue(editor, 'color');
  const background = markValue(editor, 'backgroundColor');

  const changeOpacity = (percent) => {
    setOpacity(percent);
    const current = BACKGROUND_COLORS.find(({ value }) => sameColor(background, value));
    if (current) setMark(editor, 'backgroundColor', hexToRgba(current.value, percent / 100));
  };

  return (
    <div className={styles.toolSection}>
      <h3>Colors</h3>

      <div className={styles.colorRow}>
        <span>Text</span>
        <div className={styles.colorOptions}>
          <ColorButton name="Default text color" selected={!textColor} onPick={() => setMark(editor, 'color', null)} />
          {TEXT_COLORS.map(({ value, name }) => (
            <ColorButton
              key={value}
              color={value}
              name={`${name} text`}
              selected={textColor === value}
              onPick={() => setMark(editor, 'color', value)}
            />
          ))}
        </div>
      </div>

      <div className={styles.colorRow}>
        <span>Background</span>
        <div className={styles.colorOptions}>
          <ColorButton name="No background" selected={!background} onPick={() => setMark(editor, 'backgroundColor', null)} />
          {BACKGROUND_COLORS.map(({ value, name }) => (
            <ColorButton
              key={value}
              color={value}
              name={`${name} background`}
              selected={sameColor(background, value)}
              onPick={() => setMark(editor, 'backgroundColor', hexToRgba(value, opacity / 100))}
            />
          ))}
        </div>
      </div>

      <div className={styles.sliderSection}>
        <label htmlFor="bgOpacity">Background strength: {opacity}%</label>
        <input
          type="range"
          id="bgOpacity"
          min="10"
          max="100"
          value={opacity}
          onChange={(event) => changeOpacity(Number(event.target.value))}
          className={styles.slider}
        />
      </div>
    </div>
  );
};

export default Colors;
