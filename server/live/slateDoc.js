import * as Y from 'yjs';

/**
 * Turns saved capsule content into a shared document and back.
 *
 * The layout has to match what @slate-yjs/core reads in the browser: an element
 * is a Y.XmlText whose attributes are its properties, and text formatting is
 * stored as text attributes.
 */

/** Names of the shared parts. The browser uses the same ones, see live-session.js. */
export const CONTENT = 'content';
export const META = 'meta';

const isText = (node) => !Array.isArray(node.children);

const withoutEmpty = (props) =>
  Object.fromEntries(Object.entries(props).filter(([, value]) => value !== null && value !== undefined));

const toDelta = (nodes) =>
  nodes
    .filter((node) => !isText(node) || node.text)
    .map((node) => {
      if (!isText(node)) return { insert: toShared(node) };
      const { text, ...marks } = node;
      return { insert: text, attributes: withoutEmpty(marks) };
    });

const toShared = ({ children, ...props }) => {
  const element = new Y.XmlText();
  Object.entries(withoutEmpty(props)).forEach(([key, value]) => element.setAttribute(key, value));
  element.applyDelta(toDelta(children), { sanitize: false });
  return element;
};

const readChildren = (shared) => {
  const children = shared.toDelta().map(({ insert, attributes }) =>
    typeof insert === 'string'
      ? { ...attributes, text: insert }
      : { ...insert.getAttributes(), children: readChildren(insert) }
  );
  return children.length > 0 ? children : [{ text: '' }];
};

/** Writes saved content into a new shared document. */
export const fillDoc = (doc, { title, content }) => {
  doc.transact(() => {
    doc.getMap(META).set('title', title);
    doc.get(CONTENT, Y.XmlText).applyDelta(toDelta(content), { sanitize: false });
  });
};

/** A `blob:` address only works in the tab that is still uploading the file. */
const isUploading = (node) => String(node.url ?? '').startsWith('blob:');

/** Reads a shared document in the form capsules are saved in. */
export const readDoc = (doc) => {
  const content = readChildren(doc.get(CONTENT, Y.XmlText)).filter(
    (node) => !isText(node) && !isUploading(node)
  );
  return {
    title: String(doc.getMap(META).get('title') ?? ''),
    content: content.length > 0 ? content : [{ type: 'paragraph', children: [{ text: '' }] }],
  };
};
