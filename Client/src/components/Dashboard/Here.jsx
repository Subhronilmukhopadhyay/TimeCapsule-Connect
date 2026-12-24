import { useState } from 'react';
import { LocateFixed } from 'lucide-react';
import { useHere } from '../../services/useHere';
import CapsuleFeed from './CapsuleFeed';
import { LoadingGrid, Problem } from './CapsuleGrid';
import Choices from './Choices';
import PageTitle from './PageTitle';

const DISTANCES = [
  { id: 'here', title: 'Within 500 m' },
  { id: 'near', title: 'Within 10 km' },
];
const STATES = [
  { id: 'open', title: 'Opened' },
  { id: 'locked', title: 'Still locked' },
];
const EMPTY = {
  'here open': 'No opened capsules right here. Look within 10 km, or lock one to this place yourself.',
  'here locked': 'No capsule is waiting here.',
  'near open': 'No opened capsules around here yet.',
  'near locked': 'No capsule is waiting around here.',
};

/** Capsules that belong to the place where the person is: their own and other people's. */
const Here = () => {
  const { point, error, isFinding, find } = useHere();
  const [within, setWithin] = useState('here');
  const [state, setState] = useState('open');

  return (
    <>
      <PageTitle title="Here">
        Capsules tied to the place where you are, yours and other people’s. Capsules without a place are in Explore.
      </PageTitle>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <Choices name="distance" label="Distance" choices={DISTANCES} selected={within} onSelect={setWithin} />
        <Choices name="here-state" label="Show" choices={STATES} selected={state} onSelect={setState} />
        <button type="button" className="tc-btn tc-btn-light" onClick={find} disabled={isFinding}>
          <LocateFixed size={18} strokeWidth={2.4} aria-hidden="true" />
          {isFinding ? 'Finding you...' : 'Find me again'}
        </button>
      </div>

      {error && <Problem text={error} onRetry={find} />}
      {!point && isFinding && <LoadingGrid />}
      {point && !error && (
        <CapsuleFeed path="/view/capsule/here" body={{ ...point, within, state }} empty={EMPTY[`${within} ${state}`]} scroll />
      )}
    </>
  );
};

export default Here;
