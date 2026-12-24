import { useLoad } from '../../services/useLoad';
import CapsuleFeed from './CapsuleFeed';
import { Loaded } from './CapsuleGrid';
import Ideas from './Ideas';
import Welcome from './Welcome';

const ContentArea = () => {
  const request = useLoad('/view/capsule/user/overview');

  return (
    <Loaded request={request}>
      {(overview) => (
        <>
          <Welcome {...overview} onOpened={request.reload} />
          {Object.values(overview.counts).every((count) => count === 0) ? (
            <Ideas />
          ) : (
            <section>
              <h2 className="tc-title mb-5 px-1 text-[1.35rem]">All capsules</h2>
              <CapsuleFeed path="/view/capsule/user" empty="No capsules" scroll />
            </section>
          )}
        </>
      )}
    </Loaded>
  );
};

export default ContentArea;
