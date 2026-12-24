import { CloudOff } from 'lucide-react';
import { lookNamed, skyOf } from '../../services/capsule-look';
import CapsuleArt from '../Shared/CapsuleArt';
import CapsuleCard from './CapsuleCard';

const EMPTY_LOOK = lookNamed('dusk');
const GRID = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,268px),1fr))] gap-4 sm:gap-5';

/** With `compact`, an empty list is one line, for a list that is not the main thing on its page. */
const CapsuleGrid = ({ capsules, empty, compact = false, onDelete }) =>
  capsules.length === 0 && compact ? (
    <p className="rounded-full border-2 border-dashed border-[#cfc3ee] px-7 py-5 font-medium text-muted">{empty}</p>
  ) : capsules.length === 0 ? (
    <div className="grid justify-items-center gap-5 rounded-[40px] border border-white/90 bg-white/60 px-6 py-9 text-center">
      <div className="h-44 w-full max-w-80 rounded-full" style={{ background: skyOf(EMPTY_LOOK) }}>
        <CapsuleArt state="making" look={EMPTY_LOOK} lively />
      </div>
      <p className="max-w-[42ch] text-[1.04rem] text-soft">{empty}</p>
    </div>
  ) : (
    <div className={GRID}>
      {capsules.map((capsule, index) => (
        // Later pages of a long list start counting again, so they do not wait.
        <CapsuleCard key={capsule.id} capsule={capsule} order={index % 12} onDelete={onDelete} />
      ))}
    </div>
  );

export const LoadingGrid = () => (
  <div role="status">
    <span className="sr-only">Loading...</span>
    <div className={GRID} aria-hidden="true">
      {[0, 1, 2, 3].map((index) => (
        <div key={index} className="animate-pulse rounded-[40px] bg-white/60 p-3" style={{ animationDelay: `${index * 0.15}s` }}>
          <div className="aspect-[1.72] rounded-full bg-[linear-gradient(120deg,var(--color-marigold-tint),var(--color-gulal-tint),var(--color-jamun-tint))]" />
          <div className="mx-3 mt-6 h-4 w-3/4 rounded-full bg-line" />
          <div className="mx-3 mb-3 mt-3 h-3 w-1/2 rounded-full bg-line/70" />
        </div>
      ))}
    </div>
  </div>
);

export const Problem = ({ text, onRetry }) => (
  <div role="alert" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[32px] bg-white/80 p-5 text-left text-ink shadow-card">
    <span className="grid size-12 flex-none place-items-center rounded-full bg-[#ffe6ea] text-[#b01037]"><CloudOff size={22} aria-hidden="true" /></span>
    <p className="min-w-0 flex-1 basis-60 font-semibold">{text}</p>
    <button type="button" className="tc-btn tc-btn-ink" onClick={onRetry}>Try again</button>
  </div>
);

/** Shows that something is loading or went wrong; the children get the data. */
export const Loaded = ({ request: { data, error, isLoading, reload }, children }) => {
  if (isLoading) return <LoadingGrid />;
  return error ? <Problem text={error} onRetry={reload} /> : children(data);
};

export default CapsuleGrid;
