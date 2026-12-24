import { useLoad } from '../../services/useLoad';
import CapsuleGrid, { Loaded } from './CapsuleGrid';

const Bookmarks = () => {
  const request = useLoad('/view/capsule/bookmarks');

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Bookmarks</h2>
      <Loaded request={request}>
        {(capsules) => <CapsuleGrid capsules={capsules} empty="No bookmarks yet. Use the bookmark button while reading a capsule." />}
      </Loaded>
    </div>
  );
};

export default Bookmarks;
