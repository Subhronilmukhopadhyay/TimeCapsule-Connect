import { useState } from 'react';
import { Lock, LockOpen, PenLine } from 'lucide-react';
import CapsuleFeed from './CapsuleFeed';
import Choices from './Choices';
import SectionTitle from './SectionTitle';

const SECTIONS = [
  { id: 'making', title: 'In making', icon: PenLine, color: 'var(--tc-fill-marigold)', empty: 'No capsules in making' },
  { id: 'locked', title: 'Locked', icon: Lock, color: 'var(--tc-fill-jamun)', empty: 'No locked capsules' },
  { id: 'open', title: 'Unlocked', icon: LockOpen, color: 'var(--tc-fill-peacock)', empty: 'No unlocked capsules' },
];

const sectionOf = ({ inMaking, locked }) => (inMaking ? 'making' : locked ? 'locked' : 'open');

/**
 * A list in three parts: still being made, locked, and open. One of them can be shown alone.
 *
 * @param {object} props
 * @param {string} props.path - answers with a page of the list, for one `state` at a time
 * @param {{making: number, locked: number, open: number}} props.counts
 * @param {(capsule: object) => void} [props.onDelete] - gives capsules that can be deleted a button for it
 * @param {object[]} [props.deleted] - capsules that are gone since the list was loaded
 */
const CapsuleSections = ({ path, counts, onDelete, deleted = [] }) => {
  const [only, setOnly] = useState('all');
  const sections = SECTIONS.map((section) => ({
    ...section,
    count: counts[section.id] - deleted.filter((capsule) => sectionOf(capsule) === section.id).length,
  }));
  const total = sections.reduce((sum, { count }) => sum + count, 0);

  return (
    <>
      <div className="mb-8">
        <Choices name="state" label="Show" choices={[{ id: 'all', title: 'All', count: total }, ...sections]} selected={only} onSelect={setOnly} />
      </div>

      {sections.filter(({ id }) => only === 'all' || id === only).map(({ id, title, icon, color, count, empty }) => (
        <section key={id} className="mb-11">
          <SectionTitle icon={icon} title={title} count={count} color={color} />
          {count > 0 ? (
            <CapsuleFeed
              path={path}
              params={{ state: id }}
              empty={empty}
              scroll={only === id}
              onDelete={onDelete}
              hidden={deleted.map((capsule) => capsule.id)}
            />
          ) : (
            <p className="rounded-full border-2 border-dashed border-[#cfc3ee] px-7 py-5 font-medium text-muted">{empty}</p>
          )}
        </section>
      ))}
    </>
  );
};

export default CapsuleSections;
