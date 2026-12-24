import { Hourglass, LockOpen } from 'lucide-react';
import CapsuleFeed from '../CapsuleFeed';
import SectionTitle from '../SectionTitle';

const CapsuleList = () => (
  <div className="space-y-12">
    <section>
      <SectionTitle icon={Hourglass} title="Opening within three days" color="var(--tc-fill-jamun)" />
      <CapsuleFeed path="/view/capsule/upcoming" empty="No capsule opens in the next three days." compact />
    </section>
    <section>
      <SectionTitle icon={LockOpen} title="Unlocked" color="var(--tc-fill-peacock)" />
      <CapsuleFeed path="/view/capsule" empty="No unlocked capsules" scroll />
    </section>
  </div>
);

export default CapsuleList;
