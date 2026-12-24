import { useLoad } from '../../services/useLoad';
import { CapsuleSections, Loaded } from './CapsuleGrid';

const SharedWithMe = () => {
  const request = useLoad('/view/capsule/shared');

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Shared with Me</h2>
      <Loaded request={request}>
        {(capsules) => <CapsuleSections capsules={capsules} />}
      </Loaded>
    </div>
  );
};

export default SharedWithMe;
