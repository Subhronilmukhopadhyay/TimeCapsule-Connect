import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../../../services/api';
import { describeError } from '../../../services/errors';
import { useLoad } from '../../../services/useLoad';
import CapsuleGrid, { Loaded } from '../CapsuleGrid';

const PAGE_SIZE = 12;

/** Locked capsules that open within days, or that are close to where the person is. */
const Upcoming = () => {
  const [near, setNear] = useState('');

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => setNear(`?latitude=${coords.latitude}&longitude=${coords.longitude}`),
      () => {} // without a location the list only goes by date
    );
  }, []);

  return (
    <Loaded request={useLoad(`/view/capsule/upcoming${near}`)}>
      {(capsules) => <CapsuleGrid capsules={capsules} empty="No nearby or soon-to-unlock capsules" />}
    </Loaded>
  );
};

/** All opened capsules. More are loaded when the end of the list comes into view. */
const Opened = () => {
  const [capsules, setCapsules] = useState([]);
  const [status, setStatus] = useState('more'); // 'more' | 'loading' | 'end' | 'failed'
  const [error, setError] = useState('');
  const pageRef = useRef(1);
  const endRef = useRef(null);

  const loadMore = useCallback(async () => {
    setStatus('loading');
    try {
      const { data } = await api.get(`/view/capsule?page=${pageRef.current}&limit=${PAGE_SIZE}`);
      pageRef.current += 1;
      setCapsules((shown) => {
        const known = new Set(shown.map(({ id }) => id));
        return [...shown, ...data.data.filter(({ id }) => !known.has(id))];
      });
      setStatus(data.hasMore ? 'more' : 'end');
    } catch (problem) {
      // Not tried again by itself, or a broken server would be asked without end.
      setError(describeError(problem).message);
      setStatus('failed');
    }
  }, []);

  useEffect(() => {
    if (status !== 'more') return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadMore());
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, [status, loadMore]);

  return (
    <>
      {(capsules.length > 0 || status === 'end') && (
        <CapsuleGrid capsules={capsules} empty="No unlocked capsules" />
      )}
      <div ref={endRef} className="text-center text-sm text-gray-500 mt-4">
        {status === 'failed' ? (
          <span role="alert">
            {error}{' '}
            <button type="button" className="underline cursor-pointer" onClick={loadMore}>Try again</button>
          </span>
        ) : status === 'end' ? (
          capsules.length > 0 && 'No more capsules'
        ) : (
          'Loading more...'
        )}
      </div>
    </>
  );
};

const CapsuleList = () => (
  <div className="space-y-8">
    <section>
      <h3 className="text-xl font-semibold mb-2">🔒 Locked Capsules</h3>
      <Upcoming />
    </section>
    <section>
      <h3 className="text-xl font-semibold mb-2">🔓 Unlocked Capsules</h3>
      <Opened />
    </section>
  </div>
);

export default CapsuleList;
