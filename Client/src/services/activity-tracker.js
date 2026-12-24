import { Editor, Element as SlateElement, Node, Path } from 'slate';
import { isMediaNode } from './withMedia.js';

const SNIPPET_LENGTH = 60;
/** Fixing a typo is part of writing; only taking out more than this is worth a line. */
const MIN_ERASED_WORDS = 3;

const words = (text) => text.split(/\s+/).filter(Boolean).length;
const snippet = (text) => {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > SNIPPET_LENGTH ? `${line.slice(0, SNIPPET_LENGTH).trimEnd()}…` : line;
};

/**
 * Collects what one person does in the editor, as lines such as "wrote 12 words"
 * or "added a picture". `take` hands them over and starts again.
 */
export const createActivityTracker = () => {
  let typed;
  let erased;
  let lastSpot;
  let lines;

  const reset = () => {
    typed = '';
    erased = '';
    lastSpot = null;
    lines = new Map();
  };
  reset();

  const add = (kind, { what, detail, count = 1 } = {}) => {
    const key = `${kind} ${what ?? ''} ${kind === 'added' || kind === 'removed' ? '' : (detail ?? '')}`;
    const line = lines.get(key);
    if (!line) lines.set(key, { kind, what, detail, count });
    else {
      line.count += count;
      if (detail && detail !== line.detail) line.detail = `${line.detail}, ${detail}`;
    }
  };

  /** Text typed in different places belongs to different words. */
  const joins = (path, offset) =>
    lastSpot && Path.equals(lastSpot.path, path) && lastSpot.offset === offset;

  const describe = (node) => ({ what: node.type, detail: node.name });

  return {
    /** Call before the operation is applied, only for this person's own changes. */
    record(editor, op) {
      switch (op.type) {
        case 'insert_text':
          typed += joins(op.path, op.offset) ? op.text : ` ${op.text}`;
          lastSpot = { path: op.path, offset: op.offset + op.text.length };
          break;
        case 'remove_text':
          if (typed.endsWith(op.text) && joins(op.path, op.offset + op.text.length)) {
            typed = typed.slice(0, -op.text.length);
          } else {
            erased += ` ${op.text}`;
          }
          lastSpot = { path: op.path, offset: op.offset };
          break;
        case 'insert_node':
          if (isMediaNode(op.node)) add('added', describe(op.node));
          else typed += ` ${Node.string(op.node)}`;
          break;
        case 'remove_node':
          if (isMediaNode(op.node)) add('removed', describe(op.node));
          else erased += ` ${Node.string(op.node)}`;
          break;
        case 'move_node': {
          const node = Node.get(editor, op.path);
          if (isMediaNode(node)) add('moved', describe(node));
          break;
        }
        case 'set_node': {
          const node = Node.get(editor, op.path);
          const changed = new Set([...Object.keys(op.newProperties), ...Object.keys(op.properties)]);
          if (!isMediaNode(node)) add('styled');
          else if (changed.has('caption')) add('captioned', describe(node));
          else if (['width', 'ratio', 'w', 'h'].some((key) => changed.has(key)) && !changed.has('x')) {
            add('resized', describe(node));
          } else if (['x', 'dy', 'offset', 'align'].some((key) => changed.has(key))) {
            add('moved', describe(node));
          }
          break;
        }
        default:
      }
    },

    retitled(title) {
      lines.set('title', { kind: 'title', detail: title.trim(), count: 1 });
    },

    /** @returns {Array<{kind: string, what?: string, detail?: string, count: number}>} */
    take(editor) {
      const result = [...lines.values()].map((line) => ({ ...line, count: line.kind === 'styled' ? 1 : line.count }));
      const erasedWords = words(erased);
      if (erasedWords >= MIN_ERASED_WORDS) {
        result.unshift({ kind: 'erased', count: erasedWords, detail: snippet(erased) });
      }
      if (words(typed) > 0) {
        result.unshift({ kind: 'wrote', count: words(typed), detail: currentText(editor) || snippet(typed) });
      }
      reset();
      return result;
    },
  };
};

/** The beginning of the paragraph being written. */
const currentText = (editor) => {
  if (!editor.selection || !Editor.hasPath(editor, editor.selection.anchor.path)) return '';
  const [block] =
    Editor.above(editor, { match: (n) => SlateElement.isElement(n) && Editor.isBlock(editor, n) }) ?? [];
  return block ? snippet(Node.string(block)) : '';
};
