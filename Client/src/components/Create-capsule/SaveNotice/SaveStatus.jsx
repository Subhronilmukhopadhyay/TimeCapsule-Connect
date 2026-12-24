import { CircleAlert, CircleCheck, CloudUpload, LoaderCircle, PenLine } from 'lucide-react';
import { useEditor } from '../../../services/EditorContext';
import { formatTime } from '../../../services/dates';
import styles from './SaveStatus.module.css';

const describe = ({ state, at }) => {
  switch (state) {
    case 'saving': return 'Saving...';
    case 'saved': return at ? `Saved ${formatTime(at)}` : 'Saved';
    case 'unsaved': return 'Unsaved changes';
    case 'failed': return 'Not saved';
    default: return 'Not saved yet';
  }
};

const ICONS = { saving: LoaderCircle, saved: CircleCheck, waiting: CloudUpload, unsaved: PenLine, failed: CircleAlert };

/** One line that says whether everything is stored. */
const SaveStatus = () => {
  const { saveStatus, uploadCount, isLive, isOnline } = useEditor();
  // The green check mark is only for when there is nothing left to wait for.
  const isWaiting = uploadCount > 0 || (isLive && !isOnline);
  const look = saveStatus.state === 'saved' && isWaiting ? 'waiting' : saveStatus.state;
  const Icon = ICONS[look] ?? CloudUpload;
  const parts = [];
  if (uploadCount > 0) parts.push(`${uploadCount} ${uploadCount === 1 ? 'file' : 'files'} not uploaded yet`);
  if (isLive) parts.push(isOnline ? 'Live' : 'Reconnecting...');
  parts.push(describe(saveStatus));
  return (
    <span data-save-state={saveStatus.state} data-look={look} className={styles.status}>
      <Icon size={17} strokeWidth={2.4} aria-hidden="true" />
      <span className={styles.text}>{parts.join(' · ')}</span>
    </span>
  );
};

export default SaveStatus;
