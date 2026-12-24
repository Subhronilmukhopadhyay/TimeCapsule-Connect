import { useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useLoad } from '../../services/useLoad';
import { Loaded } from './CapsuleGrid';
import CapsuleSections from './CapsuleSections';
import DeleteCapsule from './DeleteCapsule';
import PageTitle from './PageTitle';

const MyCapsules = () => {
  const request = useLoad('/view/capsule/user/overview');
  const [asking, setAsking] = useState(null); // the capsule that may be deleted
  const [deleted, setDeleted] = useState([]); // so that the list does not have to load again

  const close = useCallback(() => setAsking(null), []);
  const handleDeleted = () => {
    setDeleted((capsules) => [...capsules, asking]);
    setAsking(null);
  };

  return (
    <>
      <PageTitle title="My capsules">Everything you made, from first drafts to the ones that have opened.</PageTitle>
      <Loaded request={request}>
        {({ counts }) => (
          <CapsuleSections path="/view/capsule/user" counts={counts} onDelete={setAsking} deleted={deleted} />
        )}
      </Loaded>
      <AnimatePresence>
        {asking && <DeleteCapsule key={asking.id} capsule={asking} onDeleted={handleDeleted} onClose={close} />}
      </AnimatePresence>
    </>
  );
};

export default MyCapsules;
