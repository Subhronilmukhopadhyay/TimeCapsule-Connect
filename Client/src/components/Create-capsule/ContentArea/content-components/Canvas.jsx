// components/create-capsule/CanvasWorkspace.jsx
import React, { useCallback, useMemo, useState } from 'react';
import isHotkey from 'is-hotkey';
import { Editable, useSlate, ReactEditor } from 'slate-react';
import { Editor, Element as SlateElement, Node, Range, Text, Transforms } from 'slate';
import { useEditor } from '../../../../services/EditorContext';
import { toggleMark, toggleBlock } from '../../../../services/editor-utils';
import { insertFiles } from '../../../../services/uploads';
import { insertLink, isMediaNode } from '../../../../services/withMedia';
import { ContentBlock, ContentLeaf } from '../../Content/ContentBlock';
import page from '../../Content/Page.module.css';
import SaveStatus from '../../SaveNotice/SaveStatus';
import styles from './CanvasWorkspace.module.css';
import LiveCursors from './LiveCursors';
import MediaElement from './MediaElement';

const MARK_HOTKEYS = {
  'mod+b': 'bold',
  'mod+i': 'italic',
  'mod+u': 'underline',
  'mod+`': 'code',
  'mod+shift+x': 'strikethrough',
};

const BLOCK_HOTKEYS = {
  'mod+alt+1': 'heading-one',
  'mod+alt+2': 'heading-two',
  'mod+alt+3': 'heading-three',
  'mod+alt+0': 'paragraph',
  'mod+shift+8': 'bulleted-list',
  'mod+shift+7': 'numbered-list',
  'mod+shift+9': 'block-quote',
};

/** Blocks that should not continue themselves when you press Enter at the end. */
const SINGLE_LINE_BLOCKS = ['heading-one', 'heading-two', 'heading-three'];

/**
 * `Editor.isBlock` answers true for text nodes as well, and Transforms default
 * to mode 'lowest', so an unguarded match writes block properties onto the text
 * node. Always pair it with an element check.
 */
const isBlockElement = (editor) => (n) =>
  !Editor.isEditor(n) && SlateElement.isElement(n) && Editor.isBlock(editor, n);

