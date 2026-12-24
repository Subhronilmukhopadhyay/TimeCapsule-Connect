import { useLoad } from '../../services/useLoad';
import CapsuleGrid, { Loaded } from './CapsuleGrid';

const ContentArea = () => {
  const request = useLoad('/view/capsule/user');

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">All Capsules</h2>
      <Loaded request={request}>
        {(capsules) => <CapsuleGrid capsules={capsules} empty="You have no capsules yet. Make one with “New Capsule”." />}
      </Loaded>
    </div>
  );
};

export default ContentArea;
