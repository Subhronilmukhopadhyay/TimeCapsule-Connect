/**
 * Where a picture, video, audio clip or file sits on the page.
 *
 * Media is either in the text ("docked") or free.
 *
 * - Docked: `width` is a percentage of the writing column. `offset` is the left
 *   edge, also in percent; without it `align` decides. `ratio` is width / height
 *   once the media was stretched.
 * - Free: `x`, `w` and `h` are pixels on a full-width page (820 px, with 64 px
 *   margins). `dy` is the distance to the block's own place in the text, so the
 *   media travels with the text around it. `space` is the gap it leaves there.
 *
 * Capsules can stay sealed for years, so the older forms keep working: widths as
 * CSS text or pixels, `h` as a height in pixels, and free media with `y`
 * measured from the top of the page.
 */

export const PAGE_WIDTH = 820;
export const PAGE_MARGIN = 64;
export const COLUMN_WIDTH = PAGE_WIDTH - 2 * PAGE_MARGIN;

export const MIN_SIZE = 40;
const DEFAULT_FREE_WIDTH = 320;
/** Dropping media this close to the left, middle or right lines it up exactly. */
const SNAP = 10;

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
const round = (value, digits = 2) => Number(value.toFixed(digits));
const percent = (value) => `${round(value, 3)}%`;

/** True when the media has been given a free position on the page. */
export const isFloatingMedia = (element) =>
  isNumber(element?.x) && (isNumber(element?.dy) || isNumber(element?.y));

/**
 * Resolves a stored width to CSS. A bare number of 100 or less is a percentage;
 * anything larger could only ever have been pixels.
 *
 * @returns {{width: string, isSized: boolean}}
 */
export const resolveMediaWidth = (width) => {
  if (width == null || width === 'auto' || width === '') return { width: 'fit-content', isSized: false };
  if (isNumber(width)) return { width: width <= 100 ? `${width}%` : `${width}px`, isSized: true };
  return { width: String(width), isSized: true };
};

/** Older capsules stored a height in pixels, for a column at its full width. */
const ratioOf = ({ ratio, width, h }) => {
  if (isNumber(ratio) && ratio > 0) return ratio;
  if (!h || !resolveMediaWidth(width).isSized) return null;
  const number = Number.parseFloat(width);
  const isPercent = String(width).endsWith('%') || (isNumber(width) && width <= 100);
  return (isPercent ? (number / 100) * COLUMN_WIDTH : number) / h;
};

/**
 * The styles that place a media block. The editor, the preview and the reading
 * page all use them, so a capsule looks the same everywhere.
 *
 * @returns {{floating: boolean, isSized: boolean, hasShape: boolean, block: object, media: object}}
 *   `hasShape` is true when the media has to fill a given height too
 */
export const resolveMediaPlacement = (element) => {
  if (isFloatingMedia(element)) {
    const shape = { isSized: true, hasShape: Boolean(element.h), floating: true };

    if (!isNumber(element.dy)) {
      return {
        ...shape,
        block: { height: 0, margin: 0 },
        media: {
          position: 'absolute',
          left: `${element.x}px`,
          top: `${element.y}px`,
          width: `${element.w || DEFAULT_FREE_WIDTH}px`,
          height: element.h ? `${element.h}px` : 'auto',
          zIndex: 5,
        },
      };
    }

    const width = element.w || DEFAULT_FREE_WIDTH;
    return {
      ...shape,
      block: { position: 'relative', height: element.space || 0, margin: element.space ? undefined : 0 },
      media: {
        position: 'absolute',
        left: percent(((element.x - PAGE_MARGIN) / COLUMN_WIDTH) * 100),
        top: `${element.dy}px`,
        width: percent((width / COLUMN_WIDTH) * 100),
        aspectRatio: element.h ? round(width / element.h, 4) : undefined,
        zIndex: 5,
      },
    };
  }

  const align = element.align || 'center';
  const { width, isSized } = resolveMediaWidth(element.width);
  const ratio = ratioOf(element);
  const hasOffset = isNumber(element.offset);

  return {
    floating: false,
    isSized,
    hasShape: ratio !== null,
    block: {},
    media: {
      width,
      maxWidth: '100%',
      aspectRatio: ratio === null ? undefined : round(ratio, 4),
      marginLeft: hasOffset ? percent(element.offset) : align === 'left' ? 0 : 'auto',
      marginRight: hasOffset ? 0 : align === 'right' ? 0 : 'auto',
    },
  };
};

/**
 * The new outline while a handle is dragged. The sides opposite the handle never
 * move. Corners keep the shape, sides stretch it.
 *
 * @param {{left: number, top: number, width: number, height: number}} start
 * @param {string} handle - such as 'right' or 'bottom-left'
 * @param {{dx: number, dy: number, keepShape?: boolean, minLeft: number, maxRight: number}} move
 */
export const resizeRect = (start, handle, { dx, dy, keepShape = true, minLeft, maxRight }) => {
  const right = start.left + start.width;
  const bottom = start.top + start.height;
  const fromLeft = handle.includes('left');
  const fromTop = handle.includes('top');
  const isCorner = handle.includes('-');

  let { width, height } = start;
  const widest = fromLeft ? right - minLeft : maxRight - start.left;
  if (fromLeft || handle.includes('right')) {
    width = clamp(width + (fromLeft ? -dx : dx), MIN_SIZE, widest);
  }
  if (fromTop || handle.includes('bottom')) {
    height = Math.max(MIN_SIZE, height + (fromTop ? -dy : dy));
  }
  if (isCorner && keepShape) {
    const ratio = start.width / start.height;
    width = clamp(width, MIN_SIZE * Math.max(1, ratio), widest);
    height = width / ratio;
  }

  return {
    left: fromLeft ? right - width : start.left,
    top: fromTop ? bottom - height : start.top,
    width,
    height,
  };
};

/** What to store for docked media of this outline, measured from the column's left edge. */
export const dockedSize = ({ left, width, height }, columnWidth, { withRatio = true } = {}) => ({
  width: round((width / columnWidth) * 100),
  offset: round((left / columnWidth) * 100),
  ratio: withRatio ? round(width / height, 4) : undefined,
  h: undefined,
});

/** What to store for the side-to-side position of docked media, lining it up when it is close. */
export const dockedPosition = (left, width, columnWidth) => {
  const free = columnWidth - width;
  const place = clamp(left, 0, free);
  const spots = { center: free / 2, left: 0, right: free };
  const align = Object.keys(spots).find((name) => Math.abs(spots[name] - place) <= SNAP);
  return align ? { align, offset: undefined } : { offset: round((place / columnWidth) * 100) };
};

/** What to store for free media of this outline, measured from its own place in the text. */
export const freePosition = ({ left, top, width, height }, columnWidth) => {
  const scale = COLUMN_WIDTH / columnWidth;
  return {
    x: Math.round(left * scale + PAGE_MARGIN),
    dy: Math.round(top),
    w: Math.round(width * scale),
    h: Math.round(height * scale),
    y: undefined,
  };
};