const CanvasWorkspace = () => {
  const { editor, isLive, isSwitching, currentUser } = useEditor();
  const [dropActive, setDropActive] = useState(false);

  const renderElement = useCallback(
    (props) => (isMediaNode(props.element) ? <MediaElement {...props} /> : <ContentBlock {...props} />),
    []
  );
  const renderLeaf = useCallback((props) => <ContentLeaf {...props} />, []);

  const handleKeyDown = useCallback(
    (event) => {
      if (!editor) return;

      for (const hotkey in MARK_HOTKEYS) {
        if (isHotkey(hotkey, event)) {
          event.preventDefault();
          toggleMark(editor, MARK_HOTKEYS[hotkey]);
          return;
        }
      }

      for (const hotkey in BLOCK_HOTKEYS) {
        if (isHotkey(hotkey, event)) {
          event.preventDefault();
          toggleBlock(editor, BLOCK_HOTKEYS[hotkey]);
          return;
        }
      }

      // Handled explicitly rather than left to the browser's native undo, which
      // does not reach Slate reliably and did nothing at all in collaborative
      // mode. Works for both slate-history and the Yjs undo manager.
      if (isHotkey('mod+z', event)) {
        event.preventDefault();
        editor.undo?.();
        return;
      }

      if (isHotkey('mod+shift+z', event) || isHotkey('mod+y', event)) {
        event.preventDefault();
        editor.redo?.();
        return;
      }

      if (isHotkey('mod+k', event)) {
        event.preventDefault();
        const url = window.prompt('Link URL:');
        if (url) insertLink(editor, url);
        return;
      }

      // Shift+Enter inserts a line break instead of a new block.
      if (isHotkey('shift+enter', event)) {
        event.preventDefault();
        Editor.insertText(editor, '\n');
        return;
      }

      if (event.key === 'Enter') {
        const { selection } = editor;
        if (!selection || !Range.isCollapsed(selection)) return;

        const block = Editor.above(editor, { match: isBlockElement(editor) });
        if (!block) return;

        const [node, path] = block;

        // Enter on an empty list item leaves the list rather than adding a blank bullet.
        if (node.type === 'list-item' && Node.string(node) === '') {
          event.preventDefault();
          Transforms.setNodes(editor, { type: 'paragraph' }, { match: isBlockElement(editor) });
          Transforms.unwrapNodes(editor, {
            match: (n) =>
              SlateElement.isElement(n) && ['bulleted-list', 'numbered-list'].includes(n.type),
            split: true,
          });
          return;
        }

        // Enter at the end of a heading starts a normal paragraph.
        if (
          SINGLE_LINE_BLOCKS.includes(node.type) &&
          Editor.isEnd(editor, selection.anchor, path)
        ) {
          event.preventDefault();
          Transforms.insertNodes(editor, { type: 'paragraph', children: [{ text: '' }] });
          return;
        }

        // Enter twice in a quote or code block exits it.
        if (
          ['block-quote', 'code-block'].includes(node.type) &&
          Node.string(node) === ''
        ) {
          event.preventDefault();
          Transforms.setNodes(editor, { type: 'paragraph' }, { match: isBlockElement(editor) });
          return;
        }
      }

      if (event.key === 'Tab') {
        event.preventDefault();
        Editor.insertText(editor, '    ');
      }
    },
    [editor]
  );

  const handlePaste = useCallback(
    (event) => {
      const files = event.clipboardData?.files;
      const text = event.clipboardData?.getData('text/plain');

      // Excel and Word also put a picture of the copied text on the clipboard.
      // When there is text, the text is what was meant.
      if (files?.length > 0 && !text?.trim()) {
        event.preventDefault();
        insertFiles(editor, files);
        return;
      }

      // Pasting a bare URL over selected text turns it into a link.
      if (text && /^https?:\/\/\S+$/i.test(text.trim())) {
        const { selection } = editor;
        if (selection && !Range.isCollapsed(selection)) {
          event.preventDefault();
          insertLink(editor, text.trim());
        }
      }
    },
    [editor]
  );

  const handleDrop = useCallback(
    (event) => {
      setDropActive(false);
      const files = event.dataTransfer?.files;
      if (files && files.length > 0) {
        event.preventDefault();
        // Drop at the caret position under the pointer when we can find one.
        try {
          const range = ReactEditor.findEventRange(editor, event);
          if (range) Transforms.select(editor, range);
        } catch {
          // Fall back to inserting at the current selection.
        }
        insertFiles(editor, files);
      }
    },
    [editor]
  );

  /** A click next to the page puts the caret at the end, like a click below the text. */
  const handleSheetClick = (event) => {
    if (event.target.closest('[data-slate-editor]')) return;
    ReactEditor.focus(editor);
    Transforms.select(editor, Editor.end(editor, []));
  };

  return (
    <div className={styles.canvasContainer}>
      <div
        data-page-area
        className={`${styles.canvasSheet} ${dropActive ? styles.canvasSheetDropping : ''}`}
        onClick={handleSheetClick}
        onDragOver={(event) => {
          if (event.dataTransfer?.types?.includes('Files')) {
            event.preventDefault();
            setDropActive(true);
          }
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setDropActive(false);
        }}
        onDrop={handleDrop}
      >
        <div className={styles.canvasPage}>
          <Editable
            className={`${page.page} ${styles.canvasEditable}`}
            renderElement={renderElement}
            renderLeaf={renderLeaf}
            placeholder="Start writing here..."
            spellCheck
            autoFocus
            readOnly={isSwitching}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
          />
          {isLive && <LiveCursors ownId={currentUser.id} />}
        </div>
        {dropActive && <div className={styles.dropHint}>Drop files to add them to your capsule</div>}
      </div>
      <StatusBar />
    </div>
  );
};

/** The blocks that hold text, such as a paragraph or one list item. */
const isTextBlock = (node) =>
  SlateElement.isElement(node) && node.type !== 'link' && !isMediaNode(node) && node.children.some(Text.isText);

/** Live word/character counts, the way a notepad status bar works. */
const StatusBar = () => {
  const editor = useSlate();
  const { children: content } = editor;

  const { words, characters } = useMemo(() => {
    const texts = [];
    for (const [node] of Node.elements({ children: content })) {
      if (isTextBlock(node)) texts.push(Node.string(node));
    }
    return {
      words: texts.reduce((count, text) => count + text.split(/\s+/).filter(Boolean).length, 0),
      characters: texts.reduce((count, text) => count + text.length, 0),
    };
  }, [content]);

  return (
    <div className={styles.statusBar} data-status-bar>
      <span>{words} {words === 1 ? 'word' : 'words'}</span>
      <span className={styles.characters}>{characters} {characters === 1 ? 'character' : 'characters'}</span>
      <SaveStatus />
    </div>
  );
};

export default CanvasWorkspace;
