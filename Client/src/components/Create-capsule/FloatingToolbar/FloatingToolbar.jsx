import React, { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { Editor, Range } from 'slate';
import { ReactEditor, useFocused, useSlate } from 'slate-react';
import { isMarkActive, markValue, setMark, toggleMark } from '../../../services/editor-utils';
import { insertLink, isLinkActive, unwrapLink } from '../../../services/withMedia';
import { TEXT_COLORS } from '../SidebarLeft/sidebar-components/Colors';
import styles from './FloatingToolbar.module.css';

const GAP = 10;

const ToolButton = ({ title, active, onPress, children }) => (
  <button
    type="button"
    className={`${styles.toolBtn} ${active ? styles.active : ''}`}
    title={title}
    aria-label={title}
    aria-pressed={Boolean(active)}
    // On mouse down, so the text stays selected.
    onMouseDown={(event) => {
      event.preventDefault();
      onPress();
    }}
  >
    {children}
  </button>
);

/** Formatting buttons above the selected text, or below it when there is no room. */
const FloatingToolbar = () => {
  const editor = useSlate();
  const isFocused = useFocused();
  const toolbarRef = useRef(null);
  const [isPressing, setIsPressing] = useState(false);
  const [showColors, setShowColors] = useState(false);
  const [, reposition] = useReducer((count) => count + 1, 0);

  const { selection } = editor;
  const hasText =
    isFocused && selection && Range.isExpanded(selection) && Editor.string(editor, selection) !== '';
  const isVisible = Boolean(hasText) && !isPressing;

  // Out of the way while text is being selected with the mouse.
  useEffect(() => {
    const press = (event) => {
      if (!toolbarRef.current?.contains(event.target)) setIsPressing(true);
    };
    const release = () => setIsPressing(false);
    document.addEventListener('pointerdown', press);
    document.addEventListener('pointerup', release);
    document.addEventListener('pointercancel', release);
    window.addEventListener('scroll', reposition, true);
    window.addEventListener('resize', reposition);
    return () => {
      document.removeEventListener('pointerdown', press);
      document.removeEventListener('pointerup', release);
      document.removeEventListener('pointercancel', release);
      window.removeEventListener('scroll', reposition, true);
      window.removeEventListener('resize', reposition);
    };
  }, []);

  useEffect(() => {
    if (!isVisible) setShowColors(false);
  }, [isVisible]);

  useLayoutEffect(() => {
    const toolbar = toolbarRef.current;
    if (!toolbar) return;
    let rect;
    try {
      rect = ReactEditor.toDOMRange(editor, editor.selection).getBoundingClientRect();
    } catch {
      return; // the text is about to be drawn again
    }
    const { offsetWidth: width, offsetHeight: height } = toolbar;
    const area = document.querySelector('[data-page-area]').getBoundingClientRect();
    const above = rect.top - height - GAP;
    const top = above >= area.top ? above : Math.min(rect.bottom + GAP, area.bottom - height - GAP);
    const wanted = rect.left + rect.width / 2 - width / 2;
    const left = Math.max(area.left + GAP, Math.min(wanted, area.right - width - GAP));
    toolbar.style.top = `${top}px`;
    toolbar.style.left = `${left}px`;
    toolbar.style.visibility = rect.bottom < area.top || rect.top > area.bottom ? 'hidden' : 'visible';
  });

  if (!isVisible) return null;

  const color = markValue(editor, 'color');
  const toggleLink = () => {
    if (isLinkActive(editor)) {
      unwrapLink(editor);
      return;
    }
    const url = window.prompt('Link URL:');
    if (url) insertLink(editor, url);
  };

  return (
    <div className={styles.floatingToolbar} ref={toolbarRef} role="toolbar" aria-label="Format the selected text">
      <ToolButton title="Bold" active={isMarkActive(editor, 'bold')} onPress={() => toggleMark(editor, 'bold')}>
        <strong>B</strong>
      </ToolButton>
      <ToolButton title="Italic" active={isMarkActive(editor, 'italic')} onPress={() => toggleMark(editor, 'italic')}>
        <em>I</em>
      </ToolButton>
      <ToolButton title="Underline" active={isMarkActive(editor, 'underline')} onPress={() => toggleMark(editor, 'underline')}>
        <u>U</u>
      </ToolButton>
      <ToolButton title="Text color" active={showColors} onPress={() => setShowColors((open) => !open)}>
        <span style={{ borderBottom: `3px solid ${color ?? '#1f2430'}`, lineHeight: 1.1 }}>A</span>
      </ToolButton>
      <ToolButton title="Link" active={isLinkActive(editor)} onPress={toggleLink}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
        </svg>
      </ToolButton>

      {showColors && (
        <div className={styles.colors}>
          <ToolButton title="Default color" active={!color} onPress={() => setMark(editor, 'color', null)}>A</ToolButton>
          {TEXT_COLORS.map(({ value, name }) => (
            <ToolButton key={value} title={name} active={color === value} onPress={() => setMark(editor, 'color', value)}>
              <span className={styles.swatch} style={{ backgroundColor: value }} />
            </ToolButton>
          ))}
        </div>
      )}
    </div>
  );
};

export default FloatingToolbar;
