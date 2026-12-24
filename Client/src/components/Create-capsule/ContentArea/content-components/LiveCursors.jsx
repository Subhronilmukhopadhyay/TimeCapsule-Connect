import React, { useEffect, useReducer, useRef, useState } from 'react';
import { CursorEditor, relativeRangeToSlateRange } from '@slate-yjs/core';
import { Range } from 'slate';
import { ReactEditor, useSlate } from 'slate-react';
import { colorOf } from '../../../../services/people';
import styles from './CanvasWorkspace.module.css';

const MAX_LINES = 60;

/** Where the others are in the text. Their own other tabs are left out. */
const readCursors = (editor, layer, ownId) => {
  const origin = layer.getBoundingClientRect();
  const cursors = [];

  editor.awareness.getStates().forEach((state, clientId) => {
    if (clientId === editor.awareness.clientID || !state.selection || !state.user?.id || state.user.id === ownId) return;
    try {
      const range = relativeRangeToSlateRange(editor.sharedRoot, editor, state.selection);
      if (!range) return;
      const toBox = ({ left, top, width, height }) => ({ left: left - origin.left, top: top - origin.top, width, height });
      const caret = ReactEditor.toDOMRange(editor, { anchor: range.focus, focus: range.focus });
      const caretRect = caret.getClientRects()[0] ?? caret.startContainer.parentElement.getBoundingClientRect();
      const lines = Range.isCollapsed(range)
        ? []
        : [...ReactEditor.toDOMRange(editor, range).getClientRects()].slice(0, MAX_LINES).map(toBox);
      cursors.push({ clientId, name: state.user.name, color: colorOf(state.user.id), caret: toBox(caretRect), lines });
    } catch {
      // Their text has not arrived here yet; the next change draws it.
    }
  });
  return cursors;
};

/** Draws the cursors and selections of the other people over the page. */
const LiveCursors = ({ ownId }) => {
  const editor = useSlate();
  const layerRef = useRef(null);
  const [cursors, setCursors] = useState([]);
  const [version, redraw] = useReducer((count) => count + 1, 0);

  useEffect(() => {
    CursorEditor.on(editor, 'change', redraw);
    const observer = new ResizeObserver(redraw);
    observer.observe(layerRef.current);
    return () => {
      CursorEditor.off(editor, 'change', redraw);
      observer.disconnect();
    };
  }, [editor]);

  // After the text is on the screen, because the positions are measured from it.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (layerRef.current) setCursors(readCursors(editor, layerRef.current, ownId));
    });
    return () => cancelAnimationFrame(frame);
  }, [editor, editor.children, ownId, version]);

  return (
    <div ref={layerRef} className={styles.cursorLayer} aria-hidden="true">
      {cursors.map(({ clientId, name, color, caret, lines }) => (
        <React.Fragment key={clientId}>
          {lines.map((box, index) => (
            <span key={index} className={styles.remoteSelection} style={{ ...box, backgroundColor: color }} />
          ))}
          <span
            className={styles.remoteCaret}
            style={{ left: caret.left, top: caret.top, height: caret.height, backgroundColor: color }}
          >
            <span className={styles.remoteName} style={{ backgroundColor: color }}>{name}</span>
          </span>
        </React.Fragment>
      ))}
    </div>
  );
};

export default LiveCursors;
