import { withCursors, withYHistory, withYjs, YHistoryEditor, YjsEditor } from '@slate-yjs/core';
import { createEditor } from 'slate';
import { HistoryEditor, withHistory } from 'slate-history';
import { withReact } from 'slate-react';
import { withMedia } from './withMedia';
import { withShortcuts } from './withShortcuts';

/** Calls `onOwnChange` before each change made on this computer, but not for other people's. */
const withOwnChanges = (editor, onOwnChange) => {
  const { apply } = editor;
  editor.apply = (op) => {
    if (op.type !== 'set_selection' && isOwnChange(editor)) onOwnChange(editor, op);
    apply(op);
  };
  return editor;
};

const isOwnChange = (editor) => {
  if (!YjsEditor.isYjsEditor(editor)) return true;
  const origin = YjsEditor.origin(editor);
  return origin === editor.localOrigin || origin === editor.undoManager;
};

export const createPlainEditor = (onOwnChange) =>
  withOwnChanges(withReact(withShortcuts(withMedia(withHistory(createEditor())))), onOwnChange);

/**
 * An editor on a shared document.
 *
 * withMedia/withShortcuts sit under withReact so they see plain operations, and
 * Yjs stays closest to the base editor. withYHistory is needed for undo:
 * slate-history does not understand changes that come from other people.
 */
export const createLiveEditor = (sharedContent, awareness, onOwnChange) =>
  withOwnChanges(
    withReact(
      withShortcuts(withMedia(withYHistory(withCursors(withYjs(createEditor(), sharedContent), awareness))))
    ),
    onOwnChange
  );

/** Makes a change that undo skips, such as filling in the address of an uploaded file. */
export const withoutUndo = (editor, change) =>
  YjsEditor.isYjsEditor(editor)
    ? YHistoryEditor.withoutSaving(editor, change)
    : HistoryEditor.withoutSaving(editor, change);
