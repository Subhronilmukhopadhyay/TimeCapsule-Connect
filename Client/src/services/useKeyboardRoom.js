import { useEffect, useRef } from 'react';

const KEYBOARD = 120; // px: more than this is covered only by a keyboard
const SHORT = 430; // px: too little for the page and everything around it
const ONE_LINE = 200; // px: a phone held sideways, just enough for the text itself

/** Scrolls to the line or the field being written in: it can be under the keyboard. */
const showWritingPlace = () => {
  const field = document.activeElement;
  if (field?.closest('[role="dialog"]') && !field.matches('[role="dialog"]')) {
    field.scrollIntoView({ block: 'center' });
    return;
  }
  const { focusNode } = document.getSelection() ?? {};
  const line = focusNode?.nodeType === Node.TEXT_NODE ? focusNode.parentElement : focusNode;
  if (line?.closest?.('[data-slate-editor]') && !line.matches('[data-slate-editor]')) {
    line.scrollIntoView({ block: 'nearest' });
  }
};

/** Whether something is being written in, so that a keyboard can be there. */
const isWriting = () => {
  const field = document.activeElement;
  if (!field) return false;
  // The place search is an element of Google with its field hidden inside.
  return field.isContentEditable || field.matches('input, textarea') || field.tagName.includes('-');
};

/**
 * Keeps an element as high as the part of the screen that is really free.
 *
 * On an iPad and an iPhone the keyboard lies over the page: `100dvh` stays the
 * same, and Safari pushes the page up until its top is off the screen. The height
 * and the place are given to the styles as `--free-height` and `--free-top`, also
 * for the windows inside the element. `data-short` is there while the keyboard
 * leaves only little of the screen, and `data-line` when it is hardly anything.
 * While the page is zoomed in nothing changes, because then the visible part is
 * small for another reason.
 */
const useKeyboardRoom = () => {
  const ref = useRef(null);

  // Runs after every render, because the element is only there once a capsule is open.
  useEffect(() => {
    const element = ref.current;
    const view = window.visualViewport;
    if (!element || !view) return undefined;

    const measure = () => {
      if (view.scale > 1.01) return;
      const { style } = element;
      if (!isWriting()) {
        style.removeProperty('--free-height');
        style.removeProperty('--free-top');
        element.removeAttribute('data-short');
        element.removeAttribute('data-line');
        return;
      }

      // Not `innerHeight`: in Safari that sometimes shrinks along with the keyboard.
      const isCovered = document.documentElement.clientHeight - view.height > KEYBOARD;
      element.toggleAttribute('data-short', isCovered && view.height < SHORT);
      element.toggleAttribute('data-line', isCovered && view.height < ONE_LINE);
      const height = `${Math.round(view.height)}px`;
      if (style.getPropertyValue('--free-height') !== height) {
        style.setProperty('--free-height', height);
        showWritingPlace();
      }
      if (view.offsetTop > 0 || window.scrollY > 0) window.scrollTo(0, 0);
      // Safari does not always go back. Then the page moves along instead.
      style.setProperty('--free-top', `${Math.round(view.offsetTop)}px`);
    };

    // Safari still tells the old size while the keyboard slides or the screen turns.
    let timers = [];
    const stop = () => timers.forEach(clearTimeout);
    const fit = () => {
      measure();
      stop();
      timers = [setTimeout(measure, 350), setTimeout(measure, 1000)];
    };

    fit();
    view.addEventListener('resize', fit);
    view.addEventListener('scroll', fit);
    window.addEventListener('resize', fit);
    document.addEventListener('focusin', fit);
    document.addEventListener('focusout', fit);
    return () => {
      stop();
      view.removeEventListener('resize', fit);
      view.removeEventListener('scroll', fit);
      window.removeEventListener('resize', fit);
      document.removeEventListener('focusin', fit);
      document.removeEventListener('focusout', fit);
    };
  });

  return ref;
};

export default useKeyboardRoom;
