import { useLoad } from '../../services/useLoad';
import { Loaded } from './CapsuleGrid';
import CapsuleSections from './CapsuleSections';
import PageTitle from './PageTitle';

const SharedWithMe = () => {
  const request = useLoad('/view/capsule/shared/overview');

  return (
    <>
      <PageTitle title="Shared with me">Capsules of other people that you have worked on.</PageTitle>
      <Loaded request={request}>
        {({ counts }) => <CapsuleSections path="/view/capsule/shared" counts={counts} />}
      </Loaded>
    </>
  );
};

export default SharedWithMe;
