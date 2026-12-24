import React, { useCallback, useState } from 'react';
import { createEditor } from 'slate';
import { Editable, Slate, withReact } from 'slate-react';
import { resolveMediaPlacement } from '../../../services/media-layout';
import { isMediaNode, withMedia } from '../../../services/withMedia';
import { ContentBlock, ContentLeaf } from './ContentBlock';
import MediaView from './MediaView';
import styles from './Page.module.css';

const ReadOnlyMedia = ({ attributes, children, element }) => {
  const { floating, isSized, hasShape, block, media } = resolveMediaPlacement(element);
  const caption = element.caption ? (
    <div className={styles.caption} style={floating ? undefined : { textAlign: element.align || 'center' }}>
      {element.caption}
    </div>
  ) : null;

  return (
    <div {...attributes} className={`${styles.mediaBlock} ${floating ? styles.free : ''}`} style={block}>
      <div contentEditable={false}>
        <div className={styles.mediaWrapper} style={media}>
          <MediaView element={element} isSized={isSized} hasShape={hasShape} />
          {floating && caption}
        </div>
        {!floating && caption}
      </div>
      {children}
    </div>
  );
};

/** A capsule as it is read: the same page as in the editor, without the tools. */
const ReadOnlyCapsule = ({ content, isDark = false }) => {
  const [editor] = useState(() => withReact(withMedia(createEditor())));

  const renderElement = useCallback(
    (props) => (isMediaNode(props.element) ? <ReadOnlyMedia {...props} /> : <ContentBlock {...props} readOnly />),
    []
  );
  const renderLeaf = useCallback((props) => <ContentLeaf {...props} />, []);

  return (
    <Slate editor={editor} initialValue={content}>
      <Editable
        readOnly
        className={`${styles.page} ${isDark ? styles.dark : ''}`}
        renderElement={renderElement}
        renderLeaf={renderLeaf}
      />
    </Slate>
  );
};

export default ReadOnlyCapsule;
