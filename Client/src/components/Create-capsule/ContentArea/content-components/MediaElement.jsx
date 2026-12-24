import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Maximize, Move, Trash2 } from 'lucide-react';
import { Editor, Transforms } from 'slate';
import { ReactEditor, useFocused, useReadOnly, useSelected, useSlateStatic } from 'slate-react';
import { followPointer } from '../../../../services/drag';
import {
  dockedPosition,
  dockedSize,
  freePosition,
  resizeRect,
  resolveMediaPlacement,
} from '../../../../services/media-layout';
import { isTemporaryUrl, retryUpload, useUpload } from '../../../../services/uploads';
import MediaView from '../../Content/MediaView';
import page from '../../Content/Page.module.css';
import styles from './CanvasWorkspace.module.css';

const SIZES = [
  { width: 25, label: 'S', title: 'Small' },
  { width: 50, label: 'M', title: 'Medium' },
  { width: 75, label: 'L', title: 'Large' },
  { width: 100, label: 'Full', title: 'Full width' },
];
const NATURAL_SIZE = { width: undefined, offset: undefined, ratio: undefined, h: undefined };
const DOCKED = { x: undefined, y: undefined, dy: undefined, w: undefined, h: undefined, space: undefined };

/** In the text the top edge cannot move, so those handles only exist on free media. */
const TEXT_HANDLES = ['left', 'right', 'bottom', 'bottom-left', 'bottom-right'];
const ALL_HANDLES = [...TEXT_HANDLES, 'top', 'top-left', 'top-right'];
/** Between the toolbar and the media below it. */
const TOOLBAR_GAP = 14;
/** The bottom of a video holds its own controls. */
const VIDEO_CONTROLS_HEIGHT = 56;

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

/** The outline of `node`, measured from the top left corner of `origin`. */
const rectWithin = (node, origin) => {
  const rect = node.getBoundingClientRect();
  const from = origin.getBoundingClientRect();
  return { left: rect.left - from.left, top: rect.top - from.top, width: rect.width, height: rect.height };
};

/** The place between two blocks that is nearest to this height on the screen. */
const findGap = (editor, clientY) => {
  const rects = editor.children.map((node) => ReactEditor.toDOMNode(editor, node).getBoundingClientRect());
  const after = rects.findIndex((rect) => clientY < rect.top + rect.height / 2);
  const index = after === -1 ? rects.length : after;
  const above = rects[index - 1]?.bottom ?? rects[index].top - 8;
  const below = rects[index]?.top ?? above + 8;
  return { index, y: (above + below) / 2 };
};

const keepFocus = (event) => event.preventDefault();

const ToolbarButton = ({ title, active, danger, onClick, children, ...rest }) => (
  <button
    type="button"
    title={title}
    aria-label={typeof children === 'string' ? undefined : title}
    aria-pressed={active}
    className={active ? styles.activeAlign : danger ? styles.dangerBtn : ''}
    onMouseDown={keepFocus}
    onClick={onClick}
    {...rest}
  >
    {children}
  </button>
);

/**
 * The caption box. It keeps its own text while someone types in it, so the
 * cursor stays where it is when the capsule changes for another reason.
 */
const Caption = ({ caption = '', align, isEmptyHidden, onChange }) => {
  const [draft, setDraft] = useState(null); // null while nobody is typing here
  const text = draft ?? caption;
  if (isEmptyHidden && draft === null && !caption) return null;

  return (
    <input
      className={`${page.caption} ${styles.captionInput} ${text ? '' : styles.captionEmpty}`}
      style={{ textAlign: align }}
      value={text}
      placeholder="Add a caption..."
      aria-label="Caption"
      onFocus={() => setDraft(caption)}
      onBlur={() => setDraft(null)}
      onChange={(event) => {
        setDraft(event.target.value);
        onChange(event.target.value);
      }}
      onKeyDown={(event) => {
        // The editor must not react to keys meant for the caption.
        event.stopPropagation();
        if (event.key === 'Enter' || event.key === 'Escape') event.currentTarget.blur();
      }}
      onPaste={(event) => event.stopPropagation()}
    />
  );
};

