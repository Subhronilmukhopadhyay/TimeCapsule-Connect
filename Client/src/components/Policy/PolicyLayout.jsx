import { Children } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Backdrop from '../Shared/Backdrop';
import Logo from '../Shared/Logo';
import styles from './PolicyLayout.module.css';

const PAGES = [
  { to: '/privacy-policy', label: 'Privacy' },
  { to: '/terms-of-service', label: 'Terms' },
  { to: '/security-policy', label: 'Security' },
];

const idOf = (title) => title.toLowerCase().replace(/[^a-z]+/g, '-');

/** One numbered part of a policy. The number is added by the style sheet. */
export const PolicySection = ({ title, children }) => (
  <section id={idOf(title)} className={styles.section}>
    <h2>{title}</h2>
    {children}
  </section>
);

/** A long page of rules, with an index beside it. Its children are PolicySections. */
const PolicyLayout = ({ title, date, intro, children }) => (
  <div className={styles.page}>
    <Backdrop />
    <header className={styles.top}>
      <Link to="/" aria-label="TimeCapsule Connect, home"><Logo /></Link>
      <Link to="/" className={`tc-btn tc-btn-light tc-btn-sm ${styles.back}`} aria-label="Back to home">
        <ArrowLeft size={17} strokeWidth={2.4} /> <span>Back to home</span>
      </Link>
    </header>

    <div className={styles.head}>
      <h1 className="tc-title">{title}</h1>
      <p className={styles.date}>{date}</p>
      <p className={styles.intro}>{intro}</p>
    </div>

    <div className={styles.columns}>
      <nav className={styles.index} aria-label="On this page">
        <ol>
          {Children.map(children, (section) => (
            <li><a href={`#${idOf(section.props.title)}`}>{section.props.title}</a></li>
          ))}
        </ol>
      </nav>
      <main className={styles.sections}>{children}</main>
    </div>

    <footer className={styles.bottom}>
      <span>&copy; {new Date().getFullYear()} TimeCapsule Connect. All rights reserved.</span>
      <nav aria-label="Policies">
        {PAGES.map(({ to, label }) => <Link key={to} to={to}>{label}</Link>)}
      </nav>
    </footer>
  </div>
);

export default PolicyLayout;
