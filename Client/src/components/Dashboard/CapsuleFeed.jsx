import { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import api from '../../services/api';
import { usePages } from '../../services/usePages';
import CapsuleGrid, { LoadingGrid, Problem } from './CapsuleGrid';

/** The next page is asked for this long before the end of the list is in sight. */
const AHEAD = '600px';

const Pages = ({ path, params, body, empty, compact, scroll = false, header, onDelete, hidden = [] }) => {
  const { first, items, status, error, loadMore } = usePages(async (cursor) => {
    const from = cursor ? { cursor } : {};
    const { data } = body ? await api.post(path, { ...body, ...from }) : await api.get(path, { params: { ...params, ...from } });
    return data;
  });
  const endRef = useRef(null);
  const capsules = items.filter(({ id }) => !hidden.includes(id));

  useEffect(() => {
    if (!scroll || status !== 'more') return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadMore(), { rootMargin: AHEAD });
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, [scroll, status, loadMore]);

  if (!first) return status === 'failed' ? <Problem text={error} onRetry={loadMore} /> : <LoadingGrid />;

  return (
    <>
      {header?.(first)}
      {(capsules.length > 0 || status === 'end') && (
        <CapsuleGrid capsules={capsules} empty={empty} compact={compact} onDelete={onDelete} />
      )}
      {/* Always takes up some room, because something without a size never comes into view. */}
      <div ref={endRef} className="mt-7 min-h-px text-center font-medium text-muted">
        {status === 'failed' && <Problem text={error} onRetry={loadMore} />}
        {status === 'loading' && <p role="status">Loading more...</p>}
        {status === 'more' && !scroll && (
          <button type="button" className="tc-btn tc-btn-light" onClick={loadMore}>
            <ChevronDown size={18} strokeWidth={2.5} aria-hidden="true" /> Show more
          </button>
        )}
        {status === 'end' && scroll && capsules.length > 0 && 'No more capsules'}
      </div>
    </>
  );
};

/**
 * A list of capsules of any length, loaded a page at a time.
 *
 * @param {object} props
 * @param {string} props.path - what to ask the server, with `params` in the address or `body` sent along
 * @param {string} props.empty - what to say when there are none
 * @param {boolean} [props.compact] - say it in one line, when this is not the main list on the page
 * @param {boolean} [props.scroll] - load more by scrolling instead of with a button; only for the last list on a page
 * @param {(first: object) => React.ReactNode} [props.header] - shown above, once the first page is there
 * @param {string[]} [props.hidden] - ids that are left out, such as those just deleted
 */
const CapsuleFeed = (props) => <Pages key={JSON.stringify([props.path, props.params, props.body])} {...props} />;

export default CapsuleFeed;
