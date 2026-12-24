// components/create-capsule/Toolbar.jsx
import React, { Children, useRef } from 'react';
import { useSlate } from 'slate-react';
import { Transforms } from 'slate';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  SquareCode,
  Strikethrough,
  Underline,
  Undo2,
  Video,
} from 'lucide-react';
import {
  toggleMark,
  toggleBlock,
  isMarkActive,
  isBlockActive,
  isAlignActive,
  toggleAlign,
  undo,
  redo,
} from '../../../../services/editor-utils';
import { insertFiles } from '../../../../services/uploads';
import { insertLink, unwrapLink, isLinkActive } from '../../../../services/withMedia';
import styles from './Toolbar.module.css';

const ICON_SIZE = 18;

const ToolButton = ({ title, format, icon, type = 'mark', onClick }) => {
  const editor = useSlate();
  const Icon = icon;

  let isActive;
  if (type === 'mark') isActive = isMarkActive(editor, format);
  else if (type === 'align') isActive = isAlignActive(editor, format);
  else if (type === 'link') isActive = isLinkActive(editor);
  else isActive = isBlockActive(editor, format);

  const handleMouseDown = event => {
    event.preventDefault();
    if (onClick) {
      onClick(editor);
    } else if (type === 'mark') {
      toggleMark(editor, format);
    } else if (type === 'align') {
      toggleAlign(editor, format);
    } else {
      toggleBlock(editor, format);
    }
  };

  return (
    <button 
      type="button"
      className={`${styles.toolBtn} ${isActive ? styles.active : ''}`} 
      title={title}
      aria-label={title}
      aria-pressed={Boolean(isActive)}
      onMouseDown={handleMouseDown}
    >
      <Icon size={ICON_SIZE} />
    </button>
  );
};

/** Tools that belong together. They share a row as long as they fit, and move to the next one together. */
const Group = ({ children }) => (
  <div className={styles.group} style={{ '--count': Children.count(children) }}>{children}</div>
);

/** Opens a file picker and drops the chosen files in as media blocks. */
const MediaPickerButton = ({ title, accept, icon }) => {
  const editor = useSlate();
  const inputRef = useRef(null);
  const Icon = icon;

  const handleChange = (event) => {
    insertFiles(editor, event.target.files || []);
    event.target.value = null;
  };

  return (
    <>
      <button
        type="button"
        className={`${styles.toolBtn} ${styles.mediaBtn}`}
        title={title}
        aria-label={title}
        onMouseDown={(event) => {
          event.preventDefault();
          inputRef.current?.click();
        }}
      >
        <Icon size={ICON_SIZE} />
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={accept}
        onChange={handleChange}
        style={{ display: 'none' }}
      />
    </>
  );
};

const handleLink = (editor) => {
  if (isLinkActive(editor)) {
    unwrapLink(editor);
    return;
  }
  const url = window.prompt('Link URL:');
  if (url) insertLink(editor, url);
};

const insertDivider = (editor) => {
  Transforms.insertNodes(editor, { type: 'divider', children: [{ text: '' }] });
  Transforms.insertNodes(editor, { type: 'paragraph', children: [{ text: '' }] });
};

const Toolbar = () => {
  return (
    <div className={styles.toolbar} role="toolbar" aria-label="Formatting">
      <Group>
        <ToolButton title="Undo" icon={Undo2} onClick={undo} />
        <ToolButton title="Redo" icon={Redo2} onClick={redo} />
      </Group>
      <Group>
        <ToolButton title="Paragraph" format="paragraph" type="block" icon={Pilcrow} />
        <ToolButton title="Heading 1" format="heading-one" type="block" icon={Heading1} />
        <ToolButton title="Heading 2" format="heading-two" type="block" icon={Heading2} />
        <ToolButton title="Heading 3" format="heading-three" type="block" icon={Heading3} />
      </Group>
      <Group>
        <ToolButton title="Bold" format="bold" icon={Bold} />
        <ToolButton title="Italic" format="italic" icon={Italic} />
        <ToolButton title="Underline" format="underline" icon={Underline} />
        <ToolButton title="Strikethrough" format="strikethrough" icon={Strikethrough} />
        <ToolButton title="Inline code" format="code" icon={Code} />
      </Group>
      <Group>
        <ToolButton title="Align left" format="left" type="align" icon={AlignLeft} />
        <ToolButton title="Align center" format="center" type="align" icon={AlignCenter} />
        <ToolButton title="Align right" format="right" type="align" icon={AlignRight} />
      </Group>
      <Group>
        <ToolButton title="Bullet List" format="bulleted-list" type="block" icon={List} />
        <ToolButton title="Numbered List" format="numbered-list" type="block" icon={ListOrdered} />
        <ToolButton title="Block Quote" format="block-quote" type="block" icon={Quote} />
        <ToolButton title="Code block" format="code-block" type="block" icon={SquareCode} />
        <ToolButton title="Divider" icon={Minus} onClick={insertDivider} />
      </Group>
      <Group>
        <ToolButton title="Insert Link (Ctrl+K)" type="link" icon={Link} onClick={handleLink} />
        <MediaPickerButton title="Insert Image" accept="image/*" icon={ImagePlus} />
        <MediaPickerButton title="Insert Video" accept="video/*" icon={Video} />
      </Group>
    </div>
  );
};

export default Toolbar;
