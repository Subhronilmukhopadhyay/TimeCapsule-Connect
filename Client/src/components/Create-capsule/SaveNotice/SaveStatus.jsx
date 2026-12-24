import { useEditor } from '../../../services/EditorContext';
import { formatTime } from '../../../services/dates';

const describe = ({ state, at }) => {
  switch (state) {
    case 'saving': return 'Saving...';
    case 'saved': return at ? `Saved ${formatTime(at)}` : 'Saved';
    case 'unsaved': return 'Unsaved changes';
    case 'failed': return 'Not saved';
    default: return 'Not saved yet';
  }
};

/** One line that says whether everything is stored. */
const SaveStatus = () => {
  const { saveStatus, uploadCount, isLive, isOnline } = useEditor();
  const parts = [];
  if (uploadCount > 0) parts.push(`${uploadCount} ${uploadCount === 1 ? 'file' : 'files'} not uploaded yet`);
  if (isLive) parts.push(isOnline ? 'Live' : 'Reconnecting...');
  parts.push(describe(saveStatus));
  return <span data-save-state={saveStatus.state}>{parts.join(' · ')}</span>;
};

export default SaveStatus;
