import { useCallback, useEffect, useRef, useState } from 'react';
import { describeError } from './errors';

/**
 * Loads a long list a page at a time. Every page says where the next one starts.
 *
 * @param {(cursor: string|null) => Promise<{data: Array<{id: string}>, next: string|null}>} loadPage -
 *   only the first one is used; give the component a new `key` for another list
 * @returns {{first: object|null, items: Array, status: 'loading'|'more'|'end'|'failed', error: string, loadMore: () => void}}
 *   `first` is the whole answer for the first page
 */
export const usePages = (loadPage) => {
  const [{ first, items, status, error }, setList] = useState({ first: null, items: [], status: 'loading', error: '' });
  const loadRef = useRef(loadPage);
  const nextRef = useRef(null);

  const load = useCallback(async (isWanted = () => true) => {
    setList((list) => ({ ...list, status: 'loading' }));
    try {
      const page = await loadRef.current(nextRef.current);
      if (!isWanted()) return;
      nextRef.current = page.next;
      setList((list) => {
        // One that was changed while the list was open can turn up a second time.
        const known = new Set(list.items.map(({ id }) => id));
        return {
          first: list.first ?? page,
          items: [...list.items, ...page.data.filter(({ id }) => !known.has(id))],
          status: page.next ? 'more' : 'end',
          error: '',
        };
      });
    } catch (problem) {
      // Not tried again by itself, or a broken server would be asked without end.
      if (isWanted()) setList((list) => ({ ...list, status: 'failed', error: describeError(problem).message }));
    }
  }, []);

  useEffect(() => {
    let isWanted = true;
    load(() => isWanted);
    return () => {
      isWanted = false;
    };
  }, [load]);

  const loadMore = useCallback(() => load(), [load]);
  return { first, items, status, error, loadMore };
};
