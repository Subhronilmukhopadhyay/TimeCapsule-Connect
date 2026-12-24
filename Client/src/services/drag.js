const START_AFTER = 4; // pixels; less than this is a click
const EDGE = 48; // this close to the top or bottom of the page area, it scrolls along
const SCROLL_STEP = 12;

/**
 * Follows the pointer from a press until it is let go. The page scrolls along
 * near its edges, and the distances include that. Escape cancels.
 *
 * @param {PointerEvent} start
 * @param {object} options
 * @param {HTMLElement} [options.scroller]
 * @param {(move: {dx: number, dy: number, clientY: number, shiftKey: boolean}) => void} options.onMove
 * @param {(isDone: boolean) => void} options.onEnd - only called when something was dragged
 * @returns {() => void} stops following, for when the element goes away
 */
export const followPointer = (start, { scroller, onMove, onEnd }) => {
  const startScroll = scroller?.scrollTop ?? 0;
  let last = start;
  let isDragging = false;
  let frame;

  const report = () =>
    onMove({
      dx: last.clientX - start.clientX,
      dy: last.clientY - start.clientY + (scroller?.scrollTop ?? 0) - startScroll,
      clientY: last.clientY,
      shiftKey: last.shiftKey,
    });

  const scrollAlong = () => {
    const { top, bottom } = scroller.getBoundingClientRect();
    const step = last.clientY < top + EDGE ? -SCROLL_STEP : last.clientY > bottom - EDGE ? SCROLL_STEP : 0;
    const before = scroller.scrollTop;
    scroller.scrollTop += step;
    if (scroller.scrollTop !== before) report();
    frame = requestAnimationFrame(scrollAlong);
  };

  const move = (event) => {
    if (event.pointerId !== start.pointerId) return;
    last = event;
    if (!isDragging) {
      if (Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) < START_AFTER) return;
      isDragging = true;
      document.body.style.userSelect = 'none';
      if (scroller) frame = requestAnimationFrame(scrollAlong);
    }
    report();
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    document.body.style.userSelect = '';
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', cancel);
    window.removeEventListener('keydown', onKey, true);
  };
  const end = (isDone) => {
    stop();
    if (isDragging) onEnd(isDone);
  };
  const release = (event) => event.pointerId === start.pointerId && end(true);
  const cancel = () => end(false);
  const onKey = (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    end(false);
  };

  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', cancel);
  window.addEventListener('keydown', onKey, true);
  return stop;
};
