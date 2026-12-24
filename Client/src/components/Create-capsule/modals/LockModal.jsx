import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import { Lock, MapPin, X } from 'lucide-react';
import { lockCapsule } from '../../../services/capsule-storage';
import { lookOf } from '../../../services/capsule-look';
import { describeTimeLeft, formatOpeningDay, startOfDay } from '../../../services/dates';
import { useEditor } from '../../../services/EditorContext';
import CapsuleArt from '../../Shared/CapsuleArt';
import Powder from '../../Shared/Powder';
import Dialog from './Dialog';
import AudiencePicker from './LockModal-components/AudiencePicker';
import DateSelector from './LockModal-components/DateSelector';
import PlacePicker from './LockModal-components/PlacePicker';
import styles from './Modals.module.css';

/** The capsule closes as soon as there is a day for it to open on. */
const Scene = ({ capsuleId, opensOn }) => (
  <div className={styles.scene}>
    <Powder shape="plume" color="var(--color-gulal)" className={styles.firstCloud} />
    <Powder shape="burst" color="var(--color-neel)" className={styles.secondCloud} />
    <Powder shape="burst" color="var(--color-marigold)" className={styles.thirdCloud} />
    <Motion.div
      key={opensOn ? 'sealed' : 'making'}
      className={styles.sceneArt}
      initial={{ scale: 0.72, rotate: -10 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 15 }}
    >
      <CapsuleArt state={opensOn ? 'sealed' : 'making'} look={lookOf(capsuleId)} lively />
    </Motion.div>
    <p className={styles.sceneText} aria-live="polite">
      {opensOn ? (
        <>
          Opens in <strong>{describeTimeLeft(opensOn)}</strong>
          {formatOpeningDay(opensOn)}
        </>
      ) : (
        <strong>Pick the day it opens</strong>
      )}
    </p>
  </div>
);

const LockModal = ({ onClose }) => {
  const { saveNow, uploadCount, capsuleId } = useEditor();
  const navigate = useNavigate();

  const [lockDate, setLockDate] = useState('');
  const [audience, setAudience] = useState(null); // 'everyone' | 'invited'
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
        audience,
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

  const day = lockDate && startOfDay(lockDate);
  const opensOn = day && day > new Date() ? day : null;

  return (
    <Dialog label="Lock capsule" isBusy={isSubmitting} onClose={onClose} className={styles.lock}>
      <Scene capsuleId={capsuleId} opensOn={opensOn} />

      <form className={styles.form} onSubmit={handleSubmit}>
        <header className={styles.formHeader}>
          <h2 className="tc-title">Lock capsule</h2>
          <button type="button" className="tc-icon-btn" onClick={onClose} disabled={isSubmitting} aria-label="Close">
            <X size={20} />
          </button>
        </header>

        <div className={styles.formBody}>
          <p className={styles.lockIntro}>
            Nobody can read or change a locked capsule, not even you, until it opens. This cannot be undone.
          </p>
          <DateSelector lockDate={lockDate} setLockDate={setLockDate} />
          <AudiencePicker audience={audience} onAudience={setAudience} />
          <div className={styles.placeCard}>
            <label className={styles.placeToggle}>
              <span className={styles.placeIcon}><MapPin size={20} strokeWidth={2.3} /></span>
              Can only be opened at a certain place
              <input
                type="checkbox"
                role="switch"
                className={styles.switch}
                checked={hasPlace}
                onChange={(event) => setHasPlace(event.target.checked)}
              />
            </label>
            {hasPlace && <PlacePicker place={place} onPlace={handlePlace} />}
          </div>
        </div>

        <footer className={styles.formFooter}>
          {error && <p className={styles.errorMessage} role="alert">{error}</p>}
          <button type="button" className="tc-btn tc-btn-light" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className={`tc-btn tc-btn-primary ${styles.submit}`} disabled={isSubmitting}>
            <Lock size={18} strokeWidth={2.4} />
            {isSubmitting ? 'Locking...' : 'Lock capsule'}
          </button>
        </footer>
      </form>
    </Dialog>
  );
};

export default LockModal;
