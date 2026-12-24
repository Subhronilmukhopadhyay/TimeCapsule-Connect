import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Avatar from '../Shared/Avatar';
import CapsuleArt from '../Shared/CapsuleArt';
import Reveal from '../Shared/Reveal';
import { lookNamed } from '../../services/capsule-look';
import styles from './HowItWorks.module.css';

/* One capsule all the way through, so it keeps its colours. */
const LOOK = lookNamed('ember');

const steps = [
  {
    title: 'Write it',
    description:
      'Open a blank capsule and fill it: text, photos, video, voice notes, files. The editor handles formatting and media so you can just get it down.',
    tint: 'marigold',
    art: <CapsuleArt state="making" look={LOOK} lively />,
  },
  {
    title: 'Invite the others',
    description:
      'Share a link with the people who were there. Everyone writes into the same capsule at the same time, and you can see who added what.',
    tint: 'gulal',
    art: (
      <>
        <CapsuleArt state="making" look={LOOK} />
        {['Asha Rao', 'Ben Lee', 'Meera Das', 'Kabir Sen'].map((name, index) => (
          <Avatar name={name} size={46} className={`${styles.guest} ${styles[`guest${index + 1}`]}`} key={name} />
        ))}
      </>
    ),
  },
  {
    title: 'Seal it',
    description:
      'Choose the unlock date, and optionally a place on the map. Once sealed the contents are locked away from everyone, including you.',
    tint: 'jamun',
    art: <CapsuleArt state="sealed" look={LOOK} lively />,
  },
  {
    title: 'Open it, years later',
    description:
      'When the date arrives, and you are standing in the right place, the capsule opens and everything is exactly as you left it.',
    tint: 'peacock',
    art: <CapsuleArt state="open" look={LOOK} lively />,
  },
];

const HowItWorks = () => {
  return (
    <section className={styles.howItWorks} id="how-it-works">
      <Reveal as="header" className={styles.head}>
        <h2 className="tc-title">Four steps between today and the day it opens</h2>
        <p>No setup, no storage to configure. Start writing and seal it when you are ready.</p>
      </Reveal>

      <ol className={styles.steps}>
        {steps.map(({ title, description, tint, art }, index) => (
          <Reveal as="li" className={`${styles.step} ${styles[tint]}`} delay={index * 0.09} key={title} data-capsule="">
            <div className={styles.art} aria-hidden="true">{art}</div>
            <h3><span className={styles.number}>{index + 1}</span> {title}</h3>
            <p>{description}</p>
          </Reveal>
        ))}
      </ol>

      <div className={styles.footerCta}>
        <Link to="/register" className="tc-btn tc-btn-ink tc-btn-lg">
          Start a capsule, it is free <ArrowRight size={19} />
        </Link>
      </div>
    </section>
  );
};

export default HowItWorks;
