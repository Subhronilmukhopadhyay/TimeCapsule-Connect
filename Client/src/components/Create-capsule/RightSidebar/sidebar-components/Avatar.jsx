import { colorOf, initialsOf } from '../../../../services/people';
import styles from './Collaborators.module.css';

const Avatar = ({ user, small = false }) => (
  <span
    className={`${styles.collaboratorAvatar} ${small ? styles.smallAvatar : ''}`}
    style={{ backgroundColor: colorOf(user.id) }}
    aria-hidden="true"
  >
    {initialsOf(user.name)}
  </span>
);

export default Avatar;
