import React from 'react';
import styles from './Page.module.css';

/** Follows a link on Ctrl/Cmd-click while editing, like every other editor. */
const followOnModifier = (url) => (event) => {
  if (url && (event.metaKey || event.ctrlKey)) window.open(url, '_blank', 'noopener,noreferrer');
};

/** Renders every block except media, for the editor, the preview and the reading page. */
export const ContentBlock = ({ attributes, children, element, readOnly = false }) => {
  const style = element.align ? { textAlign: element.align } : undefined;

  switch (element.type) {
    case 'heading-one':
      return <h1 {...attributes} style={style}>{children}</h1>;
    case 'heading-two':
      return <h2 {...attributes} style={style}>{children}</h2>;
    case 'heading-three':
      return <h3 {...attributes} style={style}>{children}</h3>;
    case 'bulleted-list':
      return <ul {...attributes} className={styles.list}>{children}</ul>;
    case 'numbered-list':
      return <ol {...attributes} className={styles.list}>{children}</ol>;
    case 'list-item':
      return <li {...attributes} style={style}>{children}</li>;
    case 'block-quote':
      return <blockquote {...attributes} className={styles.quote} style={style}>{children}</blockquote>;
    case 'code-block':
      return (
        <pre {...attributes} className={styles.codeBlock} style={style}>
          <code>{children}</code>
        </pre>
      );
    case 'divider':
      return (
        <div {...attributes}>
          <div contentEditable={false}><hr className={styles.divider} /></div>
          {children}
        </div>
      );
    case 'link':
      return (
        <a
          {...attributes}
          href={element.url || undefined}
          className={styles.link}
          title={element.url}
          {...(readOnly
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : { onClick: followOnModifier(element.url) })}
        >
          {children}
        </a>
      );
    default:
      return <p {...attributes} style={style}>{children}</p>;
  }
};

/** Renders text with its formatting. */
export const ContentLeaf = ({ attributes, children, leaf }) => {
  if (leaf.bold) children = <strong>{children}</strong>;
  if (leaf.italic) children = <em>{children}</em>;
  if (leaf.underline) children = <u>{children}</u>;
  if (leaf.strikethrough) children = <s>{children}</s>;
  if (leaf.code) children = <code className={styles.inlineCode}>{children}</code>;

  const style = {};
  if (leaf.fontFamily) style.fontFamily = leaf.fontFamily;
  if (leaf.fontSize) style.fontSize = leaf.fontSize;
  if (leaf.color) style.color = leaf.color;
  if (leaf.backgroundColor) style.backgroundColor = leaf.backgroundColor;
  if (leaf.highlight) style.backgroundColor = leaf.highlight;

  return <span {...attributes} style={style}>{children}</span>;
};
