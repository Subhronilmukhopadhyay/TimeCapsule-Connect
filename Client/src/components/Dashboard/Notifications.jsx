import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Bell, LockOpen } from 'lucide-react';
import { activitySentence } from '../../services/activity-text';
import api from '../../services/api';
import { formatWhen } from '../../services/dates';
import Avatar from '../Shared/Avatar';
import { POPOVER } from './popover';

const REFRESH_MS = 60000;

const textOf = (item) =>
  item.kind === 'opened' ? `“${item.title}” has opened` : `${item.name} ${activitySentence(item)} in “${item.title}”`;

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
        className="tc-icon-btn relative !size-[46px]"
        aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Bell size={21} aria-hidden="true" />
        {unread > 0 && !isOpen && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gulal-deep px-1 text-xs font-bold text-white ring-[2.5px] ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <Motion.div
            {...POPOVER}
            className="absolute -right-14 top-[60px] z-30 w-[min(370px,calc(100vw-24px))] origin-top-right overflow-hidden rounded-[32px] bg-white shadow-lift sm:right-0"
          >
            <h2 className="px-6 pb-2 pt-5 font-display text-[1.05rem] font-bold tracking-[-0.03em]">Notifications</h2>
            <div className="max-h-[420px] overflow-auto px-2.5 pb-3">
              {news.length === 0 && <p className="px-4 pb-4 pt-1 text-muted">Nothing new</p>}
              {news.map((item) => (
                <Link
                  key={item.id}
                  to={item.kind === 'opened' ? `/view-capsule/${item.capsule}` : `/create-capsule/${item.capsule}`}
                  className={`flex gap-3 rounded-[22px] px-3.5 py-3 leading-snug transition-colors hover:bg-mist ${item.at > seenAt ? 'font-semibold' : 'text-soft'}`}
                  onClick={() => setIsOpen(false)}
                >
                  {item.kind === 'opened' ? (
                    <span className="grid size-10 flex-none place-items-center rounded-full bg-peacock-tint text-peacock-deep">
                      <LockOpen size={18} aria-hidden="true" />
                    </span>
                  ) : (
                    <Avatar name={item.name} size={40} />
                  )}
                  <span className="min-w-0 flex-1 break-words">
                    {textOf(item)}
                    <span className="mt-0.5 block text-sm font-normal text-muted">{formatWhen(item.at)}</span>
                  </span>
                  {item.at > seenAt && <span className="mt-1.5 size-2.5 flex-none rounded-full bg-gulal" aria-hidden="true" />}
                </Link>
              ))}
            </div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Notifications;
