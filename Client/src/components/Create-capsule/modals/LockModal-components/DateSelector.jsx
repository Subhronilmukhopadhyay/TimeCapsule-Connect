import React from 'react';
import { tomorrow, yearsFromNow } from '../../../../services/dates';
import styles from '../Modals.module.css';

const YEARS = [1, 5, 10, 25];

const DateSelector = ({ lockDate, setLockDate }) => {
  return (
    <fieldset className={styles.dateSelector}>
      <legend>When should it open?</legend>
      <div className={styles.quickPicks}>
        {YEARS.map((years) => {
          const day = yearsFromNow(years);
          return (
            <button
              key={years}
              type="button"
              className={`${styles.quickPick} ${lockDate === day ? styles.picked : ''}`}
              aria-pressed={lockDate === day}
              onClick={() => setLockDate(day)}
            >
              {years} {years === 1 ? 'year' : 'years'}
            </button>
          );
        })}
      </div>
      <input
        type="date"
        className="tc-field"
        data-empty={!lockDate}
        value={lockDate}
        onChange={(e) => setLockDate(e.target.value)}
        min={tomorrow()}
        required
        aria-label="Select unlock date"
      />
      <p className={styles.dateHint}>It opens when this day starts in your time zone.</p>
    </fieldset>
  );
};

export default React.memo(DateSelector);
