// components/create-capsule/sidebar/Activity.jsx
import React, { useMemo, useState } from 'react';
import { activityDetail, activitySentence } from '../../../../services/activity-text';
import { dayLabel, formatAgo } from '../../../../services/dates';
import { useEditor } from '../../../../services/EditorContext';
import Avatar from './Avatar';
import styles from './Activity.module.css';

const groupByDay = (lines) => {
  const days = [];
  lines.forEach((line) => {
    const label = dayLabel(line.at);
    if (days.at(-1)?.label !== label) days.push({ label, lines: [] });
    days.at(-1).lines.push(line);
  });
  return days;
};

/** What each person did, newest first. */
const Activity = () => {
  const { activity, currentUser } = useEditor();
  const [onlyId, setOnlyId] = useState(null);

  const people = useMemo(
    () => [...new Map(activity.map(({ user }) => [user.id, user])).values()],
    [activity]
  );
  const shown = onlyId ? activity.filter(({ user }) => user.id === onlyId) : activity;

  const chip = (id, label) => (
    <button
      key={id ?? 'all'}
      type="button"
      className={`${styles.chip} ${onlyId === id ? styles.chipActive : ''}`}
      aria-pressed={onlyId === id}
      onClick={() => setOnlyId(id)}
    >
      {label}
    </button>
  );
  const nameOf = (user) => (user.id === currentUser.id ? 'You' : user.name);

  return (
    <section>
      <h3 className={styles.title}>Activity</h3>

      {people.length > 1 && (
        <div className={styles.chips}>
          {chip(null, 'Everyone')}
          {people.map((user) => chip(user.id, nameOf(user)))}
        </div>
      )}

      {shown.length === 0 && (
        <p className={styles.noActivity}>Nothing yet. What people write, add or change shows up here.</p>
      )}

      {groupByDay(shown).map(({ label, lines }) => (
        <div key={label}>
          <h4 className={styles.day}>{label}</h4>
          <ul>
            {lines.map((line) => {
              const detail = activityDetail(line);
              return (
                <li key={line.id} className={styles.activityItem}>
                  <Avatar user={line.user} small />
                  <div className={styles.activityBody}>
                    <div>
                      <strong>{nameOf(line.user)}</strong> {activitySentence(line)}
                    </div>
                    {detail && <div className={styles.detail} title={detail}>{detail}</div>}
                    <time className={styles.activityTime} dateTime={line.at}>{formatAgo(line.at)}</time>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
};

export default Activity;
