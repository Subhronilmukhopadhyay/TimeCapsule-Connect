import React from 'react';
import { tomorrow } from '../../../../services/dates';
import styles from '../Modals.module.css';

const DateSelector = ({ lockDate, setLockDate }) => {
  return (
    <div className={styles.dateSelector}>
      <h4>Select Unlock Date</h4>
      <input 
        type="date" 
        className={styles.datePicker}
        value={lockDate}
        onChange={(e) => setLockDate(e.target.value)}
        min={tomorrow()}
        required
        aria-label="Select unlock date"
      />
      <p className={styles.dateHint}>It opens when this day starts in your time zone.</p>
    </div>
  );
};

export default React.memo(DateSelector);
