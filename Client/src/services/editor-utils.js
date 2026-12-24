// services/editor-utils.js
import { Editor, Transforms, Element as SlateElement } from 'slate';
import { isFloatingMedia } from './media-layout.js';
import { isMediaNode } from './withMedia.js';

// Text formatting
export const toggleMark = (editor, format) => {
  const isActive = isMarkActive(editor, format);
  
  if (isActive) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
};

export const isMarkActive = (editor, format) => {
  const marks = Editor.marks(editor);
  return marks ? marks[format] === true : false;
};

/** The value of a mark such as `color` at the caret, if it has one. */
export const markValue = (editor, format) => Editor.marks(editor)?.[format];

/** Sets a mark to a value; without one the mark is removed. */
export const setMark = (editor, format, value) => {
  if (value) Editor.addMark(editor, format, value);
  else Editor.removeMark(editor, format);
};

const LIST_TYPES = ['numbered-list', 'bulleted-list'];

/**
 * Media blocks are void; block formatting must never rewrite them. Links are
 * inline, so without the block check a heading replaced the link itself.
 */
const isFormattableBlock = (editor) => (n) =>
  !Editor.isEditor(n) && SlateElement.isElement(n) && Editor.isBlock(editor, n) && !editor.isVoid(n);

// Block formatting
export const toggleBlock = (editor, format) => {
  const isActive = isBlockActive(editor, format);
  const isList = LIST_TYPES.includes(format);

  Transforms.unwrapNodes(editor, {
    match: n =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      LIST_TYPES.includes(n.type),
    split: true,
  });

  const newProperties = {
    type: isActive ? 'paragraph' : isList ? 'list-item' : format,
  };

  Transforms.setNodes(editor, newProperties, { match: isFormattableBlock(editor) });

  if (!isActive && isList) {
    const block = { type: format, children: [] };
    Transforms.wrapNodes(editor, block);
  }
};

export const isBlockActive = (editor, format) => {
  const [match] = Editor.nodes(editor, {
    match: n =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      n.type === format,
  });

  return !!match;
};

// Alignment, stored as an `align` prop on the block. Text without one is on the
// left; media without one is in the middle.
export const toggleAlign = (editor, alignment) => {
  const isActive = isAlignActive(editor, alignment);
  Transforms.setNodes(
    editor,
    { align: isActive ? undefined : alignment },
    { match: isFormattableBlock(editor) }
  );
  // Media also loses the exact place it was dragged to.
  Transforms.setNodes(
    editor,
    { align: alignment, offset: undefined },
    { match: (n) => isMediaNode(n) && !isFloatingMedia(n), voids: true }
  );
};

export const isAlignActive = (editor, alignment) => {
  const [match] = Editor.nodes(editor, {
    match: n =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      (isMediaNode(n)
        ? !isFloatingMedia(n) && n.offset == null && (n.align || 'center') === alignment
        : n.align === alignment),
  });

  return !!match;
};

export const undo = (editor) => {
  editor.undo();
};

export const redo = (editor) => {
  editor.redo();
};
