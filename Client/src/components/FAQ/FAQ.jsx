import React from 'react';
import { Plus } from 'lucide-react';
import CapsuleArt from '../Shared/CapsuleArt';
import Reveal from '../Shared/Reveal';
import { lookNamed } from '../../services/capsule-look';
import styles from './FAQ.module.css';

const faqs = [
  {
    question: 'Can I open my own capsule early?',
    answer:
      'No, that is rather the point. Once a capsule is sealed, its contents stay locked until the unlock date passes, and until the location condition is met if you set one. Choose your date carefully.',
  },
  {
    question: 'What happens if a collaborator leaves?',
    answer:
      'Their contributions stay in the capsule. Collaborators can be removed from future editing, but nothing they already wrote is deleted, so the record of who was there stays intact.',
  },
  {
    question: 'How large can a capsule get?',
    answer:
      'Individual files can be up to 2 GB. Large uploads are sent in small parts, so a dropped connection picks up where it left off instead of starting over.',
  },
  {
    question: 'How does location unlocking actually work?',
    answer:
      'You pick a point on the map when you seal the capsule. When someone tries to open it after the unlock date, their device location is checked against that point before the contents are released. Within 500 metres is close enough.',
  },
  {
    question: 'Is my content private?',
    answer:
      'A draft is visible to you alone until you turn on live editing, and a sealed capsule is closed to everyone. When you seal it, you choose who can open it: anyone who is signed in, or only you and the people who wrote it with you.',
  },
  {
    question: 'What if I signed up with email and now want to use Google?',
    answer:
      'Sign in with Google using the same email address and the two are linked automatically: same account, same capsules. Your old password stops working then, because we never checked whose email address it was. You can set a new one in Settings.',
  },
];

const FAQ = () => {
  return (
    <section className={styles.faq} id="faq">
      <div className={styles.inner}>
        <Reveal as="header" className={styles.head}>
          <h2 className="tc-title">Before you seal anything</h2>
          <p>The questions people ask right before they pick a date.</p>
          <div className={styles.art} data-capsule="">
            <CapsuleArt state="open" look={lookNamed('dusk')} lively />
          </div>
        </Reveal>

        <div className={styles.list}>
          {faqs.map((faq, index) => (
            <details className={styles.item} key={faq.question} open={index === 0}>
              <summary>
                {faq.question}
                <span className={styles.plus} aria-hidden="true">
                  <Plus size={20} strokeWidth={2.6} />
                </span>
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
