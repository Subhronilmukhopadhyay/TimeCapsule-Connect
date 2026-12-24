import { useState } from 'react';
import { CircleAlert } from 'lucide-react';
import { deleteCapsule } from '../../services/capsule-storage';
import Dialog from '../Create-capsule/modals/Dialog';

/** Asks before a capsule is deleted for good. */
const DeleteCapsule = ({ capsule: { id, title }, onDeleted, onClose }) => {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setIsBusy(true);
    setError('');
    try {
      await deleteCapsule(id);
    } catch (problem) {
      // Deleted in another tab already, which is what was asked for.
      if (problem.code !== 'not-found') {
        setError(problem.message);
        setIsBusy(false);
        return;
      }
    }
    onDeleted(id);
  };

  return (
    <Dialog label="Delete capsule" isBusy={isBusy} onClose={onClose} className="w-full max-w-xl">
      <div className="p-6 sm:p-8">
        <h2 className="tc-title break-words text-[1.3rem]">Delete “{title}”?</h2>
        <p className="mt-3 leading-relaxed text-soft">
          The capsule and everything in it will be gone for everyone. This cannot be undone.
        </p>
        {error && (
          <p role="alert" className="mt-5 flex items-start gap-2.5 rounded-[18px] bg-[#ffe6ea] px-4 py-3 font-semibold text-[#a30f30]">
            <CircleAlert size={20} className="mt-0.5 flex-none" aria-hidden="true" /> {error}
          </p>
        )}
        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <button type="button" className="tc-btn tc-btn-light" onClick={onClose} disabled={isBusy}>Keep it</button>
          <button type="button" className="tc-btn tc-btn-danger" onClick={confirm} disabled={isBusy}>
            {isBusy ? 'Deleting...' : 'Delete capsule'}
          </button>
        </div>
      </div>
    </Dialog>
  );
};

export default DeleteCapsule;
