import { useParams } from 'react-router-dom';
import Avatar from '../Shared/Avatar';
import CapsuleFeed from './CapsuleFeed';

/** What one person has opened for everyone. */
const Person = () => {
  const { id } = useParams();

  return (
    <CapsuleFeed
      path={`/view/capsule/people/${encodeURIComponent(id)}`}
      scroll
      header={({ person }) => (
        <div className="mb-7 flex items-center gap-4 px-1">
          <Avatar id={person?.id} name={person?.name} size={64} />
          <div className="min-w-0">
            <h1 className="tc-title break-words text-[clamp(1.5rem,3.2vw,2.3rem)]">{person?.name}</h1>
            <p className="mt-1.5 text-soft">Capsules that have opened for everyone</p>
          </div>
        </div>
      )}
    />
  );
};

export default Person;
