import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { lockCapsule } from '../../../services/capsule-storage';
import { startOfDay } from '../../../services/dates';
import { useEditor } from '../../../services/EditorContext';
import DateSelector from './LockModal-components/DateSelector';
import PlacePicker from './LockModal-components/PlacePicker';
import styles from './Modals.module.css';

const LockModal = ({ onClose }) => {
  const { saveNow, uploadCount } = useEditor();
  const navigate = useNavigate();

  const [lockDate, setLockDate] = useState('');
  const [hasPlace, setHasPlace] = useState(false);
  const [place, setPlace] = useState(null); // { address, lat, lng }
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handlePlace = useCallback((newPlace) => {
    setPlace(newPlace);
    setError('');
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (hasPlace && !place) {
      setError('Choose the place, or turn the place off.');
      return;
    }
    if (uploadCount > 0) {
      setError('Some files are not uploaded yet. Wait for them, or remove them, before locking.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      const id = await saveNow();
      if (!id) throw new Error('Your last changes could not be saved, so the capsule was not locked.');
      await lockCapsule(id, {
        lockDate: startOfDay(lockDate).toISOString(),
        ...(hasPlace && {
          lockLocation: place.address,
          coordinates: { type: 'Point', coordinates: [place.lng, place.lat] }, // GeoJSON: longitude first
        }),
      });
      navigate('/dashboard/my-capsules');
    } catch (problem) {
      setError(problem.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent} role="dialog" aria-modal="true" aria-label="Lock TimeCapsule">
        <div className={styles.modalHeader}>
          <h2>Lock TimeCapsule</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.modalBody}>
            <div className={styles.lockOptions}>
              <p className={styles.lockIntro}>
                Nobody can read or change a locked capsule, not even you, until it opens. This cannot be undone.
              </p>
              <DateSelector lockDate={lockDate} setLockDate={setLockDate} />
              <label className={styles.placeToggle}>
                <input type="checkbox" checked={hasPlace} onChange={(event) => setHasPlace(event.target.checked)} />
                Can only be opened at a certain place
              </label>
              {hasPlace && <PlacePicker place={place} onPlace={handlePlace} />}
            </div>
            {error && <div className={styles.errorMessage} role="alert">{error}</div>}
          </div>
          <div className={styles.modalFooter}>
            <button type="button" className={styles.secondaryBtn} onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className={styles.primaryBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Locking...' : 'Lock Capsule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LockModal;
