import { ArrowRight, Lock, LockOpen, PenLine, Plus } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { lookNamed, lookOf } from '../../services/capsule-look';
import { formatOpeningDay, formatWhen, greeting } from '../../services/dates';
import CapsuleArt from '../Shared/CapsuleArt';
import Countdown from '../Shared/Countdown';
import Powder from '../Shared/Powder';
import CapsuleCover from './CapsuleCover';

const COUNTS = [
  { label: 'in making', icon: PenLine, state: 'making', color: 'text-marigold' },
  { label: 'locked', icon: Lock, state: 'locked', color: 'text-jamun-glow' },
  { label: 'unlocked', icon: LockOpen, state: 'open', color: 'text-peacock-glow' },
];

/** What is worth knowing first: which capsule opens next, and the draft that was left last. */
const Welcome = ({ counts, next, draft, onOpened }) => {
  const user = useSelector((state) => state.auth.userData);
  const firstName = (user?.name || user?.username || '').split(' ')[0];
  const hasCapsules = COUNTS.some(({ state }) => counts[state] > 0);

  return (
    <div className={`mb-10 grid gap-5 ${draft ? 'xl:grid-cols-[minmax(0,1fr)_340px]' : ''}`}>
      <section className="relative isolate overflow-clip rounded-[44px] bg-ink px-6 py-8 text-white shadow-ink [--tc-focus:#ffae1f] sm:px-10 sm:py-10">
        <Powder shape="burst" color="var(--color-gulal)" className="-right-28 -top-40 -z-10 w-[560px] opacity-80" />
        <Powder shape="burst" color="var(--color-marigold)" className="-bottom-64 right-24 -z-10 w-[520px] opacity-70" />
        <Powder shape="plume" color="var(--color-jamun)" className="-bottom-40 -left-32 -z-10 w-[640px] opacity-60" />

        <div className="grid items-center gap-x-6 gap-y-4 md:grid-cols-[minmax(0,1.6fr)_minmax(190px,1fr)]">
          <div className="min-w-0">
            <h1 className="tc-title break-words text-[clamp(1.6rem,2.7vw,2.3rem)]">
              {/* When it does not fit on one line, the name is what moves down. */}
              <span className="inline-block">{greeting()}{firstName && ','}</span>{' '}
              <span className="inline-block max-w-full">{firstName}</span>
            </h1>

            {next && (
              <>
                <p className="mt-6 text-[#cfc8ea]">The next capsule to open is</p>
                <Link to={`/view-capsule/${next.id}`} className="mt-1 block w-fit max-w-full break-words text-[1.45rem] font-bold leading-snug decoration-2 underline-offset-4 hover:underline">
                  {next.title}
                </Link>
                <div className="mt-5"><Countdown to={next.unlockDate} onInk onDone={onOpened} /></div>
                <p className="mt-4 text-[#cfc8ea]">
                  {formatOpeningDay(next.unlockDate)}{next.unlockLocation && `, at ${next.unlockLocation}`}
                </p>
              </>
            )}

            {!next && (
              <>
                <p className="mt-4 max-w-[44ch] text-[1.1rem] leading-relaxed text-[#dcd6f0]">
                  {hasCapsules
                    ? 'Nothing is locked right now. Pick a draft, choose a day, and let time do the rest.'
                    : 'Your first capsule can start with one photo, or a single sentence.'}
                </p>
                <Link to="/create-capsule" className="tc-btn tc-btn-light tc-btn-lg mt-6"><Plus size={21} strokeWidth={2.6} /> Make a capsule</Link>
              </>
            )}

            {hasCapsules && (
              <ul className="mt-7 flex flex-wrap gap-2">
                {COUNTS.map((item) => (
                  <li key={item.label} className="flex items-center gap-2 rounded-full bg-white/13 px-4 py-2 text-[0.95rem] font-semibold shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)]">
                    <item.icon size={16} strokeWidth={2.5} className={item.color} aria-hidden="true" />
                    {counts[item.state]} {item.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="hidden scale-[1.5] md:block" data-capsule>
            <CapsuleArt state={next ? 'sealed' : 'making'} look={next ? lookOf(next.id) : lookNamed('sunrise')} lively />
          </div>
        </div>
      </section>

      {draft && (
        <Link
          to={`/create-capsule/${draft.id}`}
          data-capsule
          className="group flex flex-col rounded-[44px] border border-white/95 bg-white/85 p-3.5 shadow-card transition-[translate,box-shadow] duration-300 ease-spring hover:-translate-y-1 hover:shadow-lift sm:flex-row sm:items-center sm:gap-5 xl:flex-col xl:items-stretch xl:gap-0"
        >
          <CapsuleCover capsule={draft} className="aspect-[1.72] w-full sm:w-64 xl:aspect-auto xl:min-h-40 xl:w-full xl:flex-1" />
          <span className="flex min-w-0 flex-1 flex-col px-3 pb-2 pt-4 xl:flex-none">
            <span className="text-[0.95rem] font-semibold text-muted">Pick up where you left off</span>
            <span className="mt-1 line-clamp-2 break-words text-[1.25rem] font-bold leading-snug">{draft.title}</span>
            <span className="mt-1 text-[0.92rem] text-muted">Last edit: {formatWhen(draft.lastEdited)}</span>
            <span className="tc-btn tc-btn-primary mt-4 self-start xl:self-stretch">
              Keep writing <ArrowRight size={19} strokeWidth={2.5} />
            </span>
          </span>
        </Link>
      )}
    </div>
  );
};

export default Welcome;
