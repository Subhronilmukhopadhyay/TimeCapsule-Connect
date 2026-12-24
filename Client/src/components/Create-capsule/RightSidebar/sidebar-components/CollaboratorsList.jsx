// components/create-capsule/sidebar/Collaborators.jsx
import React from 'react';
import { useEditor } from '../../../../services/EditorContext';
import Avatar from '../../../Shared/Avatar';
import styles from './Collaborators.module.css';

const statusOf = ({ writing, away }) => (writing ? 'Writing' : away ? 'Away' : 'Here');

/** Who has the capsule open. One line per person, however many tabs they use. */
const Collaborators = () => {
  const { people, currentUser, isLive } = useEditor();

  return (
    <section className={styles.collaboratorsSection}>
      <h2 className={styles.collaboratorsTitle}>
        People {isLive && <span className={styles.count}>{people.length}</span>}
      </h2>
      <ul className={styles.collaboratorsList}>
        {people.map((person) => {
          const status = statusOf(person);
          return (
            <li key={person.id} className={styles.collaborator}>
              <Avatar id={person.id} name={person.name} size={42} />
              <div className={styles.collaboratorInfo}>
                <div className={styles.collaboratorName}>
                  {person.name}
                  {person.id === currentUser.id && ' (you)'}
                </div>
                {isLive && <div className={`${styles.status} ${styles[status.toLowerCase()]}`}>{status}</div>}
              </div>
            </li>
          );
        })}
      </ul>
      {!isLive && (
        <p className={styles.emptyState}>
          Only you can edit now. Turn on live editing at the top to write together.
        </p>
      )}
    </section>
  );
};

export default Collaborators;
