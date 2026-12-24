import Backdrop from '../Shared/Backdrop';
import CapsuleArt from '../Shared/CapsuleArt';
import { lookNamed } from '../../services/capsule-look';
import styles from './Message.module.css';

/** A full-page message, with buttons or links as children. `art` is the state of the capsule above it. */
const Message = ({ title, text, art = 'making', children }) => (
  <main className={styles.page}>
    <Backdrop mood="festive" />
    <div className={styles.card}>
      <div className={styles.art}>
        <CapsuleArt state={art} look={lookNamed('dusk')} lively />
      </div>
      <h1 className="tc-title">{title}</h1>
      {text && <p>{text}</p>}
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  </main>
);

export default Message;
