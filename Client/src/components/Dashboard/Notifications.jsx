import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { activitySentence } from '../../services/activity-text';
import api from '../../services/api';
import { dayLabel, formatAgo } from '../../services/dates';

const REFRESH_MS = 60000;

const textOf = (item) =>
  item.kind === 'opened' ? `“${item.title}” has opened` : `${item.name} ${activitySentence(item)} in “${item.title}”`;

const whenOf = (at) => (dayLabel(at) === 'Today' ? formatAgo(at) : dayLabel(at));

/** The bell: what others did in this person's capsules, and capsules that opened. */
const Notifications = () => {
  const userId = useSelector((state) => state.auth.userData?.id);
  const storageKey = `newsSeenAt:${userId}`;
  const [news, setNews] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [seenAt, setSeenAt] = useState(() => localStorage.getItem(storageKey) ?? '');
  const boxRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      if (document.hidden) return;
      try {
        setNews((await api.get('/api/account/news')).data);
      } catch {
        // Tried again in a minute.
      }
    };
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  const newest = news[0]?.at;
  // The new ones stay bold while the list is open; closing it makes them read.
  useEffect(() => {
    if (!isOpen) return;
    const onPress = (event) => {
      if (!boxRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', onPress);
    return () => {
      document.removeEventListener('mousedown', onPress);
      if (!newest) return;
      localStorage.setItem(storageKey, newest);
      setSeenAt(newest);
    };
  }, [isOpen, newest, storageKey]);

  const unread = news.filter(({ at }) => at > seenAt).length;

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        className="text-xl cursor-pointer relative"
        aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        🔔
        {unread > 0 && !isOpen && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full h-4 min-w-4 px-1 flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-10 w-72 bg-white shadow-lg rounded-lg p-2 z-30 max-h-80 overflow-auto">
          <h4 className="text-sm font-semibold px-4 py-2 border-b">Notifications</h4>
          {news.length === 0 && <div className="px-4 py-2 text-sm text-gray-500">Nothing new</div>}
          {news.map((item) => (
            <Link
              key={item.id}
              to={item.kind === 'opened' ? `/view-capsule/${item.capsule}` : `/create-capsule/${item.capsule}`}
              className={`block px-4 py-2 text-sm rounded hover:bg-gray-100 break-words ${item.at > seenAt ? 'font-semibold' : 'text-gray-600'}`}
              onClick={() => setIsOpen(false)}
            >
              {textOf(item)}
              <span className="block text-xs font-normal text-gray-500">{whenOf(item.at)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
