import { Link } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { BookOpen, EyeOff, Lock, LockOpen, MapPin, PenLine, Trash2 } from 'lucide-react';
import { stateOf } from '../../services/capsule-look';
import { describeTimeLeft, formatDay, formatWhen } from '../../services/dates';
import { formatDistance } from '../../services/distance';
import Avatar from '../Shared/Avatar';
import CapsuleCover from './CapsuleCover';

const lastEdit = ({ lastEdited }) => (lastEdited ? `Last edit: ${formatWhen(lastEdited)}` : '');

/** What each state says on the cover, and in the line under the title. */
const STATES = {
  making: { icon: PenLine, label: () => 'In making', line: lastEdit },
  live: { label: () => 'Live editing is on', line: lastEdit },
  sealed: {
    icon: Lock,
    label: ({ unlockDate }) => `Opens in ${describeTimeLeft(unlockDate)}`,
    line: ({ unlockDate, unlockLocation }) => `Opens on ${formatDay(unlockDate)}${unlockLocation ? ` at ${unlockLocation}` : ''}`,
  },
  place: {
    icon: MapPin,
    label: () => 'Waiting at a place',
    line: ({ unlockLocation }) => `Can be opened at ${unlockLocation || 'a certain place'}`,
  },
  open: {
    icon: LockOpen,
    label: () => 'Unlocked',
    line: ({ unlockDate }) => (unlockDate ? `Opened on ${formatDay(unlockDate)}` : ''),
  },
};

/** How much of the wait is over. The dates beside it say the same in words. */
const Wait = ({ from, to }) => {
  const part = (Date.now() - new Date(from)) / (new Date(to) - new Date(from));
  return (
    <span className="mt-4 block h-2 rounded-full bg-jamun-tint" aria-hidden="true">
      <span
        className="block h-full min-w-2 rounded-full bg-[image:var(--tc-day)]"
        style={{ width: `${Math.min(1, Math.max(0, part)) * 100}%` }}
      />
    </span>
  );
};

/** What can be done with a capsule whose day has come. Writing is only for those who may change it. */
const Actions = ({ capsule: { id, title, needsPlace, canEdit } }) => (
  <span className="relative z-10 mt-4 flex w-fit gap-2">
    <Link to={`/view-capsule/${id}`} className="tc-btn tc-btn-ink tc-btn-sm" aria-label={`${needsPlace ? 'Open' : 'Read'} ${title}`}>
      {needsPlace ? <LockOpen size={16} strokeWidth={2.4} aria-hidden="true" /> : <BookOpen size={16} strokeWidth={2.4} aria-hidden="true" />}
      {needsPlace ? 'Open' : 'Read'}
    </Link>
    {canEdit && (
      <Link to={`/create-capsule/${id}`} className="tc-btn tc-btn-light tc-btn-sm" aria-label={`Write in ${title}`}>
        <PenLine size={16} strokeWidth={2.4} aria-hidden="true" /> Write
      </Link>
    )}
  </span>
);

/**
 * One capsule in a list. All of it leads to the editor for a draft, otherwise to
 * the reading page; the title is the link, stretched over the whole card, so that
 * the buttons can lead somewhere else.
 */
const CapsuleCard = ({ capsule, order = 0, onDelete }) => {
  const { id, title, excerpt, inMaking, locked, isOwner, isPrivate, owner, createdAt, unlockDate, metres } = capsule;
  const name = stateOf(capsule);
  const state = STATES[name];
  const line = state.line(capsule);

  return (
    <Motion.div
      className="group/card relative"
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: Math.min(order, 9) * 0.05, ease: [0.2, 0.9, 0.25, 1] }}
    >
      <div
        data-capsule
        className="group relative flex h-full flex-col rounded-[40px] border border-white/95 bg-white/80 p-3 shadow-card transition-[translate,box-shadow,background-color] duration-300 ease-spring hover:-translate-y-1.5 hover:bg-white hover:shadow-lift"
      >
        <span className="relative block">
          <CapsuleCover capsule={capsule} className="aspect-[1.72] w-full" />
          <span className={`tc-chip tc-chip-${name} absolute -bottom-2.5 left-3 shadow-[0_0_0_4px_#fff]`}>
            {name === 'live' ? <span className="tc-live-dot" /> : <state.icon size={14} strokeWidth={2.6} aria-hidden="true" />}
            {state.label(capsule)}
          </span>
        </span>

        <span className="flex flex-1 flex-col px-3 pb-2 pt-6">
          <Link
            to={inMaking ? `/create-capsule/${id}` : `/view-capsule/${id}`}
            className="text-[1.14rem] font-bold leading-snug after:absolute after:inset-0 after:rounded-[40px] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-3 focus-visible:after:outline-(--tc-focus)"
          >
            <span className="line-clamp-2 break-words">{title}</span>
          </Link>
          {excerpt && <span className="mt-1.5 line-clamp-2 break-words text-[0.95rem] leading-normal text-soft">{excerpt}</span>}
          {name === 'sealed' && <Wait from={createdAt} to={unlockDate} />}
          <span className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 text-[0.87rem] font-medium text-muted">
            {!isOwner && owner && (
              <span className="flex min-w-0 items-center gap-2">
                <Avatar name={owner} size={24} />
                <span className="truncate">By {owner}</span>
              </span>
            )}
            {metres !== undefined && <span className="font-bold text-neel-deep">{formatDistance(metres)}</span>}
            {isPrivate && (
              <span className="flex items-center gap-1.5" title="Only for its maker and collaborators">
                <EyeOff size={15} aria-hidden="true" /> Private
              </span>
            )}
            {line && <span className="break-words">{line}</span>}
          </span>
          {(name === 'open' || name === 'place') && <Actions capsule={capsule} />}
        </span>
      </div>
      {onDelete && isOwner && !locked && (
        <button
          type="button"
          onClick={() => onDelete(capsule)}
          aria-label={`Delete ${title}`}
          title="Delete"
          className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-white/90 text-[#b01037] shadow-card transition-[translate,background-color] duration-300 ease-spring hover:bg-[#ffe6ea] group-hover/card:-translate-y-1.5"
        >
          <Trash2 size={18} aria-hidden="true" />
        </button>
      )}
    </Motion.div>
  );
};

export default CapsuleCard;
