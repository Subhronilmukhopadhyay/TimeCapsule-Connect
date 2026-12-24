/** How the small windows under the header come and go. */
export const POPOVER = {
  initial: { opacity: 0, y: -10, scale: 0.94 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.96, transition: { duration: 0.14 } },
  transition: { type: 'spring', stiffness: 480, damping: 34 },
};
