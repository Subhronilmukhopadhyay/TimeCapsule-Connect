import { Link } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { formatDay } from '../../services/dates';
import { mediaSrc } from '../../services/media-url';

const stateOf = ({ inMaking, locked, needsPlace, unlockDate, unlockLocation, isCollab }) => {
  if (inMaking) return isCollab ? '👥 Live editing is on' : '🛠️ In making';
  if (locked) return `🔒 Opens on ${formatDay(unlockDate)}${unlockLocation ? ` at ${unlockLocation}` : ''}`;
  if (needsPlace) return `📍 Can be opened at ${unlockLocation || 'a certain place'}`;
  return unlockDate ? `🔓 Opened on ${formatDay(unlockDate)}` : '🔓 Open';
};

/** One capsule in a list. Leads to the editor for a draft, otherwise to the reading page. */
const CapsuleCard = ({ capsule }) => {
  const { id, title, excerpt, imageUrl, inMaking, isOwner, owner } = capsule;

  return (
    <Motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }}>
      <Link
        to={inMaking ? `/create-capsule/${id}` : `/view-capsule/${id}`}
        className="block h-full bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow duration-300 border border-gray-200 hover:border-blue-400"
      >
        {imageUrl && (
          <img
            src={mediaSrc({ type: 'image', url: imageUrl })}
            alt=""
            loading="lazy"
            className="w-full h-40 object-cover rounded mb-3"
          />
        )}
        <h4 className="text-lg font-semibold mb-1 break-words">{title}</h4>
        {excerpt && <p className="text-sm text-gray-600 mb-2 line-clamp-3 break-words">{excerpt}</p>}
        <p className="text-xs text-gray-500">{stateOf(capsule)}</p>
        {!isOwner && owner && <p className="text-xs text-gray-500 mt-1">By {owner}</p>}
      </Link>
    </Motion.div>
  );
};

export default CapsuleCard;
