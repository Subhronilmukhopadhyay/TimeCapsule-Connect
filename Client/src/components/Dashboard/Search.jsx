import { useSearchParams } from 'react-router-dom';
import { useLoad } from '../../services/useLoad';
import CapsuleGrid, { Loaded } from './CapsuleGrid';

const Search = () => {
  const [params] = useSearchParams();
  const query = params.get('q') ?? '';
  const request = useLoad(`/view/capsule/search?q=${encodeURIComponent(query)}`);

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4 break-words">Search: {query}</h2>
      <Loaded request={request}>
        {(capsules) => <CapsuleGrid capsules={capsules} empty="No capsule found with these words." />}
      </Loaded>
    </div>
  );
};

export default Search;
