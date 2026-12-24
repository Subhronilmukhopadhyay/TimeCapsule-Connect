// services/capsule-content.js

/**
 * Cleans a Slate node tree for saving, and repairs one that was saved before
 * this existed.
 *
 * In Slate a node with a string `text` is a leaf, whatever else it carries.
 * Earlier versions added `text: ''` to every child, so list items and links
 * were read back as empty text. Their real children were still stored, so
 * removing the stray `text` brings the content back.
 *
 * Text is kept exactly as typed. React escapes it when rendering, and running
 * it through an HTML sanitizer turned "I <3 you" into "I &lt;3 you".
 *
 * @param {object} node
 * @param {(url: string) => boolean} isSafeUrl - decides whether a link may be kept
 */
const cleanNode = (node, isSafeUrl) => {
  if (Array.isArray(node.children)) {
    const { text: _strayText, ...element } = node;
    if (element.type === 'link' && !isSafeUrl(element.url)) {
      element.url = '';
    }
    element.children = node.children.map((child) => cleanNode(child, isSafeUrl));
    return element;
  }

  return { ...node, text: typeof node.text === 'string' ? node.text : '' };
};

export const cleanContent = (content, isSafeUrl) =>
  content.map((node) => cleanNode(node, isSafeUrl));
