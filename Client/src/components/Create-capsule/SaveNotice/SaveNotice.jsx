import { useEditor } from '../../../services/EditorContext';
import styles from './SaveNotice.module.css';

/** Says why the capsule is not being saved, and offers the ways out. */
const SaveNotice = () => {
  const { saveStatus, isLive, isOnline, isSwitching, retrySave, loadNewest, keepMine } = useEditor();
  const { state, error } = saveStatus;

  if (state !== 'failed') {
    if (!isLive || isOnline || isSwitching) return null;
    return (
      <div className={styles.notice} role="status">
        <span>The connection was lost. You can keep writing; your changes are sent when it is back.</span>
      </div>
    );
  }

  const again = <button type="button" onClick={retrySave}>Try again</button>;
  const choices = {
    conflict: {
      text: 'This capsule was changed in another tab or by someone else, so your changes are not saved.',
      actions: (
        <>
          <button type="button" onClick={loadNewest}>Load the newer version</button>
          <button type="button" onClick={keepMine}>Keep mine</button>
        </>
      ),
    },
    live: {
      text: 'Live editing was turned on for this capsule. Your last changes here are not saved.',
      actions: <button type="button" onClick={loadNewest}>Open the live version</button>,
    },
    'signed-out': {
      text: 'You have been signed out, so your changes are not saved. Sign in, then come back here.',
      actions: (
        <>
          <a href="/login" target="_blank" rel="noopener noreferrer">Sign in in a new tab</a>
          {again}
        </>
      ),
    },
  }[error?.code] ?? {
    text: `Not saved. ${error?.message ?? 'Something went wrong.'}`,
    actions: again,
  };

  return (
    <div className={`${styles.notice} ${styles.problem}`} role="alert">
      <span>{choices.text}</span>
      <span className={styles.actions}>{choices.actions}</span>
    </div>
  );
};

export default SaveNotice;
