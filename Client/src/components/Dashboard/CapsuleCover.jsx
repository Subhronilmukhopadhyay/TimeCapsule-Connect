import { useState } from 'react';
import { lookOf, skyOf, stateOf } from '../../services/capsule-look';
import { mediaSrc } from '../../services/media-url';
import CapsuleArt from '../Shared/CapsuleArt';

const ART = { making: 'making', live: 'making', sealed: 'sealed', place: 'sealed', open: 'open' };

/** The face of a capsule: its first picture, or else a drawing in its own colours. */
const CapsuleCover = ({ capsule, className = '' }) => {
  // A picture can be gone, for example when it was deleted from the file storage.
  const [isBroken, setIsBroken] = useState(false);
  const look = lookOf(capsule.id);

  return (
    <span
      className={`relative isolate block overflow-hidden rounded-full ${className}`}
      style={{ background: skyOf(look) }}
    >
      {capsule.imageUrl && !isBroken ? (
        <img
          src={mediaSrc({ type: 'image', url: capsule.imageUrl })}
          alt=""
          loading="lazy"
          onError={() => setIsBroken(true)}
          className="size-full object-cover transition-transform duration-700 ease-spring group-hover:scale-105"
        />
      ) : (
        <CapsuleArt state={ART[stateOf(capsule)]} look={look} className="absolute inset-0 !h-[92%] translate-y-[5%]" />
      )}
      {/* The shine and the edge of glass. */}
      <span className="absolute inset-0 rounded-full bg-[linear-gradient(180deg,rgb(255_255_255/0.28),transparent_24%,transparent_78%,rgb(21_15_46/0.2))] shadow-[inset_0_0_0_2px_rgb(255_255_255/0.5)]" />
    </span>
  );
};

export default CapsuleCover;
