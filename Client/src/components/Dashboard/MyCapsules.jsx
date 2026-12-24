import { useLoad } from '../../services/useLoad';
import { CapsuleSections, Loaded } from './CapsuleGrid';

const MyCapsules = () => {
  const request = useLoad('/view/capsule/user');

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">My Capsules</h2>
      <Loaded request={request}>
        {(capsules) => <CapsuleSections capsules={capsules} />}
      </Loaded>
    </div>
  );
};

export default MyCapsules;
