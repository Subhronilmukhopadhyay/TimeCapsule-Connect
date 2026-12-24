import CapsuleCard from './CapsuleCard';

const CapsuleGrid = ({ capsules, empty }) =>
  capsules.length === 0 ? (
    <p className="text-sm text-gray-500">{empty}</p>
  ) : (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {capsules.map((capsule) => (
        <CapsuleCard key={capsule.id} capsule={capsule} />
      ))}
    </div>
  );

/** Shows that something is loading or went wrong; the children get the data. */
export const Loaded = ({ request: { data, error, isLoading, reload }, children }) => {
  if (isLoading) return <p className="text-gray-500" role="status">Loading...</p>;
  if (error) {
    return (
      <p className="text-red-600" role="alert">
        {error}{' '}
        <button type="button" className="underline cursor-pointer" onClick={reload}>Try again</button>
      </p>
    );
  }
  return children(data);
};

/** A list in three parts: locked, still being made, and open. */
export const CapsuleSections = ({ capsules }) => {
  const sections = [
    ['🛠️ In Making', capsules.filter((c) => c.inMaking), 'No capsules in making'],
    ['🔒 Locked', capsules.filter((c) => c.locked), 'No locked capsules'],
    ['🔓 Unlocked', capsules.filter((c) => !c.locked && !c.inMaking), 'No unlocked capsules'],
  ];
  return sections.map(([title, items, empty]) => (
    <section key={title} className="mb-6">
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <CapsuleGrid capsules={items} empty={empty} />
    </section>
  ));
};

export default CapsuleGrid;