const UploadStatus = ({ upload, url, isPicture }) => {
  // The bottom of a video or a sound holds its controls.
  const badge = `${styles.uploadBadge} ${isPicture ? styles.uploadBadgeLow : ''}`;
  if (upload?.state === 'uploading') {
    return (
      <div className={badge} role="status">
        Uploading {Math.round(upload.progress * 100)}%
      </div>
    );
  }
  if (upload?.state === 'failed') {
    return (
      <div className={`${badge} ${styles.uploadFailed}`} role="alert">
        Not uploaded: {upload.error}
        <button type="button" onMouseDown={keepFocus} onClick={() => retryUpload(url)}>Try again</button>
      </div>
    );
  }
  return null;
};

/** A picture, video, audio clip or file in the editor: move it, resize it, give it a caption. */
const MediaElement = ({ attributes, children, element }) => {
  const editor = useSlateStatic();
  const isSelected = useSelected();
  const isFocused = useFocused();
  const isReadOnly = useReadOnly();
  const upload = useUpload(element.url);

  const blockRef = useRef(null); // as wide as the writing column
  const mediaRef = useRef(null);
  const toolbarRef = useRef(null);
  const stopRef = useRef(null);
  useEffect(() => () => stopRef.current?.(), []);

  // While resizing: the new outline. While moving: the distance and the drop line.
  const [resizing, setResizing] = useState(null);
  const [moving, setMoving] = useState(null);

  const { floating, isSized, hasShape, block, media } = resolveMediaPlacement(element);
  const isActive = isSelected && isFocused && !isReadOnly;
  const canStretch = element.type === 'image' || element.type === 'video';
  const canResize = canStretch || element.type === 'audio';

  const pathOf = () => ReactEditor.findPath(editor, element);
  const change = (properties) => Transforms.setNodes(editor, properties, { at: pathOf() });
  const columnWidth = () => blockRef.current.clientWidth;
  const outline = () => rectWithin(mediaRef.current, blockRef.current);

  /** How far free media can go: the page, measured from its own block. */
  const pageLimits = () => {
    const rect = rectWithin(blockRef.current.closest('[data-slate-editor]'), blockRef.current);
    return { minLeft: rect.left, minTop: rect.top, maxRight: rect.left + rect.width, maxBottom: rect.top + rect.height };
  };

  const follow = (event, handlers) => {
    stopRef.current?.();
    stopRef.current = followPointer(event, {
      scroller: blockRef.current.closest('[data-page-area]'),
      ...handlers,
    });
  };

  /* ---------------- Resizing ---------------- */

  const startResize = (handle) => (event) => {
    event.preventDefault();
    event.stopPropagation();
    const start = outline();
    const column = columnWidth();
    const limits = floating ? pageLimits() : { minLeft: 0, maxRight: column };
    let rect = null;
    let withRatio = hasShape;

    follow(event, {
      onMove: ({ dx, dy, shiftKey }) => {
        rect = resizeRect(start, handle, { dx, dy, keepShape: !shiftKey, ...limits });
        withRatio = canStretch && (hasShape || shiftKey || !handle.includes('-'));
        setResizing(rect);
      },
      onEnd: (isDone) => {
        setResizing(null);
        if (isDone) change(floating ? freePosition(rect, column) : dockedSize(rect, column, { withRatio }));
      },
    });
  };

  /* ---------------- Moving ---------------- */

  const startMove = (event) => {
    if (isReadOnly || event.button !== 0) return;
    const start = outline();
    const column = columnWidth();

    if (floating) {
      const limits = pageLimits();
      let rect = start;
      follow(event, {
        onMove: ({ dx, dy }) => {
          rect = {
            ...start,
            left: clamp(start.left + dx, limits.minLeft, limits.maxRight - start.width),
            top: clamp(start.top + dy, limits.minTop, limits.maxBottom - start.height),
          };
          setMoving({ dx: rect.left - start.left, dy: rect.top - start.top });
        },
        onEnd: (isDone) => {
          setMoving(null);
          if (isDone) change(freePosition(rect, column));
        },
      });
      return;
    }

    let gap = null;
    let left = start.left;
    follow(event, {
      onMove: ({ dx, dy, clientY }) => {
        const own = pathOf()[0];
        gap = findGap(editor, clientY);
        const staysHere = gap.index === own || gap.index === own + 1;
        if (staysHere) gap = null;
        left = start.left + dx;
        setMoving({ dx, dy, lineY: gap && gap.y - blockRef.current.getBoundingClientRect().top });
      },
      onEnd: (isDone) => {
        setMoving(null);
        if (!isDone) return;
        const path = pathOf();
        Editor.withoutNormalizing(editor, () => {
          // Dragging straight up or down keeps the side-to-side position.
          if (Math.abs(left - start.left) > 10) {
            Transforms.setNodes(editor, dockedPosition(left, start.width, column), { at: path });
          }
          if (gap) {
            Transforms.moveNodes(editor, { at: path, to: [gap.index > path[0] ? gap.index - 1 : gap.index] });
          }
        });
      },
    });
  };

  const startMoveFromBody = (event) => {
    // On a touch screen this gesture scrolls the page; the Move button works there.
    if (event.pointerType !== 'mouse' || event.target.closest('audio, button, input')) return;
    if (element.type === 'video') {
      const { bottom } = event.currentTarget.getBoundingClientRect();
      if (event.clientY > bottom - VIDEO_CONTROLS_HEIGHT) return;
    }
    startMove(event);
  };

  /* ---------------- Free or in the text ---------------- */

  const makeFree = () => {
    const { height } = blockRef.current.getBoundingClientRect();
    change({
      ...freePosition(outline(), columnWidth()),
      space: Math.round(height * 100) / 100,
      width: undefined,
      offset: undefined,
      ratio: undefined,
      align: undefined,
    });
  };

  const putInText = () => {
    const column = columnWidth();
    const rect = outline();
    change({ ...DOCKED, ...dockedSize({ ...rect, left: 0 }, column, { withRatio: canStretch }), offset: undefined });
  };

  const remove = () => {
    Transforms.removeNodes(editor, { at: pathOf() });
    ReactEditor.focus(editor);
  };

  // The toolbar stays inside the page, also above a small picture at its edge.
  useLayoutEffect(() => {
    const toolbar = toolbarRef.current;
    if (!toolbar) return;
    const place = () => {
      const { left, width } = outline();
      const { minLeft, maxRight } = pageLimits();
      const wanted = left + width / 2 - toolbar.offsetWidth / 2;
      toolbar.style.marginLeft = `${clamp(wanted, minLeft, maxRight - toolbar.offsetWidth) - left}px`;
      // It is higher where its buttons take two rows.
      toolbar.parentElement.style.top = `${-toolbar.offsetHeight - TOOLBAR_GAP}px`;
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  });

  /* ---------------- Rendering ---------------- */

  const mediaStyle = { ...media };
  if (resizing) {
    Object.assign(mediaStyle, { width: resizing.width, height: resizing.height, aspectRatio: undefined });
    if (element.type === 'audio') mediaStyle.height = undefined;
    if (floating) Object.assign(mediaStyle, { left: resizing.left, top: resizing.top });
    else Object.assign(mediaStyle, { marginLeft: resizing.left, marginRight: 0 });
  }
  if (moving) mediaStyle.transform = `translate(${moving.dx}px, ${moving.dy}px)`;
  // While resizing, media with a stored page position is measured from its own block.
  const blockStyle = floating && resizing ? { ...block, position: 'relative' } : block;
  const align = element.offset == null ? element.align || 'center' : null;
  const isMissing = isTemporaryUrl(element.url) && !upload;

  const caption = element.type !== 'file' && !(isReadOnly && !element.caption) && (
    <Caption
      caption={element.caption}
      align={floating ? 'center' : align || 'center'}
      isEmptyHidden={!isSelected}
      onChange={(text) => change({ caption: text })}
    />
  );

  return (
    <div {...attributes} className={`${page.mediaBlock} ${floating ? page.free : ''}`} style={blockStyle}>
      <div contentEditable={false} ref={blockRef} className={floating ? '' : styles.dockedBlock}>
        <div
          ref={mediaRef}
          className={`${page.mediaWrapper} ${styles.media} ${isActive ? styles.mediaActive : ''} ${moving ? styles.mediaMoving : ''}`}
          style={mediaStyle}
        >
          <div
            className={isReadOnly ? '' : styles.mediaBody}
            style={hasShape || resizing ? { height: '100%' } : undefined}
            onPointerDown={startMoveFromBody}
            onDragStart={keepFocus}
          >
            {isMissing ? (
              <div className={styles.mediaPending}>
                <strong>{element.name || 'File'}</strong>
                <span>This file has not been uploaded yet.</span>
              </div>
            ) : (
              <MediaView
                element={element}
                isSized={isSized || Boolean(resizing)}
                hasShape={hasShape || (Boolean(resizing) && canStretch)}
              />
            )}
          </div>
          <UploadStatus upload={upload} url={element.url} isPicture={element.type === 'image'} />

          {isActive && canResize &&
            (floating ? ALL_HANDLES : TEXT_HANDLES)
              .filter((handle) => canStretch || handle === 'left' || handle === 'right')
              .map((handle) => (
                <span
                  key={handle}
                  data-handle={handle}
                  className={`${styles.resizeHandle} ${styles[handle]}`}
                  onPointerDown={startResize(handle)}
                />
              ))}
          {resizing && (
            <span className={styles.sizeBadge}>
              {Math.round(resizing.width)} × {Math.round(resizing.height)}
            </span>
          )}

          {isActive && !moving && !resizing && (
            <div className={styles.toolbarRail}>
              <div ref={toolbarRef} className={styles.mediaToolbar}>
                <div className={styles.toolbarGroup}>
                  <ToolbarButton
                    title="Drag to move. You can also drag the picture itself."
                    style={{ cursor: 'grab', touchAction: 'none' }}
                    onPointerDown={startMove}
                  >
                    <Move size={15} strokeWidth={2.4} /> Move
                  </ToolbarButton>
                </div>
                {!floating && (
                  <div className={styles.toolbarGroup}>
                    <ToolbarButton title="Align left" active={align === 'left'} onClick={() => change({ align: 'left', offset: undefined })}><AlignLeft size={16} /></ToolbarButton>
                    <ToolbarButton title="Align center" active={align === 'center'} onClick={() => change({ align: 'center', offset: undefined })}><AlignCenter size={16} /></ToolbarButton>
                    <ToolbarButton title="Align right" active={align === 'right'} onClick={() => change({ align: 'right', offset: undefined })}><AlignRight size={16} /></ToolbarButton>
                  </div>
                )}
                {!floating && canResize && (
                  <div className={styles.toolbarGroup}>
                    {SIZES.map(({ width, label, title }) => (
                      <ToolbarButton
                        key={width}
                        title={title}
                        active={element.width === width}
                        onClick={() => change({ ...NATURAL_SIZE, width })}
                      >
                        {label}
                      </ToolbarButton>
                    ))}
                    <ToolbarButton title="Original size" onClick={() => change(NATURAL_SIZE)}><Maximize size={15} /></ToolbarButton>
                  </div>
                )}
                <div className={styles.toolbarGroup}>
                  {floating ? (
                    <>
                      <ToolbarButton title="Put this back into the text" onClick={putInText}>In text</ToolbarButton>
                      {element.space > 0 && (
                        <ToolbarButton title="Let the text move into the empty space" onClick={() => change({ space: undefined })}>
                          Close gap
                        </ToolbarButton>
                      )}
                    </>
                  ) : (
                    <ToolbarButton title="Free position: place it anywhere on the page, also over text" onClick={makeFree}>
                      Free
                    </ToolbarButton>
                  )}
                </div>
                <div className={styles.toolbarGroup}>
                  <ToolbarButton title="Remove" danger onClick={remove}><Trash2 size={16} /></ToolbarButton>
                </div>
              </div>
            </div>
          )}
          {floating && caption}
        </div>
        {!floating && caption}
        {moving?.lineY != null && <div className={styles.dropLine} style={{ top: moving.lineY }} />}
      </div>
      {children}
    </div>
  );
};

export default MediaElement;
