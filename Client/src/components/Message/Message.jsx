import styles from './Message.module.css';

/** A full-page message, with buttons or links as children. */
const Message = ({ title, text, children }) => (
  <main className={styles.page}>
    <h1>{title}</h1>
    {text && <p>{text}</p>}
    {children && <div className={styles.actions}>{children}</div>}
  </main>
);

export default Message;
